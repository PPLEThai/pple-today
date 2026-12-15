import { InternalErrorCode } from '@pple-today/api-common/dtos'
import { err, isThaiMobileE164, normalizeThaiPhoneNumber } from '@pple-today/api-common/utils'
import { Check } from '@sinclair/typebox/value'
import { t } from 'elysia'
import { ok } from 'neverthrow'

import { SSO_REQUEST_TIMEOUT_MS } from './jwt'

import { AD_ROLE_PREFIX, MAIN_AD_ROLE_LABELS } from '../constants/roles'

/**
 * The recipients lookup reads every approved person holding a role, which for a
 * wide role is far more work than a userinfo call. Give it longer.
 */
const SSO_RECIPIENTS_TIMEOUT_MS = 15_000

/** `GET /api/internal/config/extra_roles` (labels/values without prefix). */
const RawRoleOptions = t.Object({
  ok: t.Boolean(),
  data: t.Array(t.Object({ label: t.String(), value: t.String() })),
})

/** `GET /api/internal/recipients`: one entry per distinct mobile. */
const RawRecipients = t.Object({
  ok: t.Literal(true),
  data: t.Array(t.Object({ mobile: t.String() })),
})

const ssoFailed = (what: string) =>
  err({
    code: InternalErrorCode.INTERNAL_SERVER_ERROR,
    message: `An error occurred while fetching the ${what} from SSO`,
  })

/**
 * The roles PPLE SSO's AD module defines, and who holds them.
 *
 * AD is where roles are granted, so anything that lists or targets roles reads
 * it here rather than PPLE Today's `UserRole` table, which mirrors the Zitadel
 * token's `pple_roles` and does not follow AD.
 *
 * Both calls are server-to-server with the internal SSO token. Without one the
 * role list falls back to the main roles, whose labels PPLE Today knows, and
 * the holder lookup is refused.
 *
 * Kept free of Elysia/config imports so it can be unit-tested; the plugin
 * wiring lives in `plugins/sso-ad-directory.ts`.
 */
export class SsoAdDirectory {
  constructor(
    private readonly config: {
      /** The SSO's own origin (`OIDC_URL`), which serves `/api/internal/recipients`. */
      ssoUrl: string
      /** `AD_ROLE_OPTIONS_URL`. */
      roleOptionsUrl?: string
      /** `SSO_INTERNAL_TOKEN`. */
      internalToken?: string
      fetch?: typeof fetch
    }
  ) {}

  private fetch(input: string, timeoutMs: number) {
    const doFetch = this.config.fetch ?? fetch
    return doFetch(input, {
      headers: { Authorization: `Bearer ${this.config.internalToken}` },
      signal: AbortSignal.timeout(timeoutMs),
    })
  }

  /**
   * Every AD role: the main roles first, then AD's configured extra roles. Each
   * `value` is `pple-ad:`-prefixed, the form every PPLE Today role check uses;
   * each `label` is the Thai name AD gives it.
   */
  async listRoleOptions() {
    // Inline, not a named type: the admin route returns this, and the portal's
    // client types are inferred from the route.
    const mainRoleOptions: { value: string; label: string }[] = Object.entries(
      MAIN_AD_ROLE_LABELS
    ).map(([value, label]) => ({ label, value: `${AD_ROLE_PREFIX}${value}` }))

    if (!this.config.roleOptionsUrl || !this.config.internalToken) return ok(mainRoleOptions)

    let body: unknown
    try {
      const response = await this.fetch(this.config.roleOptionsUrl, SSO_REQUEST_TIMEOUT_MS)
      if (!response.ok) return ssoFailed('AD role options')
      body = await response.json().catch(() => null)
    } catch {
      return ssoFailed('AD role options')
    }
    if (!Check(RawRoleOptions, body)) return ssoFailed('AD role options')

    const extraRoleOptions = body.data.map((option) => ({
      label: option.label,
      value: `${AD_ROLE_PREFIX}${option.value}`,
    }))

    return ok([...mainRoleOptions, ...extraRoleOptions])
  }

  /**
   * The E.164 mobiles of every approved AD person holding any of `roles`
   * (`pple-ad:`-prefixed), deduplicated. A main role matches the person's AD
   * role; any other key matches their extra roles, and SSO refuses one it does
   * not know.
   */
  async resolveRoleHolderPhoneNumbers(roles: string[]) {
    const keys = roles.map((role) =>
      role.startsWith(AD_ROLE_PREFIX) ? role.slice(AD_ROLE_PREFIX.length) : null
    )
    const notAdRole = roles.filter((_, i) => !keys[i])
    if (notAdRole.length > 0) {
      return err({
        code: InternalErrorCode.NOTIFICATION_INVALID_RECIPIENTS,
        message: `Not an AD role: ${notAdRole.join(', ')}`,
      })
    }
    if (!this.config.internalToken) {
      return err({
        code: InternalErrorCode.INTERNAL_SERVER_ERROR,
        message: 'SSO_INTERNAL_TOKEN is not set, so AD role holders cannot be looked up',
      })
    }

    const mainRoles = keys.filter((key): key is string => !!key && key in MAIN_AD_ROLE_LABELS)
    const extraRoles = keys.filter((key): key is string => !!key && !(key in MAIN_AD_ROLE_LABELS))

    const url = new URL('/api/internal/recipients', this.config.ssoUrl)
    if (mainRoles.length > 0) url.searchParams.set('roles', mainRoles.join(','))
    if (extraRoles.length > 0) url.searchParams.set('extra_roles', extraRoles.join(','))

    let body: unknown
    try {
      const response = await this.fetch(url.toString(), SSO_RECIPIENTS_TIMEOUT_MS)
      if (response.status === 400) {
        // SSO names the role it does not know; pass that on.
        const message = await response
          .json()
          .then((b: { message?: unknown }) => (typeof b?.message === 'string' ? b.message : null))
          .catch(() => null)
        return err({
          code: InternalErrorCode.NOTIFICATION_INVALID_RECIPIENTS,
          message: message ?? 'SSO refused the AD roles',
        })
      }
      if (!response.ok) return ssoFailed('AD role holders')
      body = await response.json().catch(() => null)
    } catch {
      return ssoFailed('AD role holders')
    }
    if (!Check(RawRecipients, body)) return ssoFailed('AD role holders')

    const phoneNumbers = new Set<string>()
    for (const { mobile } of body.data) {
      const phoneNumber = normalizeThaiPhoneNumber(mobile)
      if (isThaiMobileE164(phoneNumber)) phoneNumbers.add(phoneNumber)
    }
    return ok(Array.from(phoneNumbers))
  }
}
