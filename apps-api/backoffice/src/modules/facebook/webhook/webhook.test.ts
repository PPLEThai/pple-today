import * as crypto from 'node:crypto'

import Elysia from 'elysia'
import { ok } from 'neverthrow'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { FacebookWebhookService } from './services'

// services.ts also exports an Elysia plugin, and its dependencies that boot the config graph.
vi.mock('./repository', async () => ({
  FacebookWebhookRepositoryPlugin: new (await import('elysia')).default({
    name: 'WebhookRepoStub',
  }),
}))
vi.mock('../repository', async () => ({
  FacebookRepositoryPlugin: new (await import('elysia')).default({ name: 'FacebookRepoStub' }),
}))
vi.mock('../../../plugins/config', async () => ({
  ConfigServicePlugin: new (await import('elysia')).default({ name: 'ConfigStub' }).decorate(
    'configService',
    { get: (key: string) => (key === 'FACEBOOK_APP_SECRET' ? 'test-app-secret' : 'verify') }
  ),
}))
vi.mock('../../../plugins/log', async () => {
  const { default: Elysia } = await import('elysia')
  const noop = () => {}
  return {
    ElysiaLoggerPlugin: () =>
      new Elysia({ name: 'LoggerStub' }).decorate('loggerService', {
        info: noop,
        warn: noop,
        error: noop,
        debug: noop,
      }),
  }
})

const APP_SECRET = 'test-app-secret'
const PAGE_ID = '1234567890'

const logger = () => ({ info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() })

const statusAdd = (postId: string) => ({
  field: 'feed',
  value: {
    item: 'status',
    verb: 'add',
    post_id: postId,
    published: 1,
    created_time: 1765500000,
    message: 'hello',
    from: { id: PAGE_ID, name: 'Page' },
  },
})

const reaction = {
  field: 'feed',
  value: {
    item: 'reaction',
    verb: 'add',
    post_id: `${PAGE_ID}_1`,
    parent_id: `${PAGE_ID}_1`,
    reaction_type: 'like',
    created_time: 1765500000,
    from: { id: '42' },
  },
}

const album = { field: 'feed', value: { item: 'album', verb: 'add', album_id: '9' } }

const makeService = (log = logger()) => {
  const service = new FacebookWebhookService(
    { appSecret: APP_SECRET, verifyToken: 'verify' },
    {} as any,
    {} as any,
    log as any
  )
  const enqueue = vi.spyOn(service as any, 'enqueuePostFetching').mockImplementation(() => ok())
  return { service, enqueue, log }
}

const makeApp = async () => {
  const enqueue = vi
    .spyOn(FacebookWebhookService.prototype as any, 'enqueuePostFetching')
    .mockImplementation(() => ok())
  const { FacebookWebhookController } = await import('./index')
  return { app: new Elysia().use(FacebookWebhookController), enqueue }
}

const post = (
  app: Elysia,
  payload: unknown,
  secret = APP_SECRET,
  contentType = 'application/json'
) => {
  const raw = JSON.stringify(payload)
  const signature = crypto.createHmac('sha256', secret).update(raw).digest('hex')
  return app.handle(
    new Request('http://localhost/webhook/', {
      method: 'POST',
      headers: { 'content-type': contentType, 'x-hub-signature-256': `sha256=${signature}` },
      body: raw,
    })
  )
}

describe('Facebook webhook', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  test('handles every supported change and skips unsupported ones', async () => {
    const { service, enqueue } = makeService()

    await service.handleFacebookWebhook({
      object: 'page',
      entry: [
        { id: PAGE_ID, time: 1, changes: [statusAdd(`${PAGE_ID}_1`), reaction, album] },
        { id: PAGE_ID, time: 1, changes: [statusAdd(`${PAGE_ID}_2`)] },
      ],
    })

    expect(enqueue).toHaveBeenCalledTimes(2)
    expect(enqueue.mock.calls.map(([body]) => (body as any).post_id)).toEqual([
      `${PAGE_ID}_1`,
      `${PAGE_ID}_2`,
    ])
  })

  test('logs each unsupported change shape only once', async () => {
    const { service, log } = makeService()
    const body = { object: 'page', entry: [{ id: PAGE_ID, time: 1, changes: [reaction, album] }] }

    await service.handleFacebookWebhook(body)
    await service.handleFacebookWebhook(body)

    expect(log.info).toHaveBeenCalledTimes(2)
  })

  test('answers 200 for a signed delivery with unsupported changes', async () => {
    const { app, enqueue } = await makeApp()

    const res = await post(app as any, {
      object: 'page',
      entry: [{ id: PAGE_ID, time: 1, changes: [reaction, statusAdd(`${PAGE_ID}_1`)] }],
    })

    expect(res.status).toBe(200)
    expect(enqueue).toHaveBeenCalledTimes(1)
  })

  test('answers 200 for a signed delivery with an unexpected envelope', async () => {
    const { app } = await makeApp()

    const res = await post(app as any, { object: 'page', entry: 'nope' })

    expect(res.status).toBe(200)
  })

  test('accepts a JSON content type with a charset', async () => {
    const { app, enqueue } = await makeApp()

    const res = await post(
      app as any,
      { object: 'page', entry: [{ id: PAGE_ID, time: 1, changes: [statusAdd(`${PAGE_ID}_1`)] }] },
      APP_SECRET,
      'application/json; charset=utf-8'
    )

    expect(res.status).toBe(200)
    expect(enqueue).toHaveBeenCalledTimes(1)
  })

  test('still rejects an invalid signature', async () => {
    const { app, enqueue } = await makeApp()

    const res = await post(app as any, { object: 'page', entry: [] }, 'wrong-secret')

    expect(res.status).toBeGreaterThanOrEqual(400)
    expect(enqueue).not.toHaveBeenCalled()
  })
})
