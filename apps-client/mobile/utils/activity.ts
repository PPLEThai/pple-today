/**
 * The pure rules of the กิจกรรม screens (docs/activity-redesign.md): Act's paths,
 * Thai dates, and what an event, a registration or an action reads as.
 *
 * Dates are Thai calendar dates (`YYYY-MM-DD`) and times Thai time (`HH:MM`), as
 * the API sends them. They are only ever read as written: every `Date` below is
 * UTC arithmetic on the calendar fields, so the phone's time zone cannot move a
 * day.
 */

import type {
  ActivityAction,
  ActivityEvent,
  ActivityRegistration,
  GetMyActivitiesResponse,
} from '@api/backoffice/app'

// ---------------------------------------------------------------------------
// The switch
// ---------------------------------------------------------------------------

/**
 * Whether the app shows the PPLE Act screens. `answer` is what
 * `GET /activities/status` last said, if it has; anything that is not a yes or
 * no (a failure, an older API's 404) keeps what was remembered.
 */
export function resolveActivityEnabled(answer: unknown, remembered: boolean): boolean {
  const enabled = (answer as { enabled?: unknown } | null | undefined)?.enabled
  return typeof enabled === 'boolean' ? enabled : remembered
}

// ---------------------------------------------------------------------------
// Act's paths
// ---------------------------------------------------------------------------

/** PPLE Act (ระบบกิจกรรม), a mini app. */
export const ACT_MINI_APP_SLUG = 'solid-aqua-bee'

/** Paths inside Act, relative to the mini app. */
export const actPaths = {
  /** The compact form. Act's `register` is the team's page for signing up someone else. */
  join: (eventId: number) => `events/${eventId}/join`,
  event: (eventId: number) => `events/${eventId}`,
  checkin: (eventId: number) => `events/${eventId}/checkin`,
  manage: (eventId: number) => `events/${eventId}/manage`,
  my: () => 'my',
}

/** The app route that shows Act at `path` (one of `actPaths`). */
export function actRoute(path: string): `/act?path=${string}` {
  return `/act?path=${path}`
}

// ---------------------------------------------------------------------------
// Dates and times
// ---------------------------------------------------------------------------

const WEEKDAYS_SHORT = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.']
const WEEKDAYS_LONG = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์']
const MONTHS_SHORT = [
  'ม.ค.',
  'ก.พ.',
  'มี.ค.',
  'เม.ย.',
  'พ.ค.',
  'มิ.ย.',
  'ก.ค.',
  'ส.ค.',
  'ก.ย.',
  'ต.ค.',
  'พ.ย.',
  'ธ.ค.',
]
const MONTHS_LONG = [
  'มกราคม',
  'กุมภาพันธ์',
  'มีนาคม',
  'เมษายน',
  'พฤษภาคม',
  'มิถุนายน',
  'กรกฎาคม',
  'สิงหาคม',
  'กันยายน',
  'ตุลาคม',
  'พฤศจิกายน',
  'ธันวาคม',
]

const BANGKOK_OFFSET_MS = 7 * 60 * 60 * 1000
const DAY_MS = 24 * 60 * 60 * 1000

function parseDate(date: string) {
  const [year, month, day] = date.split('-').map(Number)
  const utc = Date.UTC(year, month - 1, day)
  return {
    year,
    month: month - 1,
    day,
    weekday: new Date(utc).getUTCDay(),
    utc,
    /** Buddhist year. */
    be: year + 543,
  }
}

/** Today's date in Asia/Bangkok, `YYYY-MM-DD`. Thailand has no daylight saving. */
export function bangkokToday(now: Date = new Date()): string {
  return new Date(now.getTime() + BANGKOK_OFFSET_MS).toISOString().slice(0, 10)
}

/** Whole days from `from` to `to`; negative when `to` is earlier. */
export function daysBetween(from: string, to: string): number {
  return Math.round((parseDate(to).utc - parseDate(from).utc) / DAY_MS)
}

/** `daysUntil` as the API counts it: 0 on the day, and while a several-day event runs. */
export function daysUntilEvent(event: Pick<ActivityEvent, 'startDate'>, today: string): number {
  return Math.max(0, daysBetween(today, event.startDate))
}

/** "อา. 15 – จ. 16 พ.ย.", saying a shared month and year once. */
function shortRange(start: string, end: string | undefined, withYear: boolean): string {
  const from = parseDate(start)
  const head = `${WEEKDAYS_SHORT[from.weekday]} ${from.day}`
  const year = (be: number) => (withYear ? ` ${String(be).slice(-2)}` : '')
  if (!end || end === start) {
    return `${head} ${MONTHS_SHORT[from.month]}${year(from.be)}`
  }
  const to = parseDate(end)
  const tail = `${WEEKDAYS_SHORT[to.weekday]} ${to.day} ${MONTHS_SHORT[to.month]}`
  // A range over new year is unreadable without both years.
  if (from.year !== to.year) {
    return `${head} ${MONTHS_SHORT[from.month]} ${String(from.be).slice(-2)} – ${tail} ${String(to.be).slice(-2)}`
  }
  if (from.month !== to.month) {
    return `${head} ${MONTHS_SHORT[from.month]} – ${tail}${year(to.be)}`
  }
  return `${head} – ${tail}${year(to.be)}`
}

/** "อา. 15 พ.ย."; with `endDate`, "อา. 15 – จ. 16 พ.ย." */
export function formatThaiDateShort(startDate: string, endDate?: string): string {
  return shortRange(startDate, endDate, false)
}

/** "อา. 15 พ.ย. 69"; with `endDate`, "อา. 15 – จ. 16 พ.ย. 69" */
export function formatThaiDateWithYear(startDate: string, endDate?: string): string {
  return shortRange(startDate, endDate, true)
}

/** "อาทิตย์ที่ 22 พฤศจิกายน 2569"; a range repeats only what differs. */
export function formatThaiDateLong(startDate: string, endDate?: string): string {
  const from = parseDate(startDate)
  const head = `${WEEKDAYS_LONG[from.weekday]}ที่ ${from.day}`
  if (!endDate || endDate === startDate) {
    return `${head} ${MONTHS_LONG[from.month]} ${from.be}`
  }
  const to = parseDate(endDate)
  const tail = `${WEEKDAYS_LONG[to.weekday]}ที่ ${to.day} ${MONTHS_LONG[to.month]} ${to.be}`
  if (from.year !== to.year) return `${head} ${MONTHS_LONG[from.month]} ${from.be} – ${tail}`
  if (from.month !== to.month) return `${head} ${MONTHS_LONG[from.month]} – ${tail}`
  return `${head} – ${tail}`
}

const hhmm = (time: string) => time.slice(0, 5)

/** "08:00–14:00", "08:00", "ถึง 14:00" or `null`. Add " น." where the design has it. */
export function formatTimeRange(startTime: string | null, endTime: string | null): string | null {
  if (startTime && endTime) return `${hhmm(startTime)}–${hhmm(endTime)}`
  if (startTime) return hhmm(startTime)
  if (endTime) return `ถึง ${hhmm(endTime)}`
  return null
}

/** The Bangkok `HH:MM` of a UTC ISO time (`checkedInAt`), `null` if unreadable. */
export function formatBangkokTime(iso: string): string | null {
  const time = Date.parse(iso)
  if (Number.isNaN(time)) return null
  return new Date(time + BANGKOK_OFFSET_MS).toISOString().slice(11, 16)
}

/**
 * The first line of an event row. A row under a day heading (`showDate: false`)
 * shows only the time, unless the event runs several days.
 */
export function formatEventWhen(
  event: Pick<ActivityEvent, 'startDate' | 'endDate' | 'startTime' | 'endTime'>,
  { showDate = true }: { showDate?: boolean } = {}
): string | null {
  const time = formatTimeRange(event.startTime, event.endTime)
  if (!showDate && event.endDate === event.startDate) return time
  const date = formatThaiDateShort(event.startDate, event.endDate)
  return time ? `${date} · ${time}` : date
}

/** วันนี้ / พรุ่งนี้ / อีก N วัน. A several-day event that is running has `daysUntil` 0. */
export function relativeDayLabel(daysUntil: number): string {
  if (daysUntil <= 0) return 'วันนี้'
  if (daysUntil === 1) return 'พรุ่งนี้'
  return `อีก ${daysUntil} วัน`
}

export interface EventDayGroup<T> {
  /** The day the events are listed under, `YYYY-MM-DD`. */
  date: string
  /** วันนี้ / พรุ่งนี้ / อีก N วัน */
  label: string
  /** "อา. 15 พ.ย.", with the year when it is not this year's. */
  dateLabel: string
  events: T[]
}

/**
 * Events under the day they start; one already running goes under today. Groups
 * are in date order, events keep the order they came in (the API: soonest first).
 */
export function groupEventsByDay<T extends Pick<ActivityEvent, 'startDate'>>(
  events: T[],
  today: string = bangkokToday()
): EventDayGroup<T>[] {
  const byDate = new Map<string, T[]>()
  for (const event of events) {
    // ISO dates sort and compare as strings.
    const date = event.startDate < today ? today : event.startDate
    const group = byDate.get(date)
    if (group) group.push(event)
    else byDate.set(date, [event])
  }
  return [...byDate.keys()].sort().map((date) => ({
    date,
    label: relativeDayLabel(daysBetween(today, date)),
    dateLabel:
      date.slice(0, 4) === today.slice(0, 4)
        ? formatThaiDateShort(date)
        : formatThaiDateWithYear(date),
    events: byDate.get(date)!,
  }))
}

// ---------------------------------------------------------------------------
// Event rows and the event page
// ---------------------------------------------------------------------------

export type EventStatusTone = 'success' | 'info' | 'warning' | 'muted'

export interface EventStatusLine {
  label: string
  tone: EventStatusTone
  /** Draw a check mark before the label (the person is registered). */
  checked: boolean
}

const isFull = (event: Pick<ActivityEvent, 'seatsLeft'>) =>
  event.seatsLeft !== null && event.seatsLeft <= 0

/** The status line of an event row. The person's own registration comes first. */
export function eventStatusLine(
  event: Pick<
    ActivityEvent,
    'membersOnly' | 'guestListOnly' | 'registrationOpen' | 'seatsLeft' | 'waitlistOpen'
  >,
  registration?: Pick<ActivityRegistration, 'status'> | null
): EventStatusLine {
  const line = (label: string, tone: EventStatusTone, checked = false) => ({ label, tone, checked })
  if (registration?.status === 'registered') return line('ลงทะเบียนแล้ว', 'success', true)
  if (registration?.status === 'waitlisted') return line('อยู่ในรายชื่อสำรอง', 'warning')
  if (registration?.status === 'unable') return line('แจ้งว่าไปไม่ได้', 'muted')
  // Once closed, who it was for no longer matters.
  if (!event.registrationOpen) return line('ปิดรับลงทะเบียนแล้ว', 'muted')
  if (event.membersOnly) return line('เฉพาะสมาชิกพรรค', 'info')
  if (event.guestListOnly) return line('เฉพาะผู้ได้รับเชิญ', 'info')
  if (isFull(event)) {
    return event.waitlistOpen
      ? line('ที่นั่งเต็ม ลงชื่อสำรองได้', 'warning')
      : line('ที่นั่งเต็ม', 'muted')
  }
  if (event.seatsLeft !== null) return line(`เหลือ ${event.seatsLeft} ที่นั่ง`, 'success')
  return line('เปิดรับลงทะเบียน', 'success')
}

/**
 * - `register`: open Act's `actPaths.join`
 * - `ticket`: show the ticket
 * - `event_in_act`: open Act's `actPaths.event`
 * - `none`: nothing (the button is disabled)
 */
export type EventActionIntent = 'register' | 'ticket' | 'event_in_act' | 'none'

export interface EventActionButton {
  label: string
  icon: 'qr-code' | 'form' | null
  enabled: boolean
  intent: EventActionIntent
}

const button = (
  label: string,
  intent: EventActionIntent,
  icon: EventActionButton['icon'] = null
): EventActionButton => ({ label, intent, icon, enabled: intent !== 'none' })

const EVENT_ACTION_BUTTONS: Record<ActivityAction, EventActionButton> = {
  register: button('ลงทะเบียน', 'register', 'form'),
  join_waitlist: button('ลงชื่อสำรอง', 'register', 'form'),
  show_ticket: button('แสดงตั๋ว', 'ticket', 'qr-code'),
  on_waitlist: button('อยู่ในรายชื่อสำรอง', 'event_in_act'),
  unable: button('เปลี่ยนการตอบรับ', 'register', 'form'),
  members_only: button('เฉพาะสมาชิกพรรค', 'none'),
  guest_list_only: button('เฉพาะผู้ได้รับเชิญ', 'none'),
  full: button('ที่นั่งเต็ม', 'none'),
  closed: button('ปิดรับลงทะเบียนแล้ว', 'none'),
  delegated: button('ขณะปฏิบัติงานแทนผู้อื่น ลงทะเบียนให้ตัวเองไม่ได้', 'none'),
}

/** The event page's main button for the server's `action`. */
export function eventActionButton(action: ActivityAction): EventActionButton {
  return EVENT_ACTION_BUTTONS[action]
}

// ---------------------------------------------------------------------------
// The ticket card and to-dos
// ---------------------------------------------------------------------------

export type TicketCardState =
  | { kind: 'today'; registration: ActivityRegistration; openVotes: number; delegated: boolean }
  | { kind: 'upcoming'; registration: ActivityRegistration; delegated: boolean }
  | { kind: 'checkedIn'; registration: ActivityRegistration; delegated: boolean }
  | { kind: 'waitlisted'; registration: ActivityRegistration; delegated: boolean }
  | { kind: 'none'; delegated: boolean }

export type TicketCardInput = Pick<
  GetMyActivitiesResponse,
  'next' | 'registered' | 'todos' | 'delegated'
>

/**
 * `/me` as it reads on `today`. The app can stay in memory past midnight, when
 * the answer it holds still counts from the day it was asked: days are counted
 * again and events that have ended are dropped.
 */
export function mineOnDay<T extends Pick<GetMyActivitiesResponse, 'today' | 'next' | 'registered'>>(
  mine: T,
  today: string
): T {
  if (today <= mine.today) return mine
  const onDay = (entry: ActivityRegistration) => ({
    ...entry,
    daysUntil: daysUntilEvent(entry.event, today),
  })
  const isOver = (entry: ActivityRegistration) => entry.event.endDate < today
  const registered = mine.registered.filter((entry) => !isOver(entry)).map(onDay)
  const next =
    mine.next && isOver(mine.next)
      ? (registered.find((entry) => entry.status === 'registered') ?? null)
      : mine.next && onDay(mine.next)
  return { ...mine, today, next, registered }
}

const soonest = (registrations: ActivityRegistration[]) =>
  [...registrations].sort((a, b) => a.event.startDate.localeCompare(b.event.startDate))[0]

/**
 * What the big ticket card shows. The API's `next` wins; without one, the
 * soonest waiting-list place. A `unable` answer is never the big card.
 */
export function getTicketCardState({
  next,
  registered,
  todos,
  delegated,
}: TicketCardInput): TicketCardState {
  const registration =
    next && next.status !== 'unable'
      ? next
      : soonest(registered.filter((entry) => entry.status === 'waitlisted'))
  if (!registration) return { kind: 'none', delegated }
  if (registration.status === 'waitlisted') return { kind: 'waitlisted', registration, delegated }
  if (registration.daysUntil > 0) return { kind: 'upcoming', registration, delegated }
  if (registration.checkedInAt) return { kind: 'checkedIn', registration, delegated }
  const openVotes = todos
    .filter((todo) => todo.kind === 'vote' && todo.eventId === registration.event.id)
    .reduce((sum, todo) => sum + todo.count, 0)
  return { kind: 'today', registration, openVotes, delegated }
}

/** หน้าแรก shows the ticket only on the day (`daysUntil` 0), checked in or not. */
export function isEventDay(state: TicketCardState): boolean {
  return state.kind === 'today' || state.kind === 'checkedIn'
}

/** "กรอกข้อมูลอีก N ข้อ" or "โหวตเปิดอยู่ N เรื่อง". */
export function todoTitle(todo: { kind: 'vote' | 'fill_form'; count: number }): string {
  return todo.kind === 'vote'
    ? `โหวตเปิดอยู่ ${todo.count} เรื่อง`
    : `กรอกข้อมูลอีก ${todo.count} ข้อ`
}

// ---------------------------------------------------------------------------
// กิจกรรมที่เปิดรับ
// ---------------------------------------------------------------------------

const takesNames = (
  event: Pick<ActivityEvent, 'registrationOpen' | 'seatsLeft' | 'waitlistOpen'>
) => event.registrationOpen && (!isFull(event) || event.waitlistOpen)

/**
 * The scope กิจกรรมที่เปิดรับ opens on: the person's province when an event there
 * still takes names and they have no registration for it, else `null`
 * (ทั่วประเทศ). `events` may be any list that holds the province's events.
 */
export function defaultOpenScope({
  province,
  events,
  registered,
}: {
  province: string | null
  events: ActivityEvent[]
  registered: ActivityRegistration[]
}): string | null {
  if (!province) return null
  const mine = new Set(registered.map((entry) => entry.event.id))
  const open = events.some(
    (event) => event.province === province && takesNames(event) && !mine.has(event.id)
  )
  return open ? province : null
}
