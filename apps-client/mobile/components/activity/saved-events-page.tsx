import { ScrollView, View } from 'react-native'

import { Button } from '@pple-today/ui/button'
import { Icon } from '@pple-today/ui/icon'
import { Text } from '@pple-today/ui/text'
import { ArrowRightIcon, LogInIcon } from 'lucide-react-native'

import { useHeaderGlass } from '@app/components/page-header'
import { RefreshControl } from '@app/components/refresh-control'
import {
  useActivityOwner,
  useActivityRefreshOnFocus,
  useBangkokToday,
  useMyActivities,
  useRefreshActivities,
  useSavedActivities,
} from '@app/libs/activity'
import { notOver } from '@app/utils/activity-screens'

import { EventRow, EventRowSkeleton } from './event-row'
import { LoadError } from './load-error'
import { ActivityBackHeader } from './page-back-header'
import { EmptyCard } from './ticket-card'
import { useActivityLinks } from './use-activity-links'

/** กิจกรรมที่บันทึกไว้: what the person kept with the heart, not over yet. */
export function SavedEventsPage() {
  const headerGlass = useHeaderGlass()
  const links = useActivityLinks()
  const signedIn = useActivityOwner() !== null
  const mine = useMyActivities()
  const saved = useSavedActivities()
  const onRefresh = useRefreshActivities()
  useActivityRefreshOnFocus()
  const today = useBangkokToday()

  const current = notOver(saved.saved, today)

  const content = () => {
    if (!signedIn) {
      return (
        <EmptyCard title="เข้าสู่ระบบเพื่อดูกิจกรรมที่บันทึกไว้">
          <Button className="mt-2.5 h-auto min-h-11" onPress={links.signIn}>
            <Icon icon={LogInIcon} size={18} />
            <Text>เข้าสู่ระบบ</Text>
          </Button>
        </EmptyCard>
      )
    }
    if (!mine.data) {
      return mine.isError ? (
        <LoadError retrying={mine.isFetching} onRetry={() => void mine.refetch()} />
      ) : (
        <>
          <EventRowSkeleton />
          <EventRowSkeleton />
        </>
      )
    }
    if (mine.data.delegated) {
      return <EmptyCard title="ขณะปฏิบัติงานแทนผู้อื่น บันทึกกิจกรรมไม่ได้" />
    }
    if (current.length === 0) {
      return (
        <EmptyCard
          title="ยังไม่มีกิจกรรมที่บันทึกไว้"
          description="กดรูปหัวใจที่กิจกรรม เพื่อเก็บไว้ดูภายหลัง"
        >
          <Button
            variant="outline-primary"
            className="mt-2.5 h-auto min-h-11"
            onPress={() => links.openAllEvents()}
          >
            <Text>ดูกิจกรรมทั้งหมด</Text>
            <Icon icon={ArrowRightIcon} size={18} />
          </Button>
        </EmptyCard>
      )
    }
    return current.map((event) => (
      <EventRow
        key={event.id}
        event={event}
        registration={mine.data.registered.find((entry) => entry.event.id === event.id)}
        onPress={() => links.openEvent(event.id)}
        saved
        onToggleSaved={() => saved.setSaved(event, false)}
      />
    ))
  }

  return (
    <View className="flex-1 bg-base-bg-default">
      <ActivityBackHeader title="กิจกรรมที่บันทึกไว้" glass={headerGlass.glass} />
      <ScrollView
        {...headerGlass.scrollProps}
        className="flex-1"
        contentContainerClassName="flex flex-col gap-3 p-4"
        refreshControl={<RefreshControl onRefresh={onRefresh} />}
      >
        {content()}
      </ScrollView>
    </View>
  )
}
