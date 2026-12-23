/**
 * The hooks over `/activities/*` (docs/activity-redesign.md). Query keys live in
 * `./activity-cache`, the tickets kept on the phone in
 * `./activity-ticket-storage`.
 *
 * Behind the switch: while `useActivityEnabled` is false, none of the other
 * hooks sends a request.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AppState } from 'react-native'

import { toast } from '@pple-today/ui/toast'
import {
  InfiniteData,
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { useFocusEffect } from 'expo-router'

import type {
  ActivityEvent,
  ActivityRegistration,
  ListActivityEventsResponse,
} from '@api/backoffice/app'
import {
  bangkokToday,
  getTicketCardState,
  mineOnDay,
  resolveActivityEnabled,
  TicketCardState,
} from '@app/utils/activity'

import {
  ActivityEventFilters,
  activityKeys,
  saveActivityCallbacks,
  SaveActivityVariables,
} from './activity-cache'
import { getRememberedActivityEnabled, rememberActivityEnabled } from './activity-switch-storage'
import {
  ownerOfSession,
  saveActivityTickets,
  ticketGeneration,
  useTicketRegistrations,
} from './activity-ticket-storage'
import { fetchClient } from './api-client'
import { useSession } from './auth'
import { getAuthSessionAsync } from './auth/session'

export { activityKeys }
export type { ActivityEventFilters }

// Outside `QUERY_KEY_SYMBOL`: the answer is not personal, so the sign-in and
// logout resets must leave it.
const STATUS_QUERY_KEY = ['activity-status']
const STATUS_STALE_TIME_MS = 5 * 60 * 1000

/**
 * The switch (docs/activity-redesign.md): whether to show the PPLE Act screens
 * instead of today's. Right from the first render (the last answer is read
 * synchronously; never answered means off), then asked again at app start, on
 * return to the foreground and when 5 minutes old. A failed request changes
 * nothing.
 */
export function useActivityEnabled(): boolean {
  return useActivitySwitch().enabled
}

/**
 * `useActivityEnabled`, and whether an off is still unconfirmed: the server has
 * not been heard since launch, so a deep link should wait rather than give up.
 */
export function useActivitySwitch(): { enabled: boolean; checking: boolean } {
  const query = useQuery({
    queryKey: STATUS_QUERY_KEY,
    queryFn: async () => {
      const answer = unwrap(await fetchClient('/activities/status', { query: {} }))
      rememberActivityEnabled(resolveActivityEnabled(answer, getRememberedActivityEnabled()))
      return answer
    },
    staleTime: STATUS_STALE_TIME_MS,
    retry,
  })

  useRefetchInForeground(STATUS_QUERY_KEY)

  const enabled = resolveActivityEnabled(query.data, getRememberedActivityEnabled())
  return { enabled, checking: !enabled && !query.isFetched }
}

/** react-query does not see the app come back to the foreground by itself. */
function useRefetchInForeground(queryKey: readonly unknown[]) {
  const queryClient = useQueryClient()
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') return
      // Every user of the query hears it; the first one's request is enough.
      void queryClient.refetchQueries({ queryKey, type: 'active' }, { cancelRefetch: false })
    })
    return () => subscription.remove()
  }, [queryClient, queryKey])
}

/** Who personal answers belong to; `null` signed out. */
export function useActivityOwner(): string | null {
  return ownerOfSession(useSession())
}

function unwrap<T>(response: { data: T; error: null } | { data: null; error: unknown }): T {
  if (response.error) throw response.error
  return response.data as T
}

/**
 * Runs `request` only as `owner`. The session can change while a query is being
 * set up or answered, and one person's answer must not be cached as another's.
 */
async function asOwner<T>(owner: string | null, request: () => Promise<T>): Promise<T> {
  const check = async () => {
    if (ownerOfSession(await getAuthSessionAsync()) !== owner) {
      throw new Error('The session changed during the request')
    }
  }
  await check()
  const result = await request()
  await check()
  return result
}

/** A 4xx will not change by asking again. */
function retry(failureCount: number, error: unknown): boolean {
  const status = (error as { status?: number } | null)?.status
  if (status !== undefined && status >= 400 && status < 500) return false
  return failureCount < 2
}

/**
 * `GET /activities/me`. Signed in only: signed out it stays disabled with no
 * data. Each answer is also kept on the phone for the ticket. Asked again on return
 * to the foreground: the event day may have come, or a door checked them in.
 */
export function useMyActivities() {
  const switchedOn = useActivityEnabled()
  const owner = useActivityOwner()
  useRefetchInForeground(activityKeys.mineAll)
  return useQuery({
    queryKey: activityKeys.mine(owner),
    queryFn: () =>
      asOwner(owner, async () => {
        const askedAt = ticketGeneration()
        const mine = unwrap(await fetchClient('/activities/me', { query: {} }))
        void saveActivityTickets(owner!, mine, askedAt)
        return mine
      }),
    enabled: switchedOn && owner !== null,
    retry,
  })
}

/**
 * Today in Bangkok, read again on return to the foreground. State because React
 * Compiler keeps the first answer of a plain call for as long as the screen lives.
 */
export function useBangkokToday(): string {
  const [today, setToday] = useState(() => bangkokToday())
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') setToday(bangkokToday())
    })
    return () => subscription.remove()
  }, [])
  return today
}

export interface ActivityTickets {
  /** For `TicketCard`; `null` while there is nothing to show yet (or ever, on error). */
  card: TicketCardState | { kind: 'signedOut' } | null
  /** Not over yet, soonest first. From the phone while the network has not answered. */
  registrations: ActivityRegistration[]
  /** `card` and `registrations` are the copy kept on this phone. */
  fromPhone: boolean
  isLoading: boolean
  /** Nothing to show because the request failed: offer `refetch`. */
  isError: boolean
  refetch: () => void
}

/** The person's tickets, falling back to the phone when the network cannot answer. */
export function useActivityTickets(): ActivityTickets {
  const switchedOn = useActivityEnabled()
  const owner = useActivityOwner()
  const query = useMyActivities()
  const answer = switchedOn ? query.data : undefined
  const today = useBangkokToday()
  const mine = useMemo(() => answer && mineOnDay(answer, today), [answer, today])
  const { registrations, fromPhone } = useTicketRegistrations(
    switchedOn ? owner : null,
    mine?.registered,
    today
  )

  let card: ActivityTickets['card'] = null
  if (!switchedOn) {
    // Nothing to draw: today's screens have no ticket.
  } else if (owner === null) {
    card = { kind: 'signedOut' }
  } else if (mine) {
    card = getTicketCardState(mine)
  } else if (registrations) {
    const next = registrations.find((entry) => entry.status === 'registered') ?? null
    const stored = getTicketCardState({
      next,
      registered: registrations,
      todos: [],
      delegated: false,
    })
    // Without the network, "nothing registered" is not something we know.
    card = stored.kind === 'none' ? null : stored
  }

  const { refetch } = query
  return {
    card,
    registrations: registrations ?? [],
    fromPhone,
    isLoading: switchedOn && card === null && !query.isError,
    isError: switchedOn && card === null && query.isError,
    // `refetch` would send even while the query is disabled.
    refetch: useCallback(() => {
      if (switchedOn && owner !== null) void refetch()
    }, [switchedOn, owner, refetch]),
  }
}

/**
 * `GET /activities/events`, page by page. Public. While new filters load, the
 * previous answer stays (`isPlaceholderData`).
 */
export function useActivityEvents(
  filters: ActivityEventFilters = {},
  { enabled = true }: { enabled?: boolean } = {}
) {
  const switchedOn = useActivityEnabled()
  return useInfiniteQuery({
    queryKey: activityKeys.events(filters),
    initialPageParam: 1,
    queryFn: async ({ pageParam }): Promise<ListActivityEventsResponse> =>
      unwrap(await fetchClient('/activities/events', { query: { ...filters, page: pageParam } })),
    getNextPageParam: (lastPage) => lastPage.nextPage ?? undefined,
    select: selectEvents,
    placeholderData: keepPreviousData,
    enabled: switchedOn && enabled,
    retry,
  })
}

const selectEvents = (data: InfiniteData<ListActivityEventsResponse>) => ({
  events: data.pages.flatMap((page) => page.events),
  total: data.pages[data.pages.length - 1]?.total ?? 0,
})

/** `GET /activities/filters`. Public. */
export function useActivityFilters() {
  const switchedOn = useActivityEnabled()
  return useQuery({
    queryKey: activityKeys.filters,
    queryFn: async () => unwrap(await fetchClient('/activities/filters', { query: {} })),
    enabled: switchedOn,
    retry,
  })
}

/** `GET /activities/events/:id`. Signed out too. A missing event is not retried. */
export function useActivityEvent(eventId: number) {
  const switchedOn = useActivityEnabled()
  const owner = useActivityOwner()
  return useQuery({
    queryKey: activityKeys.event(eventId, owner),
    queryFn: () =>
      asOwner(owner, async () =>
        unwrap(await fetchClient('/activities/events/:id', { params: { id: eventId }, query: {} }))
      ),
    enabled: switchedOn && Number.isInteger(eventId) && eventId > 0,
    retry,
  })
}

/**
 * `GET /activities/journey`. A delegate has none: hide it when `delegated`.
 * Not asked for signed out or delegated.
 */
export function useActivityJourney() {
  const switchedOn = useActivityEnabled()
  const owner = useActivityOwner()
  const mine = useMyActivities()
  const delegated = mine.data?.delegated ?? false
  const query = useQuery({
    queryKey: activityKeys.journey(owner),
    queryFn: () =>
      asOwner(owner, async () => unwrap(await fetchClient('/activities/journey', { query: {} }))),
    // Wait to hear whether they are a delegate; if `/me` fails, ask anyway.
    enabled: switchedOn && owner !== null && (mine.data ? !delegated : mine.isError),
    retry,
  })
  return { ...query, delegated }
}

/**
 * The hearts. Call once per screen and hand each row its own `saved` and
 * `onToggleSaved`. The change shows at once and is undone if the server says no.
 */
export function useSavedActivities() {
  const switchedOn = useActivityEnabled()
  const owner = useActivityOwner()
  const mine = useMyActivities()
  const queryClient = useQueryClient()
  const callbacks = saveActivityCallbacks(queryClient, owner)
  const mutation = useMutation({
    mutationKey: activityKeys.save,
    // One at a time, in the order tapped.
    scope: { id: 'activity-save' },
    mutationFn: async ({ event, saved }: SaveActivityVariables) =>
      unwrap(
        await fetchClient('/activities/events/:id/saved', {
          method: 'PUT',
          params: { id: event.id },
          body: { saved },
        })
      ),
    ...callbacks,
    onError: (error) => {
      console.error('Error saving activity:', JSON.stringify(error))
      toast.error({ text1: 'บันทึกกิจกรรมไม่สำเร็จ', text2: 'กรุณาลองใหม่อีกครั้ง' })
    },
  })

  const data = switchedOn && owner !== null ? mine.data : undefined
  const canSave = !!data && !data.delegated
  const saved = data?.saved ?? []
  const isSaved = (eventId: number) => saved.some((event) => event.id === eventId)
  const { mutate } = mutation
  const setSaved = (event: ActivityEvent, next: boolean) => {
    if (canSave) mutate({ event, saved: next })
  }
  return {
    /** False signed out, delegated, switched off or before `/me` answers: hide the hearts. */
    canSave,
    /** Saved and not over yet, soonest first. */
    saved,
    isSaved,
    setSaved,
    /** Pass `current` where the screen knows better, e.g. the event page's `data.saved`. */
    toggle: (event: ActivityEvent, current: boolean = isSaved(event.id)) =>
      setSaved(event, !current),
  }
}

/**
 * Calls `refetch` when the screen is focused again, not on the first focus: the
 * queries are already being asked for then.
 */
export function useRefetchOnFocus(refetch: () => void) {
  const latest = useRef(refetch)
  useEffect(() => {
    latest.current = refetch
  })
  const focusedBefore = useRef(false)
  useFocusEffect(
    // Stable, so a re-render while focused does not run it again.
    useCallback(() => {
      if (!focusedBefore.current) {
        focusedBefore.current = true
        return
      }
      latest.current()
    }, [])
  )
}

/**
 * For screens that lead into Act: coming back asks for `/me` again, and for the
 * event when `eventId` is given.
 */
export function useActivityRefreshOnFocus(eventId?: number) {
  const queryClient = useQueryClient()
  useRefetchOnFocus(() => {
    void queryClient.invalidateQueries({ queryKey: activityKeys.mineAll })
    if (eventId !== undefined) {
      void queryClient.invalidateQueries({ queryKey: activityKeys.eventAll(eventId) })
    }
  })
}

/** For pull to refresh: asks again for everything from `/activities/*` on screen. */
export function useRefreshActivities() {
  const queryClient = useQueryClient()
  return useCallback(
    () => queryClient.invalidateQueries({ queryKey: activityKeys.all }),
    [queryClient]
  )
}
