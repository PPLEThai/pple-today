// For tests. PPLE Act's Mock Data (its `registry/*/mocks`), trimmed, and a
// stand-in for the platform that serves it.

import { vi } from 'vitest'

export const meeting = {
  id: 10000012,
  title: 'ประชุมสมาชิกเชียงใหม่ (ตัวอย่าง)',
  startDate: '2030-01-05',
  endDate: '2030-01-05',
  startTime: '09:00',
  endTime: '12:00',
  format: 'onsite',
  province: 'เชียงใหม่',
  place: 'ศูนย์ประสานงานพรรค (ตัวอย่าง)',
  mapUrl: 'https://maps.example/chiangmai',
  coverUrl: null,
  url: 'https://act.ppleth.ai/events/10000012',
  eventType: 'meeting',
  eventTypeLabel: 'การประชุม',
  organizer: 'province_network',
  organizerLabel: 'เครือข่ายจังหวัด',
  membersOnly: false,
  guestListOnly: false,
  registrationOpen: true,
  capacity: 80,
  seatsLeft: 12,
  waitlistOpen: false,
}

export const training = {
  ...meeting,
  id: 10000015,
  title: 'อบรม PP101 รุ่นตัวอย่าง',
  startDate: '2030-01-12',
  endDate: '2030-01-13',
  endTime: '16:00',
  url: 'https://act.ppleth.ai/events/10000015',
  eventType: 'training',
  eventTypeLabel: 'การอบรม',
  organizer: 'central',
  organizerLabel: 'ส่วนกลาง',
  membersOnly: true,
  capacity: 50,
  seatsLeft: 0,
  waitlistOpen: true,
}

export const online = {
  ...meeting,
  id: 10000018,
  title: 'เสวนาออนไลน์ (ตัวอย่าง)',
  startDate: '2030-01-08',
  endDate: '2030-01-08',
  startTime: '19:00',
  endTime: '20:30',
  format: 'online',
  province: 'ออนไลน์',
  place: null,
  mapUrl: null,
  url: 'https://act.ppleth.ai/events/10000018',
  eventType: 'knowledge_center',
  eventTypeLabel: 'Knowledge Center',
  organizer: 'central',
  organizerLabel: 'ส่วนกลาง',
  capacity: null,
  seatsLeft: null,
}

export const upcoming = [
  { ...meeting, excerpt: 'พบปะสมาชิกและวางแผนงานปีใหม่', courses: [] },
  { ...training, excerpt: 'หลักสูตรพื้นฐานของสมาชิกพรรค สองวันเต็ม', courses: ['PP101'] },
  { ...online, excerpt: null, courses: [] },
]

export const provinces = ['กรุงเทพมหานคร', 'เชียงใหม่', 'ออนไลน์'].map((id) => ({
  id,
  online: id === 'ออนไลน์',
  today: 0,
  upcoming: 0,
  openForRegistration: 0,
}))

export const ticketed = {
  event: { ...meeting, path: '/events/10000012' },
  daysUntil: 1,
  status: 'registered',
  waitlistPosition: null,
  ticket: { id: 300012, qrText: 'PPLEACT1:E10000012:T300012' },
  checkedInAt: null,
  missingAnswers: 2,
}

export const waitlisted = {
  event: training,
  daysUntil: 8,
  status: 'waitlisted',
  waitlistPosition: 3,
  ticket: null,
  checkedInAt: null,
  missingAnswers: 0,
}

export const savedItem = {
  event: online,
  daysUntil: 4,
  registered: false,
  saved: true,
  canRegister: true,
}

export const home = {
  today: '2030-01-04',
  delegated: false,
  next: ticketed,
  registered: [ticketed],
  todos: [
    { kind: 'vote', eventId: meeting.id, eventTitle: meeting.title, count: 1 },
    { kind: 'fill_form', eventId: meeting.id, eventTitle: meeting.title, count: 2 },
  ],
  province: 'เชียงใหม่',
  inProvince: [],
  online: [],
  suggested: [],
  saved: [savedItem],
  team: [
    {
      event: meeting,
      daysUntil: 1,
      role: 'owner',
      status: 'public',
      registered: 68,
      waitlisted: 0,
      checkedIn: 0,
      manageUrl: 'https://act.ppleth.ai/events/10000012/manage',
      managePath: '/events/10000012/manage',
    },
  ],
  unread: 3,
}

export const eventPage = {
  event: meeting,
  daysUntil: 1,
  description: 'รายละเอียดเต็ม',
  contact: { name: 'ผู้ประสานงาน (ตัวอย่าง)', phone: '0800000000', note: null },
  registration: ticketed,
  saved: true,
  canRegister: false,
  action: 'show_ticket',
}

export const journey = {
  attended: 7,
  attendedThisYear: 3,
  provinces: ['เชียงใหม่', 'ลำพูน'],
  firstAttendedOn: '2029-03-09',
  lastAttended: { eventId: 10000008, title: 'อบรม PP101 รุ่นทดสอบ', date: '2029-11-20' },
  passes: [
    {
      course: 'pp101',
      courseLabel: 'PP101',
      trainingTypes: ['pp101_onsite'],
      passedAt: '2029-11-20T09:30:00Z',
      eventId: 10000008,
      eventTitle: 'อบรม PP101 รุ่นทดสอบ',
      eventDate: '2029-11-20',
    },
  ],
}

export const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', ...headers },
  })

export const page = (objects: unknown[], next: string | null = null, snapshot = 1) =>
  json({ objects, next, snapshot, sweptAt: '2030-01-04T00:00:00Z' })

/** The singleton `status`; null before the platform's first sweep. */
export const status = (object: { production?: unknown } | null) =>
  json({ object, snapshot: 1, sweptAt: '2030-01-04T00:00:00Z' })

export type Route = (url: URL, init: RequestInit) => Response | Promise<Response>

/** Everything deployed and answering. */
export const allRoutes = (): Record<string, Route> => ({
  'GET /act/events/status': () => status({ production: false }),
  'GET /act/events/upcoming': () => page(upcoming),
  'GET /act/events/provinces': () => page(provinces),
  'GET /act/my-activities/home': () => json(home),
  'GET /act/my-activities/registered': () => json({ registered: [ticketed, waitlisted] }),
  'GET /act/my-activities/saved': () => json({ saved: [savedItem] }),
  'GET /act/my-activities/team': () => json({ team: home.team }),
  'GET /act/my-activities/journey': () => json(journey),
  [`GET /act/my-activities/events/${meeting.id}`]: () => json(eventPage),
})

/** A route that is not there answers as Act does: 404, without `x-pple-error`. */
export const fakePlatform = (routes: Record<string, Route>) =>
  vi.fn(async (input: string | URL | Request, init: RequestInit = {}) => {
    const url = new URL(String(input))
    const route = routes[`${init.method} ${url.pathname}`]
    return route ? route(url, init) : json({ error: 'not_found' }, 404)
  })
