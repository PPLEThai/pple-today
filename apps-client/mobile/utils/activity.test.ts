import { describe, expect, it } from 'vitest'

import type { ActivityEvent, ActivityRegistration, ActivityTodo } from '@api/backoffice/app'

import {
  actPaths,
  actRoute,
  bangkokToday,
  daysBetween,
  daysUntilEvent,
  defaultOpenScope,
  eventActionButton,
  eventStatusLine,
  formatBangkokTime,
  formatEventWhen,
  formatThaiDateLong,
  formatThaiDateShort,
  formatThaiDateWithYear,
  formatTimeRange,
  getTicketCardState,
  groupEventsByDay,
  isEventDay,
  mineOnDay,
  relativeDayLabel,
  resolveActivityEnabled,
  todoTitle,
} from './activity'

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
  ticket: { id: 300412, qrText: 'qr' },
  checkedInAt: null,
  missingAnswers: 0,
  ...changes,
})

describe('resolveActivityEnabled', () => {
  it('takes the server’s yes or no over what was remembered', () => {
    expect(resolveActivityEnabled({ enabled: true }, false)).toBe(true)
    expect(resolveActivityEnabled({ enabled: false }, true)).toBe(false)
  })

  it('keeps what was remembered without an answer', () => {
    for (const answer of [undefined, null, '<html>', {}, { enabled: 'true' }]) {
      expect(resolveActivityEnabled(answer, true)).toBe(true)
      expect(resolveActivityEnabled(answer, false)).toBe(false)
    }
  })
})

describe('Act paths', () => {
  it('sends the compact form to join, not the team’s register page', () => {
    expect(actPaths.join(7)).toBe('events/7/join')
    expect(actPaths.event(7)).toBe('events/7')
    expect(actPaths.checkin(7)).toBe('events/7/checkin')
    expect(actPaths.manage(7)).toBe('events/7/manage')
    expect(actPaths.my()).toBe('my')
  })

  it('builds the app route', () => {
    expect(actRoute(actPaths.join(7))).toBe('/act?path=events/7/join')
  })
})

describe('Thai dates', () => {
  it('writes a day short, with the year and long', () => {
    expect(formatThaiDateShort('2026-11-15')).toBe('อา. 15 พ.ย.')
    expect(formatThaiDateWithYear('2026-11-15')).toBe('อา. 15 พ.ย. 69')
    expect(formatThaiDateLong('2026-11-22')).toBe('อาทิตย์ที่ 22 พฤศจิกายน 2569')
  })

  it('treats an end on the same day as one day', () => {
    expect(formatThaiDateShort('2026-11-15', '2026-11-15')).toBe('อา. 15 พ.ย.')
  })

  it('writes a range within a month', () => {
    expect(formatThaiDateShort('2026-11-15', '2026-11-16')).toBe('อา. 15 – จ. 16 พ.ย.')
    expect(formatThaiDateWithYear('2026-11-15', '2026-11-16')).toBe('อา. 15 – จ. 16 พ.ย. 69')
    expect(formatThaiDateLong('2026-11-15', '2026-11-16')).toBe(
      'อาทิตย์ที่ 15 – จันทร์ที่ 16 พฤศจิกายน 2569'
    )
  })

  it('writes a range across months', () => {
    expect(formatThaiDateShort('2026-11-30', '2026-12-01')).toBe('จ. 30 พ.ย. – อ. 1 ธ.ค.')
    expect(formatThaiDateLong('2026-11-30', '2026-12-01')).toBe(
      'จันทร์ที่ 30 พฤศจิกายน – อังคารที่ 1 ธันวาคม 2569'
    )
  })

  it('says both years across new year, in every style', () => {
    expect(formatThaiDateShort('2026-12-31', '2027-01-01')).toBe('พฤ. 31 ธ.ค. 69 – ศ. 1 ม.ค. 70')
    expect(formatThaiDateLong('2026-12-31', '2027-01-01')).toBe(
      'พฤหัสบดีที่ 31 ธันวาคม 2569 – ศุกร์ที่ 1 มกราคม 2570'
    )
  })

  it('knows the leap day', () => {
    expect(formatThaiDateShort('2028-02-29')).toBe('อ. 29 ก.พ.')
    expect(daysBetween('2028-02-28', '2028-03-01')).toBe(2)
  })
})

describe('times', () => {
  it('writes a range, one end, or nothing', () => {
    expect(formatTimeRange('08:00', '14:00')).toBe('08:00–14:00')
    expect(formatTimeRange('08:00', null)).toBe('08:00')
    expect(formatTimeRange(null, '14:00')).toBe('ถึง 14:00')
    expect(formatTimeRange(null, null)).toBeNull()
  })

  it('reads a UTC instant in Bangkok', () => {
    expect(formatBangkokTime('2026-11-15T01:12:00.000Z')).toBe('08:12')
    expect(formatBangkokTime('2026-11-15T18:30:00Z')).toBe('01:30')
    expect(formatBangkokTime('nonsense')).toBeNull()
  })

  it('changes day at Bangkok’s midnight', () => {
    expect(bangkokToday(new Date('2026-11-14T16:59:59Z'))).toBe('2026-11-14')
    expect(bangkokToday(new Date('2026-11-14T17:00:00Z'))).toBe('2026-11-15')
  })
})

describe('formatEventWhen', () => {
  it('shows the date and time, or only the time under a day heading', () => {
    expect(formatEventWhen(event())).toBe('อา. 15 พ.ย. · 08:00–14:00')
    expect(formatEventWhen(event(), { showDate: false })).toBe('08:00–14:00')
  })

  it('keeps the dates of a several-day event under a day heading', () => {
    expect(formatEventWhen(event({ endDate: '2026-11-16' }), { showDate: false })).toBe(
      'อา. 15 – จ. 16 พ.ย. · 08:00–14:00'
    )
  })

  it('manages without times', () => {
    const untimed = event({ startTime: null, endTime: null })
    expect(formatEventWhen(untimed)).toBe('อา. 15 พ.ย.')
    expect(formatEventWhen(untimed, { showDate: false })).toBeNull()
  })
})

describe('days', () => {
  it('labels how far off a day is', () => {
    expect(relativeDayLabel(0)).toBe('วันนี้')
    expect(relativeDayLabel(1)).toBe('พรุ่งนี้')
    expect(relativeDayLabel(8)).toBe('อีก 8 วัน')
  })

  it('counts a running event as today', () => {
    expect(daysUntilEvent({ startDate: '2026-11-13' }, '2026-11-15')).toBe(0)
    expect(daysUntilEvent({ startDate: '2026-11-17' }, '2026-11-15')).toBe(2)
  })

  it('groups events by day, a running one under today', () => {
    const groups = groupEventsByDay(
      [
        event({ id: 1, startDate: '2026-11-12', endDate: '2026-11-15' }),
        event({ id: 2, startDate: '2026-11-14' }),
        event({ id: 3, startDate: '2026-11-15' }),
        event({ id: 4, startDate: '2026-11-22' }),
        event({ id: 5, startDate: '2027-01-01' }),
      ],
      '2026-11-14'
    )
    expect(groups.map((g) => [g.label, g.dateLabel, g.events.map((e) => e.id)])).toEqual([
      ['วันนี้', 'ส. 14 พ.ย.', [1, 2]],
      ['พรุ่งนี้', 'อา. 15 พ.ย.', [3]],
      ['อีก 8 วัน', 'อา. 22 พ.ย.', [4]],
      ['อีก 48 วัน', 'ศ. 1 ม.ค. 70', [5]],
    ])
  })
})

describe('eventStatusLine', () => {
  it('puts the person’s own registration first', () => {
    const closed = event({ registrationOpen: false, membersOnly: true })
    expect(eventStatusLine(closed, { status: 'registered' })).toEqual({
      label: 'ลงทะเบียนแล้ว',
      tone: 'success',
      checked: true,
    })
    expect(eventStatusLine(closed, { status: 'waitlisted' }).label).toBe('อยู่ในรายชื่อสำรอง')
    expect(eventStatusLine(closed, { status: 'unable' }).label).toBe('แจ้งว่าไปไม่ได้')
  })

  it.each([
    [{ registrationOpen: false, membersOnly: true }, 'ปิดรับลงทะเบียนแล้ว', 'muted'],
    [{ membersOnly: true, seatsLeft: 3 }, 'เฉพาะสมาชิกพรรค', 'info'],
    [{ guestListOnly: true }, 'เฉพาะผู้ได้รับเชิญ', 'info'],
    [{ seatsLeft: 12 }, 'เหลือ 12 ที่นั่ง', 'success'],
    [{ seatsLeft: 0, waitlistOpen: true }, 'ที่นั่งเต็ม ลงชื่อสำรองได้', 'warning'],
    [{ seatsLeft: 0 }, 'ที่นั่งเต็ม', 'muted'],
    [{}, 'เปิดรับลงทะเบียน', 'success'],
  ])('%j reads %s', (changes, label, tone) => {
    expect(eventStatusLine(event(changes))).toEqual({ label, tone, checked: false })
  })
})

describe('eventActionButton', () => {
  it.each([
    ['register', 'ลงทะเบียน', 'register', 'form', true],
    ['join_waitlist', 'ลงชื่อสำรอง', 'register', 'form', true],
    ['show_ticket', 'แสดงตั๋ว', 'ticket', 'qr-code', true],
    ['on_waitlist', 'อยู่ในรายชื่อสำรอง', 'event_in_act', null, true],
    ['unable', 'เปลี่ยนการตอบรับ', 'register', 'form', true],
    ['members_only', 'เฉพาะสมาชิกพรรค', 'none', null, false],
    ['guest_list_only', 'เฉพาะผู้ได้รับเชิญ', 'none', null, false],
    ['full', 'ที่นั่งเต็ม', 'none', null, false],
    ['closed', 'ปิดรับลงทะเบียนแล้ว', 'none', null, false],
    ['delegated', 'ขณะปฏิบัติงานแทนผู้อื่น ลงทะเบียนให้ตัวเองไม่ได้', 'none', null, false],
  ] as const)('%s', (action, label, intent, icon, enabled) => {
    expect(eventActionButton(action)).toMatchObject({ label, intent, icon, enabled })
  })
})

describe('mineOnDay', () => {
  const saturday = registration({
    event: event({ id: 1, startDate: '2026-11-14', endDate: '2026-11-14' }),
    daysUntil: 0,
  })
  const sunday = registration({ event: event({ id: 2 }), daysUntil: 1 })
  const mine = { today: '2026-11-14', next: saturday, registered: [saturday, sunday] }

  it('leaves an answer from today as it is', () => {
    expect(mineOnDay(mine, '2026-11-14')).toBe(mine)
    // A phone whose clock is behind does not override the server.
    expect(mineOnDay(mine, '2026-11-13')).toBe(mine)
  })

  it('counts the days again and moves on from an event that has ended', () => {
    const next = { ...sunday, daysUntil: 0 }
    expect(mineOnDay(mine, '2026-11-15')).toEqual({ today: '2026-11-15', next, registered: [next] })
  })

  it('turns tomorrow’s ticket into today’s', () => {
    expect(mineOnDay({ ...mine, next: sunday }, '2026-11-15').next?.daysUntil).toBe(0)
  })

  it('has no next once everything is over', () => {
    expect(mineOnDay(mine, '2026-11-16')).toMatchObject({ next: null, registered: [] })
  })
})

describe('getTicketCardState', () => {
  const state = (
    next: ActivityRegistration | null,
    registered: ActivityRegistration[] = next ? [next] : [],
    todos: ActivityTodo[] = [],
    delegated = false
  ) => getTicketCardState({ next, registered, todos, delegated })

  it('has nothing to show without a registration', () => {
    expect(state(null)).toEqual({ kind: 'none', delegated: false })
    expect(state(null, [], [], true)).toEqual({ kind: 'none', delegated: true })
  })

  it('shows an upcoming ticket, and says when it is someone else’s', () => {
    const next = registration()
    expect(state(next, [next], [], true)).toEqual({
      kind: 'upcoming',
      registration: next,
      delegated: true,
    })
  })

  it('counts the open votes of today’s event only', () => {
    const next = registration({ daysUntil: 0 })
    const vote = { kind: 'vote', eventTitle: '', count: 2 } as const
    expect(
      state(
        next,
        [next],
        [
          { ...vote, eventId: 1 },
          { ...vote, eventId: 2 },
          { ...vote, eventId: 1, kind: 'fill_form' },
        ]
      )
    ).toMatchObject({ kind: 'today', openVotes: 2 })
  })

  it('shows the check-in on the day only', () => {
    const checkedInAt = '2026-11-15T01:12:00Z'
    expect(state(registration({ daysUntil: 0, checkedInAt })).kind).toBe('checkedIn')
    expect(state(registration({ daysUntil: 2, checkedInAt })).kind).toBe('upcoming')
  })

  it('falls back to the soonest waiting-list place', () => {
    const late = registration({ status: 'waitlisted' }, { id: 2, startDate: '2026-12-01' })
    const soon = registration({ status: 'waitlisted' }, { id: 3, startDate: '2026-11-20' })
    expect(state(null, [late, soon])).toMatchObject({ kind: 'waitlisted', registration: soon })
  })

  it('lets `next` win over the waiting list', () => {
    const next = registration()
    const waiting = registration({ status: 'waitlisted' }, { id: 2, startDate: '2026-11-01' })
    expect(state(next, [waiting, next])).toMatchObject({ kind: 'upcoming', registration: next })
  })

  it('never makes `unable` the big card', () => {
    const unable = registration({ status: 'unable' })
    expect(state(unable).kind).toBe('none')
    expect(state(null, [unable]).kind).toBe('none')
  })

  it('puts the ticket on หน้าแรก on the day only', () => {
    expect(isEventDay(state(registration({ daysUntil: 0 })))).toBe(true)
    expect(isEventDay(state(registration({ daysUntil: 0, checkedInAt: 'x' })))).toBe(true)
    expect(isEventDay(state(registration({ daysUntil: 1 })))).toBe(false)
    expect(isEventDay(state(registration({ daysUntil: 0, status: 'waitlisted' })))).toBe(false)
    expect(isEventDay(state(null))).toBe(false)
  })
})

describe('todoTitle', () => {
  it('names what is unfinished', () => {
    expect(todoTitle({ kind: 'fill_form', count: 2 })).toBe('กรอกข้อมูลอีก 2 ข้อ')
    expect(todoTitle({ kind: 'vote', count: 1 })).toBe('โหวตเปิดอยู่ 1 เรื่อง')
  })
})

describe('defaultOpenScope', () => {
  const province = 'สมุทรสงคราม'
  const scope = (events: ActivityEvent[], registered: ActivityRegistration[] = []) =>
    defaultOpenScope({ province, events, registered })

  it('opens on the person’s province when something there takes names', () => {
    expect(scope([event()])).toBe(province)
    expect(scope([event({ seatsLeft: 0, waitlistOpen: true })])).toBe(province)
  })

  it('opens nationwide otherwise', () => {
    expect(scope([])).toBeNull()
    expect(scope([event({ province: 'ภูเก็ต' })])).toBeNull()
    expect(scope([event({ registrationOpen: false })])).toBeNull()
    expect(scope([event({ seatsLeft: 0 })])).toBeNull()
    expect(scope([event()], [registration({ status: 'unable' })])).toBeNull()
    expect(defaultOpenScope({ province: null, events: [event()], registered: [] })).toBeNull()
  })
})
