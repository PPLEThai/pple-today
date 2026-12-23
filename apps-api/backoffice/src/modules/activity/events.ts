// Browsing the upcoming events: the Dataset holds them all, so filtering,
// search, paging and counting happen here.

import dayjs from 'dayjs'
import timezone from 'dayjs/plugin/timezone'
import utc from 'dayjs/plugin/utc'

import {
  ActivityAction,
  ActivityEvent,
  ActivityRegistration,
  GetActivityFiltersResponse,
  ListActivityEventsQuery,
  ListActivityEventsResponse,
} from './models'

dayjs.extend(utc)
dayjs.extend(timezone)

/** The Thai calendar date at `now`, the one Act's dates are written in. */
export const bangkokToday = (now: number): string =>
  dayjs(now).tz('Asia/Bangkok').format('YYYY-MM-DD')

/** Whole days until an event's first day; 0 once it has begun. */
export const daysUntil = (startDate: string, today: string): number =>
  Math.max(0, dayjs.utc(startDate).diff(dayjs.utc(today), 'day'))

/** The Dataset can be an hour old, and our copy of it older, so ended events are dropped here. */
export const notOver = (event: ActivityEvent, today: string): boolean => event.endDate >= today

/** Soonest first, as Act orders them: no start time before any time. */
export const bySoonest = (a: ActivityEvent, b: ActivityEvent): number =>
  a.startDate.localeCompare(b.startDate) ||
  (a.startTime ?? '').localeCompare(b.startTime ?? '') ||
  a.id - b.id

/**
 * The button for an event when Act has not decided it. Nothing about
 * membership or guest lists: Act checks those itself at registration.
 */
export function actionFor(
  event: ActivityEvent,
  registration: ActivityRegistration | null
): ActivityAction {
  if (registration) {
    if (registration.status === 'registered') return 'show_ticket'
    return registration.status === 'waitlisted' ? 'on_waitlist' : 'unable'
  }
  if (!event.registrationOpen) return 'closed'
  if (event.seatsLeft === 0) return event.waitlistOpen ? 'join_waitlist' : 'full'
  return 'register'
}

const takesNames = (event: ActivityEvent): boolean =>
  event.registrationOpen && (event.seatsLeft !== 0 || event.waitlistOpen)

/**
 * Thai has no spaces between words, so search is a plain substring. Zero-width
 * characters, often pasted in to break Thai lines, are ignored.
 */
const searchable = (text: string): string =>
  text
    .replace(/[\u00AD\u200B-\u200D\u2060\uFEFF]/g, '')
    .normalize('NFC')
    .toLowerCase()

export function listEvents(
  upcoming: ActivityEvent[],
  query: ListActivityEventsQuery
): ListActivityEventsResponse {
  const { province, eventType, from, to, openOnly } = query
  const q = searchable(query.q ?? '').trim()

  const matches = upcoming.filter(
    (event) =>
      (!province || event.province === province) &&
      (!eventType || event.eventType === eventType) &&
      (!from || event.endDate >= from) &&
      (!to || event.startDate <= to) &&
      (!openOnly || takesNames(event)) &&
      (!q ||
        [event.title, event.place, event.province, event.organizerLabel].some(
          (field) => field !== null && searchable(field).includes(q)
        ))
  )

  const page = Math.floor(query.page ?? 1)
  const limit = Math.floor(query.limit ?? 20)

  return {
    events: matches.slice((page - 1) * limit, page * limit),
    total: matches.length,
    nextPage: page * limit < matches.length ? page + 1 : null,
  }
}

/** Counted from the same list as `listEvents`, so a count is what tapping it shows. */
export function countFilters(
  upcoming: ActivityEvent[],
  provinces: { id: string; online: boolean }[]
): GetActivityFiltersResponse {
  const inProvince = new Map<string, { count: number; openCount: number }>()
  const eventTypes = new Map<string, { key: string; label: string; count: number }>()

  for (const event of upcoming) {
    const { province, eventType, eventTypeLabel } = event
    if (province) {
      const { count, openCount } = inProvince.get(province) ?? { count: 0, openCount: 0 }
      inProvince.set(province, {
        count: count + 1,
        openCount: openCount + (takesNames(event) ? 1 : 0),
      })
    }
    if (!eventType) continue
    const type = eventTypes.get(eventType)
    if (type) type.count += 1
    else eventTypes.set(eventType, { key: eventType, label: eventTypeLabel ?? eventType, count: 1 })
  }

  return {
    total: upcoming.length,
    openTotal: upcoming.filter(takesNames).length,
    // In Thai dictionary order, ออนไลน์ last: the Dataset's own order is by code point.
    provinces: provinces
      .map(({ id, online }) => ({
        name: id,
        online,
        count: 0,
        openCount: 0,
        ...inProvince.get(id),
      }))
      .sort((a, b) => Number(a.online) - Number(b.online) || a.name.localeCompare(b.name, 'th')),
    eventTypes: Array.from(eventTypes.values()).sort(
      (a, b) => b.count - a.count || a.label.localeCompare(b.label, 'th')
    ),
  }
}
