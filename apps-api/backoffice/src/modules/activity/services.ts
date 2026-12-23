import { InternalErrorCode } from '@pple-today/api-common/dtos'
import { ElysiaLoggerInstance } from '@pple-today/api-common/plugins'
import { err } from '@pple-today/api-common/utils'
import { Static, TSchema } from '@sinclair/typebox'
import { Value } from '@sinclair/typebox/value'
import Elysia from 'elysia'
import { err as fail, ok, Result } from 'neverthrow'

import {
  ActEventPage,
  ActHome,
  ActJourney,
  ActPass,
  ActProvince,
  ActRegistered,
  ActRegistration,
  ActSaved,
  ActSavedChange,
  ActSavedItem,
  ActTeam,
  ActTeamEvent,
  ActTodo,
  ActUpcomingEvent,
  AnswerSource,
  readAnswer,
  readEach,
  toEvent,
  toPass,
  toRegistration,
  toTeamEvent,
  toTodos,
} from './act-answers'
import { CachedRead } from './cached-read'
import { readDataset, readProduction } from './dataset'
import {
  actionFor,
  bangkokToday,
  bySoonest,
  countFilters,
  daysUntil,
  listEvents,
  notOver,
} from './events'
import {
  ActivityAction,
  ActivityEvent,
  ActivityRegistration,
  GetActivityEventResponse,
  GetActivityFiltersResponse,
  GetActivityJourneyResponse,
  GetActivityStatusResponse,
  GetMyActivitiesResponse,
  ListActivityEventsQuery,
  ListActivityEventsResponse,
  SaveActivityEventResponse,
} from './models'
import { ACT_MY_ACTIVITIES, PlatformCall, PlatformClient, PlatformFailure } from './platform-client'

import { AD_ROLE_PREFIX } from '../../constants/roles'
import { ConfigServicePlugin } from '../../plugins/config'
import { ElysiaLoggerPlugin } from '../../plugins/log'

type Code = 'ACTIVITY_NOT_FOUND' | 'ACTIVITY_DELEGATED' | 'ACTIVITY_UNAVAILABLE'

/** Distributes over `C`, so each route's error keeps its own status. */
export type ActivityError<C extends Code = 'ACTIVITY_UNAVAILABLE'> = C extends Code
  ? { code: C; message: string }
  : never

const unavailable = () =>
  err({
    code: InternalErrorCode.ACTIVITY_UNAVAILABLE,
    message: 'PPLE Act is not available right now',
  })
const notFound = () =>
  err({ code: InternalErrorCode.ACTIVITY_NOT_FOUND, message: 'Event not found' })
const delegated = () =>
  err({
    code: InternalErrorCode.ACTIVITY_DELEGATED,
    message: 'Not available while acting for someone else',
  })

/** The caller's `pple-ad:`-prefixed roles, as `AuthGuard.getAdVisibleRoles` reads them. */
export type ReadRoles = () => Promise<Result<string[], unknown>>

/** `platform:admin, hq` as the visible roles they are compared with. */
export const parsePreviewRoles = (value: string | undefined): string[] =>
  (value ?? '')
    .split(',')
    .map((role) => role.trim())
    .filter((role) => role !== '')
    .map((role) => (role.startsWith(AD_ROLE_PREFIX) ? role : `${AD_ROLE_PREFIX}${role}`))

/** The most Act gives in one list. */
const LIST_LIMIT = { limit: '50' }

const answeredWith = (failure: PlatformFailure, status: number, code: string) =>
  failure.kind === 'provider' && failure.status === status && failure.code === code

interface UpcomingEvent {
  event: ActivityEvent
  excerpt: string | null
}

/** PPLE Act, read through the pple-platform (docs/activity-redesign.md). */
export class ActivityService {
  private readonly production: CachedRead<boolean, PlatformFailure>
  private readonly upcoming: CachedRead<UpcomingEvent[], PlatformFailure>
  private readonly provinces: CachedRead<{ id: string; online: boolean }[], PlatformFailure>

  constructor(
    private readonly platform: PlatformClient,
    private readonly logger: Pick<ElysiaLoggerInstance, 'warn'>,
    private readonly options: {
      preview?: boolean
      /** `pple-ad:`-prefixed roles that see the PPLE Act screens before everyone else. */
      previewRoles?: string[]
      now?: () => number
    } = {}
  ) {
    const now = () => this.now()
    this.production = new CachedRead(() => readProduction(platform, logger), now)
    this.upcoming = new CachedRead(
      async () =>
        (await readDataset(platform, logger, 'upcoming', ActUpcomingEvent)).map((items) =>
          items
            .map((item) => ({ event: toEvent(item), excerpt: item.excerpt ?? null }))
            .sort((a, b) => bySoonest(a.event, b.event))
        ),
      now
    )
    this.provinces = new CachedRead(
      () => readDataset(platform, logger, 'provinces', ActProvince),
      now
    )
  }

  private now(): number {
    return this.options.now?.() ?? Date.now()
  }

  /**
   * Whether the app shows the PPLE Act screens: Act says it is the real source
   * (`production` in the Dataset's `status`), this is a preview, or the caller
   * holds a preview role. Never fails: anything that goes wrong is
   * `enabled: false`.
   *
   * `readRoles` gives the caller's visible roles; leave it out for a signed-out
   * caller. It costs a request to the SSO, so it is asked only while the answer
   * depends on it.
   */
  async getStatus(readRoles?: ReadRoles): Promise<GetActivityStatusResponse> {
    if (!this.platform.configured) return { enabled: false }
    if (this.options.preview) return { enabled: true }

    return { enabled: (await this.isProduction()) || (await this.isPreviewer(readRoles)) }
  }

  private async isProduction(): Promise<boolean> {
    try {
      return (await this.production.get()).unwrapOr(false)
    } catch (error) {
      this.logger.warn({
        message: 'Could not tell whether PPLE Act is on',
        error: error instanceof Error ? error.name : 'unknown',
      })
      return false
    }
  }

  private async isPreviewer(readRoles?: ReadRoles): Promise<boolean> {
    const previewRoles = this.options.previewRoles ?? []
    if (!readRoles || previewRoles.length === 0) return false

    // An expired sign-in lands here too, so a failure is not worth a log line.
    const roles = (await readRoles()).unwrapOr<string[]>([])
    return roles.some((role) => previewRoles.includes(role))
  }

  private source(path: string): AnswerSource {
    return { logger: this.logger, entry: ACT_MY_ACTIVITIES, path }
  }

  /** One `act/my-activities` call for the person whose token it is. Never cached. */
  private async askAct<T extends TSchema>(
    schema: T,
    call: Omit<PlatformCall, 'entry' | 'userToken'>,
    userToken: string
  ): Promise<Result<Static<T>, PlatformFailure>> {
    const result = await this.platform.call({ ...call, entry: ACT_MY_ACTIVITIES, userToken })
    if (result.isErr()) return fail(result.error)

    const answer = readAnswer(schema, result.value, this.source(call.path))
    return answer === null ? fail({ kind: 'no_answer', reason: 'unreadable' }) : ok(answer)
  }

  private registrations(items: unknown[], path: string): ActivityRegistration[] {
    return readEach(ActRegistration, items, this.source(path)).map(toRegistration)
  }

  private async upcomingEvents() {
    const today = bangkokToday(this.now())
    return (await this.upcoming.get()).map((events) =>
      events.filter(({ event }) => notOver(event, today))
    )
  }

  async getMine(userToken: string): Promise<Result<GetMyActivitiesResponse, ActivityError>> {
    const [home, registered, saved] = await Promise.all([
      this.askAct(ActHome, { path: '/home' }, userToken),
      this.askAct(ActRegistered, { path: '/registered', query: LIST_LIMIT }, userToken),
      this.askAct(ActSaved, { path: '/saved', query: LIST_LIMIT }, userToken),
    ])
    if (home.isErr()) return unavailable()

    const { today, province, next, todos } = home.value
    // `/home` has only the first few. Most people run none: ask them nothing more.
    const team =
      home.value.team.length === 0
        ? null
        : await this.askAct(ActTeam, { path: '/team', query: LIST_LIMIT }, userToken)
    const source = this.source('/home')
    // `/home` carries a shorter copy of both lists, which stands in for a failed one.
    const nextRegistration = next === null ? null : readAnswer(ActRegistration, next, source)

    return ok({
      today,
      delegated: home.value.delegated,
      next: nextRegistration && toRegistration(nextRegistration),
      registered: registered.isOk()
        ? this.registrations(registered.value.registered, '/registered')
        : this.registrations(home.value.registered, '/home'),
      todos: toTodos(readEach(ActTodo, todos, source)),
      team: (team?.isOk()
        ? readEach(ActTeamEvent, team.value.team, this.source('/team'))
        : readEach(ActTeamEvent, home.value.team, source)
      ).map(toTeamEvent),
      province: province ?? null,
      saved: (saved.isOk()
        ? readEach(ActSavedItem, saved.value.saved, this.source('/saved'))
        : readEach(ActSavedItem, home.value.saved, source)
      ).map((item) => toEvent(item.event)),
    })
  }

  async listEvents(
    query: ListActivityEventsQuery
  ): Promise<Result<ListActivityEventsResponse, ActivityError>> {
    const upcoming = await this.upcomingEvents()
    if (upcoming.isErr()) return unavailable()

    return ok(
      listEvents(
        upcoming.value.map(({ event }) => event),
        query
      )
    )
  }

  async getFilters(): Promise<Result<GetActivityFiltersResponse, ActivityError>> {
    const [upcoming, provinces] = await Promise.all([this.upcomingEvents(), this.provinces.get()])
    if (upcoming.isErr() || provinces.isErr()) return unavailable()

    return ok(
      countFilters(
        upcoming.value.map(({ event }) => event),
        provinces.value
      )
    )
  }

  /** `userToken` is null when signed out. */
  async getEvent(
    id: number,
    userToken: string | null
  ): Promise<
    Result<GetActivityEventResponse, ActivityError<'ACTIVITY_UNAVAILABLE' | 'ACTIVITY_NOT_FOUND'>>
  > {
    if (!Number.isSafeInteger(id)) return notFound()

    if (userToken !== null) {
      const page = await this.eventFromAct(id, userToken)
      if (page) return ok(page)
    }

    // Signed out, or Act's page failed: the Dataset, and for a signed-in person
    // their registrations, which also hold the link-only events they are in.
    const [upcoming, registered] = await Promise.all([
      this.upcomingEvents(),
      userToken === null
        ? null
        : this.askAct(ActRegistered, { path: '/registered', query: LIST_LIMIT }, userToken),
    ])
    const listed = upcoming.isOk() ? upcoming.value.find(({ event }) => event.id === id) : undefined
    const registration = registered?.isOk()
      ? (this.registrations(registered.value.registered, '/registered').find(
          ({ event }) => event.id === id
        ) ?? null)
      : null

    // The registration's card is live, and has an online event's meeting link.
    const event = registration?.event ?? listed?.event
    if (!event) {
      // "Not found" only when everywhere it could be has answered.
      return upcoming.isErr() || registered?.isErr() ? unavailable() : notFound()
    }

    return ok({
      event,
      daysUntil: registration?.daysUntil ?? daysUntil(event.startDate, bangkokToday(this.now())),
      description: listed?.excerpt ?? null,
      descriptionComplete: false,
      contact: null,
      registration,
      saved: false,
      action: actionFor(event, registration),
    })
  }

  /** Null when Act cannot say: unreachable, not found, or an answer we cannot read. */
  private async eventFromAct(
    id: number,
    userToken: string
  ): Promise<GetActivityEventResponse | null> {
    const path = `/events/${id}`
    const result = await this.askAct(ActEventPage, { path }, userToken)
    if (result.isErr()) return null

    const page = result.value
    let registration: ActivityRegistration | null = null
    if (page.registration != null) {
      const item = readAnswer(ActRegistration, page.registration, this.source(path))
      if (!item) return null
      registration = toRegistration(item)
    }

    const event = toEvent(page.event)
    const { contact } = page

    return {
      event,
      daysUntil: page.daysUntil,
      description: page.description ?? null,
      descriptionComplete: true,
      contact: contact
        ? {
            name: contact.name ?? null,
            phone: contact.phone ?? null,
            note: contact.note ?? null,
          }
        : null,
      registration,
      saved: page.saved,
      action: Value.Check(ActivityAction, page.action)
        ? page.action
        : actionFor(event, registration),
    }
  }

  async setSaved(
    id: number,
    saved: boolean,
    userToken: string
  ): Promise<
    Result<
      SaveActivityEventResponse,
      ActivityError<'ACTIVITY_UNAVAILABLE' | 'ACTIVITY_NOT_FOUND' | 'ACTIVITY_DELEGATED'>
    >
  > {
    if (!Number.isSafeInteger(id)) return notFound()

    const result = await this.askAct(
      ActSavedChange,
      { path: `/saved/${id}`, method: 'PUT', body: { saved } },
      userToken
    )
    if (result.isErr()) {
      if (answeredWith(result.error, 404, 'not_found')) return notFound()
      if (answeredWith(result.error, 403, 'delegated')) return delegated()
      return unavailable()
    }

    return ok({ eventId: result.value.eventId, saved: result.value.saved })
  }

  async getJourney(
    userToken: string
  ): Promise<
    Result<GetActivityJourneyResponse, ActivityError<'ACTIVITY_UNAVAILABLE' | 'ACTIVITY_DELEGATED'>>
  > {
    const result = await this.askAct(ActJourney, { path: '/journey' }, userToken)
    if (result.isErr())
      return answeredWith(result.error, 403, 'delegated') ? delegated() : unavailable()

    const { attended, attendedThisYear, provinces, lastAttended, passes } = result.value

    return ok({
      attended,
      attendedThisYear,
      provinces,
      lastAttended: lastAttended && {
        eventId: lastAttended.eventId,
        title: lastAttended.title,
        date: lastAttended.date,
      },
      passes: readEach(ActPass, passes, this.source('/journey')).map(toPass),
    })
  }
}

export const ActivityServicePlugin = new Elysia({ name: 'ActivityServicePlugin' })
  .use([ConfigServicePlugin, ElysiaLoggerPlugin({ name: 'ActivityService' })])
  .decorate(({ configService, loggerService }) => ({
    activityService: new ActivityService(
      new PlatformClient(
        {
          baseUrl: configService.get('PPLE_SERVICES_BASE_URL'),
          bridgeKey: configService.get('PPLE_BRIDGE_KEY'),
        },
        loggerService
      ),
      loggerService,
      {
        preview: configService.get('PPLE_ACTIVITY_PREVIEW'),
        previewRoles: parsePreviewRoles(configService.get('PPLE_ACTIVITY_PREVIEW_ROLES')),
      }
    ),
  }))
