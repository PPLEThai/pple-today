import type { PrismaService } from '@pple-today/api-common/services'
import { describe, expect, test, vi } from 'vitest'

import { GLOBAL_FEED_PAGE_SIZE, GLOBAL_FEED_WINDOW_DAYS, GlobalFeedDataset } from './global-feed'

const fileServerService = {
  getFileEndpointUrl: (path: string) => `https://api.example.org/files/${path}`,
}

const post = (id: string, overrides: Record<string, unknown> = {}) => ({
  id,
  type: 'POST',
  publishedAt: new Date('2026-11-30T03:00:00.000Z'),
  numberOfComments: 3,
  author: { id: 'author-1', name: 'พรรคประชาชน', profileImagePath: 'profile/a.png' },
  reactionCounts: [
    { type: 'UP_VOTE', count: 10 },
    { type: 'DOWN_VOTE', count: 1 },
  ],
  post: {
    status: 'PUBLISHED',
    content: 'สวัสดี',
    hashTags: [{ hashTag: { id: 'h1', name: '#ทดสอบ' } }],
    attachments: [
      { type: 'IMAGE', attachmentPath: 'post/1.jpg', thumbnailPath: null, width: 10, height: null },
    ],
  },
  poll: null,
  ...overrides,
})

const poll = (id: string) => ({
  id,
  type: 'POLL',
  publishedAt: new Date('2026-11-29T00:00:00.000Z'),
  numberOfComments: 0,
  author: { id: 'author-2', name: 'ผู้เขียน', profileImagePath: null },
  reactionCounts: [],
  post: null,
  poll: {
    status: 'PUBLISHED',
    title: 'โพล',
    type: 'SINGLE_CHOICE',
    endAt: new Date('2026-12-15T00:00:00.000Z'),
    totalVotes: 5,
    options: [{ id: 'o1', title: 'ก', votes: 5 }],
  },
})

const makeDataset = (rows: unknown[]) => {
  const findMany = vi.fn().mockResolvedValue(rows)
  const prisma = { feedItem: { findMany } } as unknown as PrismaService
  return { dataset: new GlobalFeedDataset(prisma, fileServerService), findMany }
}

describe('GlobalFeedDataset', () => {
  test('maps a post and a poll to Dataset objects', async () => {
    const { dataset } = makeDataset([post('a'), poll('b')])
    const page = (await dataset.page(null))._unsafeUnwrap()

    expect(page.next).toBeNull()
    expect(page.objects).toEqual([
      {
        id: 'a',
        type: 'POST',
        publishedAt: '2026-11-30T03:00:00.000Z',
        authorId: 'author-1',
        authorName: 'พรรคประชาชน',
        authorProfileImage: 'https://api.example.org/files/profile/a.png',
        commentCount: 3,
        upVotes: 10,
        downVotes: 1,
        content: 'สวัสดี',
        hashTags: [{ id: 'h1', name: '#ทดสอบ' }],
        attachments: [
          {
            type: 'IMAGE',
            url: 'https://api.example.org/files/post/1.jpg',
            thumbnailUrl: null,
            width: 10,
            height: null,
          },
        ],
        poll: null,
      },
      {
        id: 'b',
        type: 'POLL',
        publishedAt: '2026-11-29T00:00:00.000Z',
        authorId: 'author-2',
        authorName: 'ผู้เขียน',
        authorProfileImage: null,
        commentCount: 0,
        upVotes: 0,
        downVotes: 0,
        content: null,
        hashTags: [],
        attachments: [],
        poll: {
          title: 'โพล',
          type: 'SINGLE_CHOICE',
          endAt: '2026-12-15T00:00:00.000Z',
          totalVotes: 5,
          options: [{ id: 'o1', title: 'ก', votes: 5 }],
        },
      },
    ])
  })

  test('pages by id after the cursor, within the window, and never by offset', async () => {
    const { dataset, findMany } = makeDataset([])
    const now = new Date('2026-12-04T00:00:00.000Z')
    await dataset.page('cursor-id', now)

    const args = findMany.mock.calls[0][0]
    expect(args.orderBy).toEqual({ id: 'asc' })
    expect(args.take).toBe(GLOBAL_FEED_PAGE_SIZE)
    expect(args.skip).toBeUndefined()
    expect(args.where.id).toEqual({ gt: 'cursor-id' })
    expect(args.where.type).toEqual({ in: ['POST', 'POLL'] })
    expect(args.where.publishedAt.lte).toEqual(now)
    expect(args.where.publishedAt.gte).toEqual(
      new Date(now.getTime() - GLOBAL_FEED_WINDOW_DAYS * 24 * 60 * 60 * 1000)
    )
  })

  test('gives the last id as next on a full page, even if a row is left out', async () => {
    const rows = Array.from({ length: GLOBAL_FEED_PAGE_SIZE }, (_, index) =>
      post(`id-${String(index).padStart(4, '0')}`)
    )
    rows[rows.length - 1] = post('id-last', { post: { ...rows[0].post, status: 'DRAFT' } })
    const { dataset } = makeDataset(rows)
    const page = (await dataset.page(null))._unsafeUnwrap()

    expect(page.objects).toHaveLength(GLOBAL_FEED_PAGE_SIZE - 1)
    expect(page.next).toBe('id-last')
  })

  test('fails the page when the database fails', async () => {
    const findMany = vi.fn().mockRejectedValue(new Error('down'))
    const dataset = new GlobalFeedDataset(
      { feedItem: { findMany } } as unknown as PrismaService,
      fileServerService
    )
    expect((await dataset.page(null)).isErr()).toBe(true)
  })
})
