import { Pressable, View } from 'react-native'

import { Icon } from '@pple-today/ui/icon'
import { cn } from '@pple-today/ui/lib/utils'
import { Text } from '@pple-today/ui/text'
import { H2 } from '@pple-today/ui/typography'
import { useRouter } from 'expo-router'
import {
  AwardIcon,
  ChevronRightIcon,
  HeartIcon,
  HistoryIcon,
  LucideIcon,
  TicketIcon,
} from 'lucide-react-native'

import {
  useActivityEnabled,
  useActivityJourney,
  useActivityOwner,
  useActivityRefreshOnFocus,
  useMyActivities,
} from '@app/libs/activity'
import { profileActivities, ProfileJourney } from '@app/utils/activity-profile'

import { LoadError } from './load-error'

/** กิจกรรมของฉัน on the ฉัน tab. Nothing while switched off or signed out. */
export function ProfileActivityCard() {
  const switchedOn = useActivityEnabled()
  const owner = useActivityOwner()
  if (!switchedOn || owner === null) return null
  return <Card />
}

function Card() {
  const router = useRouter()
  const mine = useMyActivities()
  const journey = useActivityJourney()
  useActivityRefreshOnFocus()
  const activities = profileActivities({
    mine: mine.data,
    mineFailed: mine.isError,
    journey: journey.data,
    journeyFailed: journey.isError,
  })

  let body: React.ReactNode
  if (activities.status === 'loading') {
    body = <View className="bg-base-bg-default h-10 rounded-lg w-full" />
  } else if (activities.status === 'error') {
    body = <LoadError className="border-0 py-1" onRetry={() => void mine.refetch()} />
  } else {
    const details = activities.delegated ? null : activities.journey
    const attended = typeof details === 'object' ? details : null
    body = (
      <View className="flex flex-col gap-2">
        {details === 'loading' && <View className="bg-base-bg-default h-14 rounded-lg w-full" />}
        {details === 'error' && (
          <LoadError className="border-0 py-1" onRetry={() => void journey.refetch()} />
        )}
        {attended && <JourneyStats stats={attended.stats} />}
        {attended?.passes.map((pass) => (
          <Row key={pass.course} icon={AwardIcon} title={pass.title} subtitle={pass.date} />
        ))}
        <Row
          icon={HistoryIcon}
          title="ประวัติการเข้าร่วม"
          subtitle={
            activities.delegated ? 'ของคนที่คุณปฏิบัติงานแทน' : (attended?.lastAttended ?? null)
          }
          // `withAnchor` keeps the กิจกรรม tab's first screen under the pushed one.
          onPress={() => router.push('/my-activities', { withAnchor: true })}
        />
        {!activities.delegated && (
          <Row
            icon={HeartIcon}
            title="กิจกรรมที่บันทึกไว้"
            subtitle={`${activities.savedCount} กิจกรรม`}
            onPress={() => router.push('/saved-activities', { withAnchor: true })}
          />
        )}
      </View>
    )
  }

  return (
    <View className="flex flex-col gap-3 border border-base-outline-default rounded-xl py-3 px-4 bg-base-bg-white">
      <View className="flex flex-row items-center pb-2.5 gap-2 border-b border-base-outline-default">
        <Icon icon={TicketIcon} size={32} strokeWidth={1.5} className="text-base-primary-default" />
        <H2 className="text-xl text-base-text-high font-heading-semibold flex-1">กิจกรรมของฉัน</H2>
      </View>
      {body}
    </View>
  )
}

function JourneyStats({ stats }: { stats: ProfileJourney['stats'] }) {
  return (
    <View className="flex flex-row gap-1">
      {stats.map((stat) => (
        <View
          key={stat.label}
          accessible
          accessibilityLabel={`${stat.value} ${stat.label}`}
          className="flex flex-col flex-1"
        >
          <Text className="text-[26px] leading-9 font-heading-bold text-base-primary-dark">
            {stat.value}
          </Text>
          <Text className="text-xs font-heading-regular text-base-text-medium">{stat.label}</Text>
        </View>
      ))}
    </View>
  )
}

interface RowProps {
  icon: LucideIcon
  title: string
  subtitle: string | null
  /** A row that leads somewhere; it gets a chevron. */
  onPress?: () => void
}

function Row({ icon, title, subtitle, onPress }: RowProps) {
  const label = [title, subtitle].filter(Boolean).join(', ')
  const className = 'flex flex-row items-center gap-3 min-h-12'
  const content = (
    <>
      <Icon icon={icon} size={22} className="text-base-primary-default" />
      <View className="flex flex-col flex-1">
        <Text className="text-sm font-heading-semibold text-base-text-high">{title}</Text>
        {subtitle && (
          <Text numberOfLines={1} className="text-xs font-heading-regular text-base-text-medium">
            {subtitle}
          </Text>
        )}
      </View>
    </>
  )
  // A disabled button would be read out as one that does not work.
  if (!onPress) {
    return (
      <View accessible accessibilityLabel={label} className={className}>
        {content}
      </View>
    )
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className={cn(className, 'active:opacity-70')}
    >
      {content}
      <Icon icon={ChevronRightIcon} size={20} className="text-base-text-high" />
    </Pressable>
  )
}
