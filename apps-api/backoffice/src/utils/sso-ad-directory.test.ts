import { InternalErrorCode } from '@pple-today/api-common/dtos'
import { describe, expect, test, vi } from 'vitest'

import { SsoAdDirectory } from './sso-ad-directory'

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })

const createDirectory = (
  response: Response | Error,
  config: { internalToken?: string; roleOptionsUrl?: string } = {}
) => {
  const fetch = vi.fn(async (_input: string, _init?: RequestInit) => {
    if (response instanceof Error) throw response
    return response
  })
  const directory = new SsoAdDirectory({
    ssoUrl: 'https://sso.example',
    roleOptionsUrl:
      'roleOptionsUrl' in config
        ? config.roleOptionsUrl
        : 'https://sso.example/api/internal/config/extra_roles',
    internalToken: 'internalToken' in config ? config.internalToken : 'sso-token',
    fetch: fetch as unknown as typeof globalThis.fetch,
  })
  return { directory, fetch }
}

const calledUrl = (fetch: ReturnType<typeof createDirectory>['fetch']) =>
  new URL(fetch.mock.calls[0][0])

describe('SsoAdDirectory.listRoleOptions', () => {
  test('lists the main roles, then the extra roles, all prefixed', async () => {
    const { directory, fetch } = createDirectory(
      json({ ok: true, data: [{ label: 'แอดมิน PPLE Today', value: 'ppleToday:admin' }] })
    )

    const options = (await directory.listRoleOptions())._unsafeUnwrap()

    expect(options[0]).toEqual({ value: 'pple-ad:mp', label: 'ส.ส.' })
    expect(options).toContainEqual({ value: 'pple-ad:hq', label: 'ส่วนกลาง' })
    expect(options.at(-1)).toEqual({ value: 'pple-ad:ppleToday:admin', label: 'แอดมิน PPLE Today' })
    expect(fetch.mock.calls[0][1]?.headers).toEqual({ Authorization: 'Bearer sso-token' })
  })

  test('without the internal token it lists the main roles only', async () => {
    const { directory, fetch } = createDirectory(json({}), { internalToken: undefined })

    const options = (await directory.listRoleOptions())._unsafeUnwrap()

    expect(options.every((o) => o.value.startsWith('pple-ad:'))).toBe(true)
    expect(fetch).not.toHaveBeenCalled()
  })

  test('an SSO failure is an error, not a shorter list', async () => {
    const { directory } = createDirectory(new Error('timeout'))

    const result = await directory.listRoleOptions()

    expect(result._unsafeUnwrapErr().code).toBe(InternalErrorCode.INTERNAL_SERVER_ERROR)
  })
})

describe('SsoAdDirectory.resolveRoleHolderPhoneNumbers', () => {
  test('asks for main and extra roles separately, unprefixed', async () => {
    const { directory, fetch } = createDirectory(json({ ok: true, data: [] }))

    await directory.resolveRoleHolderPhoneNumbers(['pple-ad:hq', 'pple-ad:mp', 'pple-ad:ad:admin'])

    const url = calledUrl(fetch)
    expect(url.origin + url.pathname).toBe('https://sso.example/api/internal/recipients')
    expect(url.searchParams.get('roles')).toBe('hq,mp')
    expect(url.searchParams.get('extra_roles')).toBe('ad:admin')
  })

  test('returns the holders as E.164, deduplicated, dropping what is not a Thai mobile', async () => {
    const { directory } = createDirectory(
      json({
        ok: true,
        data: [{ mobile: '0812345678' }, { mobile: '+66812345678' }, { mobile: '021234567' }],
      })
    )

    const result = await directory.resolveRoleHolderPhoneNumbers(['pple-ad:hq'])

    expect(result._unsafeUnwrap()).toEqual(['+66812345678'])
  })

  test('refuses a role that is not an AD role without asking SSO', async () => {
    const { directory, fetch } = createDirectory(json({ ok: true, data: [] }))

    const result = await directory.resolveRoleHolderPhoneNumbers(['today-cms:admin'])

    expect(result._unsafeUnwrapErr().code).toBe(InternalErrorCode.NOTIFICATION_INVALID_RECIPIENTS)
    expect(fetch).not.toHaveBeenCalled()
  })

  test('passes on the role SSO does not know', async () => {
    const { directory } = createDirectory(
      json({ ok: false, message: 'Invalid extra_role: gone' }, 400)
    )

    const result = await directory.resolveRoleHolderPhoneNumbers(['pple-ad:gone'])

    expect(result._unsafeUnwrapErr()).toEqual({
      code: InternalErrorCode.NOTIFICATION_INVALID_RECIPIENTS,
      message: 'Invalid extra_role: gone',
    })
  })

  test('an SSO failure stops the lookup', async () => {
    const { directory } = createDirectory(json({ ok: false }, 500))

    const result = await directory.resolveRoleHolderPhoneNumbers(['pple-ad:hq'])

    expect(result._unsafeUnwrapErr().code).toBe(InternalErrorCode.INTERNAL_SERVER_ERROR)
  })

  test('is refused without the internal token', async () => {
    const { directory, fetch } = createDirectory(json({}), { internalToken: undefined })

    const result = await directory.resolveRoleHolderPhoneNumbers(['pple-ad:hq'])

    expect(result._unsafeUnwrapErr().code).toBe(InternalErrorCode.INTERNAL_SERVER_ERROR)
    expect(fetch).not.toHaveBeenCalled()
  })
})
