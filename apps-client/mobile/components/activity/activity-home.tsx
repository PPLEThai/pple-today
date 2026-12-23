import React from 'react'
import { View } from 'react-native'
import Animated from 'react-native-reanimated'

import { Icon } from '@pple-today/ui/icon'
import { HandshakeIcon } from 'lucide-react-native'

import { TabHeader, TabScreenLayout, useCollapsingTitle } from '@app/components/page-header'
import {
  useActivityOwner,
  useActivityRefreshOnFocus,
  useActivityTickets,
  useBangkokToday,
  useMyActivities,
  useRefreshActivities,
} from '@app/libs/activity'
import { actPaths } from '@app/utils/activity'
import { arrangeTeam, todosBelowCard } from '@app/utils/activity-screens'

import { AnnouncementSection } from './announcement-section'
import { HeaderActions } from './header-actions'
import { MyTicketSection } from './my-ticket-section'
import { OpenEventsSection } from './open-events-section'
import { PollFeedList } from './poll-feed-list'
import { ActivityTabTitle } from './tab-title'
import { TeamSection } from './team-section'
import { TodoRow } from './todo-row'
import { useActivityLinks } from './use-activity-links'

/** The กิจกรรม tab with PPLE Act as the source (docs/activity-redesign.md). */
export function ActivityHome(props: { listRef: React.Ref<Animated.FlatList<any>> }) {
  const collapsing = useCollapsingTitle()
  const links = useActivityLinks()
  const owner = useActivityOwner()
  const mine = useMyActivities()
  const tickets = useActivityTickets()
  const onRefresh = useRefreshActivities()
  useActivityRefreshOnFocus()
  const today = useBangkokToday()

  const delegated = mine.data?.delegated ?? false
  const team = mine.data ? arrangeTeam(mine.data.team, today) : null
  const todos = todosBelowCard(mine.data?.todos ?? [], tickets.card)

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
        right={
          <HeaderActions
            // A delegate cannot save; the collapsed bar has room for the search only.
            onOpenSaved={delegated || collapsing.collapsed ? undefined : links.openSaved}
            onSearch={() => links.openAllEvents({ search: 'true' })}
          />
        }
      />
      <PollFeedList
        listRef={props.listRef}
        collapsing={collapsing}
        onRefresh={onRefresh}
        ListHeaderComponent={
          <>
            <ActivityTabTitle onTitleLayout={collapsing.onTitleLayout} />
            <View className="flex flex-col gap-3 px-4 pt-4">
              {team && (
                <TeamSection
                  team={team}
                  onManage={(eventId) => links.openAct(actPaths.manage(eventId))}
                  onCheckin={(eventId) => links.openAct(actPaths.checkin(eventId))}
                  onPressAll={() => links.openAct(actPaths.my())}
                />
              )}
              <MyTicketSection
                tickets={tickets}
                compactEmpty={team !== null}
                retrying={mine.isFetching}
              />
              {todos.map((todo) => (
                <TodoRow
                  key={`${todo.kind}-${todo.eventId}`}
                  todo={todo}
                  event={
                    mine.data?.registered.find((entry) => entry.event.id === todo.eventId)?.event
                  }
                  onPress={() =>
                    links.openAct(
                      todo.kind === 'vote'
                        ? actPaths.event(todo.eventId)
                        : actPaths.join(todo.eventId)
                    )
                  }
                />
              ))}
              <OpenEventsSection key={owner ?? 'guest'} />
            </View>
            <View className="pt-4">
              <AnnouncementSection />
            </View>
          </>
        }
      />
    </TabScreenLayout>
  )
}
