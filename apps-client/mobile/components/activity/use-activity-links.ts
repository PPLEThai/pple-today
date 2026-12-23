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
        // From the ฉัน tab this changes tabs: `withAnchor` puts the กิจกรรม tab's
        // first screen under it, so Back has somewhere to go.
        router.navigate({ pathname: '/recent-activities', params }, { withAnchor: true }),
      openMyEvents: () => router.navigate('/my-activities'),
      openSaved: () => router.navigate('/saved-activities'),
      signIn: () => router.navigate('/profile'),
      openMap: openEventLink,
    }),
    [router]
  )
}
