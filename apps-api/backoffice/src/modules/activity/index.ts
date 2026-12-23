import { InternalErrorCode } from '@pple-today/api-common/dtos'
import { createErrorSchema, mapErrorCodeToResponse } from '@pple-today/api-common/utils'
import Elysia from 'elysia'

import {
  ActivityEventParams,
  GetActivityEventResponse,
  GetActivityFiltersResponse,
  GetActivityJourneyResponse,
  GetActivityStatusResponse,
  GetMyActivitiesResponse,
  ListActivityEventsQuery,
  ListActivityEventsResponse,
  SaveActivityEventBody,
  SaveActivityEventResponse,
} from './models'
import { ActivityServicePlugin } from './services'

import { AuthGuardPlugin } from '../../plugins/auth-guard'

const unavailable = [
  InternalErrorCode.ACTIVITY_UNAVAILABLE,
  InternalErrorCode.INTERNAL_SERVER_ERROR,
] as const
const signedIn = [...unavailable, InternalErrorCode.UNAUTHORIZED] as const

/** For answers about one person: nothing on the way may keep them. */
const PERSONAL = 'private, no-store'

export const ActivityController = new Elysia({
  prefix: '/activities',
  tags: ['Activities'],
})
  .use([AuthGuardPlugin, ActivityServicePlugin])
  .get(
    '/status',
    async ({ status, set, headers, authGuard, activityService }) => {
      set.headers['cache-control'] = PERSONAL
      const readRoles = headers.authorization
        ? () => authGuard.getAdVisibleRoles(headers)
        : undefined
      return status(200, await activityService.getStatus(readRoles))
    },
    {
      detail: { summary: 'Whether the app shows the PPLE Act screens to the caller' },
      response: { 200: GetActivityStatusResponse },
    }
  )
  .get(
    '/me',
    async ({ status, set, user, activityService }) => {
      set.headers['cache-control'] = PERSONAL
      const result = await activityService.getMine(user.accessToken)
      if (result.isErr()) return mapErrorCodeToResponse(result.error, status)
      return status(200, result.value)
    },
    {
      requiredLocalUser: true,
      detail: { summary: 'The signed-in person’s registrations, to-dos, team and saved events' },
      response: { 200: GetMyActivitiesResponse, ...createErrorSchema(...signedIn) },
    }
  )
  .get(
    '/events',
    async ({ status, query, activityService }) => {
      const result = await activityService.listEvents(query)
      if (result.isErr()) return mapErrorCodeToResponse(result.error, status)
      return status(200, result.value)
    },
    {
      query: ListActivityEventsQuery,
      detail: { summary: 'Upcoming events everyone may see, soonest first' },
      response: { 200: ListActivityEventsResponse, ...createErrorSchema(...unavailable) },
    }
  )
  .get(
    '/filters',
    async ({ status, activityService }) => {
      const result = await activityService.getFilters()
      if (result.isErr()) return mapErrorCodeToResponse(result.error, status)
      return status(200, result.value)
    },
    {
      detail: { summary: 'Provinces and event types with how many events are coming' },
      response: { 200: GetActivityFiltersResponse, ...createErrorSchema(...unavailable) },
    }
  )
  .get(
    '/events/:id',
    async ({ status, set, params, user, activityService }) => {
      set.headers['cache-control'] = PERSONAL
      const result = await activityService.getEvent(params.id, user?.accessToken ?? null)
      if (result.isErr()) return mapErrorCodeToResponse(result.error, status)
      return status(200, result.value)
    },
    {
      fetchLocalUser: true,
      params: ActivityEventParams,
      detail: { summary: 'One event, and what the caller can do with it' },
      response: {
        200: GetActivityEventResponse,
        ...createErrorSchema(...unavailable, InternalErrorCode.ACTIVITY_NOT_FOUND),
      },
    }
  )
  .put(
    '/events/:id/saved',
    async ({ status, set, params, body, user, activityService }) => {
      set.headers['cache-control'] = PERSONAL
      const result = await activityService.setSaved(params.id, body.saved, user.accessToken)
      if (result.isErr()) return mapErrorCodeToResponse(result.error, status)
      return status(200, result.value)
    },
    {
      requiredLocalUser: true,
      params: ActivityEventParams,
      body: SaveActivityEventBody,
      detail: { summary: 'Turn the heart on or off' },
      response: {
        200: SaveActivityEventResponse,
        ...createErrorSchema(
          ...signedIn,
          InternalErrorCode.ACTIVITY_NOT_FOUND,
          InternalErrorCode.ACTIVITY_DELEGATED
        ),
      },
    }
  )
  .get(
    '/journey',
    async ({ status, set, user, activityService }) => {
      set.headers['cache-control'] = PERSONAL
      const result = await activityService.getJourney(user.accessToken)
      if (result.isErr()) return mapErrorCodeToResponse(result.error, status)
      return status(200, result.value)
    },
    {
      requiredLocalUser: true,
      detail: { summary: 'Events attended and courses passed' },
      response: {
        200: GetActivityJourneyResponse,
        ...createErrorSchema(...signedIn, InternalErrorCode.ACTIVITY_DELEGATED),
      },
    }
  )
