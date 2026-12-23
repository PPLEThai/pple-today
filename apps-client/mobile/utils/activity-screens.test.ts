import { describe, expect, it } from 'vitest'

import type {
  ActivityEvent,
  ActivityRegistration,
  ActivityTeamEvent,
  ActivityTodo,
  GetActivityFiltersResponse,
} from '@api/backoffice/app'

import { TicketCardState } from './activity'
import {
  arrangeTeam,
  dayListItems,
  dayRange,
  isFiltered,
  NO_SEARCH,
  openingScope,
  openRows,
  passDate,
  provinceOptions,
  scopeChips,
  searchFromParams,
  teamRowSubtitle,
  todosBelowCard,
  toEventFilters,
} from './activity-screens'

/** A Saturday. */
const today = '2026-11-14'

const event = (id: number, changes: Partial<ActivityEvent> = {}) =>
  ({
    id,
    startDate: '2026-11-15',
    endDate: changes.startDate ?? '2026-11-15',
    province: 'ภูเก็ต',
    registrationOpen: true,
    seatsLeft: null,
    waitlistOpen: false,
    ...changes,
  }) as ActivityEvent

const registration = (id: number) =>
  ({ event: event(id), status: 'registered' }) as ActivityRegistration

const teamEvent = (id: number, startDate: string, status: ActivityTeamEvent['status'] = 'public') =>
  ({ event: event(id, { startDate }), daysUntil: 99, status }) as ActivityTeamEvent

const filters: GetActivityFiltersResponse = {
  total: 6,
  provinces: [
    { name: 'กระบี่', online: false, count: 0 },
    { name: 'เชียงใหม่', online: false, count: 1 },
    { name: 'ภูเก็ต', online: false, count: 2 },
    { name: 'สมุทรสงคราม', online: false, count: 1 },
    { name: 'ออนไลน์', online: true, count: 2 },
  ],
  eventTypes: [],
}

describe('arrangeTeam', () => {
  it('draws the soonest published event large and the others as rows', () => {
    const team = arrangeTeam(
      [teamEvent(1, '2026-11-22', 'draft'), teamEvent(2, '2026-11-15')],
      today
    )!
    expect(team.featured?.event.id).toBe(2)
    expect(team.featured?.daysUntil).toBe(1)
    expect(team.rows.map((entry) => entry.event.id)).toEqual([1])
    expect(team.total).toBe(2)
  })

  it('has no large card when everything is a draft', () => {
    const team = arrangeTeam([teamEvent(1, '2026-11-22', 'draft')], today)!
    expect(team.featured).toBeNull()
    expect(team.rows).toHaveLength(1)
  })

  it('leaves what does not fit to the count, and ended events out of it', () => {
    const team = arrangeTeam(
      [
        teamEvent(1, '2026-11-13'),
        ...[2, 3, 4, 5].map((id) => teamEvent(id, `2026-11-1${id + 3}`)),
      ],
      today
    )!
    expect(team.featured?.event.id).toBe(2)
    expect(team.rows.map((entry) => entry.event.id)).toEqual([3, 4])
    expect(team.total).toBe(4)
  })

  it('is nothing without a current event', () => {
    expect(arrangeTeam([], today)).toBeNull()
    expect(arrangeTeam([teamEvent(1, '2026-11-13')], today)).toBeNull()
  })

  it('says a row is a draft', () => {
    expect(teamRowSubtitle(teamEvent(1, '2026-11-22', 'draft'))).toBe('ฉบับร่าง · อา. 22 พ.ย.')
    expect(teamRowSubtitle(teamEvent(1, '2026-11-22'))).toBe('อา. 22 พ.ย.')
  })
})

describe('todosBelowCard', () => {
  const todos: ActivityTodo[] = [
    { kind: 'vote', eventId: 1, eventTitle: 'a', count: 1 },
    { kind: 'fill_form', eventId: 1, eventTitle: 'a', count: 2 },
    { kind: 'vote', eventId: 2, eventTitle: 'b', count: 1 },
  ]
  const card: TicketCardState = {
    kind: 'today',
    registration: registration(1),
    openVotes: 1,
    delegated: false,
  }

  it('leaves out the vote the card offers', () => {
    expect(todosBelowCard(todos, card)).toEqual([todos[1], todos[2]])
  })

  it('keeps every to-do otherwise', () => {
    expect(todosBelowCard(todos, { ...card, delegated: true })).toEqual(todos)
    expect(todosBelowCard(todos, { ...card, kind: 'upcoming' })).toEqual(todos)
    expect(todosBelowCard(todos, { kind: 'signedOut' })).toEqual(todos)
    expect(todosBelowCard(todos, null)).toEqual(todos)
  })
})

describe('scopeChips', () => {
  it('counts the whole country, the person’s province and online', () => {
    expect(scopeChips(filters, 'สมุทรสงคราม')).toEqual([
      { province: null, label: 'ทั่วประเทศ', count: 6 },
      { province: 'สมุทรสงคราม', label: 'สมุทรสงคราม', count: 1 },
      { province: 'ออนไลน์', label: 'ออนไลน์', count: 2 },
    ])
  })

  it('shows no province chip without one, and no counts before they are known', () => {
    expect(scopeChips(undefined, null).map((chip) => chip.count)).toEqual([null, null])
    expect(scopeChips(filters, 'ออนไลน์')).toHaveLength(2)
  })
})

describe('openingScope', () => {
  const mine = { province: 'ภูเก็ต', registered: [] as ActivityRegistration[] }
  const known = {
    signedIn: true,
    mine,
    mineFailed: false,
    provinceEvents: [event(1)],
    provinceFailed: false,
  }

  it('opens on the province with something to join', () => {
    expect(openingScope(known)).toBe('ภูเก็ต')
  })

  it('opens on the whole country when the person already has it all', () => {
    expect(openingScope({ ...known, mine: { ...mine, registered: [registration(1)] } })).toBeNull()
  })

  it('waits for the person and then for their province', () => {
    expect(openingScope({ ...known, mine: undefined })).toBeUndefined()
    expect(openingScope({ ...known, provinceEvents: undefined })).toBeUndefined()
  })

  it('does not wait for what will not come', () => {
    expect(openingScope({ ...known, signedIn: false, mine: undefined })).toBeNull()
    expect(openingScope({ ...known, mine: undefined, mineFailed: true })).toBeNull()
    expect(openingScope({ ...known, provinceEvents: undefined, provinceFailed: true })).toBeNull()
    expect(openingScope({ ...known, mine: { ...mine, province: null } })).toBeNull()
  })
})

describe('openRows', () => {
  it('takes the soonest the person has not answered, filling up with the rest', () => {
    const events = [1, 2, 3, 4].map((id) => event(id))
    expect(openRows(events, [registration(1)]).map((e) => e.id)).toEqual([2, 3, 4])
    expect(openRows(events.slice(0, 2), [registration(1)]).map((e) => e.id)).toEqual([2, 1])
  })
})

describe('dayRange', () => {
  it('turns a choice into dates', () => {
    expect(dayRange('all', today)).toEqual({})
    expect(dayRange('today', today)).toEqual({ from: today, to: today })
    expect(dayRange('tomorrow', today)).toEqual({ from: '2026-11-15', to: '2026-11-15' })
    expect(dayRange('week', today)).toEqual({ from: today, to: '2026-11-20' })
    expect(dayRange('month', today)).toEqual({ from: today, to: '2026-11-30' })
    expect(dayRange('month', '2027-02-03')).toEqual({ from: '2027-02-03', to: '2027-02-28' })
  })

  it('finds this weekend from any day of the week', () => {
    // Wednesday, Saturday, Sunday
    expect(dayRange('weekend', '2026-11-11')).toEqual({ from: '2026-11-14', to: '2026-11-15' })
    expect(dayRange('weekend', today)).toEqual({ from: '2026-11-14', to: '2026-11-15' })
    expect(dayRange('weekend', '2026-11-15')).toEqual({ from: '2026-11-15', to: '2026-11-15' })
  })

  it('crosses a year', () => {
    expect(dayRange('tomorrow', '2026-12-31').from).toBe('2027-01-01')
    expect(dayRange('month', '2026-12-31').to).toBe('2026-12-31')
  })
})

describe('event filters', () => {
  it('asks for nothing when nothing is filtered', () => {
    expect(toEventFilters({ ...NO_SEARCH, q: '  ' }, today)).toEqual({})
    expect(isFiltered({ ...NO_SEARCH, q: '  ' })).toBe(false)
  })

  it('asks for what is chosen', () => {
    const search = {
      province: 'ภูเก็ต',
      eventType: 'training',
      day: 'today' as const,
      openOnly: true,
      q: ` งบ${'ๆ'.repeat(200)} `,
    }
    const query = toEventFilters(search, today)
    expect(query).toMatchObject({
      province: 'ภูเก็ต',
      eventType: 'training',
      from: today,
      to: today,
      openOnly: true,
    })
    expect(query.q).toHaveLength(100)
    expect(isFiltered(search)).toBe(true)
  })

  it('reads a link’s params', () => {
    expect(searchFromParams({})).toEqual(NO_SEARCH)
    expect(searchFromParams({ province: 'ออนไลน์', openOnly: 'true', day: 'week' })).toEqual({
      ...NO_SEARCH,
      province: 'ออนไลน์',
      openOnly: true,
      day: 'week',
    })
    expect(searchFromParams({ province: ['ภูเก็ต', 'ตาก'], day: 'someday' })).toEqual({
      ...NO_SEARCH,
      province: 'ภูเก็ต',
    })
  })
})

describe('provinceOptions', () => {
  it('lists everywhere, own province, online, then by count', () => {
    expect(provinceOptions(filters, 'สมุทรสงคราม', '').map((o) => [o.name, o.count])).toEqual([
      ['ทุกจังหวัด', 6],
      ['สมุทรสงคราม', 1],
      ['ออนไลน์', 2],
      ['ภูเก็ต', 2],
      ['เชียงใหม่', 1],
      ['กระบี่', 0],
    ])
    expect(provinceOptions(filters, 'สมุทรสงคราม', '')[1]).toMatchObject({ mine: true })
  })

  it('searches by name', () => {
    expect(provinceOptions(filters, null, ' ภู ').map((o) => o.name)).toEqual(['ภูเก็ต'])
    expect(provinceOptions(filters, null, 'xyz')).toEqual([])
  })
})

describe('dayListItems', () => {
  const keys = (events: ActivityEvent[]) =>
    dayListItems(events, today).map((item) => `${item.type}:${item.key}`)

  it('gives a day split between two pages one heading', () => {
    const firstPage = [event(1, { startDate: today }), event(2)]
    const secondPage = [event(3), event(4, { startDate: '2026-11-16' })]
    expect(keys([...firstPage, ...secondPage])).toEqual([
      'day:2026-11-14',
      'event:1',
      'day:2026-11-15',
      'event:2',
      'event:3',
      'day:2026-11-16',
      'event:4',
    ])
  })

  it('keeps an event both pages hold once', () => {
    expect(keys([event(1), event(2), event(2)])).toEqual(['day:2026-11-15', 'event:1', 'event:2'])
  })

  it('leaves out an event that has ended', () => {
    expect(keys([event(1, { startDate: '2026-11-13' }), event(2)])).toEqual([
      'day:2026-11-15',
      'event:2',
    ])
  })

  it('puts a running event under today', () => {
    const running = event(1, { startDate: '2026-11-13', endDate: today })
    expect(dayListItems([running], today)[0]).toMatchObject({
      label: 'วันนี้',
      dateLabel: 'ส. 14 พ.ย.',
    })
  })
})

describe('passDate', () => {
  it('is the event’s day, else the Thai day it was passed', () => {
    expect(passDate({ eventDate: '2025-11-20', passedAt: null })).toBe('20 พ.ย. 68')
    expect(passDate({ eventDate: null, passedAt: '2025-11-19T18:00:00Z' })).toBe('20 พ.ย. 68')
    expect(passDate({ eventDate: null, passedAt: 'soon' })).toBeNull()
    expect(passDate({ eventDate: null, passedAt: null })).toBeNull()
  })
})
