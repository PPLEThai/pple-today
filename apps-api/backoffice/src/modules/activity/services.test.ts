import { Value } from '@sinclair/typebox/value'
import { err, ok } from 'neverthrow'
import { describe, expect, test, vi } from 'vitest'

import {
  allRoutes,
  eventPage,
  fakePlatform,
  home,
  json,
  meeting,
  online,
  page,
  Route,
  savedItem,
  status,
  ticketed,
  training,
  upcoming,
  waitlisted,
} from './act-fixtures'
import {
  GetActivityEventResponse,
  GetActivityJourneyResponse,
  GetMyActivitiesResponse,
} from './models'
import { PlatformClient } from './platform-client'
import { ActivityService, parsePreviewRoles } from './services'

// The plugin at the foot of services.ts reads these when imported.
vi.mock('../../plugins/config', async () => {
  const { default: Elysia } = await import('elysia')
  return {
    ConfigServicePlugin: new Elysia({ name: 'ConfigTest' }).decorate('configService', {
      get: () => 'test',
    }),
  }
})
vi.mock('../../plugins/log', async () => {
  const { default: Elysia } = await import('elysia')
  return { ElysiaLoggerPlugin: () => new Elysia().decorate('loggerService', { warn: () => {} }) }
})

const TOKEN = 'user-token-secret'
const down: Route = () =>
  json({ error: 'provider_unavailable' }, 502, { 'x-pple-error': 'provider_unavailable' })

const setup = (
  changes: Record<string, Route | null> = {},
  options: { bridgeKey?: string; now?: string; preview?: boolean; previewRoles?: string[] } = {}
) => {
  const routes = allRoutes()
  for (const [name, route] of Object.entries(changes)) {
    if (route) routes[name] = route
    else delete routes[name]
  }
  const fetch = fakePlatform(routes)
  const warn = vi.fn()
  const clock = { now: Date.parse(options.now ?? '2030-01-04T12:00:00+07:00') }
  const client = new PlatformClient(
    {
      baseUrl: 'https://services.example',
      bridgeKey: 'bridgeKey' in options ? options.bridgeKey : 'bridge-key-secret',
      fetch,
    },
    { warn }
  )
  const service = new ActivityService(
    client,
    { warn },
    {
      preview: options.preview,
      previewRoles: options.previewRoles,
      now: () => clock.now,
    }
  )
  const asked = (path: string) =>
    fetch.mock.calls.filter(([url]) => new URL(String(url)).pathname === path).length
  return { service, fetch, warn, clock, routes, asked }
}

const HOME = 'GET /act/my-activities/home'
const REGISTERED = 'GET /act/my-activities/registered'
const SAVED = 'GET /act/my-activities/saved'
const TEAM = 'GET /act/my-activities/team'
const EVENT = `GET /act/my-activities/events/${meeting.id}`
const STATUS = 'GET /act/events/status'
const UPCOMING = 'GET /act/events/upcoming'
const PUT = `PUT /act/my-activities/saved/${meeting.id}`

describe('browsing', () => {
  test('reads every page of the Dataset once, without a user token', async () => {
    const { service, fetch } = setup({
      [UPCOMING]: (url) =>
        url.searchParams.get('next') === 'two'
          ? page(upcoming.slice(2))
          : page(upcoming.slice(0, 2), 'two'),
    })

    const [first, second] = await Promise.all([service.listEvents({}), service.listEvents({})])

    expect(first._unsafeUnwrap().total).toBe(3)
    expect(second._unsafeUnwrap().total).toBe(3)
    expect(fetch).toHaveBeenCalledTimes(2)
    expect(fetch.mock.calls[0][1]?.headers).not.toHaveProperty('x-pple-user-token')
  })

  test('starts over when the Dataset is swept between pages', async () => {
    let sweep = 1
    const { service, asked } = setup({
      [UPCOMING]: (url) => {
        if (url.searchParams.get('next') === null) return page(upcoming.slice(0, 2), 'two', sweep)
        const answer = page(upcoming.slice(2), null, 2)
        sweep = 2
        return answer
      },
    })

    expect((await service.listEvents({}))._unsafeUnwrap().total).toBe(3)
    expect(asked('/act/events/upcoming')).toBe(4)
  })

  test('drops events that ended before today in Bangkok, also from a kept copy', async () => {
    const { service, clock } = setup({}, { now: '2030-01-05T23:59:00+07:00' })

    expect((await service.listEvents({}))._unsafeUnwrap().total).toBe(3)
    clock.now += 2 * 60_000
    expect((await service.listEvents({}))._unsafeUnwrap().total).toBe(2)
  })

  test('drops and logs one malformed event, keeping the others', async () => {
    const broken = { ...meeting, id: 'x', title: 'secret title' }
    const extra = { ...meeting, somethingNew: true, format: 'hybrid' }
    const { service, warn } = setup({ [UPCOMING]: () => page([broken, extra]) })

    const result = (await service.listEvents({}))._unsafeUnwrap()

    expect(result.events).toHaveLength(1)
    expect(result.events[0]).not.toHaveProperty('somethingNew')
    expect(warn).toHaveBeenCalledWith(
      expect.objectContaining({ entry: 'act/events', path: '/upcoming', field: '/id' })
    )
    expect(JSON.stringify(warn.mock.calls)).not.toContain('secret title')
  })

  test('keeps the last good copy when a refresh fails or makes no sense', async () => {
    const { service, clock, routes } = setup()
    await service.listEvents({})

    for (const route of [down, () => page([{ nothing: 'right' }])]) {
      routes[UPCOMING] = route
      clock.now += 10 * 60_000
      expect((await service.listEvents({}))._unsafeUnwrap().total).toBe(3)
    }
  })

  test('is unavailable with no copy to serve', async () => {
    const { service } = setup({ [UPCOMING]: down })

    expect((await service.listEvents({}))._unsafeUnwrapErr().code).toBe('ACTIVITY_UNAVAILABLE')
    expect((await service.getFilters())._unsafeUnwrapErr().code).toBe('ACTIVITY_UNAVAILABLE')
  })

  test('takes the province names from the provinces Dataset and counts the events', async () => {
    const { service } = setup()

    const filters = (await service.getFilters())._unsafeUnwrap()

    expect(filters.total).toBe(3)
    expect(filters.provinces.map(({ name, count }) => [name, count])).toEqual([
      ['กรุงเทพมหานคร', 0],
      ['เชียงใหม่', 2],
      ['ออนไลน์', 1],
    ])
  })

  test('asks nothing without a Bridge Key', async () => {
    const { service, fetch } = setup({}, { bridgeKey: undefined })

    const results = await Promise.all([
      service.listEvents({}),
      service.getFilters(),
      service.getMine(TOKEN),
      service.getEvent(meeting.id, TOKEN),
      service.getEvent(meeting.id, null),
      service.setSaved(meeting.id, true, TOKEN),
      service.getJourney(TOKEN),
    ])

    for (const result of results) {
      expect(result._unsafeUnwrapErr().code).toBe('ACTIVITY_UNAVAILABLE')
    }
    expect(fetch).not.toHaveBeenCalled()
  })
})

describe('getStatus', () => {
  const act = (production: boolean): Record<string, Route> => ({
    [STATUS]: () => status({ production }),
  })

  test.each<[string, Route, boolean]>([
    ['true', () => status({ production: true }), true],
    ['false', () => status({ production: false }), false],
    ['nothing swept yet', () => status(null), false],
    ['no flag in it', () => status({}), false],
    ['not a boolean', () => status({ production: 'true' }), false],
    ['not published yet', () => json({ error: 'unknown_object_type' }, 404), false],
  ])('follows production: %s', async (_name, route, enabled) => {
    const { service } = setup({ [STATUS]: route })

    expect(await service.getStatus()).toEqual({ enabled })
  })

  test('asks for the flag alone, without a user token', async () => {
    const { service, fetch } = setup(act(true))

    await service.getStatus()

    expect(fetch).toHaveBeenCalledTimes(1)
    expect(fetch.mock.calls[0][1]?.headers).not.toHaveProperty('x-pple-user-token')
  })

  test('is off without a Bridge Key, preview or not, and asks nothing', async () => {
    const { service, fetch } = setup(act(true), { bridgeKey: undefined, preview: true })

    expect(await service.getStatus()).toEqual({ enabled: false })
    expect(fetch).not.toHaveBeenCalled()
  })

  test('is on in a preview whatever Act says', async () => {
    const { service } = setup(act(false), { preview: true })

    expect(await service.getStatus()).toEqual({ enabled: true })
  })

  test('is off when Act cannot be reached and nothing is kept', async () => {
    const { service } = setup({ [STATUS]: down })

    expect(await service.getStatus()).toEqual({ enabled: false })
  })

  test.each([true, false])(
    'keeps the last known answer (%s) while refreshes fail',
    async (production) => {
      const { service, clock, routes } = setup(act(production))
      await service.getStatus()

      routes[STATUS] = down
      clock.now += 10 * 60_000

      expect(await service.getStatus()).toEqual({ enabled: production })
    }
  )

  test('notices the switch once the kept copy is five minutes old', async () => {
    const { service, clock, routes } = setup(act(false))
    expect(await service.getStatus()).toEqual({ enabled: false })

    Object.assign(routes, act(true))
    clock.now += 5 * 60_000

    expect(await service.getStatus()).toEqual({ enabled: true })
  })

  describe('preview roles', () => {
    const previewRoles = ['pple-ad:platform:admin']

    test.each<[string, string[], boolean]>([
      ['holds the role', ['pple-ad:hq', 'pple-ad:platform:admin'], true],
      ['holds others', ['pple-ad:hq', 'pple-ad:ppleToday:admin'], false],
      ['has no active role', [], false],
    ])('while Act is off, a caller who %s', async (_name, roles, enabled) => {
      const { service } = setup(act(false), { previewRoles })

      expect(await service.getStatus(async () => ok(roles))).toEqual({ enabled })
    })

    test('are off when signed out or when the roles cannot be read', async () => {
      const { service } = setup(act(false), { previewRoles })

      expect(await service.getStatus()).toEqual({ enabled: false })
      expect(await service.getStatus(async () => err('sso down'))).toEqual({ enabled: false })
    })

    test('work while Act cannot be reached', async () => {
      const { service } = setup({ [STATUS]: down }, { previewRoles })

      expect(await service.getStatus(async () => ok(previewRoles))).toEqual({ enabled: true })
    })

    test.each<[string, boolean, string[] | undefined]>([
      ['Act is on', true, previewRoles],
      ['no role previews', false, undefined],
    ])('are not asked for when %s', async (_name, production, roles) => {
      const { service } = setup(act(production), { previewRoles: roles })
      const readRoles = vi.fn(async () => ok(['pple-ad:platform:admin']))

      expect(await service.getStatus(readRoles)).toEqual({ enabled: production })
      expect(readRoles).not.toHaveBeenCalled()
    })

    test.each<[string | undefined, string[]]>([
      [undefined, []],
      ['', []],
      ['platform:admin', ['pple-ad:platform:admin']],
      [' platform:admin , pple-ad:hq,', ['pple-ad:platform:admin', 'pple-ad:hq']],
    ])('are read from %j', (value, roles) => {
      expect(parsePreviewRoles(value)).toEqual(roles)
    })
  })

  test('leaves the other routes working while off', async () => {
    const { service } = setup(act(false))

    expect((await service.listEvents({}))._unsafeUnwrap().total).toBe(3)
    expect((await service.getMine(TOKEN)).isOk()).toBe(true)
  })
})

describe('getMine', () => {
  test('puts the answers together', async () => {
    const [first] = home.team
    const { service, fetch } = setup({
      [TEAM]: () => json({ team: [first, { ...first, event: training }] }),
      [HOME]: () =>
        json({
          ...home,
          todos: [...home.todos, { kind: 'new_kind', eventId: 1, eventTitle: 't', count: 1 }],
        }),
    })

    const mine = (await service.getMine(TOKEN))._unsafeUnwrap()

    expect(Value.Check(GetMyActivitiesResponse, mine)).toBe(true)
    expect(mine.next?.event.id).toBe(meeting.id)
    expect(mine.registered.map((item) => item.event.id)).toEqual([meeting.id, training.id])
    expect(mine.todos.map((todo) => todo.kind)).toEqual(['vote', 'fill_form'])
    expect(mine.team).toHaveLength(2)
    expect(mine.team[0]).toMatchObject({ role: 'owner', status: 'public', registered: 68 })
    expect(mine.saved.map((event) => event.id)).toEqual([online.id])
    expect(fetch.mock.calls.map(([url]) => String(url)).sort()).toEqual([
      'https://services.example/act/my-activities/home',
      'https://services.example/act/my-activities/registered?limit=50',
      'https://services.example/act/my-activities/saved?limit=50',
      'https://services.example/act/my-activities/team?limit=50',
    ])
    for (const [, init] of fetch.mock.calls) {
      expect(init?.headers).toHaveProperty('x-pple-user-token', TOKEN)
    }
  })

  test('asks for the whole team list only of someone who runs events', async () => {
    const { service, asked } = setup({ [HOME]: () => json({ ...home, team: [] }) })

    expect((await service.getMine(TOKEN))._unsafeUnwrap().team).toEqual([])
    expect(asked('/act/my-activities/team')).toBe(0)
  })

  test('uses /home’s first few when /team fails', async () => {
    const { service } = setup({ [TEAM]: down })

    expect((await service.getMine(TOKEN))._unsafeUnwrap().team).toHaveLength(1)
  })

  test('asks again every time', async () => {
    const { service, asked } = setup()

    await service.getMine(TOKEN)
    await service.getMine(TOKEN)

    expect(asked('/act/my-activities/home')).toBe(2)
    expect(asked('/act/my-activities/registered')).toBe(2)
  })

  test('uses /home’s lists when /saved is not deployed or /registered fails', async () => {
    const { service } = setup({ [SAVED]: null, [REGISTERED]: down })

    const mine = (await service.getMine(TOKEN))._unsafeUnwrap()

    expect(mine.registered.map((item) => item.event.id)).toEqual([meeting.id])
    expect(mine.saved.map((event) => event.id)).toEqual([online.id])
  })

  test('is unavailable when /home fails', async () => {
    const { service } = setup({ [HOME]: down })

    expect((await service.getMine(TOKEN))._unsafeUnwrapErr().code).toBe('ACTIVITY_UNAVAILABLE')
  })

  test('takes an invalid user token as unavailable, so the app signs no one out', async () => {
    const { service } = setup({
      [HOME]: () =>
        json({ error: 'user_token_invalid' }, 401, { 'x-pple-error': 'user_token_invalid' }),
    })

    expect((await service.getMine(TOKEN))._unsafeUnwrapErr().code).toBe('ACTIVITY_UNAVAILABLE')
  })

  test('drops what it cannot read, one item at a time', async () => {
    const { service, warn } = setup({
      [REGISTERED]: () => json({ registered: [{ ...ticketed, status: 'cancelled' }, waitlisted] }),
      [SAVED]: () => json({ saved: [{ event: null }, savedItem] }),
      [HOME]: () => json({ ...home, next: { broken: true } }),
    })

    const mine = (await service.getMine(TOKEN))._unsafeUnwrap()

    expect(mine.next).toBeNull()
    expect(mine.registered.map((item) => item.status)).toEqual(['waitlisted'])
    expect(mine.saved).toHaveLength(1)
    expect(JSON.stringify(warn.mock.calls)).not.toContain('PPLEACT1')
    expect(JSON.stringify(warn.mock.calls)).not.toContain(TOKEN)
  })
})

describe('getEvent', () => {
  test('signed in, gives Act’s page', async () => {
    const { service, asked } = setup()

    const event = (await service.getEvent(meeting.id, TOKEN))._unsafeUnwrap()

    expect(Value.Check(GetActivityEventResponse, event)).toBe(true)
    expect(event).toMatchObject({
      description: 'รายละเอียดเต็ม',
      descriptionComplete: true,
      contact: { phone: '0800000000' },
      registration: { ticket: { id: 300012 } },
      saved: true,
      action: 'show_ticket',
    })
    expect(asked('/act/events/upcoming')).toBe(0)
  })

  test('computes an action it does not know', async () => {
    const { service } = setup({
      [EVENT]: () => json({ ...eventPage, registration: null, action: 'something_new' }),
    })

    expect((await service.getEvent(meeting.id, TOKEN))._unsafeUnwrap().action).toBe('register')
  })

  test('keeps Act’s action, which knows about membership', async () => {
    const { service } = setup({
      [EVENT]: () => json({ ...eventPage, registration: null, action: 'members_only' }),
    })

    expect((await service.getEvent(meeting.id, TOKEN))._unsafeUnwrap().action).toBe('members_only')
  })

  test.each<[string, Route | null]>([
    ['is not deployed', null],
    ['is unreachable', down],
    ['answers nonsense', () => json({ event: 1 })],
    ['has a registration it cannot read', () => json({ ...eventPage, registration: { a: 1 } })],
  ])('falls back to the Dataset and /registered when Act’s route %s', async (_name, route) => {
    const { service } = setup({ [EVENT]: route })

    const event = (await service.getEvent(meeting.id, TOKEN))._unsafeUnwrap()

    expect(Value.Check(GetActivityEventResponse, event)).toBe(true)
    expect(event).toMatchObject({
      description: 'พบปะสมาชิกและวางแผนงานปีใหม่',
      descriptionComplete: false,
      contact: null,
      registration: { ticket: { id: 300012 } },
      saved: false,
      action: 'show_ticket',
    })
  })

  test('finds a link-only event in the person’s registrations', async () => {
    const { service } = setup({ [EVENT]: null, [UPCOMING]: () => page([]) })

    const event = (await service.getEvent(meeting.id, TOKEN))._unsafeUnwrap()

    expect(event).toMatchObject({ description: null, action: 'show_ticket', daysUntil: 1 })
    expect(event.event.id).toBe(meeting.id)
  })

  test('is not found when neither the Dataset nor /registered has it', async () => {
    const { service } = setup()

    expect((await service.getEvent(1, TOKEN))._unsafeUnwrapErr().code).toBe('ACTIVITY_NOT_FOUND')
    expect((await service.getEvent(1, null))._unsafeUnwrapErr().code).toBe('ACTIVITY_NOT_FOUND')
    expect((await service.getEvent(1.5, null))._unsafeUnwrapErr().code).toBe('ACTIVITY_NOT_FOUND')
  })

  test.each([UPCOMING, REGISTERED])('does not say not found while %s is failing', async (route) => {
    const { service } = setup({ [route]: down })

    expect((await service.getEvent(1, TOKEN))._unsafeUnwrapErr().code).toBe('ACTIVITY_UNAVAILABLE')
  })

  test('signed out, reads only the Dataset', async () => {
    const { service, fetch } = setup()

    const event = (await service.getEvent(training.id, null))._unsafeUnwrap()

    expect(event).toMatchObject({
      daysUntil: 8,
      descriptionComplete: false,
      registration: null,
      saved: false,
      action: 'join_waitlist',
    })
    expect(fetch.mock.calls.every(([url]) => String(url).includes('/act/events/'))).toBe(true)
  })
})

describe('setSaved', () => {
  test('passes the heart on', async () => {
    const { service, fetch } = setup({
      [PUT]: (_url, init) =>
        json({ eventId: meeting.id, ...(JSON.parse(String(init.body)) as object) }),
    })

    const result = await service.setSaved(meeting.id, false, TOKEN)

    expect(result._unsafeUnwrap()).toEqual({ eventId: meeting.id, saved: false })
    expect(fetch.mock.calls[0][1]).toMatchObject({ method: 'PUT', body: '{"saved":false}' })
  })

  test.each<[string, Route | null, string]>([
    ['Act’s 404', null, 'ACTIVITY_NOT_FOUND'],
    ['Act’s delegated', () => json({ error: 'delegated' }, 403), 'ACTIVITY_DELEGATED'],
    [
      'the platform’s 404',
      () => json({ error: 'not_found' }, 404, { 'x-pple-error': 'not_found' }),
      'ACTIVITY_UNAVAILABLE',
    ],
    [
      'the platform’s 403',
      () => json({ error: 'not_granted' }, 403, { 'x-pple-error': 'not_granted' }),
      'ACTIVITY_UNAVAILABLE',
    ],
  ])('reads %s', async (_name, route, code) => {
    const { service } = setup({ [PUT]: route })

    const result = await service.setSaved(meeting.id, true, TOKEN)

    expect(result._unsafeUnwrapErr().code).toBe(code)
  })
})

describe('getJourney', () => {
  test('gives what the app shows', async () => {
    const { service } = setup()

    const result = (await service.getJourney(TOKEN))._unsafeUnwrap()

    expect(Value.Check(GetActivityJourneyResponse, result)).toBe(true)
    expect(result).not.toHaveProperty('firstAttendedOn')
    expect(result.passes[0]).toEqual({
      course: 'pp101',
      courseLabel: 'PP101',
      eventId: 10000008,
      eventDate: '2029-11-20',
      passedAt: '2029-11-20T09:30:00Z',
    })
  })

  test('is refused to a delegate', async () => {
    const { service } = setup({
      'GET /act/my-activities/journey': () => json({ error: 'delegated' }, 403),
    })

    expect((await service.getJourney(TOKEN))._unsafeUnwrapErr().code).toBe('ACTIVITY_DELEGATED')
  })
})
