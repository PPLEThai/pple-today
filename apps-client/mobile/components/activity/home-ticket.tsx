import { useActivityRefreshOnFocus, useActivityTickets } from '@app/libs/activity'
import { actPaths } from '@app/utils/activity'
import { homeTicket, HomeTicketState } from '@app/utils/activity-home'

import { TicketCard } from './ticket-card'
import { useActivityLinks } from './use-activity-links'

/** The ticket for หน้าแรก's กิจกรรมวันนี้ของคุณ, or `null` when there is none to show. */
export function useHomeTicket(): HomeTicketState | null {
  const { card } = useActivityTickets()
  useActivityRefreshOnFocus()
  return homeTicket(card)
}

export function HomeTicket({ state }: { state: HomeTicketState }) {
  const links = useActivityLinks()
  return (
    <TicketCard
      state={state}
      notchClassName="bg-base-bg-white"
      onPress={({ event }) => links.openEvent(event.id)}
      onShowTicket={({ event }) => links.openTicket(event.id)}
      onOpenMap={({ event }) => links.openMap(event.mapUrl)}
      onOpenVote={({ event }) => links.openAct(actPaths.event(event.id))}
    />
  )
}
