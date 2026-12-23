import { useMemo } from 'react'

import { useRouter } from 'expo-router'

import { actRoute } from '@app/utils/activity'

import { openEventLink } from './open-event-link'

/** Where the กิจกรรม screens lead. */
export function useActivityLinks() {
  const router = useRouter()
  return useMemo(
    () => ({
      openEvent: (eventId: number) => router.push(`/event/${eventId}`),
      openTicket: (eventId: number) => router.push(`/event/${eventId}/ticket`),
      /** `path` is one of `actPaths`. */
      openAct: (path: string) => router.push(actRoute(path)),
      openAllEvents: (params: { province?: string; search?: 'true' } = {}) =>
        router.navigate({ pathname: '/recent-activities', params }),
      openMyEvents: () => router.navigate('/my-activities'),
      openSaved: () => router.navigate('/saved-activities'),
      signIn: () => router.navigate('/profile'),
      openMap: openEventLink,
    }),
    [router]
  )
}
