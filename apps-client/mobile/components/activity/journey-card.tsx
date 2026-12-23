import { View } from 'react-native'

import { Icon } from '@pple-today/ui/icon'
import { Text } from '@pple-today/ui/text'
import { AwardIcon, HistoryIcon, LucideIcon } from 'lucide-react-native'

import type { GetActivityJourneyResponse } from '@api/backoffice/app'
import { formatPastDate, passDate } from '@app/utils/activity-screens'

import { SectionHeading } from './section-heading'

/** What the person has attended: counts, courses passed and the last event. */
export function JourneyCard({ journey }: { journey: GetActivityJourneyResponse }) {
  const { attended, provinces, passes, lastAttended } = journey
  return (
    <View className="flex flex-col gap-3 rounded-2xl border border-base-outline-default bg-base-bg-white p-4">
      <SectionHeading icon={HistoryIcon} title="ประวัติการเข้าร่วม" />
      <View className="flex flex-row gap-1 border-t border-base-outline-default pt-3">
        <Count value={attended} label="ครั้งที่เข้าร่วม" />
        <Count value={provinces.length} label="จังหวัดที่ไป" />
        <Count value={passes.length} label="หลักสูตรที่ผ่าน" />
      </View>
      {passes.map((pass) => (
        <Line
          key={`${pass.course}-${pass.eventId}`}
          icon={AwardIcon}
          title={`ผ่านหลักสูตร ${pass.courseLabel}`}
          subtitle={passDate(pass)}
        />
      ))}
      {lastAttended && (
        <Line
          icon={HistoryIcon}
          title={`ล่าสุด ${lastAttended.title}`}
          subtitle={formatPastDate(lastAttended.date)}
        />
      )}
    </View>
  )
}

function Count({ value, label }: { value: number; label: string }) {
  return (
    <View accessible accessibilityLabel={`${label} ${value}`} className="flex flex-1 flex-col">
      <Text className="text-[26px] leading-10 font-heading-bold text-base-primary-dark">
        {value}
      </Text>
      <Text className="text-xs font-heading-regular text-base-text-medium">{label}</Text>
    </View>
  )
}

function Line({
  icon,
  title,
  subtitle,
}: {
  icon: LucideIcon
  title: string
  subtitle: string | null
}) {
  return (
    <View accessible className="flex min-h-11 flex-row items-center gap-3">
      <Icon icon={icon} size={24} className="text-base-primary-default" />
      <View className="flex-1">
        <Text className="text-sm font-heading-semibold text-base-text-high">{title}</Text>
        {subtitle && (
          <Text className="text-xs font-heading-regular text-base-text-medium">{subtitle}</Text>
        )}
      </View>
    </View>
  )
}
