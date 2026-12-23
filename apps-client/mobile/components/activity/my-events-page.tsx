import { ScrollView, View } from 'react-native'

import { Skeleton } from '@pple-today/ui/skeleton'
import { Text } from '@pple-today/ui/text'
import { TicketIcon } from 'lucide-react-native'

import { useHeaderGlass } from '@app/components/page-header'
import { RefreshControl } from '@app/components/refresh-control'
import {
  useActivityJourney,
  useActivityOwner,
  useActivityRefreshOnFocus,
  useActivityTickets,
  useMyActivities,
  useRefreshActivities,
  useSavedActivities,
} from '@app/libs/activity'

import { EventRow, EventRowSkeleton } from './event-row'
import { JourneyCard } from './journey-card'
import { LoadError } from './load-error'
import { ActivityBackHeader } from './page-back-header'
import { SectionHeading } from './section-heading'
import { TicketCard } from './ticket-card'
import { useActivityLinks } from './use-activity-links'

/** The person's history, then every registration. */
export function MyEventsPage({ title }: { title: string }) {
  const headerGlass = useHeaderGlass()
  const links = useActivityLinks()
  const signedIn = useActivityOwner() !== null
  const mine = useMyActivities()
  const tickets = useActivityTickets()
  const journey = useActivityJourney()
  const saved = useSavedActivities()
  const onRefresh = useRefreshActivities()
  useActivityRefreshOnFocus()

  const { registrations, fromPhone } = tickets
  const delegated = mine.data?.delegated ?? false

  const list = () => {
    if (!signedIn) return <TicketCard state={{ kind: 'signedOut' }} onSignIn={links.signIn} />
    if (registrations.length === 0) {
      if (mine.data) return <TicketCard state={{ kind: 'none', delegated }} />
      if (mine.isError) {
        return <LoadError retrying={mine.isFetching} onRetry={tickets.refetch} />
      }
      return (
        <>
          <EventRowSkeleton />
          <EventRowSkeleton />
        </>
      )
    }
    return (
      <>
        {/* What is shown is the phone's copy: say the rest could not be fetched. */}
        {fromPhone && mine.isError && (
          <LoadError retrying={mine.isFetching} onRetry={tickets.refetch} />
        )}
        {registrations.map((entry) => (
          <EventRow
            key={entry.event.id}
            event={entry.event}
            registration={entry}
            // Without the network the event page cannot open, the ticket can.
            onPress={() =>
              fromPhone && entry.ticket
                ? links.openTicket(entry.event.id)
                : links.openEvent(entry.event.id)
            }
            saved={saved.isSaved(entry.event.id)}
            onToggleSaved={saved.canSave ? () => saved.toggle(entry.event) : undefined}
          />
        ))}
      </>
    )
  }

  return (
    <View className="flex-1 bg-base-bg-default">
      <ActivityBackHeader title={title} glass={headerGlass.glass} />
      <ScrollView
        {...headerGlass.scrollProps}
        className="flex-1"
        contentContainerClassName="flex flex-col gap-3 p-4"
        refreshControl={<RefreshControl onRefresh={onRefresh} />}
      >
        {delegated && (
          <Text className="text-sm font-heading-semibold text-base-secondary-default">
            กิจกรรมของคนที่คุณปฏิบัติงานแทน
          </Text>
        )}
        {signedIn &&
          !journey.delegated &&
          (journey.data ? (
            <JourneyCard journey={journey.data} />
          ) : journey.isError ? (
            <LoadError
              message="โหลดประวัติการเข้าร่วมไม่สำเร็จ"
              retrying={journey.isFetching}
              onRetry={() => void journey.refetch()}
            />
          ) : (
            // Held from the start, so the list below does not jump.
            <Skeleton className="h-40 w-full rounded-2xl" />
          ))}
        {signedIn && <SectionHeading icon={TicketIcon} title="กิจกรรมที่ลงทะเบียน" />}
        {list()}
      </ScrollView>
    </View>
  )
}
