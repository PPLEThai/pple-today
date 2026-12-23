import { useMemo } from 'react'
import { Linking } from 'react-native'

import { toast } from '@pple-today/ui/toast'
import { useRouter } from 'expo-router'

import { actRoute } from '@app/utils/activity'
import { openableMapUrl } from '@app/utils/activity-home'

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
      openMap,
    }),
    [router]
  )
}

/** Hands an event's `mapUrl` to the system, only if it is a web address. */
function openMap(mapUrl: string | null) {
  // Nothing is logged: an online event's address can be its meeting link.
  const failed = () => toast.error({ text1: 'เปิดแผนที่ไม่สำเร็จ' })
  const url = openableMapUrl(mapUrl)
  if (!url) return failed()
  Linking.openURL(url).catch(failed)
}
