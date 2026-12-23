/**
 * The pure rules of the event page, the ticket and Act inside the app
 * (docs/activity-redesign.md). The shared wording rules are in `./activity`.
 */

import type { ActivityEvent, ActivityRegistration } from '@api/backoffice/app'

import {
  daysUntilEvent,
  formatBangkokTime,
  formatThaiDateLong,
  formatThaiDateWithYear,
  formatTimeRange,
  relativeDayLabel,
} from './activity'

// ---------------------------------------------------------------------------
// Route params
// ---------------------------------------------------------------------------

/** The event id of `/event/[eventId]`, `null` when it cannot be one. */
export function parseEventId(param: unknown): number | null {
  if (typeof param !== 'string' || !/^[1-9]\d*$/.test(param)) return null
  const id = Number(param)
  return Number.isSafeInteger(id) ? id : null
}

// What `actPaths` makes, and nothing else.
const ACT_PATH = /^(my|events\/[1-9]\d{0,14}(\/(join|checkin|manage))?)$/

/**
 * `path` of `/act?path=…` when it is one of Act's, else `undefined`: Act's home.
 * It can come from a deep link, and is joined onto Act's address.
 */
export function safeActPath(param: unknown): string | undefined {
  return typeof param === 'string' && ACT_PATH.test(param) ? param : undefined
}

// ---------------------------------------------------------------------------
// The event page
// ---------------------------------------------------------------------------

/** `daysUntil` is 0 for an event that is over too, so ask the dates. */
export function isEventOver(event: Pick<ActivityEvent, 'endDate'>, today: string): boolean {
  return event.endDate < today
}

export interface DetailLine {
  title: string
  subtitle: string | null
}

export function eventDateLine(
  event: Pick<ActivityEvent, 'startDate' | 'endDate' | 'startTime' | 'endTime'>,
  today: string
): DetailLine {
  const time = formatTimeRange(event.startTime, event.endTime)
  const day = isEventOver(event, today) ? 'จบแล้ว' : relativeDayLabel(daysUntilEvent(event, today))
  return {
    title: formatThaiDateLong(event.startDate, event.endDate),
    subtitle: [time && `${time} น.`, day].filter(Boolean).join(' · '),
  }
}

/** For an online event `place` may be the meeting link; it is shown as the second line. */
export function eventPlaceLine(
  event: Pick<ActivityEvent, 'online' | 'place' | 'province'>
): DetailLine | null {
  if (event.online) return { title: 'ออนไลน์', subtitle: event.place }
  if (event.place) return { title: event.place, subtitle: event.province }
  return event.province ? { title: event.province, subtitle: null } : null
}

export function eventSeatsLine(
  event: Pick<ActivityEvent, 'capacity' | 'seatsLeft' | 'waitlistOpen'>
): DetailLine | null {
  const { capacity, seatsLeft, waitlistOpen } = event
  const total = capacity === null ? null : `จากทั้งหมด ${capacity} ที่นั่ง`
  if (seatsLeft === null) {
    return capacity === null ? null : { title: `ทั้งหมด ${capacity} ที่นั่ง`, subtitle: null }
  }
  if (seatsLeft <= 0) {
    return { title: 'ที่นั่งเต็ม', subtitle: waitlistOpen ? 'ลงชื่อสำรองได้' : total }
  }
  return { title: `เหลือ ${seatsLeft} ที่นั่ง`, subtitle: total }
}

export interface OwnStatus {
  label: string
  tone: 'success' | 'warning' | 'muted'
}

/** The person's own registration, as the event page says it. */
export function ownStatus(
  registration: Pick<ActivityRegistration, 'status' | 'waitlistPosition' | 'checkedInAt'>
): OwnStatus {
  if (registration.status === 'unable') return { label: 'แจ้งว่าไปไม่ได้', tone: 'muted' }
  if (registration.status === 'waitlisted') {
    const position = registration.waitlistPosition
    return {
      label: position === null ? 'อยู่ในรายชื่อสำรอง' : `อยู่ในรายชื่อสำรอง ลำดับที่ ${position}`,
      tone: 'warning',
    }
  }
  return {
    label: checkedInLabel(registration.checkedInAt) ?? 'ลงทะเบียนแล้ว',
    tone: 'success',
  }
}

function checkedInLabel(checkedInAt: string | null): string | null {
  if (!checkedInAt) return null
  const time = formatBangkokTime(checkedInAt)
  return time ? `เช็คอินแล้ว ${time} น.` : 'เช็คอินแล้ว'
}

/** A `tel:` link for the first number written in `phone`, `null` when there is none. */
export function telUrl(phone: string): string | null {
  const first = /\+?\d[\d\s()-]*/.exec(phone)?.[0] ?? ''
  const number = first.replace(/[^\d+]/g, '')
  return number.replace('+', '').length >= 3 ? `tel:${number}` : null
}

/**
 * What the share sheet gets: the public address only. `place` and `mapUrl` of an
 * online event may be a meeting link for registered people, so they never go.
 */
export function eventShareContent(
  event: Pick<ActivityEvent, 'url'>,
  os: string
): { url: string } | { message: string } {
  // Android's share sheet ignores `url`.
  return os === 'ios' ? { url: event.url } : { message: event.url }
}

// ---------------------------------------------------------------------------
// Add to calendar
// ---------------------------------------------------------------------------

/**
 * The system's add-event screen needs no calendar permission on Android and from
 * iOS 17. Earlier iOS would have to ask for one, so the link is not offered there.
 */
export function canAddToCalendar(os: string, version: string | number): boolean {
  if (os === 'android') return true
  return os === 'ios' && Number.parseInt(String(version), 10) >= 17
}

export interface CalendarEventDetails {
  title: string
  startDate: Date
  endDate: Date
  allDay: boolean
  timeZone?: string
  location?: string
  notes: string
  url: string
}

const HOUR_MS = 60 * 60 * 1000

const thaiTime = (date: string, time: string) => new Date(`${date}T${time.slice(0, 5)}:00+07:00`)

/**
 * An all-day event's two dates. Android reads them as UTC days with the end
 * excluded; iOS as days on the phone's own calendar with the end included.
 */
function allDayDates(startDate: string, endDate: string, os: string) {
  const [startYear, startMonth, startDay] = startDate.split('-').map(Number)
  const [endYear, endMonth, endDay] = endDate.split('-').map(Number)
  if (os === 'android') {
    return {
      startDate: new Date(Date.UTC(startYear, startMonth - 1, startDay)),
      endDate: new Date(Date.UTC(endYear, endMonth - 1, endDay + 1)),
    }
  }
  // Noon: far enough from midnight for any clock change.
  return {
    startDate: new Date(startYear, startMonth - 1, startDay, 12),
    endDate: new Date(endYear, endMonth - 1, endDay, 12),
  }
}

/** Events over several days, and events with no start time, are all-day. */
export function calendarEventDetails(
  event: Pick<
    ActivityEvent,
    | 'title'
    | 'startDate'
    | 'endDate'
    | 'startTime'
    | 'endTime'
    | 'online'
    | 'place'
    | 'province'
    | 'url'
  >,
  os: string
): CalendarEventDetails {
  // A calendar can be shared with others: no meeting link goes into it.
  const location = event.online
    ? 'ออนไลน์'
    : [event.place, event.province].filter(Boolean).join(', ')
  const common = {
    title: event.title,
    location: location || undefined,
    notes: event.url,
    url: event.url,
  }
  if (event.startDate !== event.endDate || !event.startTime) {
    return { ...common, ...allDayDates(event.startDate, event.endDate, os), allDay: true }
  }
  const start = thaiTime(event.startDate, event.startTime)
  const end = event.endTime ? thaiTime(event.endDate, event.endTime) : null
  return {
    ...common,
    startDate: start,
    endDate: end && end > start ? end : new Date(start.getTime() + HOUR_MS),
    allDay: false,
    timeZone: 'Asia/Bangkok',
  }
}

// ---------------------------------------------------------------------------
// The ticket
// ---------------------------------------------------------------------------

export type TicketScreenState =
  | { kind: 'signedOut' }
  | { kind: 'loading' }
  | { kind: 'error' }
  | {
      kind: 'ticket'
      registration: ActivityRegistration & { ticket: NonNullable<ActivityRegistration['ticket']> }
      /** The copy kept on this phone. */
      fromPhone: boolean
    }
  /** `registration` is null when the person has none for this event. */
  | { kind: 'noTicket'; registration: ActivityRegistration | null }

export interface TicketScreenInput {
  eventId: number
  signedIn: boolean
  /** `useActivityTickets()` */
  tickets: { registrations: ActivityRegistration[]; fromPhone: boolean }
  /** `/activities/me`: answered by the network, still asking, or failed. */
  mine: 'answered' | 'pending' | 'failed'
  /** The event page's query. */
  detail: {
    pending: boolean
    data?: { registration: ActivityRegistration | null; descriptionComplete: boolean }
  }
}

function fromRegistration(
  registration: ActivityRegistration,
  fromPhone: boolean
): TicketScreenState {
  const { ticket, status } = registration
  if (status !== 'registered' || !ticket) return { kind: 'noTicket', registration }
  return { kind: 'ticket', registration: { ...registration, ticket }, fromPhone }
}

/**
 * Where the ticket comes from, in order: the network's `/me`, the event page's
 * answer, then the copy on the phone, which is all there is without a network.
 */
export function ticketScreenState({
  eventId,
  signedIn,
  tickets,
  mine,
  detail,
}: TicketScreenInput): TicketScreenState {
  if (!signedIn) return { kind: 'signedOut' }
  const listed = tickets.registrations.find((entry) => entry.event.id === eventId)
  if (listed && !tickets.fromPhone) return fromRegistration(listed, false)
  if (detail.data?.registration) return fromRegistration(detail.data.registration, false)
  // Without Act's own page the answer comes from the public list, which cannot
  // tell "no registration" from "could not ask".
  if (detail.data?.descriptionComplete) return { kind: 'noTicket', registration: null }
  if (listed) return fromRegistration(listed, true)
  if (mine === 'pending' || detail.pending) return { kind: 'loading' }
  if (mine === 'answered') return { kind: 'noTicket', registration: null }
  return { kind: 'error' }
}

export interface TicketPill {
  label: string
  tone: 'day' | 'success' | 'neutral'
}

export function ticketPill(
  registration: Pick<ActivityRegistration, 'event' | 'checkedInAt'>,
  today: string
): TicketPill {
  const checkedIn = checkedInLabel(registration.checkedInAt)
  if (checkedIn) return { label: checkedIn, tone: 'success' }
  if (isEventOver(registration.event, today)) {
    return { label: 'กิจกรรมจบแล้ว', tone: 'neutral' }
  }
  return { label: relativeDayLabel(daysUntilEvent(registration.event, today)), tone: 'day' }
}

/** "อา. 15 พ.ย. 69 · 08:00–14:00 น." */
export function ticketDateLine(
  event: Pick<ActivityEvent, 'startDate' | 'endDate' | 'startTime' | 'endTime'>
): string {
  const date = formatThaiDateWithYear(event.startDate, event.endDate)
  const time = formatTimeRange(event.startTime, event.endTime)
  return time ? `${date} · ${time} น.` : date
}

/** What the ticket screen says when there is no QR to show. */
export function noTicketMessage(
  registration: Pick<ActivityRegistration, 'status' | 'waitlistPosition'> | null
): { title: string; description: string } {
  if (registration?.status === 'waitlisted') {
    const position = registration.waitlistPosition
    return {
      title: 'อยู่ในรายชื่อสำรอง ยังไม่มีตั๋ว',
      description: [position !== null && `ลำดับที่ ${position}`, 'ตั๋วจะขึ้นที่นี่เมื่อได้ที่นั่ง']
        .filter(Boolean)
        .join(' · '),
    }
  }
  if (registration?.status === 'unable') {
    return { title: 'แจ้งว่าไปไม่ได้', description: 'จึงไม่มีตั๋วของกิจกรรมนี้' }
  }
  return {
    title: 'ยังไม่มีตั๋วของกิจกรรมนี้',
    description: 'ลงทะเบียนแล้ว ตั๋วเข้ากิจกรรมจะขึ้นที่นี่',
  }
}
