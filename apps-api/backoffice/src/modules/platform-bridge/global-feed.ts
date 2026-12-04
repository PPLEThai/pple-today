import { PrismaService } from '@pple-today/api-common/services'
import { fromRepositoryPromise } from '@pple-today/api-common/utils'
import {
  FeedItemReactionType,
  FeedItemType,
  HashTagStatus,
  PollStatus,
  PostStatus,
  Prisma,
} from '@pple-today/database/prisma'

import type { FileServerService } from '../files/services'

/** How far back the Dataset reaches. A Sweep copies all of it, so it stays bounded. */
export const GLOBAL_FEED_WINDOW_DAYS = 90

/**
 * Objects per Sweep page. The platform allows 1,000 and 4 MB a page; a post's
 * text and attachments are small, so this keeps well under the byte limit.
 */
export const GLOBAL_FEED_PAGE_SIZE = 250

/** One object of the `items` Object Type. Must match the declared schema. */
export interface GlobalFeedObject {
  id: string
  type: 'POST' | 'POLL'
  publishedAt: string
  authorId: string
  authorName: string
  authorProfileImage: string | null
  commentCount: number
  upVotes: number
  downVotes: number
  content: string | null
  hashTags: { id: string; name: string }[]
  attachments: {
    type: string
    url: string
    thumbnailUrl: string | null
    width: number | null
    height: number | null
  }[]
  poll: {
    title: string
    type: string
    endAt: string
    totalVotes: number
    options: { id: string; title: string; votes: number }[]
  } | null
}

const feedItemInclude = {
  author: { select: { id: true, name: true, profileImagePath: true } },
  reactionCounts: { select: { type: true, count: true } },
  post: {
    select: {
      status: true,
      content: true,
      hashTags: {
        where: { hashTag: { status: HashTagStatus.PUBLISHED } },
        select: { hashTag: { select: { id: true, name: true } } },
      },
      attachments: {
        select: {
          type: true,
          attachmentPath: true,
          thumbnailPath: true,
          width: true,
          height: true,
        },
      },
    },
  },
  poll: {
    select: {
      status: true,
      title: true,
      type: true,
      endAt: true,
      totalVotes: true,
      options: { select: { id: true, title: true, votes: true }, orderBy: { id: 'asc' } },
    },
  },
} satisfies Prisma.FeedItemInclude

type RawFeedItem = Prisma.FeedItemGetPayload<{ include: typeof feedItemInclude }>

/**
 * The `global-feed` Dataset: what PPLE Today's feed shows someone who is not
 * signed in (`GET /feed/me` without a user), that is every published post and
 * poll, announcements excluded, within the window. Nothing personal to a
 * viewer is in it: no own reaction, no own poll answer.
 *
 * Pages go by `id`, never by offset, so a row published mid-Sweep cannot
 * appear twice (the platform fails a Sweep on a repeated id). The cursor is the
 * last id of the previous page.
 */
export class GlobalFeedDataset {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly fileServerService: Pick<FileServerService, 'getFileEndpointUrl'>
  ) {}

  async page(cursor: string | null, now: Date = new Date()) {
    const since = new Date(now.getTime() - GLOBAL_FEED_WINDOW_DAYS * 24 * 60 * 60 * 1000)

    const rows = await fromRepositoryPromise(
      this.prismaService.feedItem.findMany({
        where: {
          type: { in: [FeedItemType.POST, FeedItemType.POLL] },
          publishedAt: { gte: since, lte: now },
          OR: [
            { post: { status: PostStatus.PUBLISHED } },
            { poll: { status: PollStatus.PUBLISHED } },
          ],
          ...(cursor ? { id: { gt: cursor } } : {}),
        },
        orderBy: { id: 'asc' },
        take: GLOBAL_FEED_PAGE_SIZE,
        include: feedItemInclude,
      })
    )

    return rows.map((items) => ({
      objects: items.flatMap((item) => {
        const object = this.toObject(item)
        return object ? [object] : []
      }),
      next: items.length === GLOBAL_FEED_PAGE_SIZE ? items[items.length - 1].id : null,
    }))
  }

  toObject(item: RawFeedItem): GlobalFeedObject | null {
    if (!item.publishedAt) return null
    const isPost = item.type === FeedItemType.POST && item.post?.status === PostStatus.PUBLISHED
    const isPoll = item.type === FeedItemType.POLL && item.poll?.status === PollStatus.PUBLISHED
    if (!isPost && !isPoll) return null

    const countOf = (type: FeedItemReactionType) =>
      item.reactionCounts.find((reaction) => reaction.type === type)?.count ?? 0
    const fileUrl = (path: string) => this.fileServerService.getFileEndpointUrl(path)

    return {
      id: item.id,
      type: isPost ? 'POST' : 'POLL',
      publishedAt: item.publishedAt.toISOString(),
      authorId: item.author.id,
      authorName: item.author.name,
      authorProfileImage: item.author.profileImagePath
        ? fileUrl(item.author.profileImagePath)
        : null,
      commentCount: item.numberOfComments,
      upVotes: countOf(FeedItemReactionType.UP_VOTE),
      downVotes: countOf(FeedItemReactionType.DOWN_VOTE),
      content: isPost ? (item.post!.content ?? '') : null,
      hashTags: isPost ? item.post!.hashTags.map(({ hashTag }) => hashTag) : [],
      attachments: isPost
        ? item.post!.attachments.map((attachment) => ({
            type: attachment.type,
            url: fileUrl(attachment.attachmentPath),
            thumbnailUrl: attachment.thumbnailPath ? fileUrl(attachment.thumbnailPath) : null,
            width: attachment.width ?? null,
            height: attachment.height ?? null,
          }))
        : [],
      poll: isPoll
        ? {
            title: item.poll!.title,
            type: item.poll!.type,
            endAt: item.poll!.endAt.toISOString(),
            totalVotes: item.poll!.totalVotes,
            options: item.poll!.options,
          }
        : null,
    }
  }
}
