/**
 * The query keys of `/activities/*`, and how a tapped heart is written into the
 * cache. No React Native and no API client here, so it can be tested; screens
 * use the hooks in `./activity`.
 */

import { QUERY_KEY_SYMBOL } from '@pple-today/api-client'
import type { QueryClient } from '@tanstack/react-query'

import type {
  ActivityEvent,
  GetActivityEventResponse,
  GetMyActivitiesResponse,
  ListActivityEventsQuery,
} from '@api/backoffice/app'

export type ActivityEventFilters = Omit<ListActivityEventsQuery, 'page'>

const all = [QUERY_KEY_SYMBOL, 'activities'] as const

/**
 * `owner` is who the answer belongs to (`ownerOfSession`), `null` signed out:
 * one person's cache can never be read as another's. Every key starts with
 * `QUERY_KEY_SYMBOL`, so the app's sign-in and logout resets reach them.
 */
export const activityKeys = {
  all,
  /** Every person's `/me`, for invalidating. */
  mineAll: [...all, 'me'] as const,
  mine: (owner: string | null) => [...all, 'me', owner] as const,
  events: (filters: ActivityEventFilters = {}) => [...all, 'events', filters] as const,
  filters: [...all, 'filters'] as const,
  /** One event for anyone, for invalidating. */
  eventAll: (eventId: number) => [...all, 'event', eventId] as const,
  event: (eventId: number, owner: string | null) => [...all, 'event', eventId, owner] as const,
  journey: (owner: string | null) => [...all, 'journey', owner] as const,
  save: [...all, 'save'] as const,
}

/** `/me` with `event` added to or dropped from `saved`. */
export function applySavedToMine(
  mine: GetMyActivitiesResponse,
  event: ActivityEvent,
  saved: boolean
): GetMyActivitiesResponse {
  const others = mine.saved.filter((entry) => entry.id !== event.id)
  return {
    ...mine,
    saved: saved
      ? [...others, event].sort((a, b) => a.startDate.localeCompare(b.startDate))
      : others,
  }
}

export interface SaveActivityVariables {
  event: ActivityEvent
  saved: boolean
}

function writeSaved(
  queryClient: QueryClient,
  owner: string | null,
  { event, saved }: SaveActivityVariables
) {
  queryClient.setQueryData<GetMyActivitiesResponse>(
    activityKeys.mine(owner),
    (mine) => mine && applySavedToMine(mine, event, saved)
  )
  queryClient.setQueryData<GetActivityEventResponse>(
    activityKeys.event(event.id, owner),
    (detail) => detail && { ...detail, saved }
  )
}

/** What the server last said, per event, while taps on it are still in flight. */
const confirmed = new Map<string, boolean>()

/**
 * The mutation callbacks of the heart. The cache changes at once; a failure puts
 * back what the server last confirmed, for that event only, and only once no
 * later tap on it is still waiting to be sent. The mutations must share a
 * `scope`, so that they reach the server in the order they were tapped.
 */
export function saveActivityCallbacks(queryClient: QueryClient, owner: string | null) {
  const mapKey = (eventId: number) => `${owner}:${eventId}`
  // A settling mutation still counts as pending, so 1 means "only this one".
  const pending = (eventId?: number) =>
    queryClient.isMutating({
      mutationKey: activityKeys.save,
      predicate: (mutation) =>
        eventId === undefined ||
        (mutation.state.variables as SaveActivityVariables | undefined)?.event.id === eventId,
    })

  return {
    onMutate: async (variables: SaveActivityVariables) => {
      const { event, saved } = variables
      const detail = queryClient.getQueryData<GetActivityEventResponse>(
        activityKeys.event(event.id, owner)
      )
      const mine = queryClient.getQueryData<GetMyActivitiesResponse>(activityKeys.mine(owner))
      if (!confirmed.has(mapKey(event.id))) {
        confirmed.set(
          mapKey(event.id),
          detail?.saved ?? mine?.saved.some((entry) => entry.id === event.id) ?? !saved
        )
      }
      // An answer already on its way would undo the tap.
      await Promise.all([
        queryClient.cancelQueries({ queryKey: activityKeys.mine(owner) }),
        queryClient.cancelQueries({ queryKey: activityKeys.event(event.id, owner) }),
      ])
      writeSaved(queryClient, owner, variables)
    },
    onSuccess: (_data: unknown, { event, saved }: SaveActivityVariables) => {
      confirmed.set(mapKey(event.id), saved)
    },
    onSettled: (_data: unknown, error: unknown, { event }: SaveActivityVariables) => {
      if (pending(event.id) <= 1) {
        const last = confirmed.get(mapKey(event.id))
        if (error && last !== undefined) writeSaved(queryClient, owner, { event, saved: last })
        confirmed.delete(mapKey(event.id))
      }
      // Ask the server once the last tap is through, not between taps. Not
      // awaited: the next queued tap must not wait for a refetch.
      if (pending() <= 1) {
        void queryClient.invalidateQueries({ queryKey: activityKeys.mine(owner) })
        void queryClient.invalidateQueries({ queryKey: activityKeys.eventAll(event.id) })
      }
    },
  }
}
