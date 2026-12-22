import { Writable } from 'node:stream'

import Elysia, { t } from 'elysia'
import { beforeEach, describe, expect, it } from 'vitest'

import { GlobalExceptionPlugin } from './global-exception'
import { loggerBuilder } from './logger'

const SECRET = 'opaque-secret-value'

const lines: string[] = []
const stream = new Writable({
  write(chunk, _encoding, callback) {
    lines.push(chunk.toString())
    callback()
  },
})

const app = new Elysia()
  .use([
    loggerBuilder({ name: 'Test Logger', stream } as Parameters<typeof loggerBuilder>[0]).into(),
    GlobalExceptionPlugin,
  ])
  .get('/facebook/token/callback', ({ query }) => query.code, {
    query: t.Object({ code: t.String(), redirectUri: t.String({ format: 'uri' }) }),
  })
  .get(
    '/facebook/token/pages',
    ({ query, status }) => {
      // The handler must still see the real value after the logger ran.
      throw status(500, {
        error: { code: 'FACEBOOK_API_ERROR', message: query.facebookToken.length },
      })
    },
    { query: t.Object({ facebookToken: t.String() }) }
  )
  .get('/facebook/webhook', () => {
    throw new Error('boom')
  })
  .post('/facebook/linked-page', () => 'ok', {
    body: t.Object({ facebookPageId: t.String(), facebookPageAccessToken: t.String() }),
  })

const request = async (path: string, init?: RequestInit) => {
  const response = await app.handle(new Request(`http://localhost${path}`, init))
  await expect.poll(() => lines.length).toBeGreaterThan(0)
  // onError and onAfterResponse log separately; give the second one time to run.
  await new Promise((resolve) => setTimeout(resolve, 20))
  return { response, log: lines.join('') }
}

describe('request logger', () => {
  beforeEach(() => {
    lines.length = 0
  })

  it('redacts an OAuth code but keeps the other query params', async () => {
    const { response, log } = await request(
      `/facebook/token/callback?code=${SECRET}&redirectUri=https://example.com`
    )

    expect(await response.text()).toBe(SECRET)
    expect(log).not.toContain(SECRET)
    expect(log).toContain('https://example.com')
  })

  it('redacts the input quoted by a query validation error', async () => {
    const { response, log } = await request(
      `/facebook/token/callback?code=${SECRET}&redirectUri=not-a-uri`
    )

    expect(response.status).toBe(422)
    expect(log).toContain('VALIDATION')
    expect(log).not.toContain(SECRET)
  })

  it('redacts a token in the query and the original url of a failed request', async () => {
    const { log } = await request(`/facebook/token/pages?facebookToken=${SECRET}`)

    expect(log).toContain('/facebook/token/pages?facebookToken=[REDACTED]')
    expect(log).not.toContain(SECRET)
  })

  it('redacts the webhook verify token', async () => {
    const { log } = await request(
      `/facebook/webhook?hub.mode=subscribe&hub.verify_token=${SECRET}&hub.challenge=1`
    )

    expect(log).toContain('hub.verify_token=[REDACTED]&hub.challenge=1')
    expect(log).not.toContain(SECRET)
  })

  it('redacts the token quoted by a body validation error', async () => {
    const { response, log } = await request('/facebook/linked-page', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ facebookPageAccessToken: SECRET }),
    })

    expect(response.status).toBe(422)
    expect(log).toContain('VALIDATION')
    expect(log).not.toContain(SECRET)
  })
})
