import { useState } from 'react'
import { Pressable, View } from 'react-native'

import { Button } from '@pple-today/ui/button'
import { Icon } from '@pple-today/ui/icon'
import { Text } from '@pple-today/ui/text'
import { ArrowDownIcon, ChevronRightIcon, ScanLineIcon, UserCogIcon } from 'lucide-react-native'

import type { ActivityTeamEvent } from '@api/backoffice/app'
import { relativeDayLabel } from '@app/utils/activity'
import { teamRowSubtitle, TeamSectionContent } from '@app/utils/activity-screens'

import { EventPoster } from './event-poster'
import { SectionHeading } from './section-heading'
import { Pill } from './ticket-card'

/** How many rows show under the large card before the person asks for all. */
const ROWS = 2

export interface TeamSectionProps {
  team: TeamSectionContent
  onManage: (eventId: number) => void
  onCheckin: (eventId: number) => void
}

/** กิจกรรมที่คุณดูแล, for those who run events. */
export function TeamSection({ team, onManage, onCheckin }: TeamSectionProps) {
  const [showsAll, setShowsAll] = useState(false)
  const { featured, rows } = team
  return (
    <View className="flex flex-col gap-3">
      <SectionHeading icon={UserCogIcon} title="กิจกรรมที่คุณดูแล" />
      {featured && <FeaturedCard entry={featured} onManage={onManage} onCheckin={onCheckin} />}
      {(showsAll ? rows : rows.slice(0, ROWS)).map((entry) => (
        <Pressable
          key={entry.event.id}
          accessibilityRole="button"
          accessibilityLabel={`${entry.event.title}, ${teamRowSubtitle(entry)}`}
          onPress={() => onManage(entry.event.id)}
          className="flex flex-row items-center gap-3 rounded-2xl border border-base-outline-default bg-base-bg-white px-3 py-2.5 active:opacity-70"
        >
          <EventPoster uri={entry.event.coverUrl} className="h-11 w-10 rounded-lg" />
          <View className="flex flex-1 flex-col">
            <Text numberOfLines={1} className="text-sm font-heading-semibold text-base-text-high">
              {entry.event.title}
            </Text>
            <Text className="text-xs font-heading-regular text-base-text-medium">
              {teamRowSubtitle(entry)}
            </Text>
          </View>
          <Icon icon={ChevronRightIcon} size={20} className="text-base-text-high" />
        </Pressable>
      ))}
      {!showsAll && rows.length > ROWS && (
        <Button
          variant="secondary"
          className="h-auto min-h-11 border border-base-outline-default bg-base-bg-white"
          onPress={() => setShowsAll(true)}
        >
          <Text>ดูกิจกรรมที่คุณดูแลทั้งหมด</Text>
          <Icon icon={ArrowDownIcon} size={18} />
        </Button>
      )}
    </View>
  )
}

function FeaturedCard({
  entry,
  onManage,
  onCheckin,
}: {
  entry: ActivityTeamEvent
  onManage: (eventId: number) => void
  onCheckin: (eventId: number) => void
}) {
  const { event, daysUntil, registered, checkedIn, waitlisted } = entry
  const day = relativeDayLabel(daysUntil)
  return (
    <View className="flex flex-col gap-3 rounded-2xl border border-base-outline-default bg-base-bg-white p-3">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${day}, ${event.title}`}
        onPress={() => onManage(event.id)}
        className="flex flex-row items-start gap-3 active:opacity-70"
      >
        <EventPoster uri={event.coverUrl} className="h-16 w-[52px]" />
        <View className="flex flex-1 flex-col items-start gap-1">
          <Pill tone="day" label={day} />
          <Text
            numberOfLines={2}
            className="text-[15px] leading-6 font-heading-semibold text-base-text-high"
          >
            {event.title}
          </Text>
        </View>
      </Pressable>
      <View className="flex flex-row gap-1">
        <Stat value={registered} of={event.capacity} label="ลงทะเบียน" />
        <Stat value={checkedIn} label="เช็คอินแล้ว" />
        <Stat value={waitlisted} label="รายชื่อสำรอง" />
      </View>
      <View className="flex flex-row gap-2 border-t border-base-outline-default pt-3">
        <Button className="h-auto min-h-11 flex-1" onPress={() => onCheckin(event.id)}>
          <Icon icon={ScanLineIcon} size={18} />
          <Text>เช็คอินผู้เข้าร่วม</Text>
        </Button>
        <Button
          variant="secondary"
          className="h-auto min-h-11 px-6"
          onPress={() => onManage(event.id)}
        >
          <Text>จัดการ</Text>
        </Button>
      </View>
    </View>
  )
}

function Stat({ value, of, label }: { value: number; of?: number | null; label: string }) {
  const total = of ?? null
  return (
    <View
      accessible
      accessibilityLabel={`${label} ${value}${total === null ? '' : ` จาก ${total}`}`}
      className="flex flex-1 flex-col"
    >
      <Text className="text-[26px] leading-10 font-heading-bold text-base-primary-dark">
        {value}
        {total !== null && (
          <Text className="text-[15px] font-heading-medium text-base-text-medium">/{total}</Text>
        )}
      </Text>
      <Text className="text-xs font-heading-regular text-base-text-medium">{label}</Text>
    </View>
  )
}
