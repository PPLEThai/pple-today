import { Static, t } from 'elysia'

// The client's view of PPLE Act (docs/activity-redesign.md). Dates are Thai
// calendar dates (`YYYY-MM-DD`) and times Thai time (`HH:MM`), as PPLE Act
// sends them: they stay strings, never `Date`s, so no time zone can move them.

export const ActivityEvent = t.Object({
  id: t.Number(),
  title: t.String(),
  startDate: t.String(),
  endDate: t.String({ description: 'The same day as startDate for a one-day event' }),
  startTime: t.Nullable(t.String()),
  endTime: t.Nullable(t.String()),
  online: t.Boolean(),
  province: t.Nullable(t.String({ description: 'Full Thai name, or ออนไลน์' })),
  place: t.Nullable(
    t.String({ description: 'For an online event, only once the person is registered' })
  ),
  mapUrl: t.Nullable(t.String()),
  coverUrl: t.Nullable(t.String()),
  url: t.String({ description: 'The public address, for sharing' }),
  eventType: t.Nullable(t.String()),
  eventTypeLabel: t.Nullable(t.String()),
  organizerLabel: t.Nullable(t.String()),
  membersOnly: t.Boolean(),
  guestListOnly: t.Boolean(),
  registrationOpen: t.Boolean(),
  capacity: t.Nullable(t.Number()),
  seatsLeft: t.Nullable(t.Number({ description: 'null when there is no limit' })),
  waitlistOpen: t.Boolean(),
})
export type ActivityEvent = Static<typeof ActivityEvent>

export const ActivityRegistration = t.Object({
  event: ActivityEvent,
  daysUntil: t.Number({ description: '0 on the day, and while a several-day event runs' }),
  status: t.Union([t.Literal('registered'), t.Literal('waitlisted'), t.Literal('unable')]),
  waitlistPosition: t.Nullable(t.Number()),
  ticket: t.Nullable(t.Object({ id: t.Number(), qrText: t.String() })),
  checkedInAt: t.Nullable(t.String({ description: 'UTC ISO time' })),
  missingAnswers: t.Number(),
})
export type ActivityRegistration = Static<typeof ActivityRegistration>

export const ActivityTodo = t.Object({
  kind: t.Union([t.Literal('vote'), t.Literal('fill_form')]),
  eventId: t.Number(),
  eventTitle: t.String(),
  count: t.Number(),
})
export type ActivityTodo = Static<typeof ActivityTodo>

export const ActivityTeamEvent = t.Object({
  event: ActivityEvent,
  daysUntil: t.Number(),
  role: t.Union([t.Literal('owner'), t.Literal('manager'), t.Literal('staff')]),
  status: t.Union([t.Literal('draft'), t.Literal('public')]),
  registered: t.Number(),
  waitlisted: t.Number(),
  checkedIn: t.Number(),
})
export type ActivityTeamEvent = Static<typeof ActivityTeamEvent>

// GET /activities/status

export const GetActivityStatusResponse = t.Object({
  enabled: t.Boolean({
    description:
      'Whether the app shows the PPLE Act screens to the caller. false: PPLE Act is not the real source yet (and the caller holds no preview role), cannot be reached, or is not configured here, so the app keeps its old กิจกรรม tab.',
  }),
})
export type GetActivityStatusResponse = Static<typeof GetActivityStatusResponse>

// GET /activities/me

export const GetMyActivitiesResponse = t.Object({
  today: t.String(),
  delegated: t.Boolean({
    description: 'Acting for someone else: `next` and `registered` are that person’s',
  }),
  next: t.Nullable(ActivityRegistration),
  registered: t.Array(ActivityRegistration, { description: 'Not over yet, soonest first' }),
  todos: t.Array(ActivityTodo),
  team: t.Array(ActivityTeamEvent),
  province: t.Nullable(t.String()),
  saved: t.Array(ActivityEvent, { description: 'Saved with the heart, not over yet' }),
})
export type GetMyActivitiesResponse = Static<typeof GetMyActivitiesResponse>

// GET /activities/events

export const ListActivityEventsQuery = t.Object({
  province: t.Optional(t.String({ description: 'Full Thai name, or ออนไลน์' })),
  eventType: t.Optional(t.String()),
  from: t.Optional(t.String({ format: 'date', description: 'Events still on at or after this' })),
  to: t.Optional(t.String({ format: 'date', description: 'Events starting on or before this' })),
  q: t.Optional(t.String({ maxLength: 100 })),
  openOnly: t.Optional(t.Boolean({ description: 'Only events that still take names' })),
  page: t.Optional(t.Number({ minimum: 1, default: 1 })),
  limit: t.Optional(t.Number({ minimum: 1, maximum: 50, default: 20 })),
})
export type ListActivityEventsQuery = Static<typeof ListActivityEventsQuery>

export const ListActivityEventsResponse = t.Object({
  events: t.Array(ActivityEvent, { description: 'Soonest first' }),
  total: t.Number({ description: 'How many match, over every page' }),
  nextPage: t.Nullable(t.Number()),
})
export type ListActivityEventsResponse = Static<typeof ListActivityEventsResponse>

// GET /activities/filters

export const GetActivityFiltersResponse = t.Object({
  total: t.Number(),
  openTotal: t.Number({ description: 'How many of them `openOnly` keeps' }),
  provinces: t.Array(
    t.Object({
      name: t.String(),
      online: t.Boolean(),
      count: t.Number(),
      openCount: t.Number(),
    }),
    { description: 'All 77 provinces and ออนไลน์, with 0 where nothing is coming' }
  ),
  eventTypes: t.Array(t.Object({ key: t.String(), label: t.String(), count: t.Number() })),
})
export type GetActivityFiltersResponse = Static<typeof GetActivityFiltersResponse>

// GET /activities/events/:id

/** What the event page's main button does for this person. */
export const ActivityAction = t.Union([
  t.Literal('register'),
  t.Literal('join_waitlist'),
  t.Literal('show_ticket'),
  t.Literal('on_waitlist'),
  t.Literal('unable'),
  t.Literal('members_only'),
  t.Literal('guest_list_only'),
  t.Literal('full'),
  t.Literal('closed'),
  t.Literal('delegated'),
])
export type ActivityAction = Static<typeof ActivityAction>

export const ActivityEventParams = t.Object({ id: t.Numeric({ minimum: 1 }) })
export type ActivityEventParams = Static<typeof ActivityEventParams>

export const GetActivityEventResponse = t.Object({
  event: ActivityEvent,
  daysUntil: t.Number(),
  description: t.Nullable(t.String()),
  descriptionComplete: t.Boolean({
    description: 'false: only the start of it, PPLE Act’s page has the rest',
  }),
  contact: t.Nullable(
    t.Object({
      name: t.Nullable(t.String()),
      phone: t.Nullable(t.String()),
      note: t.Nullable(t.String()),
    })
  ),
  registration: t.Nullable(ActivityRegistration),
  saved: t.Boolean(),
  action: ActivityAction,
})
export type GetActivityEventResponse = Static<typeof GetActivityEventResponse>

// PUT /activities/events/:id/saved

export const SaveActivityEventBody = t.Object({ saved: t.Boolean() })
export type SaveActivityEventBody = Static<typeof SaveActivityEventBody>

export const SaveActivityEventResponse = t.Object({ eventId: t.Number(), saved: t.Boolean() })
export type SaveActivityEventResponse = Static<typeof SaveActivityEventResponse>

// GET /activities/journey

export const GetActivityJourneyResponse = t.Object({
  attended: t.Number(),
  attendedThisYear: t.Number(),
  provinces: t.Array(t.String()),
  lastAttended: t.Nullable(t.Object({ eventId: t.Number(), title: t.String(), date: t.String() })),
  passes: t.Array(
    t.Object({
      course: t.String(),
      courseLabel: t.String(),
      eventId: t.Number(),
      eventDate: t.Nullable(t.String()),
      passedAt: t.Nullable(t.String()),
    })
  ),
})
export type GetActivityJourneyResponse = Static<typeof GetActivityJourneyResponse>
