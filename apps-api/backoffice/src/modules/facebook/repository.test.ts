import { InternalErrorCode } from '@pple-today/api-common/dtos'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { FacebookRepository } from './repository'

// repository.ts also exports an Elysia plugin, and its dependencies boot the config graph.
vi.mock('../../plugins/config', async () => ({
  ConfigServicePlugin: new (await import('elysia')).default({ name: 'ConfigStub' }).decorate({
    configService: { get: () => '' },
  }),
}))
vi.mock('../../plugins/file', async () => ({
  FileServicePlugin: new (await import('elysia')).default({ name: 'FileServiceStub' }),
}))
vi.mock('../../plugins/log', async () => {
  const { default: Elysia } = await import('elysia')
  return { ElysiaLoggerPlugin: () => new Elysia({ name: 'LoggerStub' }) }
})
vi.mock('../../plugins/prisma', async () => ({
  PrismaServicePlugin: new (await import('elysia')).default({ name: 'PrismaStub' }),
}))

// Not all shaped like a Facebook token (EAA...), so the tests do not pass on that pattern alone.
const PAGE_TOKEN = 'EAAfakePageToken0123456789'
const OPAQUE_TOKEN = 'opaque-user-token-value'
const LONG_LIVED_TOKEN = 'opaque-long-lived-token-value'
const APP_TOKEN = '1234|opaque-app-token-value'
const APP_SECRET = 'opaque-app-secret-value'
const OAUTH_CODE = 'opaque-oauth-code-value'
const SECRETS = [PAGE_TOKEN, OPAQUE_TOKEN, LONG_LIVED_TOKEN, APP_TOKEN, APP_SECRET, OAUTH_CODE]

const PAGE_ID = '1001'
const PICTURE = { data: { url: 'https://example.com/a.jpg', cache_key: 'k' } }

type Reply = { status?: number; body: unknown }

const graphError = (code: number, message: string, subcode?: number) => ({
  error: { message, type: 'OAuthException', code, error_subcode: subcode, fbtrace_id: 'trace-1' },
})

const debugToken = {
  data: {
    app_id: '1',
    type: 'PAGE',
    application: 'app',
    expires_at: 0,
    scopes: ['pages_read_engagement', 'pages_manage_metadata'],
    granular_scopes: [],
    user_id: '2002',
    is_valid: true,
  },
}

const fetchMock = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>()
const logger = { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() }
const prisma = { facebookPage: { update: vi.fn(async () => ({ id: PAGE_ID })) } }

/** Answers the app token and debug_token calls, and everything else with `reply`. */
const mockGraph = (reply: Reply) => {
  fetchMock.mockImplementation(async (url) => {
    const { pathname, searchParams } = new URL(url)
    const { status = 200, body }: Reply =
      searchParams.get('grant_type') === 'client_credentials'
        ? { body: { access_token: APP_TOKEN, token_type: 'bearer' } }
        : pathname === '/debug_token'
          ? { body: debugToken }
          : reply
    return new Response(typeof body === 'string' ? body : JSON.stringify(body), { status })
  })
}

const createRepository = () =>
  new FacebookRepository(
    { apiUrl: 'https://graph.test', appId: '1234', appSecret: APP_SECRET },
    {} as never,
    prisma as never,
    logger as never
  )

const loggedText = () =>
  JSON.stringify(Object.values(logger).flatMap((method) => method.mock.calls))

const expectNoSecrets = (text: string) => {
  for (const secret of SECRETS) {
    expect(text).not.toContain(secret)
    expect(text).not.toContain(encodeURIComponent(secret))
  }
  expect(text).not.toContain('appsecret_proof')
}

beforeEach(() => vi.stubGlobal('fetch', fetchMock))
afterEach(() => {
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

const calls: [name: string, run: (r: FacebookRepository) => Promise<any>, success: unknown][] = [
  [
    'fetchLongLivedAccessToken',
    (r) => r.fetchLongLivedAccessToken(PAGE_TOKEN),
    { access_token: LONG_LIVED_TOKEN, token_type: 'bearer' },
  ],
  [
    'getUserAccessToken',
    (r) => r.getUserAccessToken(OAUTH_CODE, 'https://example.com'),
    { access_token: LONG_LIVED_TOKEN, token_type: 'bearer' },
  ],
  [
    'getUserPageList',
    (r) => r.getUserPageList(OPAQUE_TOKEN),
    { data: [{ access_token: PAGE_TOKEN, id: PAGE_ID, name: 'Page', picture: PICTURE }] },
  ],
  [
    'getFacebookPageById',
    (r) => r.getFacebookPageById(PAGE_ID, OPAQUE_TOKEN),
    { id: PAGE_ID, name: 'Page', picture: PICTURE },
  ],
  ['getPagePosts', (r) => r.getPagePosts(OPAQUE_TOKEN, PAGE_ID), { data: [] }],
  [
    'getFacebookPostByPostId',
    (r) => r.getFacebookPostByPostId('1001_1', OPAQUE_TOKEN),
    { id: '1001_1', updated_time: '2026-01-01', created_time: '2026-01-01' },
  ],
  [
    'verifyPageAccessTokenPermissions',
    (r) => r.verifyPageAccessTokenPermissions(PAGE_ID, OPAQUE_TOKEN),
    { data: [] },
  ],
  [
    'subscribeToPostUpdates',
    (r) => r.subscribeToPostUpdates('user', PAGE_ID, OPAQUE_TOKEN),
    { success: true },
  ],
  [
    'unsubscribeFromPostUpdates',
    (r) => r.unsubscribeFromPostUpdates(PAGE_ID, OPAQUE_TOKEN),
    { success: true },
  ],
]

describe.each(calls)('%s keeps secrets out of the logs', (_name, run, success) => {
  test('on success', async () => {
    mockGraph({ body: success })
    await run(createRepository())

    expect(logger.info).toHaveBeenCalled()
    expectNoSecrets(loggedText())
  })

  test.each([200, 400])('on a Graph error that echoes them, status %i', async (status) => {
    const message = `Malformed access token ${SECRETS.join(' ')}`
    mockGraph({ status, body: graphError(1, message) })
    const result = await run(createRepository())

    expect(result.isErr()).toBe(true)
    expect(logger.error).toHaveBeenCalled()
    // Each request scrubs what it sent; the app token was sent by another one.
    const sent = new URL(fetchMock.mock.lastCall![0]).searchParams
    for (const secret of SECRETS.filter((s) => Array.from(sent.values()).includes(s))) {
      expect(loggedText()).not.toContain(secret)
      expect(result.error.message).not.toContain(secret)
    }
  })

  test.each([200, 500])('on an invalid-format response, status %i', async (status) => {
    mockGraph({ status, body: { unexpected: SECRETS, access_token: [PAGE_TOKEN] } })
    const result = await run(createRepository())

    expect(result.isErr()).toBe(true)
    expect(logger.error).toHaveBeenCalled()
    expectNoSecrets(loggedText())
    expectNoSecrets(result.error.message)
  })

  test('on a response that is not JSON', async () => {
    mockGraph({ status: 502, body: `<html>${SECRETS.join(' ')}</html>` })
    const result = await run(createRepository())

    expect(result.error.message).toBe('Facebook API request failed with status 502')
    expectNoSecrets(loggedText())
  })
})

test('logs the safe fields of a Graph error', async () => {
  mockGraph({ status: 400, body: graphError(100, 'Unsupported request', 33) })
  await createRepository().unsubscribeFromPostUpdates(PAGE_ID, PAGE_TOKEN)

  expect(logger.error).toHaveBeenCalledWith({
    message: 'Facebook API returned an error',
    path: `/${PAGE_ID}/subscribed_apps`,
    status: 400,
    facebookError: {
      code: 100,
      subcode: 33,
      type: 'OAuthException',
      message: 'Unsupported request',
      fbtraceId: 'trace-1',
    },
  })
})

test.each(['getFacebookPageById', 'getPagePosts', 'getFacebookPostByPostId'])(
  '%s sends each query parameter once',
  async (name) => {
    const [, run, success] = calls.find((call) => call[0] === name)!
    mockGraph({ body: success })
    await run(createRepository())

    const url = fetchMock.mock.lastCall![0]
    expect(url.split('?')).toHaveLength(2)
    const { searchParams } = new URL(url)
    expect(searchParams.getAll('access_token')).toEqual([OPAQUE_TOKEN])
    expect(searchParams.getAll('fields')).toHaveLength(1)
    expect(searchParams.getAll('appsecret_proof')).toHaveLength(1)
  }
)

describe.each([200, 400])('Graph error classification, status %i', (status) => {
  const { FACEBOOK_API_ERROR, FACEBOOK_INVALID_ACCESS_TOKEN } = InternalErrorCode
  const { FACEBOOK_INSUFFICIENT_PAGE_ROLE, FACEBOOK_INSUFFICIENT_PERMISSION } = InternalErrorCode

  test.each([
    [190, undefined, FACEBOOK_INVALID_ACCESS_TOKEN, FACEBOOK_INVALID_ACCESS_TOKEN],
    [10, undefined, FACEBOOK_INSUFFICIENT_PAGE_ROLE, FACEBOOK_INSUFFICIENT_PERMISSION],
    [200, undefined, FACEBOOK_INSUFFICIENT_PAGE_ROLE, FACEBOOK_INSUFFICIENT_PERMISSION],
    [100, 33, FACEBOOK_INSUFFICIENT_PAGE_ROLE, FACEBOOK_INSUFFICIENT_PERMISSION],
    [100, undefined, FACEBOOK_API_ERROR, FACEBOOK_API_ERROR],
    [2, undefined, FACEBOOK_API_ERROR, FACEBOOK_API_ERROR],
  ])('code %s subcode %s', async (code, subcode, verifyCode, subscribeCode) => {
    const facebookMessage = `(#${code}) Facebook says no`
    mockGraph({ status, body: graphError(code, facebookMessage, subcode) })

    const verified = await createRepository().verifyPageAccessTokenPermissions(PAGE_ID, PAGE_TOKEN)
    const subscribed = await createRepository().subscribeToPostUpdates('u', PAGE_ID, PAGE_TOKEN)

    for (const [result, expectedCode] of [
      [verified, verifyCode],
      [subscribed, subscribeCode],
    ] as const) {
      const error = result._unsafeUnwrapErr() as { code: string; message: string }
      expect(error.code).toBe(expectedCode)
      // The Graph error numbers stay internal, and the message is prose, not JSON.
      expect(Object.keys(error).sort()).toEqual(['code', 'message'])
      expect(error.message).not.toContain('{')
      if (expectedCode === FACEBOOK_API_ERROR) expect(error.message).toBe(facebookMessage)
      else if (expectedCode !== FACEBOOK_INVALID_ACCESS_TOKEN)
        expect(error.message).toContain(facebookMessage)
    }
    expect(prisma.facebookPage.update).not.toHaveBeenCalled()
  })
})
