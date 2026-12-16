/**
 * Party membership (สมาชิกพรรค), read from the SSO userinfo `membership` block.
 *
 * PPLE ID looks the person up in the member system by phone and sends the block
 * only for an approved member whose legal expiry has not passed; otherwise it is
 * `null`. PPLE ID also answers `null` when the member system is down (fail-open),
 * so "not a member" here can never be told apart from an outage.
 */

import 'dayjs/locale/th'

import dayjs from 'dayjs'
import buddhistEra from 'dayjs/plugin/buddhistEra'
import { z } from 'zod/v4'

dayjs.extend(buddhistEra)

export type PartyMembershipType = 'permanent' | 'yearly'

export interface PartyMembership {
  type: PartyMembershipType
  /** The ECT (กกต.) registration date, `YYYY-MM-DD`. */
  memberSince: string
  /**
   * When the yearly fee (ค่าบำรุง) falls due, `YYYY-MM-DD`. `null` for permanent
   * members, and for everyone until PPLE ID sends it.
   */
  feeDueDate: string | null
}

const IsoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}/)
  .transform((value) => value.slice(0, 10))

// `expiresAt` is not sent by PPLE ID yet. Read it when it arrives, and drop a
// malformed one rather than fail the whole block: it only decides one row and
// one button. A malformed `type` or `memberSince` does fail, so the section
// shows an error instead of telling a member they are not one.
const MembershipUserInfoSchema = z.object({
  membership: z
    .object({
      type: z.enum(['permanent', 'yearly']),
      memberSince: IsoDate,
      expiresAt: IsoDate.nullish().catch(null),
    })
    .nullish(),
})

export function partyMembershipFromUserInfo(userInfo: unknown): PartyMembership | null {
  const parsed = MembershipUserInfoSchema.safeParse(userInfo)
  if (parsed.error) {
    throw parsed.error
  }

  const membership = parsed.data.membership
  if (!membership) return null

  return {
    type: membership.type,
    memberSince: membership.memberSince,
    feeDueDate: membership.type === 'yearly' ? (membership.expiresAt ?? null) : null,
  }
}

export function membershipTypeLabel(type: PartyMembershipType): string {
  switch (type) {
    case 'permanent':
      return 'สมาชิกตลอดชีพ'
    case 'yearly':
      return 'สมาชิกรายปี'
  }
}

const BANGKOK_OFFSET_MS = 7 * 60 * 60 * 1000

/** Today's calendar date in Asia/Bangkok (no DST), `YYYY-MM-DD`. */
function bangkokToday(now: Date): string {
  return new Date(now.getTime() + BANGKOK_OFFSET_MS).toISOString().slice(0, 10)
}

/**
 * Whether the yearly fee is past due. The due date itself still counts as paid
 * up, matching how the member system treats a date-only expiry as end of day.
 * `now` is a parameter so the boundary can be tested; callers omit it.
 */
export function isFeeOverdue(membership: PartyMembership, now: Date = new Date()): boolean {
  if (!membership.feeDueDate) return false
  return bangkokToday(now) > membership.feeDueDate
}

/** `2026-09-10` → `10 กันยายน 2569`. */
export function formatMembershipDate(isoDate: string): string {
  return dayjs(isoDate).locale('th').format('D MMMM BBBB')
}
