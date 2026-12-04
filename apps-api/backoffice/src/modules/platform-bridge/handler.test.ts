import { err, ok } from 'neverthrow'
import { describe, expect, test, vi } from 'vitest'

import { bridgeDeclaration } from './declaration'
import { type BridgeHandlerDeps, handleBridgeRequest } from './handler'
import { signPlatformRequest, verifyPlatformRequest } from './signature'

const SECRET = 'test-signing-secret'
const BASE = 'https://today-v2-api.example.org'

const encodeIdentity = (value: unknown) =>
  Buffer.from(JSON.stringify(value), 'utf8').toString('base64url')

const identity = (overrides: { activeRole?: string; extraRoles?: string[] } = {}) =>
  encodeIdentity({
    actor: { sub: 'actor-sub', name: 'สมชาย', mobile: null, membership: null },
    effective: {
      isDelegated: false,
      sub: 'actor-sub',
      activeRole: overrides.activeRole ?? 'hq',
      eligibleRoles: ['hq'],
      provinces: [],
      extraRoles: overrides.extraRoles ?? ['tto'],
    },
  })

/** A request signed as the platform signs it, unless `tamper` changes it after. */
const platformRequest = async (input: {
  method: string
  path: string
  body?: string
  headers?: Record<string, string>
  secret?: string
  timestamp?: number
}) => {
  const body = new TextEncoder().encode(input.body ?? '')
  const headers: Record<string, string> = {
    'x-pple-webhook-id': 'call-1',
    'x-pple-webhook-timestamp': String(input.timestamp ?? Math.floor(Date.now() / 1000)),
    ...input.headers,
  }
  headers['x-pple-signature-v2'] = await signPlatformRequest({
    secret: input.secret ?? SECRET,
    method: input.method,
    path: input.path,
    headers,
    body,
  })
  return new Request(`${BASE}${input.path}`, {
    method: input.method,
    headers,
    body: input.method === 'GET' ? undefined : body,
  })
}

const makeDeps = (overrides: Partial<BridgeHandlerDeps> = {}): BridgeHandlerDeps => ({
  signingSecret: SECRET,
  globalFeedPage: vi.fn().mockResolvedValue(ok({ objects: [], next: null })),
  listVisibleMiniApps: vi.fn().mockResolvedValue(ok([])),
  logError: vi.fn(),
  ...overrides,
})

describe('verifyPlatformRequest', () => {
  test('accepts what the platform signs', async () => {
    const request = await platformRequest({ method: 'POST', path: '/.pple/x?a=1', body: '{}' })
    const ok = await verifyPlatformRequest({
      secret: SECRET,
      method: 'POST',
      path: '/.pple/x?a=1',
      headers: request.headers,
      body: new TextEncoder().encode('{}'),
    })
    expect(ok).toBe(true)
  })

  test.each<[string, { path?: string; body?: string; method?: string }]>([
    ['another path', { path: '/.pple/y?a=1' }],
    ['another body', { body: '{"a":1}' }],
    ['another method', { method: 'PUT' }],
  ])('refuses %s', async (_, change) => {
    const request = await platformRequest({ method: 'POST', path: '/.pple/x?a=1', body: '{}' })
    const result = await verifyPlatformRequest({
      secret: SECRET,
      method: change.method ?? 'POST',
      path: change.path ?? '/.pple/x?a=1',
      headers: request.headers,
      body: new TextEncoder().encode(change.body ?? '{}'),
    })
    expect(result).toBe(false)
  })

  test('refuses an x-pple header added on the way', async () => {
    const request = await platformRequest({ method: 'GET', path: '/.pple/x' })
    const headers = new Headers(request.headers)
    headers.set('x-pple-identity', identity())
    const result = await verifyPlatformRequest({
      secret: SECRET,
      method: 'GET',
      path: '/.pple/x',
      headers,
      body: new Uint8Array(),
    })
    expect(result).toBe(false)
  })

  test('refuses a stale timestamp', async () => {
    const request = await platformRequest({
      method: 'GET',
      path: '/.pple/x',
      timestamp: Math.floor(Date.now() / 1000) - 301,
    })
    const result = await verifyPlatformRequest({
      secret: SECRET,
      method: 'GET',
      path: '/.pple/x',
      headers: request.headers,
      body: new Uint8Array(),
    })
    expect(result).toBe(false)
  })

  test('refuses everything when no secret is configured', async () => {
    const request = await platformRequest({ method: 'GET', path: '/.pple/x' })
    const result = await verifyPlatformRequest({
      secret: undefined,
      method: 'GET',
      path: '/.pple/x',
      headers: request.headers,
      body: new Uint8Array(),
    })
    expect(result).toBe(false)
  })
})

describe('handleBridgeRequest', () => {
  test('answers 401 to an unsigned request on any /.pple path, handled or not', async () => {
    for (const path of ['/.pple/declaration', '/.pple/unknown', '/.pple/payment']) {
      const response = await handleBridgeRequest(new Request(`${BASE}${path}`), makeDeps())
      expect(response.status).toBe(401)
      expect(await response.text()).toBe('')
    }
  })

  test('answers 401 to a request signed with another secret', async () => {
    const request = await platformRequest({
      method: 'GET',
      path: '/.pple/declaration',
      secret: 'other',
    })
    expect((await handleBridgeRequest(request, makeDeps())).status).toBe(401)
  })

  test('answers 401 when the signing secret is unset', async () => {
    const request = await platformRequest({ method: 'GET', path: '/.pple/declaration' })
    const response = await handleBridgeRequest(request, makeDeps({ signingSecret: undefined }))
    expect(response.status).toBe(401)
  })

  test('echoes the deploy probe', async () => {
    const request = await platformRequest({
      method: 'GET',
      path: '/.pple/deploy-probe',
      headers: { 'x-pple-deploy-probe': 'probe-123' },
    })
    const response = await handleBridgeRequest(request, makeDeps())
    expect(response.status).toBe(200)
    expect(await response.text()).toBe('probe-123')
  })

  test('serves the declaration', async () => {
    const request = await platformRequest({ method: 'GET', path: '/.pple/declaration' })
    const response = await handleBridgeRequest(request, makeDeps())
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual(bridgeDeclaration)
  })

  test('serves a Sweep page of the global feed with the cursor given', async () => {
    const page = { objects: [{ id: 'a' }], next: 'a' }
    const deps = makeDeps({ globalFeedPage: vi.fn().mockResolvedValue(ok(page)) })
    const request = await platformRequest({
      method: 'POST',
      path: '/.pple/registry/today-global-feed/items',
      body: JSON.stringify({ cursor: 'cursor-1' }),
      headers: { 'content-type': 'application/json', 'x-pple-registry-kind': 'dataset' },
    })
    const response = await handleBridgeRequest(request, deps)
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual(page)
    expect(deps.globalFeedPage).toHaveBeenCalledWith('cursor-1')
  })

  test('starts a Sweep from a null cursor', async () => {
    const deps = makeDeps()
    const request = await platformRequest({
      method: 'POST',
      path: '/.pple/registry/today-global-feed/items',
      body: JSON.stringify({ cursor: null }),
    })
    await handleBridgeRequest(request, deps)
    expect(deps.globalFeedPage).toHaveBeenCalledWith(null)
  })

  test('answers 500 when a Sweep page fails, so the platform retries it', async () => {
    const deps = makeDeps({ globalFeedPage: vi.fn().mockResolvedValue(err(new Error('db'))) })
    const request = await platformRequest({
      method: 'POST',
      path: '/.pple/registry/today-global-feed/items',
      body: JSON.stringify({ cursor: null }),
    })
    expect((await handleBridgeRequest(request, deps)).status).toBe(500)
  })

  test('answers 404 for an Object Type it does not declare', async () => {
    const request = await platformRequest({
      method: 'POST',
      path: '/.pple/registry/today-global-feed/other',
      body: JSON.stringify({ cursor: null }),
    })
    expect((await handleBridgeRequest(request, makeDeps())).status).toBe(404)
  })

  test('lists visible mini-apps from the Identity’s effective roles and actor sub', async () => {
    const listed = [{ slug: 'erp' }]
    const deps = makeDeps({ listVisibleMiniApps: vi.fn().mockResolvedValue(ok(listed)) })
    const request = await platformRequest({
      method: 'GET',
      path: '/.pple/registry/today-visible-mini-apps',
      headers: {
        'x-pple-consumer': 'some-app',
        'x-pple-entry': 'today-visible-mini-apps',
        'x-pple-identity': identity(),
      },
    })
    const response = await handleBridgeRequest(request, deps)
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ miniApps: listed })
    expect(deps.listVisibleMiniApps).toHaveBeenCalledWith(
      ['pple-ad:hq', 'pple-ad:tto'],
      'actor-sub'
    )
  })

  test('gives no roles to a person without an active role', async () => {
    const deps = makeDeps()
    const request = await platformRequest({
      method: 'GET',
      path: '/.pple/registry/today-visible-mini-apps/',
      headers: { 'x-pple-identity': identity({ activeRole: '', extraRoles: ['tto'] }) },
    })
    expect((await handleBridgeRequest(request, deps)).status).toBe(200)
    expect(deps.listVisibleMiniApps).toHaveBeenCalledWith([], 'actor-sub')
  })

  test('refuses other methods and paths on the mini-apps Service', async () => {
    const post = await platformRequest({
      method: 'POST',
      path: '/.pple/registry/today-visible-mini-apps',
      headers: { 'x-pple-identity': identity() },
    })
    expect((await handleBridgeRequest(post, makeDeps())).status).toBe(405)

    const deeper = await platformRequest({
      method: 'GET',
      path: '/.pple/registry/today-visible-mini-apps/x',
      headers: { 'x-pple-identity': identity() },
    })
    expect((await handleBridgeRequest(deeper, makeDeps())).status).toBe(404)
  })
})

describe('mounted on Elysia', () => {
  test('the route leaves the body unread, so a POST still verifies', async () => {
    const { Elysia } = await import('elysia')
    const deps = makeDeps()
    const app = new Elysia().all('/.pple/*', ({ request }) => handleBridgeRequest(request, deps), {
      parse: 'none',
    })
    const request = await platformRequest({
      method: 'POST',
      path: '/.pple/registry/today-global-feed/items?x=%2F',
      body: JSON.stringify({ cursor: 'c' }),
      headers: { 'content-type': 'application/json' },
    })
    const response = await app.handle(request)
    expect(response.status).toBe(200)
    expect(deps.globalFeedPage).toHaveBeenCalledWith('c')
  })
})
