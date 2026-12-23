import React, { useEffect } from 'react'
import { View } from 'react-native'
import Animated from 'react-native-reanimated'

import { Button } from '@pple-today/ui/button'
import { Icon } from '@pple-today/ui/icon'
import { Text } from '@pple-today/ui/text'
import { H2 } from '@pple-today/ui/typography'
import { useQueryClient } from '@tanstack/react-query'
import { Link } from 'expo-router'
import { ArrowRightIcon, CalendarHeartIcon, HandshakeIcon } from 'lucide-react-native'

import { ActivityCard, ActivityCardSkeleton } from '@app/components/activity/activity-card'
import { AnnouncementSection } from '@app/components/activity/announcement-section'
import { PollFeedList } from '@app/components/activity/poll-feed-list'
import { ActivityTabTitle } from '@app/components/activity/tab-title'
import { TabHeader, TabScreenLayout, useCollapsingTitle } from '@app/components/page-header'
import { reactQueryClient } from '@app/libs/api-client'

/** The กิจกรรม tab while PPLE Act is not the source (`useActivityEnabled`). */
export function LegacyActivityPage(props: { listRef: React.Ref<Animated.FlatList<any>> }) {
  const collapsing = useCollapsingTitle()
  const queryClient = useQueryClient()
  const onRefresh = React.useCallback(
    () => queryClient.resetQueries({ queryKey: reactQueryClient.getQueryKey('/events') }),
    [queryClient]
  )
  return (
    <TabScreenLayout>
      <TabHeader
        title="กิจกรรม"
        icon={
          <Icon
            icon={HandshakeIcon}
            size={26}
            strokeWidth={2}
            className="text-base-primary-default"
          />
        }
        collapsing={collapsing}
      />
      <PollFeedList
        listRef={props.listRef}
        onRefresh={onRefresh}
        collapsing={collapsing}
        ListHeaderComponent={
          <>
            <ActivityTabTitle onTitleLayout={collapsing.onTitleLayout} />
            <View className="py-4">
              <AnnouncementSection />
            </View>
            <RecentActivity />
          </>
        }
      />
    </TabScreenLayout>
  )
}

function RecentActivity() {
  const recentActivityQuery = reactQueryClient.useQuery('/events', {
    query: {
      limit: 3,
    },
  })
  useEffect(() => {
    if (recentActivityQuery.isError) {
      console.error('Error fetching recent activity:', recentActivityQuery.error)
    }
  }, [recentActivityQuery])
  if (recentActivityQuery.isError) {
    return null
  }
  return (
    <View className="px-4 flex flex-col gap-3 pt-4">
      <View className="flex flex-row justify-between items-center">
        <View className="flex flex-row gap-2 items-center">
          <Icon icon={CalendarHeartIcon} className="size-8 text-base-primary-default" />
          <H2 className="text-2xl text-base-text-high font-heading-semibold">กิจกรรมช่วงนี้</H2>
        </View>
        <Link asChild href="/recent-activities">
          <Button variant="ghost">
            <Text>ดูทั้งหมด</Text>
            <Icon icon={ArrowRightIcon} />
          </Button>
        </Link>
      </View>
      {recentActivityQuery.isError ? null : recentActivityQuery.isLoading ? (
        <>
          <ActivityCardSkeleton />
          <ActivityCardSkeleton />
          <ActivityCardSkeleton />
        </>
      ) : !recentActivityQuery.data || recentActivityQuery.data.result.length === 0 ? (
        <Text className="text-base-text-medium w-full text-center">ไม่มีข้อมูลกิจกรรม</Text>
      ) : (
        recentActivityQuery.data.result.map((activity) => (
          <ActivityCard key={activity.id} activity={activity} />
        ))
      )}
    </View>
  )
}
