import { AD_ROLE_PREFIX } from '../../constants/roles'

/**
 * Who a Service call is for, as the platform says in `x-pple-identity`
 * (base64url of UTF-8 JSON, no padding). Only what this Bridge reads is typed;
 * unknown fields are ignored, as the contract asks.
 */
export interface PlatformIdentity {
  actor: { sub: string }
  effective: { activeRole: string; extraRoles: string[] }
}

/** Null when the header is missing or is not an Identity. */
export function decodePlatformIdentity(header: string | null): PlatformIdentity | null {
  if (!header) return null
  let value: unknown
  try {
    const base64 = header.replace(/-/g, '+').replace(/_/g, '/')
    value = JSON.parse(Buffer.from(base64, 'base64').toString('utf8'))
  } catch {
    return null
  }
  if (!value || typeof value !== 'object') return null
  const { actor, effective } = value as { actor?: unknown; effective?: unknown }
  if (!actor || typeof actor !== 'object' || !effective || typeof effective !== 'object') {
    return null
  }
  const sub = (actor as { sub?: unknown }).sub
  if (typeof sub !== 'string' || sub === '') return null
  const activeRole = (effective as { activeRole?: unknown }).activeRole
  const extraRoles = (effective as { extraRoles?: unknown }).extraRoles

  return {
    actor: { sub },
    effective: {
      activeRole: typeof activeRole === 'string' ? activeRole : '',
      extraRoles: Array.isArray(extraRoles)
        ? extraRoles.filter((role): role is string => typeof role === 'string' && role !== '')
        : [],
    },
  }
}

/**
 * The `pple-ad:` visible roles PPLE Today would resolve for this person, the
 * same way `resolveVisibleRoles` reads the SSO AD block: the effective
 * person's main role and extra roles, and none without an active role. Roles
 * come from `effective`, so Delegation passes through as it does in the app.
 */
export function visibleRolesOf(identity: PlatformIdentity): string[] {
  const { activeRole, extraRoles } = identity.effective
  if (!activeRole) return []
  return [activeRole, ...extraRoles].map((role) => `${AD_ROLE_PREFIX}${role}`)
}
