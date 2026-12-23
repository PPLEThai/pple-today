import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { ActivityRegistration } from '@api/backoffice/app'

import {
  clearActivityTickets,
  loadActivityTickets,
  ownerOfSession,
  restoreTickets,
  saveActivityTickets,
  serializeTickets,
  ticketGeneration,
} from './activity-ticket-storage'

const storage = vi.hoisted(() => new Map<string, string>())

vi.mock('@react-native-async-storage/async-storage', () => ({
  default: {
    getItem: async (key: string) => storage.get(key) ?? null,
    setItem: async (key: string, value: string) => void storage.set(key, value),
    removeItem: async (key: string) => void storage.delete(key),
  },
}))

const registration = (id: number, startDate: string, endDate = startDate) =>
  ({
    event: { id, title: `event ${id}`, startDate, endDate, province: 'ภูเก็ต' },
    daysUntil: 5,
    status: 'registered',
    waitlistPosition: null,
    ticket: { id, qrText: `qr-${id}` },
    checkedInAt: null,
    missingAnswers: 0,
  }) as unknown as ActivityRegistration

const mine = (
  registered: ActivityRegistration[],
  { next = null as ActivityRegistration | null, delegated = false } = {}
) => ({ registered, next, delegated })

const idToken = (sub: string) =>
  `header.${Buffer.from(JSON.stringify({ name: 'มานะ', sub })).toString('base64url')}.signature`

beforeEach(() => storage.clear())

describe('ownerOfSession', () => {
  it('is the ID token’s subject, whatever the access token', () => {
    expect(ownerOfSession({ accessToken: 'a', idToken: idToken('user-1') })).toBe('sub:user-1')
    expect(ownerOfSession({ accessToken: 'b', idToken: idToken('user-1') })).toBe('sub:user-1')
  })

  it('tells sessions apart without an ID token, without keeping the token', () => {
    const one = ownerOfSession({ accessToken: 'secret-one', idToken: null })
    expect(one).not.toBe(ownerOfSession({ accessToken: 'secret-two', idToken: null }))
    expect(one).not.toContain('secret')
    expect(ownerOfSession({ accessToken: 'secret-one', idToken: 'junk' })).toBe(one)
  })

  it('is nobody signed out', () => {
    expect(ownerOfSession(null)).toBeNull()
  })
})

describe('restoreTickets', () => {
  const raw = serializeTickets(
    'me',
    mine([
      registration(2, '2026-11-20'),
      registration(1, '2026-11-15'),
      registration(3, '2026-11-10', '2026-11-14'),
      registration(4, '2026-11-13', '2026-11-15'),
    ])
  )

  it('drops what is over, counts the days again and sorts', () => {
    const { registrations, discard } = restoreTickets(raw, 'me', '2026-11-15')
    expect(discard).toBe(false)
    expect(registrations.map((r) => [r.event.id, r.daysUntil])).toEqual([
      [4, 0],
      [1, 0],
      [2, 5],
    ])
  })

  it('discards another person’s', () => {
    expect(restoreTickets(raw, 'someone-else', '2026-11-15')).toEqual({
      registrations: [],
      discard: true,
    })
  })

  it('tolerates rubbish', () => {
    for (const rubbish of ['{', 'null', '[]', '{"version":9,"owner":"me","registrations":[]}']) {
      expect(restoreTickets(rubbish, 'me', '2026-11-15')).toEqual({
        registrations: [],
        discard: true,
      })
    }
    const partly = JSON.stringify({
      version: 1,
      owner: 'me',
      registrations: [null, 7, { event: {} }, registration(1, '2026-11-15')],
    })
    expect(restoreTickets(partly, 'me', '2026-11-15').registrations).toHaveLength(1)
  })

  it('keeps `next` when the list does not have it', () => {
    const next = registration(9, '2026-11-16')
    const stored = serializeTickets('me', mine([], { next }))
    expect(restoreTickets(stored, 'me', '2026-11-15').registrations[0].event.id).toBe(9)
  })
})

describe('the copy on the phone', () => {
  const ids = async (owner: string) =>
    (await loadActivityTickets(owner, '2026-11-15')).map((r) => r.event.id)

  it('is written, read back and cleared', async () => {
    await saveActivityTickets('me', mine([registration(1, '2026-11-15')]))
    expect(await ids('me')).toEqual([1])
    await clearActivityTickets()
    expect(await ids('me')).toEqual([])
  })

  it('is deleted when another person reads', async () => {
    await saveActivityTickets('me', mine([registration(1, '2026-11-15')]))
    expect(await ids('you')).toEqual([])
    expect(storage.size).toBe(0)
  })

  it('holds nothing while acting for someone else', async () => {
    await saveActivityTickets('me', mine([registration(1, '2026-11-15')]))
    await saveActivityTickets('me', mine([registration(2, '2026-11-15')], { delegated: true }))
    expect(storage.size).toBe(0)
  })

  it('ignores an answer asked for before a clear', async () => {
    const askedAt = ticketGeneration()
    await clearActivityTickets()
    await saveActivityTickets('me', mine([registration(1, '2026-11-15')]), askedAt)
    expect(storage.size).toBe(0)
  })
})
