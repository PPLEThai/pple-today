import { FeedItem, FeedItemBaseContent, InternalErrorCode } from '@pple-today/api-common/dtos'
import { FileService, PrismaService } from '@pple-today/api-common/services'
import { err, exhaustiveGuard, fromRepositoryPromise } from '@pple-today/api-common/utils'
import {
  AnnouncementStatus,
  FeedItemCommentAction,
  FeedItemReactionLogType,
  FeedItemReactionType,
  FeedItemType,
  HashTagStatus,
  PollStatus,
  PostStatus,
  Prisma,
  TopicStatus,
} from '@pple-today/database/prisma'
import { get_candidate_feed_item } from '@pple-today/database/prisma/sql'
import dayjs from 'dayjs'
import Elysia from 'elysia'
import { Ok, ok } from 'neverthrow'
import * as R from 'remeda'

import { GetFeedContentResponse } from './models'

import { FileServicePlugin } from '../../plugins/file'
import { PrismaServicePlugin } from '../../plugins/prisma'
import { FileServerService, FileServerServicePlugin } from '../files/services'

const EXPIRED_FEED_ITEM_SCORE_PRUNE_INTERVAL_MS = 10 * 60 * 1000
const EXPIRED_FEED_ITEM_SCORE_PRUNE_BATCH_SIZE = 5000

export class FeedRepository {
  private lastExpiredScorePruneAt = 0

  constructor(
    private readonly prismaService: PrismaService,
    private readonly fileService: FileService,
    private readonly fileServerService: FileServerService
  ) {}

  /**
   * Opportunistically deletes a bounded batch of expired FeedItemScore rows at
   * most once per prune interval per pod so stale cache entries cannot grow
   * unbounded. Best-effort: failures are swallowed and never break feed reads.
   */
  private maybePruneExpiredFeedItemScores(nowMs: number = Date.now()) {
    if (nowMs - this.lastExpiredScorePruneAt < EXPIRED_FEED_ITEM_SCORE_PRUNE_INTERVAL_MS) {
      return
    }
    this.lastExpiredScorePruneAt = nowMs

    void this.prismaService.$executeRaw`
        DELETE FROM "public"."FeedItemScore"
        WHERE ctid IN (
          SELECT ctid
          FROM "public"."FeedItemScore"
          WHERE "expiresAt" <= NOW() - INTERVAL '1 hour'
          LIMIT ${EXPIRED_FEED_ITEM_SCORE_PRUNE_BATCH_SIZE}
        )
      `.catch(() => {})
  }

  private constructResultWithMeta<T extends { id: string }>(
    data: T[],
    config: {
      needShuffle?: boolean
      limit: number
      cursor?: string
    }
  ) {
    return {
      items: config.needShuffle ? R.shuffle(data) : data,
      meta: {
        cursor: {
          next: data.length === config.limit ? data[config.limit - 1].id : null,
          previous: config.cursor || null,
        },
      },
    }
  }

  private ensureFeedItemExists = async (feedItemId: string, tx?: Prisma.TransactionClient) => {
    const queryStm = {
      where: {
        id: feedItemId,
        publishedAt: {
          lte: new Date(),
        },
        OR: [
          { post: { status: PostStatus.PUBLISHED } },
          { poll: { status: PollStatus.PUBLISHED } },
          {
            announcement: { status: AnnouncementStatus.PUBLISHED },
          },
        ],
      },
    }
    if (tx) await tx.feedItem.findUniqueOrThrow(queryStm)
    else await this.prismaService.feedItem.findUniqueOrThrow(queryStm)
  }

  public constructFeedItemInclude = (userId?: string) =>
    ({
      author: {
        include: {
          address: {
            select: {
              province: true,
              district: true,
            },
          },
        },
      },
      announcement: {
        where: {
          status: AnnouncementStatus.PUBLISHED,
        },
        include: {
          attachments: true,
        },
      },
      reactions: userId
        ? {
            where: { userId },
          }
        : undefined,
      reactionCounts: true,
      poll: {
        include: {
          options: {
            include: {
              pollAnswers: userId
                ? {
                    where: {
                      userId,
                    },
                  }
                : undefined,
            },
            orderBy: {
              id: 'asc',
            },
          },
        },
        where: {
          status: PollStatus.PUBLISHED,
        },
      },
      post: {
        where: {
          status: PostStatus.PUBLISHED,
        },
        include: {
          hashTags: {
            include: {
              hashTag: true,
            },
            where: {
              hashTag: {
                status: HashTagStatus.PUBLISHED,
              },
            },
          },
          attachments: true,
        },
      },
    }) satisfies Prisma.FeedItemInclude

  public transformToFeedItem(
    rawFeedItem: Prisma.FeedItemGetPayload<{
      include: ReturnType<typeof FeedRepository.prototype.constructFeedItemInclude>
    }>
  ) {
    const feedItemBaseContent: FeedItemBaseContent = {
      id: rawFeedItem.id,
      commentCount: rawFeedItem.numberOfComments,
      userReaction: rawFeedItem.reactions?.[0]?.type ?? null,
      reactions: rawFeedItem.reactionCounts,
      publishedAt: rawFeedItem.publishedAt!,
      author: {
        id: rawFeedItem.author.id,
        name: rawFeedItem.author.name,
        profileImage: rawFeedItem.author.profileImagePath
          ? this.fileServerService.getFileEndpointUrl(rawFeedItem.author.profileImagePath)
          : undefined,
        address: rawFeedItem.author.address ?? undefined,
      },
    }

    switch (rawFeedItem.type) {
      case FeedItemType.POLL:
        if (!rawFeedItem.poll) {
          return err({
            code: InternalErrorCode.FEED_ITEM_NOT_FOUND,
            message: 'Feed item poll content not found',
          })
        }

        return ok({
          ...feedItemBaseContent,
          type: FeedItemType.POLL,
          poll: {
            title: rawFeedItem.poll.title,
            type: rawFeedItem.poll.type,
            options: rawFeedItem.poll.options.map((option) => ({
              id: option.id,
              title: option.title,
              isSelected: (option.pollAnswers ?? []).length > 0,
              votes: option.votes,
            })),
            endAt: rawFeedItem.poll.endAt,
            totalVotes: rawFeedItem.poll.totalVotes,
          },
        } satisfies GetFeedContentResponse)
      case FeedItemType.ANNOUNCEMENT:
        if (!rawFeedItem.announcement) {
          return err({
            code: InternalErrorCode.FEED_ITEM_NOT_FOUND,
            message: 'Feed item announcement content not found',
          })
        }

        return ok({
          ...feedItemBaseContent,
          type: FeedItemType.ANNOUNCEMENT,
          announcement: {
            content: rawFeedItem.announcement.content ?? '',
            title: rawFeedItem.announcement.title,
            type: rawFeedItem.announcement.type,
            attachments: rawFeedItem.announcement.attachments.map((attachment) =>
              this.fileServerService.getFileEndpointUrl(attachment.filePath)
            ),
          },
        } satisfies GetFeedContentResponse)
      case FeedItemType.POST:
        if (!rawFeedItem.post) {
          return err({
            code: InternalErrorCode.FEED_ITEM_NOT_FOUND,
            message: 'Feed item post content not found',
          })
        }

        return ok({
          ...feedItemBaseContent,
          type: FeedItemType.POST,
          post: {
            content: rawFeedItem.post.content ?? '',
            hashTags: rawFeedItem.post.hashTags.map(({ hashTag }) => ({
              id: hashTag.id,
              name: hashTag.name,
            })),
            attachments: rawFeedItem.post.attachments.map((image) => ({
              id: image.id,
              type: image.type,
              width: image.width ?? undefined,
              height: image.height ?? undefined,
              thumbnailUrl: image.thumbnailPath
                ? this.fileServerService.getFileEndpointUrl(image.thumbnailPath)
                : undefined,
              url: this.fileServerService.getFileEndpointUrl(image.attachmentPath),
            })),
          },
        } satisfies GetFeedContentResponse)
      default:
        exhaustiveGuard(rawFeedItem.type)
    }
  }

  async listTopicFeedItems({
    userId,
    topicId,
    cursor,
    limit,
  }: {
    userId?: string
    topicId: string
    cursor?: string
    limit: number
  }) {
    const rawFeedItems = await fromRepositoryPromise(async () => {
      // Resolve candidate feed item IDs from the small topic relation tables
      // first so Postgres does not scan every FeedItem backwards when a topic
      // has few or zero matching items.
      const [topicHashTags, topicPolls] = await Promise.all([
        this.prismaService.hashTagInTopic.findMany({
          where: {
            topicId,
            hashTag: {
              status: HashTagStatus.PUBLISHED,
            },
          },
          select: {
            hashTagId: true,
          },
        }),
        this.prismaService.pollTopic.findMany({
          where: {
            topicId,
            topic: {
              status: TopicStatus.PUBLISHED,
            },
            poll: {
              status: PollStatus.PUBLISHED,
            },
          },
          select: {
            pollId: true,
          },
        }),
      ])

      const topicPosts =
        topicHashTags.length > 0
          ? await this.prismaService.postHashTag.findMany({
              where: {
                hashTagId: {
                  in: topicHashTags.map((item) => item.hashTagId),
                },
                post: {
                  status: PostStatus.PUBLISHED,
                },
              },
              select: {
                postId: true,
              },
              distinct: ['postId'],
            })
          : []

      const candidateIds = R.unique([
        ...topicPosts.map((item) => item.postId),
        ...topicPolls.map((item) => item.pollId),
      ])

      if (candidateIds.length === 0) return []

      return await this.prismaService.feedItem.findMany({
        take: limit,
        skip: cursor ? 1 : 0,
        cursor: cursor
          ? {
              id: cursor,
            }
          : undefined,
        orderBy: [
          {
            publishedAt: 'desc',
          },
          {
            id: 'desc',
          },
        ],
        where: {
          id: {
            in: candidateIds,
          },
          type: {
            not: FeedItemType.ANNOUNCEMENT,
          },
          publishedAt: {
            lte: new Date(),
          },
        },
        include: this.constructFeedItemInclude(userId),
      })
    })

    if (rawFeedItems.isErr()) return err(rawFeedItems.error)

    const feedItems = rawFeedItems.value.map((item) => this.transformToFeedItem(item))
    const feedItemErr = feedItems.find((item) => item.isErr())

    if (feedItemErr) {
      return err(feedItemErr.error)
    }

    const transformedFeedItems = feedItems.map(
      (feedItem) => (feedItem as Ok<FeedItem, never>).value
    )

    return ok(
      this.constructResultWithMeta(transformedFeedItems, {
        needShuffle: false,
        limit,
        cursor,
      })
    )
  }

  async listHashTagFeedItems({
    userId,
    hashTagId,
    cursor,
    limit,
  }: {
    userId?: string
    hashTagId: string
    cursor?: string
    limit: number
  }) {
    const rawFeedItems = await fromRepositoryPromise(
      this.prismaService.feedItem.findMany({
        take: limit,
        skip: cursor ? 1 : 0,
        cursor: cursor
          ? {
              id: cursor,
            }
          : undefined,
        orderBy: [
          {
            publishedAt: 'desc',
          },
          {
            id: 'desc',
          },
        ],
        where: {
          publishedAt: {
            lte: new Date(),
          },
          OR: [
            {
              post: {
                hashTags: {
                  some: {
                    hashTag: {
                      id: hashTagId,
                      status: HashTagStatus.PUBLISHED,
                    },
                  },
                },
                status: PostStatus.PUBLISHED,
              },
            },
            {
              poll: {
                topics: {
                  some: {
                    topic: {
                      hashTags: {
                        some: {
                          hashTagId,
                        },
                      },
                      status: TopicStatus.PUBLISHED,
                    },
                  },
                },
                status: PollStatus.PUBLISHED,
              },
            },
          ],
          type: {
            not: FeedItemType.ANNOUNCEMENT,
          },
        },
        include: this.constructFeedItemInclude(userId),
      })
    )

    if (rawFeedItems.isErr()) return err(rawFeedItems.error)

    const feedItems = rawFeedItems.value.map((item) => this.transformToFeedItem(item))
    const feedItemErr = feedItems.find((item) => item.isErr())

    if (feedItemErr) {
      return err(feedItemErr.error)
    }

    const transformedFeedItems = feedItems.map(
      (feedItem) => (feedItem as Ok<FeedItem, never>).value
    )

    return ok(
      this.constructResultWithMeta(transformedFeedItems, {
        needShuffle: false,
        limit,
        cursor,
      })
    )
  }

  async listFeedItems({
    userId,
    cursor,
    limit,
  }: {
    userId?: string
    cursor?: string
    limit: number
  }) {
    const rawFeedItems = await fromRepositoryPromise(async () => {
      if (!userId) {
        return await this.prismaService.feedItem.findMany({
          where: {
            type: {
              not: FeedItemType.ANNOUNCEMENT,
            },
            OR: [
              { post: { status: PostStatus.PUBLISHED } },
              { poll: { status: PollStatus.PUBLISHED } },
            ],
            publishedAt: {
              lte: new Date(),
            },
          },
          orderBy: [
            {
              publishedAt: 'desc',
            },
            {
              id: 'desc',
            },
          ],
          skip: cursor ? 1 : 0,
          cursor: cursor
            ? {
                id: cursor,
              }
            : undefined,
          take: limit,
          include: this.constructFeedItemInclude(userId),
        })
      }

      const existingFeedItemScore = await this.prismaService.feedItemScore.findFirst({
        where: { userId, expiresAt: { gt: new Date() } },
        select: { feedItemId: true },
      })

      if (!existingFeedItemScore) {
        // Two concurrent requests can both see no unexpired score and both
        // start regenerating: an advisory lock keyed on the user serializes
        // them so we don't run the heavy candidate query twice and collide
        // on the (userId, feedItemId) primary key in `createMany` below.
        await this.prismaService.$transaction(
          async (tx) => {
            // pg_advisory_xact_lock returns `void`, which $queryRaw cannot
            // deserialize — $executeRaw runs the statement without reading rows.
            await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${userId}))`

            const existingFeedItemScoreInTx = await tx.feedItemScore.findFirst({
              where: { userId, expiresAt: { gt: new Date() } },
              select: { feedItemId: true },
            })

            if (existingFeedItemScoreInTx) return

            const candidateFeedItem = await tx.$queryRawTyped(get_candidate_feed_item(userId))

            const candidateFeedItemIds = R.pipe(
              candidateFeedItem,
              R.filter((item) => item.feed_item_id !== null && item.score !== null),
              R.map((item) => ({
                feedItemId: item.feed_item_id!,
                score: item.score!,
                expiresAt: dayjs().add(10, 'minutes').toDate(),
              }))
            )

            await tx.user.update({
              where: { id: userId },
              data: {
                feedItemScores: { deleteMany: {}, createMany: { data: candidateFeedItemIds } },
              },
            })
          },
          { timeout: 30_000 }
        )

        this.maybePruneExpiredFeedItemScores()
      }

      // Fetch only the page's feedItemIds first so Prisma's lateral includes
      // only run on `limit` rows rather than all scored candidates before LIMIT.
      const feedItemScores = await this.prismaService.feedItemScore.findMany({
        where: {
          userId,
          expiresAt: { gt: new Date() },
          feedItem: {
            publishedAt: {
              lte: new Date(),
            },
            OR: [
              { post: { status: PostStatus.PUBLISHED } },
              { poll: { status: PollStatus.PUBLISHED } },
              {
                announcement: { status: AnnouncementStatus.PUBLISHED },
              },
            ],
          },
        },
        select: {
          feedItemId: true,
        },
        orderBy: [
          {
            score: 'desc',
          },
          {
            userId: 'desc',
          },
          {
            feedItemId: 'desc',
          },
        ],
        take: limit,
        skip: cursor ? 1 : 0,
        cursor: cursor
          ? {
              userId_feedItemId: {
                userId,
                feedItemId: cursor,
              },
            }
          : undefined,
      })

      if (feedItemScores.length === 0) return []

      const feedItemIds = feedItemScores.map((item) => item.feedItemId)
      const hydratedFeedItems = await this.prismaService.feedItem.findMany({
        where: {
          id: {
            in: feedItemIds,
          },
        },
        include: this.constructFeedItemInclude(userId),
      })

      const feedItemById = new Map(hydratedFeedItems.map((item) => [item.id, item]))
      return feedItemIds.flatMap((id) => {
        const item = feedItemById.get(id)
        return item ? [item] : []
      })
    })

    if (rawFeedItems.isErr()) return err(rawFeedItems.error)

    const feedItems = rawFeedItems.value.map((item) => this.transformToFeedItem(item))
    const feedItemErr = feedItems.find((item) => item.isErr())

    if (feedItemErr) {
      return err(feedItemErr.error)
    }

    const transformedFeedItems = feedItems.map(
      (feedItem) => (feedItem as Ok<FeedItem, never>).value
    )

    return ok(
      this.constructResultWithMeta(transformedFeedItems, {
        needShuffle: true,
        limit,
        cursor,
      })
    )
  }

  async listFeedItemsByAuthorId(
    authorId: string,
    userId: string | undefined,
    query: { cursor?: string; limit: number }
  ) {
    const rawFeedItems = await fromRepositoryPromise(async () => {
      await this.prismaService.user.findUniqueOrThrow({
        where: { id: authorId },
        select: { id: true },
      })

      return await this.prismaService.feedItem.findMany({
        orderBy: [
          {
            publishedAt: 'desc',
          },
          {
            id: 'desc',
          },
        ],
        skip: query.cursor ? 1 : 0,
        take: query.limit,
        cursor: query.cursor ? { id: query.cursor } : undefined,
        where: {
          authorId: authorId,
          publishedAt: {
            lte: new Date(),
          },
          type: {
            not: FeedItemType.ANNOUNCEMENT,
          },
          OR: [
            { post: { status: PostStatus.PUBLISHED } },
            { poll: { status: PollStatus.PUBLISHED } },
          ],
        },
        include: this.constructFeedItemInclude(userId),
      })
    })

    if (rawFeedItems.isErr()) return err(rawFeedItems.error)

    const feedItems = rawFeedItems.value.map((item) => this.transformToFeedItem(item))
    const feedItemErr = feedItems.find((item) => item.isErr())

    if (feedItemErr) {
      return err(feedItemErr.error)
    }

    const transformedFeedItems = feedItems.map(
      (feedItem) => (feedItem as Ok<FeedItem, never>).value
    )

    return ok(
      this.constructResultWithMeta(transformedFeedItems, {
        needShuffle: false,
        limit: query.limit,
        cursor: query.cursor,
      })
    )
  }

  async getFeedItemById(feedItemId: string, userId?: string) {
    const rawFeedItem = await fromRepositoryPromise(
      this.prismaService.feedItem.findUniqueOrThrow({
        where: {
          id: feedItemId,
          publishedAt: {
            lte: new Date(),
          },
          OR: [
            { post: { status: PostStatus.PUBLISHED } },
            { poll: { status: PollStatus.PUBLISHED } },
            {
              announcement: { status: AnnouncementStatus.PUBLISHED },
            },
          ],
        },
        include: this.constructFeedItemInclude(userId),
      })
    )
    if (rawFeedItem.isErr()) return err(rawFeedItem.error)

    return this.transformToFeedItem(rawFeedItem.value)
  }

  async listFollowingFeedItems(
    userId: string,
    {
      cursor,
      limit,
    }: {
      cursor?: string
      limit: number
    }
  ) {
    const rawFeedItems = await fromRepositoryPromise(async () => {
      // Both branches of the following feed require at least one followed topic.
      // Resolve candidate feed item IDs from the small follow/topic tables first
      // so Postgres does not scan every FeedItem backwards on empty matches.
      const [followedTopics, followedUsers] = await Promise.all([
        this.prismaService.userFollowsTopic.findMany({
          where: { userId },
          select: { topicId: true },
        }),
        this.prismaService.userFollowsUser.findMany({
          where: { followerId: userId },
          select: { followingId: true },
        }),
      ])

      const followedTopicIds = followedTopics.map((item) => item.topicId)
      if (followedTopicIds.length === 0) return []

      const followedAuthorIds = followedUsers.map((item) => item.followingId)

      const [topicHashTags, topicPolls] = await Promise.all([
        followedAuthorIds.length > 0
          ? this.prismaService.hashTagInTopic.findMany({
              where: {
                topicId: {
                  in: followedTopicIds,
                },
              },
              select: {
                hashTagId: true,
              },
              distinct: ['hashTagId'],
            })
          : Promise.resolve([]),
        this.prismaService.pollTopic.findMany({
          where: {
            topicId: {
              in: followedTopicIds,
            },
            poll: {
              status: PollStatus.PUBLISHED,
            },
          },
          select: {
            pollId: true,
          },
          distinct: ['pollId'],
        }),
      ])

      const matchingPosts =
        topicHashTags.length > 0
          ? await this.prismaService.postHashTag.findMany({
              where: {
                hashTagId: {
                  in: topicHashTags.map((item) => item.hashTagId),
                },
                post: {
                  status: PostStatus.PUBLISHED,
                  feedItem: {
                    authorId: {
                      in: followedAuthorIds,
                    },
                  },
                },
              },
              select: {
                postId: true,
              },
              distinct: ['postId'],
            })
          : []

      const candidateIds = R.unique([
        ...matchingPosts.map((item) => item.postId),
        ...topicPolls.map((item) => item.pollId),
      ])

      if (candidateIds.length === 0) return []

      return await this.prismaService.feedItem.findMany({
        take: limit,
        skip: cursor ? 1 : 0,
        cursor: cursor
          ? {
              id: cursor,
            }
          : undefined,
        orderBy: [
          {
            publishedAt: 'desc',
          },
          {
            id: 'desc',
          },
        ],
        include: this.constructFeedItemInclude(userId),
        where: {
          id: {
            in: candidateIds,
          },
          publishedAt: {
            lte: new Date(),
          },
        },
      })
    })

    if (rawFeedItems.isErr()) return err(rawFeedItems.error)

    const feedItems = rawFeedItems.value.map((item) => this.transformToFeedItem(item))
    const feedItemErr = feedItems.find((item) => item.isErr())

    if (feedItemErr) {
      return err(feedItemErr.error)
    }

    const transformedFeedItems = feedItems.map(
      (feedItem) => (feedItem as Ok<FeedItem, never>).value
    )

    return ok(
      this.constructResultWithMeta(transformedFeedItems, {
        needShuffle: false,
        limit,
        cursor,
      })
    )
  }

  async getFeedItemReactionByUserId({
    feedItemId,
    userId,
  }: {
    feedItemId: string
    userId: string
  }) {
    return await fromRepositoryPromise(async () => {
      await this.ensureFeedItemExists(feedItemId)

      return await this.prismaService.feedItemReaction.findUnique({
        where: {
          userId_feedItemId: {
            userId,
            feedItemId,
          },
        },
        select: {
          type: true,
        },
      })
    })
  }

  async upsertFeedItemReaction({
    feedItemId,
    userId,
    type,
    content,
  }: {
    feedItemId: string
    userId: string
    type: FeedItemReactionType
    content?: string
  }) {
    return await fromRepositoryPromise(
      this.prismaService.$transaction(async (tx) => {
        await this.ensureFeedItemExists(feedItemId, tx)

        const existingFeedItemReaction = await tx.feedItemReaction.findUnique({
          where: {
            userId_feedItemId: {
              userId,
              feedItemId,
            },
          },
          select: {
            userId: true,
            feedItemId: true,
            type: true,
          },
        })

        if (existingFeedItemReaction?.type === type) {
          return { ...existingFeedItemReaction, comment: null }
        }

        const reaction = await tx.feedItemReaction.upsert({
          where: {
            userId_feedItemId: {
              userId,
              feedItemId,
            },
          },
          update: {
            type,
          },
          create: {
            feedItemId,
            userId,
            type,
          },
          select: {
            userId: true,
            feedItemId: true,
            type: true,
          },
        })

        await tx.feedItemReactionLog.create({
          data: {
            feedItemId,
            userId,
            type,
          },
        })

        await tx.feedItemReactionCount.upsert({
          where: { feedItemId_type: { feedItemId, type } },
          update: { count: { increment: 1 } },
          create: { feedItemId, type, count: 1 },
        })

        if (existingFeedItemReaction) {
          await tx.feedItemReactionCount.upsert({
            where: { feedItemId_type: { feedItemId, type: existingFeedItemReaction.type } },
            update: { count: { decrement: 1 } },
            create: { feedItemId, type: existingFeedItemReaction.type, count: 0 },
          })
        }

        if (type === FeedItemReactionType.DOWN_VOTE && content) {
          const comment = await tx.feedItemComment.create({
            data: {
              feedItemId,
              userId,
              content,
              isPrivate: true, // Assuming downvotes are private comments
              commentLogs: {
                create: {
                  userId,
                  action: FeedItemCommentAction.CREATE,
                  feedItemId,
                  content,
                  isPrivate: true,
                },
              },
            },
            select: {
              id: true,
              content: true,
              createdAt: true,
              isPrivate: true,
              user: {
                select: {
                  id: true,
                  name: true,
                  profileImagePath: true,
                },
              },
            },
          })

          return { ...reaction, comment }
        }

        return { reaction, comment: null }
      })
    )
  }

  async deleteFeedItemReaction({ feedItemId, userId }: { feedItemId: string; userId: string }) {
    return await fromRepositoryPromise(
      this.prismaService.$transaction(async (tx) => {
        await this.ensureFeedItemExists(feedItemId, tx)

        const reaction = await tx.feedItemReaction.delete({
          where: {
            userId_feedItemId: {
              userId,
              feedItemId,
            },
          },
        })

        await tx.feedItemReactionLog.create({
          data: {
            feedItemId,
            userId,
            type: FeedItemReactionLogType.REMOVE_VOTE,
          },
        })

        await tx.feedItemReactionCount.upsert({
          where: { feedItemId_type: { feedItemId, type: reaction.type } },
          update: { count: { decrement: 1 } },
          create: { feedItemId, type: reaction.type, count: 0 },
        })
      })
    )
  }

  async getFeedItemComments(
    feedItemId: string,
    query: { userId?: string; cursor?: string; limit: number }
  ) {
    return await fromRepositoryPromise(
      this.prismaService.feedItemComment.findMany({
        take: query.limit,
        skip: query.cursor ? 1 : 0,
        cursor: query.cursor
          ? {
              id: query.cursor,
            }
          : undefined,
        orderBy: [
          {
            createdAt: 'desc',
          },
          {
            id: 'desc',
          },
        ],
        where: {
          feedItemId,
          feedItem: {
            publishedAt: {
              lte: new Date(),
            },
            OR: [
              { post: { status: PostStatus.PUBLISHED } },
              { poll: { status: PollStatus.PUBLISHED } },
              {
                announcement: { status: AnnouncementStatus.PUBLISHED },
              },
            ],
          },
          OR: [{ isPrivate: false }, { userId: query.userId }],
        },
        select: {
          id: true,
          createdAt: true,
          user: {
            select: {
              id: true,
              name: true,
              profileImagePath: true,
              address: {
                select: {
                  province: true,
                  district: true,
                },
              },
            },
          },
          content: true,
          isPrivate: true,
        },
      })
    )
  }

  async createFeedItemComment({
    feedItemId,
    userId,
    content,
    isPrivate,
  }: {
    feedItemId: string
    userId: string
    content: string
    isPrivate: boolean
  }) {
    const result = await fromRepositoryPromise(
      this.prismaService.$transaction(async (tx) => {
        await this.ensureFeedItemExists(feedItemId, tx)

        return await Promise.all([
          tx.feedItemComment.create({
            data: {
              feedItemId,
              userId,
              content,
              isPrivate,
              commentLogs: {
                create: {
                  userId,
                  action: FeedItemCommentAction.CREATE,
                  feedItemId,
                  content,
                  isPrivate,
                },
              },
            },
            select: {
              id: true,
              content: true,
              isPrivate: true,
              createdAt: true,
              user: {
                select: {
                  id: true,
                  name: true,
                  profileImagePath: true,
                },
              },
            },
          }),
          tx.feedItem.update({
            where: { id: feedItemId },
            data: {
              numberOfComments: { increment: 1 },
            },
          }),
        ])
      })
    )

    if (result.isErr()) {
      return err(result.error)
    }

    return ok(result.value[0])
  }

  async updateFeedItemComment({
    feedItemId,
    commentId,
    userId,
    content,
  }: {
    feedItemId: string
    commentId: string
    userId: string
    content: string
  }) {
    return await fromRepositoryPromise(
      this.prismaService.$transaction(async (tx) => {
        await this.ensureFeedItemExists(feedItemId, tx)

        return await tx.feedItemComment.update({
          where: {
            id: commentId,
            feedItemId,
            userId,
          },
          data: {
            content,
            commentLogs: {
              create: {
                userId,
                action: FeedItemCommentAction.UPDATE,
                feedItemId,
                content,
              },
            },
          },
        })
      })
    )
  }

  async deleteFeedItemComment({
    commentId,
    userId,
    feedItemId,
  }: {
    commentId: string
    userId: string
    feedItemId: string
  }) {
    return await fromRepositoryPromise(
      this.prismaService.$transaction(async (tx) => {
        await this.ensureFeedItemExists(feedItemId, tx)

        const feedItemComment = await tx.feedItemComment.delete({
          where: {
            id: commentId,
            userId,
            feedItem: {
              id: feedItemId,
            },
          },
        })

        await tx.feedItem.update({
          where: { id: feedItemId },
          data: {
            numberOfComments: { decrement: !feedItemComment.isPrivate ? 1 : 0 },
            commentLogs: {
              create: {
                userId,
                action: FeedItemCommentAction.DELETE,
              },
            },
          },
        })
      })
    )
  }

  async checkTopicExists(topicId: string) {
    return await fromRepositoryPromise(
      this.prismaService.topic.findUniqueOrThrow({
        where: { id: topicId, status: TopicStatus.PUBLISHED },
      })
    )
  }

  async checkHashTagExists(hashTagId: string) {
    return await fromRepositoryPromise(
      this.prismaService.hashTag.findUniqueOrThrow({
        where: { id: hashTagId, status: HashTagStatus.PUBLISHED },
      })
    )
  }
}

export const FeedRepositoryPlugin = new Elysia({ name: 'FeedRepository' })
  .use([PrismaServicePlugin, FileServicePlugin, FileServerServicePlugin])
  .decorate(({ prismaService, fileService, fileServerService }) => ({
    feedRepository: new FeedRepository(prismaService, fileService, fileServerService),
  }))
