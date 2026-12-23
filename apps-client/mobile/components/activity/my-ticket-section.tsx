import { View } from 'react-native'

import { TicketIcon } from 'lucide-react-native'

import type { ActivityTickets } from '@app/libs/activity'
import { actPaths } from '@app/utils/activity'

import { LoadError } from './load-error'
import { SectionHeading } from './section-heading'
import { TicketCard, TicketCardSkeleton } from './ticket-card'
import { useActivityLinks } from './use-activity-links'

/** กิจกรรมของฉัน on the tab: the ticket card in whichever state applies. */
export function MyTicketSection({
  tickets,
  ...props
}: {
  tickets: ActivityTickets
  compactEmpty: boolean
  retrying: boolean
}) {
  const links = useActivityLinks()
  const count = tickets.registrations.length
  return (
    <View className="flex flex-col gap-3">
      <SectionHeading
        icon={TicketIcon}
        title="กิจกรรมของฉัน"
        linkLabel={`ทั้งหมด ${count}`}
        onPressLink={count > 0 ? links.openMyEvents : undefined}
      />
      {tickets.card ? (
        <TicketCard
          state={tickets.card}
          compactEmpty={props.compactEmpty}
          onShowTicket={({ event }) => links.openTicket(event.id)}
          onOpenMap={({ event }) => links.openMap(event.mapUrl)}
          onPress={({ event }) => links.openEvent(event.id)}
          onOpenVote={({ event }) => links.openAct(actPaths.event(event.id))}
          onSignIn={links.signIn}
        />
      ) : tickets.isError ? (
        <LoadError onRetry={tickets.refetch} retrying={props.retrying} />
      ) : (
        <TicketCardSkeleton />
      )}
    </View>
  )
}
