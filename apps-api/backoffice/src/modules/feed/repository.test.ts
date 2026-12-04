import type { FileService, PrismaService } from '@pple-today/api-common/services'
import { describe, expect, test, vi } from 'vitest'

import { FeedRepository } from './repository'

import type { FileServerService } from '../files/services'

// The repository file also exports an Elysia plugin that boots the config graph.
vi.mock('../../plugins/prisma', async () => ({
  PrismaServicePlugin: new (await import('elysia')).default({ name: 'PrismaServiceStub' }),
}))
vi.mock('../../plugins/file', async () => ({
  FileServicePlugin: new (await import('elysia')).default({ name: 'FileServiceStub' }),
}))
vi.mock('../files/services', async () => ({
  FileServerServicePlugin: new (await import('elysia')).default({ name: 'FileServerServiceStub' }),
}))

const fileService = {} as unknown as FileService
const fileServerService = {
  getFileEndpointUrl: (path: string) => `https://api.example.org/files/${path}`,
} as unknown as FileServerService

const makeRawPostFeedItem = (id: string) => ({
  id,
  type: 'POST',
  publishedAt: new Date('2026-12-01T00:00:00.000Z'),
  numberOfComments: 2,
  reactions: [],
  reactionCounts: [{ type: 'UP_VOTE', count: 5 }],
  author: {
    id: 'author-1',
    name: 'Author 1',
    profileImagePath: null,
    address: null,
  },
  announcement: null,
  poll: null,
  post: {
    feedItemId: id,
    status: 'PUBLISHED',
    content: `Post ${id}`,
    hashTags: [{ hashTag: { id: 'ht-1', name: '#test' } }],
    attachments: [],
  },
})

describe('FeedRepository query optimizations', () => {
  describe('listFeedItems (logged-in two-step hydration)', () => {
    test('selects only feedItemId from feedItemScore, hydrates via feedItem.findMany, and preserves score order for next cursor', async () => {
      const feedItemScoreFindFirst = vi.fn().mockResolvedValue({ feedItemId: 'fi-1' })
      const feedItemScoreFindMany = vi
        .fn()
        .mockResolvedValue([{ feedItemId: 'fi-2' }, { feedItemId: 'fi-1' }])
      // Intentionally return hydrated items out of score order to verify re-ordering
      const feedItemFindMany = vi
        .fn()
        .mockResolvedValue([makeRawPostFeedItem('fi-1'), makeRawPostFeedItem('fi-2')])

      const prisma = {
        feedItemScore: {
          findFirst: feedItemScoreFindFirst,
          findMany: feedItemScoreFindMany,
        },
        feedItem: {
          findMany: feedItemFindMany,
        },
      } as unknown as PrismaService

      const repo = new FeedRepository(prisma, fileService, fileServerService)
      const result = (await repo.listFeedItems({ userId: 'user-1', limit: 2 }))._unsafeUnwrap()

      expect(feedItemScoreFindMany).toHaveBeenCalledTimes(1)
      expect(feedItemScoreFindMany.mock.calls[0][0].select).toEqual({ feedItemId: true })

      expect(feedItemFindMany).toHaveBeenCalledTimes(1)
      expect(feedItemFindMany.mock.calls[0][0].where).toEqual({
        id: { in: ['fi-2', 'fi-1'] },
      })

      // `meta.cursor.next` must be the last item in score order (`fi-1`), even
      // though `items` are shuffled and `feedItem.findMany` returned them reversed.
      expect(result.meta.cursor.next).toBe('fi-1')
      expect(result.items.map((item) => item.id).sort()).toEqual(['fi-1', 'fi-2'])
    })

    test('short-circuits hydration when feedItemScore returns no rows', async () => {
      const feedItemScoreFindFirst = vi.fn().mockResolvedValue({ feedItemId: 'fi-1' })
      const feedItemScoreFindMany = vi.fn().mockResolvedValue([])
      const feedItemFindMany = vi.fn()

      const prisma = {
        feedItemScore: {
          findFirst: feedItemScoreFindFirst,
          findMany: feedItemScoreFindMany,
        },
        feedItem: {
          findMany: feedItemFindMany,
        },
      } as unknown as PrismaService

      const repo = new FeedRepository(prisma, fileService, fileServerService)
      const result = (await repo.listFeedItems({ userId: 'user-1', limit: 10 }))._unsafeUnwrap()

      expect(result.items).toEqual([])
      expect(result.meta.cursor.next).toBeNull()
      expect(feedItemFindMany).not.toHaveBeenCalled()
    })

    test('triggers throttled expired-score prune after score regeneration', async () => {
      const executeRaw = vi.fn().mockResolvedValue(100)
      const tx = {
        $executeRaw: vi.fn().mockResolvedValue(0),
        feedItemScore: { findFirst: vi.fn().mockResolvedValue(null) },
        $queryRawTyped: vi.fn().mockResolvedValue([{ feed_item_id: 'fi-1', score: 10 }]),
        user: { update: vi.fn().mockResolvedValue({}) },
      }
      const prisma = {
        $transaction: vi.fn(async (cb: (t: typeof tx) => Promise<void>) => cb(tx)),
        $executeRaw: executeRaw,
        feedItemScore: {
          findFirst: vi.fn().mockResolvedValue(null),
          findMany: vi.fn().mockResolvedValue([{ feedItemId: 'fi-1' }]),
        },
        feedItem: {
          findMany: vi.fn().mockResolvedValue([makeRawPostFeedItem('fi-1')]),
        },
      } as unknown as PrismaService

      const repo = new FeedRepository(prisma, fileService, fileServerService)
      await repo.listFeedItems({ userId: 'user-1', limit: 10 })
      await repo.listFeedItems({ userId: 'user-2', limit: 10 })

      // Prune should run once on first regeneration and be throttled on the second
      expect(executeRaw).toHaveBeenCalledTimes(1)
    })
  })

  describe('listTopicFeedItems (candidate ID pre-resolution)', () => {
    test('short-circuits without scanning FeedItem or PostHashTag when topic has no hashtags or polls', async () => {
      const hashTagInTopicFindMany = vi.fn().mockResolvedValue([])
      const pollTopicFindMany = vi.fn().mockResolvedValue([])
      const postHashTagFindMany = vi.fn()
      const feedItemFindMany = vi.fn()

      const prisma = {
        hashTagInTopic: { findMany: hashTagInTopicFindMany },
        pollTopic: { findMany: pollTopicFindMany },
        postHashTag: { findMany: postHashTagFindMany },
        feedItem: { findMany: feedItemFindMany },
      } as unknown as PrismaService

      const repo = new FeedRepository(prisma, fileService, fileServerService)
      const result = (
        await repo.listTopicFeedItems({ topicId: 'topic-empty', limit: 10 })
      )._unsafeUnwrap()

      expect(result.items).toEqual([])
      expect(result.meta.cursor.next).toBeNull()
      expect(postHashTagFindMany).not.toHaveBeenCalled()
      expect(feedItemFindMany).not.toHaveBeenCalled()
    })

    test('hydrates deduplicated candidate post and poll IDs for a populated topic', async () => {
      const hashTagInTopicFindMany = vi.fn().mockResolvedValue([{ hashTagId: 'ht-1' }])
      const pollTopicFindMany = vi.fn().mockResolvedValue([{ pollId: 'poll-1' }])
      const postHashTagFindMany = vi.fn().mockResolvedValue([{ postId: 'post-1' }])
      const feedItemFindMany = vi.fn().mockResolvedValue([makeRawPostFeedItem('post-1')])

      const prisma = {
        hashTagInTopic: { findMany: hashTagInTopicFindMany },
        pollTopic: { findMany: pollTopicFindMany },
        postHashTag: { findMany: postHashTagFindMany },
        feedItem: { findMany: feedItemFindMany },
      } as unknown as PrismaService

      const repo = new FeedRepository(prisma, fileService, fileServerService)
      const result = (
        await repo.listTopicFeedItems({ topicId: 'topic-1', userId: 'user-1', limit: 10 })
      )._unsafeUnwrap()

      expect(postHashTagFindMany).toHaveBeenCalledTimes(1)
      expect(feedItemFindMany).toHaveBeenCalledTimes(1)
      expect(feedItemFindMany.mock.calls[0][0].where.id).toEqual({
        in: ['post-1', 'poll-1'],
      })
      expect(result.items).toHaveLength(1)
      expect(result.items[0].id).toBe('post-1')
    })
  })

  describe('listFollowingFeedItems (candidate ID pre-resolution)', () => {
    test('short-circuits immediately when user follows no topics', async () => {
      const userFollowsTopicFindMany = vi.fn().mockResolvedValue([])
      const userFollowsUserFindMany = vi.fn().mockResolvedValue([{ followingId: 'author-1' }])
      const hashTagInTopicFindMany = vi.fn()
      const pollTopicFindMany = vi.fn()
      const feedItemFindMany = vi.fn()

      const prisma = {
        userFollowsTopic: { findMany: userFollowsTopicFindMany },
        userFollowsUser: { findMany: userFollowsUserFindMany },
        hashTagInTopic: { findMany: hashTagInTopicFindMany },
        pollTopic: { findMany: pollTopicFindMany },
        feedItem: { findMany: feedItemFindMany },
      } as unknown as PrismaService

      const repo = new FeedRepository(prisma, fileService, fileServerService)
      const result = (await repo.listFollowingFeedItems('user-1', { limit: 10 }))._unsafeUnwrap()

      expect(result.items).toEqual([])
      expect(hashTagInTopicFindMany).not.toHaveBeenCalled()
      expect(pollTopicFindMany).not.toHaveBeenCalled()
      expect(feedItemFindMany).not.toHaveBeenCalled()
    })

    test('resolves polls from followed topics even when user follows no authors', async () => {
      const userFollowsTopicFindMany = vi.fn().mockResolvedValue([{ topicId: 'topic-1' }])
      const userFollowsUserFindMany = vi.fn().mockResolvedValue([])
      const hashTagInTopicFindMany = vi.fn()
      const pollTopicFindMany = vi.fn().mockResolvedValue([{ pollId: 'poll-1' }])
      const postHashTagFindMany = vi.fn()
      const feedItemFindMany = vi.fn().mockResolvedValue([makeRawPostFeedItem('poll-1')])

      const prisma = {
        userFollowsTopic: { findMany: userFollowsTopicFindMany },
        userFollowsUser: { findMany: userFollowsUserFindMany },
        hashTagInTopic: { findMany: hashTagInTopicFindMany },
        pollTopic: { findMany: pollTopicFindMany },
        postHashTag: { findMany: postHashTagFindMany },
        feedItem: { findMany: feedItemFindMany },
      } as unknown as PrismaService

      const repo = new FeedRepository(prisma, fileService, fileServerService)
      const result = (await repo.listFollowingFeedItems('user-1', { limit: 10 }))._unsafeUnwrap()

      expect(hashTagInTopicFindMany).not.toHaveBeenCalled()
      expect(postHashTagFindMany).not.toHaveBeenCalled()
      expect(feedItemFindMany).toHaveBeenCalledTimes(1)
      expect(feedItemFindMany.mock.calls[0][0].where.id).toEqual({ in: ['poll-1'] })
      expect(result.items).toHaveLength(1)
    })
  })
})
