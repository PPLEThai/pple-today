import { GlobalExceptionPlugin } from '@pple-today/api-common/plugins'
import Elysia from 'elysia'
import { err, ok } from 'neverthrow'
import { describe, expect, test, vi } from 'vitest'

import { ActivityController } from '.'

const service = vi.hoisted(() => ({
  getMine: vi.fn(),
  getEvent: vi.fn(),
  setSaved: vi.fn(),
  getJourney: vi.fn(),
  listEvents: vi.fn(),
  getStatus: vi.fn(),
}))

const authGuard = vi.hoisted(() => ({ getAdVisibleRoles: vi.fn() }))

vi.mock('./services', async () => {
  const { default: Elysia } = await import('elysia')
  return {
    ActivityServicePlugin: new Elysia().decorate('activityService', service),
  }
})

// Signed in as anyone: what is under test is the routes, not the sign-in.
vi.mock('../../plugins/auth-guard', async () => {
  const { default: Elysia } = await import('elysia')
  const signedIn = { resolve: () => ({ user: { accessToken: 'token' } }) }
  return {
    AuthGuardPlugin: new Elysia()
      .decorate('authGuard', authGuard)
      .macro({ requiredLocalUser: signedIn, fetchLocalUser: signedIn })
      .as('scoped'),
  }
})

// With the app's error handler, which is what errors are answered through.
const app = new Elysia().use(GlobalExceptionPlugin).use(ActivityController)

const send = (path: string, init?: RequestInit) =>
  app.handle(new Request(`http://localhost/activities${path}`, init))

const unavailable = err({ code: 'ACTIVITY_UNAVAILABLE', message: 'down' })

describe('ActivityController', () => {
  test.each<[keyof typeof service, string, RequestInit?]>([
    ['getMine', '/me'],
    ['getEvent', '/events/1'],
    [
      'setSaved',
      '/events/1/saved',
      { method: 'PUT', body: '{"saved":true}', headers: { 'content-type': 'application/json' } },
    ],
    ['getJourney', '/journey'],
  ])('%s is never kept on the way, not even when it fails', async (method, path, init) => {
    service[method].mockResolvedValue(unavailable)

    const response = await send(path, init)

    expect(response.status).toBe(503)
    expect(response.headers.get('cache-control')).toBe('private, no-store')
  })

  test('/status answers signed out', async () => {
    service.getStatus.mockResolvedValue({ enabled: true })

    const response = await send('/status')

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ enabled: true })
    expect(service.getStatus).toHaveBeenLastCalledWith(undefined)
  })

  test('/status reads the roles of the caller, and is never kept on the way', async () => {
    service.getStatus.mockImplementation(async (readRoles) => {
      await readRoles()
      return { enabled: false }
    })

    const response = await send('/status', { headers: { authorization: 'Bearer token' } })

    expect(response.headers.get('cache-control')).toBe('private, no-store')
    expect(authGuard.getAdVisibleRoles).toHaveBeenCalledWith(
      expect.objectContaining({ authorization: 'Bearer token' })
    )
  })

  test('browsing answers are the same for everyone', async () => {
    service.listEvents.mockResolvedValue(ok({ events: [], total: 0, nextPage: null }))

    const response = await send('/events')

    expect(response.status).toBe(200)
    expect(response.headers.get('cache-control')).toBeNull()
  })
})
