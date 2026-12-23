import { describe, expect, test } from 'vitest'

import { toEvent, toRegistration } from './act-answers'
import { meeting, online, ticketed, training } from './act-fixtures'
import {
  actionFor,
  bangkokToday,
  bySoonest,
  countFilters,
  daysUntil,
  listEvents,
  notOver,
} from './events'
import { ActivityEvent } from './models'

const events = [meeting, online, training].map(toEvent)
const ids = (list: { events: ActivityEvent[] }) => list.events.map((event) => event.id)

describe('dates', () => {
  test('today is the Bangkok date, seven hours ahead of UTC', () => {
    expect(bangkokToday(Date.parse('2030-01-04T16:59:59Z'))).toBe('2030-01-04')
    expect(bangkokToday(Date.parse('2030-01-04T17:00:00Z'))).toBe('2030-01-05')
  })

  test('an event is over the day after its last day', () => {
    const event = toEvent(training)
    expect(notOver(event, '2030-01-13')).toBe(true)
    expect(notOver(event, '2030-01-14')).toBe(false)
  })

  test('counts days to the first day, and 0 once begun', () => {
    expect(daysUntil('2030-01-12', '2030-01-04')).toBe(8)
    expect(daysUntil('2030-01-12', '2030-01-13')).toBe(0)
  })

  test('sorts by day, then start time, no time first', () => {
    const at = (id: number, startTime: string | null) => ({ ...toEvent(meeting), id, startTime })
    const sorted = [at(1, '13:00'), at(2, '09:00'), at(3, null)].sort(bySoonest)
    expect(sorted.map((event) => event.id)).toEqual([3, 2, 1])
  })
})

describe('listEvents', () => {
  test.each<[string, Parameters<typeof listEvents>[1], number[]]>([
    ['nothing asked', {}, [10000012, 10000018, 10000015]],
    ['province', { province: 'เชียงใหม่' }, [10000012, 10000015]],
    ['online', { province: 'ออนไลน์' }, [10000018]],
    ['type', { eventType: 'training' }, [10000015]],
    ['from a day a several-day event still runs', { from: '2030-01-13' }, [10000015]],
    ['to the day an event starts', { to: '2030-01-08' }, [10000012, 10000018]],
    ['one day', { from: '2030-01-08', to: '2030-01-08' }, [10000018]],
    ['title, any case', { q: 'pp101' }, [10000015]],
    ['place', { q: 'ศูนย์ประสานงาน' }, [10000012, 10000015]],
    ['province name', { q: 'เชียง' }, [10000012, 10000015]],
    ['organizer', { q: 'ส่วนกลาง' }, [10000018, 10000015]],
    ['pasted zero-width characters', { q: 'เสว\u200Bนา\uFEFF' }, [10000018]],
    ['only spaces', { q: '  ' }, [10000012, 10000018, 10000015]],
    ['no match', { q: 'ไม่มี' }, []],
  ])('filters by %s', (_name, query, expected) => {
    const result = listEvents(events, query)
    expect(ids(result)).toEqual(expected)
    expect(result.total).toBe(expected.length)
  })

  test('matches composed and decomposed text alike', () => {
    const cafe = { ...toEvent(meeting), title: 'Cafe\u0301 talk' }
    expect(listEvents([cafe], { q: 'CAFÉ' }).total).toBe(1)
  })

  test('openOnly keeps a full event only while its waiting list takes names', () => {
    const full = { ...toEvent(meeting), id: 1, seatsLeft: 0, waitlistOpen: false }
    const closed = { ...toEvent(meeting), id: 2, registrationOpen: false }
    const result = listEvents([...events, full, closed], { openOnly: true })
    expect(ids(result)).toEqual([10000012, 10000018, 10000015])
  })

  test('pages, and says which page is next', () => {
    expect(listEvents(events, { limit: 2 })).toMatchObject({ total: 3, nextPage: 2 })
    const last = listEvents(events, { limit: 2, page: 2 })
    expect(ids(last)).toEqual([10000015])
    expect(last.nextPage).toBeNull()
    expect(listEvents(events, { limit: 2, page: 3 }).events).toEqual([])
  })
})

describe('countFilters', () => {
  const provinces = [
    { id: 'ออนไลน์', online: true },
    { id: 'เชียงใหม่', online: false },
    { id: 'กรุงเทพมหานคร', online: false },
  ]

  test('lists every province with its count, ออนไลน์ last', () => {
    expect(countFilters(events, provinces).provinces).toEqual([
      { name: 'กรุงเทพมหานคร', online: false, count: 0, openCount: 0 },
      expect.objectContaining({ name: 'เชียงใหม่', count: 2 }),
      expect.objectContaining({ name: 'ออนไลน์', online: true, count: 1 }),
    ])
  })

  test('counts what listing the same province or type returns', () => {
    const filters = countFilters(events, provinces)
    expect(filters.total).toBe(listEvents(events, {}).total)
    expect(filters.openTotal).toBe(listEvents(events, { openOnly: true }).total)
    for (const { name, count, openCount } of filters.provinces) {
      expect(listEvents(events, { province: name }).total).toBe(count)
      expect(listEvents(events, { province: name, openOnly: true }).total).toBe(openCount)
    }
    for (const { key, count } of filters.eventTypes) {
      expect(listEvents(events, { eventType: key }).total).toBe(count)
    }
    expect(filters.eventTypes).toHaveLength(3)
  })
})

describe('actionFor', () => {
  const open = toEvent(meeting)

  test.each<[string, Partial<ActivityEvent>, string]>([
    ['seats left', {}, 'register'],
    ['no limit', { seatsLeft: null, capacity: null }, 'register'],
    ['full with a waiting list', { seatsLeft: 0, waitlistOpen: true }, 'join_waitlist'],
    ['full', { seatsLeft: 0 }, 'full'],
    ['closed', { registrationOpen: false }, 'closed'],
    ['members only', { membersOnly: true }, 'register'],
    ['guest list only', { guestListOnly: true }, 'register'],
  ])('without a registration, %s', (_name, change, action) => {
    expect(actionFor({ ...open, ...change }, null)).toBe(action)
  })

  test.each([
    ['registered', 'show_ticket'],
    ['waitlisted', 'on_waitlist'],
    ['unable', 'unable'],
  ] as const)('a %s registration wins over the event', (status, action) => {
    const registration = { ...toRegistration({ ...ticketed, status: 'registered' }), status }
    expect(actionFor({ ...open, registrationOpen: false }, registration)).toBe(action)
  })

  test('an online event is one with the online format or province', () => {
    expect(toEvent(online).online).toBe(true)
    expect(toEvent(meeting).online).toBe(false)
  })
})
