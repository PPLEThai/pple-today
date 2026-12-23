import { Linking } from 'react-native'

import { useRouter } from 'expo-router'

import { useActivityRefreshOnFocus, useActivityTickets } from '@app/libs/activity'
import { actPaths, actRoute } from '@app/utils/activity'
import { homeTicket, HomeTicketState, openableMapUrl } from '@app/utils/activity-home'

import { TicketCard } from './ticket-card'

/** The ticket for หน้าแรก's อิเวนต์ตอนนี้, or `null` when there is none to show. */
export function useHomeTicket(): HomeTicketState | null {
  const { card } = useActivityTickets()
  useActivityRefreshOnFocus()
  return homeTicket(card)
}

export function HomeTicket({ state }: { state: HomeTicketState }) {
  const router = useRouter()
  const mapUrl = openableMapUrl(state.registration.event.mapUrl)
  return (
    <TicketCard
      state={state}
      notchClassName="bg-base-bg-white"
      onPress={({ event }) => router.push(`/event/${event.id}`)}
      onShowTicket={({ event }) => router.push(`/event/${event.id}/ticket`)}
      onOpenMap={
        mapUrl
          ? () => {
              // Not the error: it quotes the address, which can be a meeting link.
              Linking.openURL(mapUrl).catch(() => console.error('Error opening map'))
            }
          : undefined
      }
      onOpenVote={({ event }) => router.push(actRoute(actPaths.event(event.id)))}
    />
  )
}
