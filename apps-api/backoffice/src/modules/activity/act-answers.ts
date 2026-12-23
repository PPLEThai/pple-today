// What PPLE Act and the platform answer, checked as it comes in, and turned into
// the client's shapes. Fields we do not know are ignored, and lists are checked
// one item at a time so that one bad event does not lose the rest.

import { ElysiaLoggerInstance } from '@pple-today/api-common/plugins'
import { Static, TSchema } from '@sinclair/typebox'
import { Value } from '@sinclair/typebox/value'
import { t } from 'elysia'

import {
  ActivityEvent,
  ActivityRegistration,
  ActivityTeamEvent,
  ActivityTodo,
  GetActivityJourneyResponse,
} from './models'

export const ONLINE_PROVINCE = 'ออนไลน์'

const DateString = t.String({ pattern: '^\\d{4}-\\d{2}-\\d{2}$' })
/** Act's Dataset may leave out what it does not require, so absent means null. */
const Text = t.Optional(t.Nullable(t.String()))
const Count = t.Optional(t.Nullable(t.Number()))
const Items = t.Array(t.Unknown())

const cardFields = {
  id: t.Integer(),
  title: t.String(),
  startDate: DateString,
  endDate: DateString,
  startTime: Text,
  endTime: Text,
  format: Text,
  province: Text,
  place: Text,
  mapUrl: Text,
  coverUrl: Text,
  url: t.String(),
  eventType: Text,
  eventTypeLabel: Text,
  organizerLabel: Text,
  membersOnly: t.Boolean(),
  guestListOnly: t.Boolean(),
  registrationOpen: t.Boolean(),
  capacity: Count,
  seatsLeft: Count,
  waitlistOpen: t.Boolean(),
}

export const ActCard = t.Object(cardFields)
export const ActUpcomingEvent = t.Object({ ...cardFields, excerpt: Text })
export const ActProvince = t.Object({ id: t.String(), online: t.Boolean() })

/** The singleton `status` of `act/events`. */
export const ActStatus = t.Object({
  object: t.Nullable(t.Object({ production: t.Boolean() })),
})

export const ActDatasetPage = t.Object({
  objects: Items,
  next: t.Nullable(t.String()),
  snapshot: Count,
})

export const ActRegistration = t.Object({
  event: ActCard,
  daysUntil: t.Number(),
  // A status we do not know could mean no ticket, so such a registration is dropped.
  status: t.Union([t.Literal('registered'), t.Literal('waitlisted'), t.Literal('unable')]),
  waitlistPosition: Count,
  ticket: t.Optional(t.Nullable(t.Object({ id: t.Number(), qrText: t.String() }))),
  checkedInAt: Text,
  missingAnswers: t.Optional(t.Number()),
})

export const ActTodo = t.Object({
  kind: t.String(),
  eventId: t.Integer(),
  eventTitle: t.String(),
  count: t.Number(),
})

export const ActTeamEvent = t.Object({
  event: ActCard,
  daysUntil: t.Number(),
  role: t.String(),
  status: t.String(),
  registered: t.Number(),
  waitlisted: t.Number(),
  checkedIn: t.Number(),
})

export const ActSavedItem = t.Object({ event: ActCard })

export const ActHome = t.Object({
  today: DateString,
  delegated: t.Boolean(),
  next: t.Nullable(t.Unknown()),
  registered: Items,
  todos: Items,
  province: Text,
  saved: Items,
  team: Items,
})
export const ActRegistered = t.Object({ registered: Items })
export const ActSaved = t.Object({ saved: Items })
export const ActTeam = t.Object({ team: Items })

export const ActEventPage = t.Object({
  event: ActCard,
  daysUntil: t.Number(),
  description: Text,
  contact: t.Optional(t.Nullable(t.Object({ name: Text, phone: Text, note: Text }))),
  registration: t.Optional(t.Nullable(t.Unknown())),
  saved: t.Boolean(),
  action: t.String(),
})

export const ActSavedChange = t.Object({ eventId: t.Integer(), saved: t.Boolean() })

export const ActPass = t.Object({
  course: t.String(),
  courseLabel: t.String(),
  eventId: t.Integer(),
  eventDate: Text,
  passedAt: Text,
})

export const ActJourney = t.Object({
  attended: t.Number(),
  attendedThisYear: t.Number(),
  provinces: t.Array(t.String()),
  lastAttended: t.Nullable(t.Object({ eventId: t.Integer(), title: t.String(), date: t.String() })),
  passes: Items,
})

export interface AnswerSource {
  logger: Pick<ElysiaLoggerInstance, 'warn'>
  entry: string
  path: string
}

/** `value` if it fits, else null, logging which field did not (never what it held). */
export function readAnswer<T extends TSchema>(
  schema: T,
  value: unknown,
  { logger, entry, path }: AnswerSource
): Static<T> | null {
  if (Value.Check(schema, value)) return value
  logger.warn({
    message: 'PPLE Act answered in an unexpected shape',
    entry,
    path,
    field: Value.Errors(schema, value).First()?.path,
  })
  return null
}

/** The items that fit; the others are dropped. */
export function readEach<T extends TSchema>(
  schema: T,
  values: unknown[],
  source: AnswerSource
): Static<T>[] {
  return values.flatMap((value) => {
    const item = readAnswer(schema, value, source)
    return item === null ? [] : [item]
  })
}

export function toEvent(card: Static<typeof ActCard>): ActivityEvent {
  return {
    id: card.id,
    title: card.title,
    startDate: card.startDate,
    endDate: card.endDate,
    startTime: card.startTime ?? null,
    endTime: card.endTime ?? null,
    online: card.format === 'online' || card.province === ONLINE_PROVINCE,
    province: card.province ?? null,
    place: card.place ?? null,
    mapUrl: card.mapUrl ?? null,
    coverUrl: card.coverUrl ?? null,
    url: card.url,
    eventType: card.eventType ?? null,
    eventTypeLabel: card.eventTypeLabel ?? null,
    organizerLabel: card.organizerLabel ?? null,
    membersOnly: card.membersOnly,
    guestListOnly: card.guestListOnly,
    registrationOpen: card.registrationOpen,
    capacity: card.capacity ?? null,
    seatsLeft: card.seatsLeft ?? null,
    waitlistOpen: card.waitlistOpen,
  }
}

export function toRegistration(item: Static<typeof ActRegistration>): ActivityRegistration {
  return {
    event: toEvent(item.event),
    daysUntil: item.daysUntil,
    status: item.status,
    waitlistPosition: item.waitlistPosition ?? null,
    ticket: item.ticket ? { id: item.ticket.id, qrText: item.ticket.qrText } : null,
    checkedInAt: item.checkedInAt ?? null,
    missingAnswers: item.missingAnswers ?? 0,
  }
}

/** Only the to-dos the app knows how to show. */
export function toTodos(items: Static<typeof ActTodo>[]): ActivityTodo[] {
  return items.flatMap(({ kind, eventId, eventTitle, count }) =>
    kind === 'vote' || kind === 'fill_form' ? [{ kind, eventId, eventTitle, count }] : []
  )
}

/** A role or status we do not know reads as the one that promises least. */
export function toTeamEvent(item: Static<typeof ActTeamEvent>): ActivityTeamEvent {
  return {
    event: toEvent(item.event),
    daysUntil: item.daysUntil,
    role: item.role === 'owner' || item.role === 'manager' ? item.role : 'staff',
    status: item.status === 'public' ? 'public' : 'draft',
    registered: item.registered,
    waitlisted: item.waitlisted,
    checkedIn: item.checkedIn,
  }
}

export function toPass(pass: Static<typeof ActPass>): GetActivityJourneyResponse['passes'][number] {
  return {
    course: pass.course,
    courseLabel: pass.courseLabel,
    eventId: pass.eventId,
    eventDate: pass.eventDate ?? null,
    passedAt: pass.passedAt ?? null,
  }
}
