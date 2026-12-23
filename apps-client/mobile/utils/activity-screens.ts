/**
 * What the กิจกรรม tab, the all-events list and its filters decide. The rules
 * about one event or registration are in `./activity`.
 */

import type {
  ActivityEvent,
  ActivityRegistration,
  ActivityTeamEvent,
  ActivityTodo,
  GetActivityFiltersResponse,
  GetMyActivitiesResponse,
  ListActivityEventsQuery,
} from '@api/backoffice/app'

import {
  bangkokToday,
  daysUntilEvent,
  defaultOpenScope,
  formatThaiDateShort,
  formatThaiDateWithYear,
  groupEventsByDay,
  TicketCardState,
} from './activity'

/** The province of an event that is online. */
export const ONLINE_PROVINCE = 'ออนไลน์'

/** The events that have not ended: an answer kept past midnight still holds yesterday's. */
export function notOver<T extends Pick<ActivityEvent, 'endDate'>>(events: T[], today: string): T[] {
  return events.filter((event) => event.endDate >= today)
}

// ---------------------------------------------------------------------------
// งานที่คุณดูแล
// ---------------------------------------------------------------------------

const TEAM_ROWS = 2

export interface TeamSectionContent {
  /** The soonest published event, drawn large. */
  featured: ActivityTeamEvent | null
  rows: ActivityTeamEvent[]
  /** Every event that is not over, also those left to Act's page. */
  total: number
}

/** `null` when there is nothing to look after. */
export function arrangeTeam(team: ActivityTeamEvent[], today: string): TeamSectionContent | null {
  const current = team
    .filter((entry) => entry.event.endDate >= today)
    .map((entry) => ({ ...entry, daysUntil: daysUntilEvent(entry.event, today) }))
    .sort((a, b) => a.event.startDate.localeCompare(b.event.startDate))
  if (current.length === 0) return null
  const featured = current.find((entry) => entry.status === 'public') ?? null
  return {
    featured,
    rows: current.filter((entry) => entry !== featured).slice(0, TEAM_ROWS),
    total: current.length,
  }
}

/** "ฉบับร่าง · อา. 22 พ.ย." */
export function teamRowSubtitle({ event, status }: ActivityTeamEvent): string {
  const date = formatThaiDateShort(event.startDate, event.endDate)
  return status === 'draft' ? `ฉบับร่าง · ${date}` : date
}

// ---------------------------------------------------------------------------
// To-dos
// ---------------------------------------------------------------------------

/** The to-dos under the ticket card, without the vote the card itself already offers. */
export function todosBelowCard(
  todos: ActivityTodo[],
  card: TicketCardState | { kind: 'signedOut' } | null
): ActivityTodo[] {
  if (card?.kind !== 'today' || card.delegated || card.openVotes === 0) return todos
  const { id } = card.registration.event
  return todos.filter((todo) => todo.kind !== 'vote' || todo.eventId !== id)
}

// ---------------------------------------------------------------------------
// กิจกรรมเปิดรับ
// ---------------------------------------------------------------------------

export interface ScopeChip {
  /** `null` is ทั่วประเทศ. */
  province: string | null
  label: string
  /** `null` until the counts are known. */
  count: number | null
}

export function scopeChips(
  filters: GetActivityFiltersResponse | undefined,
  myProvince: string | null
): ScopeChip[] {
  const countOf = (name: string) =>
    filters ? (filters.provinces.find((entry) => entry.name === name)?.count ?? 0) : null
  const chip = (province: string): ScopeChip => ({
    province,
    label: province,
    count: countOf(province),
  })
  return [
    { province: null, label: 'ทั่วประเทศ', count: filters?.total ?? null },
    ...(myProvince && myProvince !== ONLINE_PROVINCE ? [chip(myProvince)] : []),
    chip(ONLINE_PROVINCE),
  ]
}

/**
 * The scope the section opens on (`defaultOpenScope`), or `undefined` while what
 * decides it is still on its way. A failure settles for ทั่วประเทศ.
 */
export function openingScope({
  signedIn,
  mine,
  mineFailed,
  provinceEvents,
  provinceFailed,
}: {
  signedIn: boolean
  mine: Pick<GetMyActivitiesResponse, 'province' | 'registered'> | undefined
  mineFailed: boolean
  /** The events still taking names in `mine.province`. */
  provinceEvents: ActivityEvent[] | undefined
  provinceFailed: boolean
}): string | null | undefined {
  if (!signedIn) return null
  if (!mine) return mineFailed ? null : undefined
  if (!mine.province || provinceFailed) return null
  if (!provinceEvents) return undefined
  return defaultOpenScope({
    province: mine.province,
    events: provinceEvents,
    registered: mine.registered,
  })
}

/**
 * The rows of the section: soonest first, those the person has already answered
 * only where there are not enough others (their tickets are above).
 */
export function openRows(
  events: ActivityEvent[],
  registered: ActivityRegistration[],
  limit = 3
): ActivityEvent[] {
  const answered = new Set(registered.map((entry) => entry.event.id))
  return [
    ...events.filter((event) => !answered.has(event.id)),
    ...events.filter((event) => answered.has(event.id)),
  ].slice(0, limit)
}

// ---------------------------------------------------------------------------
// All events: filters
// ---------------------------------------------------------------------------

export type DayChoice = 'all' | 'today' | 'tomorrow' | 'weekend' | 'week' | 'month'

export const DAY_OPTIONS: { value: DayChoice; label: string }[] = [
  { value: 'all', label: 'ทุกวัน' },
  { value: 'today', label: 'วันนี้' },
  { value: 'tomorrow', label: 'พรุ่งนี้' },
  { value: 'weekend', label: 'สุดสัปดาห์นี้' },
  { value: 'week', label: '7 วันข้างหน้า' },
  { value: 'month', label: 'เดือนนี้' },
]

const DAY_MS = 24 * 60 * 60 * 1000

/** The `from` and `to` of a day filter. `today` is `YYYY-MM-DD`; UTC arithmetic only. */
export function dayRange(choice: DayChoice, today: string): { from?: string; to?: string } {
  if (choice === 'all') return {}
  const [year, month, day] = today.split('-').map(Number)
  const utc = Date.UTC(year, month - 1, day)
  const after = (days: number) => new Date(utc + days * DAY_MS).toISOString().slice(0, 10)
  switch (choice) {
    case 'today':
      return { from: today, to: today }
    case 'tomorrow':
      return { from: after(1), to: after(1) }
    case 'weekend': {
      // 0 is Sunday, which is all that is left of its weekend.
      const weekday = new Date(utc).getUTCDay()
      if (weekday === 0) return { from: today, to: today }
      return { from: after(6 - weekday), to: after(7 - weekday) }
    }
    case 'week':
      return { from: today, to: after(6) }
    case 'month':
      // Day 0 of the next month is the last of this one.
      return { from: today, to: new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10) }
  }
}

export interface EventSearch {
  province: string | null
  eventType: string | null
  day: DayChoice
  openOnly: boolean
  q: string
}

export const NO_SEARCH: EventSearch = {
  province: null,
  eventType: null,
  day: 'all',
  openOnly: false,
  q: '',
}

/** `q` as the API takes it. */
export const MAX_QUERY_LENGTH = 100

/** The query of `GET /activities/events`, leaving out what filters nothing. */
export function toEventFilters(
  { province, eventType, day, openOnly, q }: EventSearch,
  today: string
): Omit<ListActivityEventsQuery, 'page'> {
  const query = q.trim().slice(0, MAX_QUERY_LENGTH)
  return {
    ...(province && { province }),
    ...(eventType && { eventType }),
    ...dayRange(day, today),
    ...(openOnly && { openOnly: true }),
    ...(query && { q: query }),
  }
}

export function isFiltered(search: EventSearch): boolean {
  return (
    !!search.province ||
    !!search.eventType ||
    search.day !== 'all' ||
    search.openOnly ||
    !!search.q.trim()
  )
}

/** The filters a link to `/recent-activities` starts with. */
export function searchFromParams(params: {
  [name: string]: string | string[] | undefined
}): EventSearch {
  const one = (name: string) => {
    const value = params[name]
    return (Array.isArray(value) ? value[0] : value) || null
  }
  return {
    province: one('province'),
    eventType: one('eventType'),
    day: DAY_OPTIONS.find((option) => option.value === one('day'))?.value ?? 'all',
    openOnly: one('openOnly') === 'true',
    q: one('q') ?? '',
  }
}

export interface ProvinceOption {
  /** `null` is ทุกจังหวัด. */
  value: string | null
  name: string
  count: number
  /** The person's own province. */
  mine: boolean
}

/**
 * The rows of the province sheet: ทุกจังหวัด, the person's own, ออนไลน์, then
 * those with the most events, those with none last.
 */
export function provinceOptions(
  filters: GetActivityFiltersResponse,
  myProvince: string | null,
  query: string
): ProvinceOption[] {
  const rank = ({ name, online }: { name: string; online: boolean }) =>
    name === myProvince ? 0 : online ? 1 : 2
  const options: ProvinceOption[] = [
    { value: null, name: 'ทุกจังหวัด', count: filters.total, mine: false },
    ...[...filters.provinces]
      // Stable: equal counts keep the API's Thai dictionary order.
      .sort((a, b) => rank(a) - rank(b) || b.count - a.count)
      .map(({ name, count }) => ({ value: name, name, count, mine: name === myProvince })),
  ]
  const needle = query.trim()
  return needle ? options.filter((option) => option.name.includes(needle)) : options
}

// ---------------------------------------------------------------------------
// All events: by day
// ---------------------------------------------------------------------------

export type DayListItem<T> =
  | { type: 'day'; key: string; label: string; dateLabel: string }
  | { type: 'event'; key: string; event: T }

/**
 * Every page loaded so far as one list with a heading per day, so a day split
 * between two pages has one heading. An event two pages both hold (the list
 * moved between the requests) is kept once, an ended one not at all.
 */
export function dayListItems<T extends Pick<ActivityEvent, 'id' | 'startDate' | 'endDate'>>(
  events: T[],
  today: string
): DayListItem<T>[] {
  const unique = [...new Map(notOver(events, today).map((event) => [event.id, event])).values()]
  return groupEventsByDay(unique, today).flatMap(({ date, label, dateLabel, events: onDay }) => [
    { type: 'day' as const, key: date, label, dateLabel },
    ...onDay.map((event) => ({ type: 'event' as const, key: String(event.id), event })),
  ])
}

// ---------------------------------------------------------------------------
// Journey
// ---------------------------------------------------------------------------

/** "20 พ.ย. 68": a past date needs its year, not its weekday. */
export function formatPastDate(date: string): string {
  return formatThaiDateWithYear(date).replace(/^\S+ /, '')
}

/** When a course was passed: the event's day, else the Thai day of `passedAt`. */
export function passDate({
  eventDate,
  passedAt,
}: {
  eventDate: string | null
  passedAt: string | null
}): string | null {
  if (eventDate) return formatPastDate(eventDate)
  const passed = passedAt ? new Date(passedAt) : null
  if (!passed || Number.isNaN(passed.getTime())) return null
  return formatPastDate(bangkokToday(passed))
}
