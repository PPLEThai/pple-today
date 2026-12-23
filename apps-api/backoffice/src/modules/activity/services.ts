import { InternalErrorCode } from '@pple-today/api-common/dtos'
import { err } from '@pple-today/api-common/utils'
import Elysia from 'elysia'
import { Result } from 'neverthrow'

import {
  GetActivityEventResponse,
  GetActivityFiltersResponse,
  GetActivityJourneyResponse,
  GetActivityStatusResponse,
  GetMyActivitiesResponse,
  ListActivityEventsQuery,
  ListActivityEventsResponse,
  SaveActivityEventResponse,
} from './models'

type Code = 'ACTIVITY_NOT_FOUND' | 'ACTIVITY_DELEGATED' | 'ACTIVITY_UNAVAILABLE'

/** Distributes over `C`, so each route's error keeps its own status. */
export type ActivityError<C extends Code = 'ACTIVITY_UNAVAILABLE'> = C extends Code
  ? { code: C; message: string }
  : never

const notImplemented = () =>
  err({ code: InternalErrorCode.ACTIVITY_UNAVAILABLE, message: 'Not implemented' })

/** PPLE Act, read through the pple-platform. Contract only: the calls are not written yet. */
export class ActivityService {
  /** Never fails: anything that goes wrong is `enabled: false`. */
  async getStatus(): Promise<GetActivityStatusResponse> {
    return { enabled: false }
  }

  async getMine(_userToken: string): Promise<Result<GetMyActivitiesResponse, ActivityError>> {
    return notImplemented()
  }

  async listEvents(
    _query: ListActivityEventsQuery
  ): Promise<Result<ListActivityEventsResponse, ActivityError>> {
    return notImplemented()
  }

  async getFilters(): Promise<Result<GetActivityFiltersResponse, ActivityError>> {
    return notImplemented()
  }

  /** `userToken` is null when signed out. */
  async getEvent(
    _id: number,
    _userToken: string | null
  ): Promise<
    Result<GetActivityEventResponse, ActivityError<'ACTIVITY_UNAVAILABLE' | 'ACTIVITY_NOT_FOUND'>>
  > {
    return notImplemented()
  }

  async setSaved(
    _id: number,
    _saved: boolean,
    _userToken: string
  ): Promise<
    Result<
      SaveActivityEventResponse,
      ActivityError<'ACTIVITY_UNAVAILABLE' | 'ACTIVITY_NOT_FOUND' | 'ACTIVITY_DELEGATED'>
    >
  > {
    return notImplemented()
  }

  async getJourney(
    _userToken: string
  ): Promise<
    Result<GetActivityJourneyResponse, ActivityError<'ACTIVITY_UNAVAILABLE' | 'ACTIVITY_DELEGATED'>>
  > {
    return notImplemented()
  }
}

export const ActivityServicePlugin = new Elysia({ name: 'ActivityServicePlugin' }).decorate(() => ({
  activityService: new ActivityService(),
}))
