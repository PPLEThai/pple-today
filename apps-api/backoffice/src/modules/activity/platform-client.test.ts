import { describe, expect, test, vi } from 'vitest'

import { json } from './act-fixtures'
import { PlatformClient } from './platform-client'

const KEY = 'bridge-key-secret'
const TOKEN = 'user-token-secret'

const setup = (
  fetch: typeof globalThis.fetch,
  options: { bridgeKey?: string; timeoutMs?: number } = {}
) => {
  const warn = vi.fn()
  const client = new PlatformClient(
    {
      baseUrl: 'https://services.example/',
      bridgeKey: 'bridgeKey' in options ? options.bridgeKey : KEY,
      fetch,
      timeoutMs: options.timeoutMs,
    },
    { warn }
  )
  return { client, warn }
}

const HOME = { entry: 'act/my-activities', path: '/home', userToken: TOKEN }

describe('PlatformClient', () => {
  test('sends the Bridge Key and the user token, and follows no redirect', async () => {
    const fetch = vi.fn().mockResolvedValue(json({ ok: 1 }))
    const { client, warn } = setup(fetch)

    const result = await client.call({ ...HOME, query: { limit: '50' } })

    expect(result._unsafeUnwrap()).toEqual({ ok: 1 })
    expect(fetch).toHaveBeenCalledWith(
      'https://services.example/act/my-activities/home?limit=50',
      expect.objectContaining({
        method: 'GET',
        redirect: 'manual',
        headers: { authorization: `Bearer ${KEY}`, 'x-pple-user-token': TOKEN },
      })
    )
    expect(warn).not.toHaveBeenCalled()
  })

  test('sends no user token without one', async () => {
    const fetch = vi.fn().mockResolvedValue(json({}))
    const { client } = setup(fetch)

    await client.call({ entry: 'act/events', path: '/upcoming' })

    expect(fetch.mock.calls[0][1].headers).toEqual({ authorization: `Bearer ${KEY}` })
  })

  test.each([undefined, ''])('asks nothing without a Bridge Key (%j)', async (bridgeKey) => {
    const fetch = vi.fn()
    const { client } = setup(fetch, { bridgeKey })

    const result = await client.call(HOME)

    expect(result._unsafeUnwrapErr()).toEqual({ kind: 'not_configured' })
    expect(fetch).not.toHaveBeenCalled()
  })

  test.each([
    [401, 'invalid_app_key'],
    [401, 'user_token_invalid'],
    [403, 'not_granted'],
    [404, 'not_listed'],
    [504, 'provider_timeout'],
  ])('tells the platform’s own %i %s by its header', async (status, code) => {
    const { client } = setup(async () => json({ error: code }, status, { 'x-pple-error': code }))

    const result = await client.call(HOME)

    expect(result._unsafeUnwrapErr()).toEqual({ kind: 'refused', status, code })
  })

  test.each([
    [403, 'delegated'],
    [404, 'not_found'],
  ])('reads a %i %s without the header as the Provider’s', async (status, code) => {
    const { client } = setup(async () => json({ error: code }, status))

    const result = await client.call(HOME)

    expect(result._unsafeUnwrapErr()).toEqual({ kind: 'provider', status, code })
  })

  test('gives up after the timeout', async () => {
    const { client } = setup(
      (_url, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => reject(init.signal?.reason))
        }),
      { timeoutMs: 10 }
    )

    const result = await client.call(HOME)

    expect(result._unsafeUnwrapErr()).toEqual({ kind: 'no_answer', reason: 'timeout' })
  })

  test.each([
    ['network', () => Promise.reject(new TypeError(`bad header ${TOKEN}`))],
    ['unreadable', async () => new Response('<html>')],
  ] as const)('reports no answer: %s', async (reason, fetch) => {
    const { client } = setup(fetch)

    const result = await client.call(HOME)

    expect(result._unsafeUnwrapErr()).toEqual({ kind: 'no_answer', reason })
  })

  test('logs entry, path, status and code, never the key, token or answer', async () => {
    const answers = [
      async () => json({ error: `${TOKEN} สมชาย` }, 500),
      async () => json({ error: 'x' }, 401, { 'x-pple-error': `${KEY} ${TOKEN}` }),
      () => Promise.reject(new TypeError(`Invalid header: Bearer ${KEY} ${TOKEN}`)),
    ]
    const { client, warn } = setup(vi.fn(() => answers.shift()!()))

    await client.call(HOME)
    await client.call(HOME)
    await client.call(HOME)

    expect(warn.mock.calls[0][0]).toEqual({
      message: 'PPLE platform call failed',
      entry: 'act/my-activities',
      path: '/home',
      status: 500,
      code: null,
    })
    const logged = JSON.stringify(warn.mock.calls)
    expect(logged).not.toContain(KEY)
    expect(logged).not.toContain(TOKEN)
    expect(logged).not.toContain('สมชาย')
  })
})
