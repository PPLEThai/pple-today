import { describe, expect, test } from 'vitest'

import {
  formatMembershipDate,
  isFeeOverdue,
  membershipTypeLabel,
  type PartyMembership,
  partyMembershipFromUserInfo,
} from './party-membership'

describe('partyMembershipFromUserInfo', () => {
  test('no membership block means not a member', () => {
    expect(partyMembershipFromUserInfo({ sub: 'u1' })).toBeNull()
    expect(partyMembershipFromUserInfo({ sub: 'u1', membership: null })).toBeNull()
  })

  test('reads a yearly member, ignoring fields it does not use', () => {
    expect(
      partyMembershipFromUserInfo({
        sub: 'u1',
        ad: null,
        membership: {
          type: 'yearly',
          memberSince: '2024-03-01',
          expiresAt: '2026-09-10',
          registeredAddress: { province: 'กรุงเทพมหานคร', district: 'บางกะปิ' },
        },
      })
    ).toEqual({ type: 'yearly', memberSince: '2024-03-01', feeDueDate: '2026-09-10' })
  })

  test('a yearly member without expiresAt (PPLE ID today) has no due date', () => {
    expect(
      partyMembershipFromUserInfo({ membership: { type: 'yearly', memberSince: '2024-03-01' } })
    ).toEqual({ type: 'yearly', memberSince: '2024-03-01', feeDueDate: null })
  })

  test('a permanent member never has a due date', () => {
    expect(
      partyMembershipFromUserInfo({
        membership: { type: 'permanent', memberSince: '2020-01-15', expiresAt: '2026-09-10' },
      })
    ).toEqual({ type: 'permanent', memberSince: '2020-01-15', feeDueDate: null })
  })

  test('a malformed expiresAt is dropped, not fatal', () => {
    expect(
      partyMembershipFromUserInfo({
        membership: { type: 'yearly', memberSince: '2024-03-01', expiresAt: 'soon' },
      })?.feeDueDate
    ).toBeNull()
  })

  test('a timestamp keeps only its date', () => {
    expect(
      partyMembershipFromUserInfo({
        membership: {
          type: 'yearly',
          memberSince: '2024-03-01T00:00:00Z',
          expiresAt: '2026-09-10 23:59:59',
        },
      })
    ).toEqual({ type: 'yearly', memberSince: '2024-03-01', feeDueDate: '2026-09-10' })
  })

  test('an unknown type throws rather than reading as not a member', () => {
    expect(() =>
      partyMembershipFromUserInfo({ membership: { type: 'honorary', memberSince: '2024-03-01' } })
    ).toThrow()
  })
})

describe('isFeeOverdue', () => {
  const yearly: PartyMembership = {
    type: 'yearly',
    memberSince: '2024-03-01',
    feeDueDate: '2026-09-10',
  }

  test('not overdue on the due date itself, in Bangkok', () => {
    // 23:59 on 10 Sep in Bangkok
    expect(isFeeOverdue(yearly, new Date('2026-09-10T16:59:00Z'))).toBe(false)
  })

  test('overdue from the next day in Bangkok, even while it is still the 10th in UTC', () => {
    // 00:30 on 11 Sep in Bangkok = 17:30 on 10 Sep UTC
    expect(isFeeOverdue(yearly, new Date('2026-09-10T17:30:00Z'))).toBe(true)
  })

  test('never overdue without a due date', () => {
    expect(isFeeOverdue({ ...yearly, feeDueDate: null }, new Date('2030-01-01'))).toBe(false)
  })
})

describe('labels', () => {
  test('membership type', () => {
    expect(membershipTypeLabel('yearly')).toBe('สมาชิกรายปี')
    expect(membershipTypeLabel('permanent')).toBe('สมาชิกตลอดชีพ')
  })

  test('date in Thai with the Buddhist year', () => {
    expect(formatMembershipDate('2026-09-10')).toBe('10 กันยายน 2569')
  })
})
