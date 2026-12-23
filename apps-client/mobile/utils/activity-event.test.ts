import { describe, expect, it } from 'vitest'

import type { ActivityEvent, ActivityRegistration } from '@api/backoffice/app'

import { actPaths } from './activity'
import {
  calendarEventDetails,
  canAddToCalendar,
  eventDateLine,
  eventPlaceLine,
  eventSeatsLine,
  eventShareContent,
  isEventOver,
  noTicketMessage,
  ownStatus,
  parseEventId,
  safeActPath,
  telUrl,
  ticketDateLine,
  ticketPill,
  ticketScreenState,
  TicketScreenInput,
} from './activity-event'

const event = (changes: Partial<ActivityEvent> = {}): ActivityEvent => ({
  id: 1,
  title: 'SUP & SAVE',
  startDate: '2026-11-15',
  endDate: '2026-11-15',
  startTime: '08:00',
  endTime: '14:00',
  online: false,
  province: 'สมุทรสงคราม',
  place: 'วัดเทพประสิทธิ์คณาวาส',
  mapUrl: null,
  coverUrl: null,
  url: 'https://act.ppleth.ai/events/1',
  eventType: null,
  eventTypeLabel: null,
  organizerLabel: null,
  membersOnly: false,
  guestListOnly: false,
  registrationOpen: true,
  capacity: null,
  seatsLeft: null,
  waitlistOpen: false,
  ...changes,
})

const registration = (
  changes: Partial<ActivityRegistration> = {},
  eventChanges: Partial<ActivityEvent> = {}
): ActivityRegistration => ({
  event: event(eventChanges),
  daysUntil: 1,
  status: 'registered',
  waitlistPosition: null,
  ticket: { id: 300412, qrText: 'PPLEACT1:E1:T300412' },
  checkedInAt: null,
  missingAnswers: 0,
  ...changes,
})

describe('parseEventId', () => {
  it('takes a positive whole number', () => {
    expect(parseEventId('12')).toBe(12)
  })

  it.each(['', '0', '012', '-1', '1.5', 'abc', '1e3', '99999999999999999999', undefined, ['1']])(
    'refuses %j',
    (param) => {
      expect(parseEventId(param)).toBeNull()
    }
  )
})

describe('safeActPath', () => {
  it('takes every path actPaths makes', () => {
    for (const build of Object.values(actPaths)) {
      const path = build(42)
      expect(safeActPath(path)).toBe(path)
    }
  })

  it.each([
    '',
    '/my',
    'events',
    'events/0',
    'events/1/register',
    'events/1/join/x',
    'events/1/join?next=x',
    'events/1#x',
    'events/../backoffice',
    'my/..',
    'https://example.com',
    '//example.com',
    'my\n',
    undefined,
    ['my'],
  ])('sends %j to Act’s home', (path) => {
    expect(safeActPath(path)).toBeUndefined()
  })
})

describe('event page lines', () => {
  it('counts an event as over only after its last day', () => {
    expect(isEventOver(event(), '2026-11-15')).toBe(false)
    expect(isEventOver(event(), '2026-11-16')).toBe(true)
  })

  it('says the day and how far off it is', () => {
    expect(eventDateLine(event(), '2026-11-07')).toEqual({
      title: 'อาทิตย์ที่ 15 พฤศจิกายน 2569',
      subtitle: '08:00–14:00 น. · อีก 8 วัน',
    })
  })

  it('does not call a past event today', () => {
    expect(eventDateLine(event({ startTime: null, endTime: null }), '2026-11-20').subtitle).toBe(
      'จบแล้ว'
    )
  })

  it('shows the place, or what there is of it', () => {
    expect(eventPlaceLine(event())).toEqual({
      title: 'วัดเทพประสิทธิ์คณาวาส',
      subtitle: 'สมุทรสงคราม',
    })
    expect(eventPlaceLine(event({ place: null }))).toEqual({
      title: 'สมุทรสงคราม',
      subtitle: null,
    })
    expect(eventPlaceLine(event({ place: null, province: null }))).toBeNull()
    expect(eventPlaceLine(event({ online: true, place: null }))).toEqual({
      title: 'ออนไลน์',
      subtitle: null,
    })
  })

  it('says the seats', () => {
    expect(eventSeatsLine(event({ capacity: 80, seatsLeft: 12 }))).toEqual({
      title: 'เหลือ 12 ที่นั่ง',
      subtitle: 'จากทั้งหมด 80 ที่นั่ง',
    })
    expect(eventSeatsLine(event({ capacity: 80, seatsLeft: 0, waitlistOpen: true }))).toEqual({
      title: 'ที่นั่งเต็ม',
      subtitle: 'ลงชื่อสำรองได้',
    })
    expect(eventSeatsLine(event({ capacity: 80 }))?.title).toBe('ทั้งหมด 80 ที่นั่ง')
    expect(eventSeatsLine(event())).toBeNull()
  })

  it('says the person’s own status', () => {
    expect(ownStatus(registration()).label).toBe('ลงทะเบียนแล้ว')
    expect(ownStatus(registration({ checkedInAt: '2026-11-15T01:12:00.000Z' })).label).toBe(
      'เช็คอินแล้ว 08:12 น.'
    )
    expect(ownStatus(registration({ status: 'waitlisted', waitlistPosition: 3 })).label).toBe(
      'อยู่ในรายชื่อสำรอง ลำดับที่ 3'
    )
    expect(ownStatus(registration({ status: 'unable' })).label).toBe('แจ้งว่าไปไม่ได้')
  })

  it('dials the first number written', () => {
    expect(telUrl('081-234-5678')).toBe('tel:0812345678')
    expect(telUrl('โทร +66 81 234 5678, 02-821-5874')).toBe('tel:+66812345678')
    expect(telUrl('ไลน์ @pple')).toBeNull()
  })
})

describe('eventShareContent', () => {
  const online = event({
    online: true,
    place: 'https://meet.example.com/secret',
    mapUrl: 'https://meet.example.com/secret',
  })

  it('shares the public address and nothing else', () => {
    expect(eventShareContent(online, 'ios')).toEqual({ url: online.url })
    expect(eventShareContent(online, 'android')).toEqual({ message: online.url })
  })
})

describe('calendar', () => {
  it('is offered only where no permission is needed', () => {
    expect(canAddToCalendar('android', 34)).toBe(true)
    expect(canAddToCalendar('ios', '17.0')).toBe(true)
    expect(canAddToCalendar('ios', '16.4')).toBe(false)
    expect(canAddToCalendar('web', '1')).toBe(false)
  })

  it('writes a timed event in Thai time', () => {
    const details = calendarEventDetails(event(), 'ios')
    expect(details.allDay).toBe(false)
    expect(details.timeZone).toBe('Asia/Bangkok')
    expect(details.startDate.toISOString()).toBe('2026-11-15T01:00:00.000Z')
    expect(details.endDate.toISOString()).toBe('2026-11-15T07:00:00.000Z')
    expect(details.location).toBe('วัดเทพประสิทธิ์คณาวาส, สมุทรสงคราม')
    expect(details.notes).toBe('https://act.ppleth.ai/events/1')
  })

  it('gives an event with no end an hour', () => {
    const details = calendarEventDetails(event({ endTime: null }), 'ios')
    expect(details.endDate.toISOString()).toBe('2026-11-15T02:00:00.000Z')
  })

  it('makes a several-day event all-day, end excluded on Android', () => {
    const details = calendarEventDetails(event({ endDate: '2026-11-16' }), 'android')
    expect(details.allDay).toBe(true)
    expect(details.timeZone).toBeUndefined()
    expect(details.startDate.toISOString()).toBe('2026-11-15T00:00:00.000Z')
    expect(details.endDate.toISOString()).toBe('2026-11-17T00:00:00.000Z')
  })

  it('keeps the days on the phone’s calendar on iOS, end included', () => {
    const details = calendarEventDetails(event({ startTime: null, endDate: '2026-12-01' }), 'ios')
    expect(details.allDay).toBe(true)
    expect([details.startDate.getMonth(), details.startDate.getDate()]).toEqual([10, 15])
    expect([details.endDate.getMonth(), details.endDate.getDate()]).toEqual([11, 1])
  })

  it('keeps a meeting link out of the calendar', () => {
    const details = calendarEventDetails(
      event({ online: true, place: 'https://meet.example.com/secret' }),
      'ios'
    )
    expect(JSON.stringify(details)).not.toContain('secret')
  })
})

describe('ticketScreenState', () => {
  const input = (changes: Partial<TicketScreenInput> = {}): TicketScreenInput => ({
    eventId: 1,
    signedIn: true,
    tickets: { registrations: [], fromPhone: false },
    mine: 'pending',
    detail: { pending: true },
    ...changes,
  })
  const answer = (value: ActivityRegistration | null, complete = true) => ({
    pending: false,
    data: { registration: value, descriptionComplete: complete },
  })

  it('asks to sign in', () => {
    expect(ticketScreenState(input({ signedIn: false })).kind).toBe('signedOut')
  })

  it('shows the network’s ticket', () => {
    const state = ticketScreenState(
      input({ tickets: { registrations: [registration()], fromPhone: false }, mine: 'answered' })
    )
    expect(state).toMatchObject({ kind: 'ticket', fromPhone: false })
  })

  it('works with no network, from the copy on the phone', () => {
    const tickets = { registrations: [registration()], fromPhone: true }
    for (const detail of [{ pending: true }, { pending: false }]) {
      expect(ticketScreenState(input({ tickets, mine: 'failed', detail }))).toMatchObject({
        kind: 'ticket',
        fromPhone: true,
      })
    }
  })

  it('shows a ticket only the event page knows', () => {
    const state = ticketScreenState(input({ mine: 'failed', detail: answer(registration()) }))
    expect(state).toMatchObject({ kind: 'ticket', fromPhone: false })
  })

  it('prefers the event page’s answer to the phone’s copy', () => {
    const tickets = { registrations: [registration()], fromPhone: true }
    const checkedIn = registration({ checkedInAt: '2026-11-15T01:12:00.000Z' })
    expect(ticketScreenState(input({ tickets, detail: answer(checkedIn) }))).toMatchObject({
      registration: { checkedInAt: checkedIn.checkedInAt },
      fromPhone: false,
    })
    // Cancelled since the copy was made.
    expect(ticketScreenState(input({ tickets, detail: answer(null) })).kind).toBe('noTicket')
    // The public list cannot say there is none.
    expect(ticketScreenState(input({ tickets, detail: answer(null, false) })).kind).toBe('ticket')
  })

  it('has no ticket for the waiting list or an unable answer', () => {
    for (const status of ['waitlisted', 'unable'] as const) {
      const entry = registration({ status, ticket: null })
      expect(ticketScreenState(input({ detail: answer(entry) }))).toEqual({
        kind: 'noTicket',
        registration: entry,
      })
    }
  })

  it('says there is none only once something could say so', () => {
    expect(ticketScreenState(input()).kind).toBe('loading')
    expect(ticketScreenState(input({ mine: 'answered' })).kind).toBe('loading')
    expect(ticketScreenState(input({ mine: 'answered', detail: { pending: false } })).kind).toBe(
      'noTicket'
    )
    expect(ticketScreenState(input({ mine: 'failed', detail: answer(null, false) })).kind).toBe(
      'error'
    )
  })
})

describe('ticket lines', () => {
  it('says why there is no ticket', () => {
    expect(noTicketMessage(registration({ status: 'waitlisted', waitlistPosition: 3 }))).toEqual({
      title: 'อยู่ในรายชื่อสำรอง ยังไม่มีตั๋ว',
      description: 'ลำดับที่ 3 · ตั๋วจะขึ้นที่นี่เมื่อได้ที่นั่ง',
    })
    expect(noTicketMessage(registration({ status: 'unable' })).title).toBe('แจ้งว่าไปไม่ได้')
    expect(noTicketMessage(null).title).toBe('ยังไม่มีตั๋วของกิจกรรมนี้')
  })

  it('says the day, the check-in or that it is over', () => {
    expect(ticketPill(registration(), '2026-11-14')).toEqual({ label: 'พรุ่งนี้', tone: 'day' })
    expect(ticketPill(registration(), '2026-11-20').label).toBe('กิจกรรมจบแล้ว')
    expect(
      ticketPill(registration({ checkedInAt: '2026-11-15T01:12:00.000Z' }), '2026-11-15')
    ).toEqual({ label: 'เช็คอินแล้ว 08:12 น.', tone: 'success' })
  })

  it('writes the date with its year', () => {
    expect(ticketDateLine(event())).toBe('อา. 15 พ.ย. 69 · 08:00–14:00 น.')
  })
})
