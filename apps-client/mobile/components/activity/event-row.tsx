import { Pressable, View } from 'react-native'

import { Icon } from '@pple-today/ui/icon'
import { cn } from '@pple-today/ui/lib/utils'
import { Skeleton } from '@pple-today/ui/skeleton'
import { Text } from '@pple-today/ui/text'
import { CheckIcon, HeartIcon, MapPinIcon } from 'lucide-react-native'

import type { ActivityEvent, ActivityRegistration } from '@api/backoffice/app'
import { eventStatusLine, EventStatusTone, formatEventWhen } from '@app/utils/activity'

import { EventPoster } from './event-poster'

const TONE_CLASS_NAMES: Record<EventStatusTone, string> = {
  success: 'text-system-success-medium',
  info: 'text-base-secondary-default',
  warning: 'text-system-warning-dark',
  muted: 'text-base-text-medium',
}

const rowClassName =
  'flex flex-row items-start rounded-2xl border border-base-outline-default bg-base-bg-white'

export interface EventRowProps {
  event: ActivityEvent
  /** The person's registration for this event; it decides the status line. */
  registration?: Pick<ActivityRegistration, 'status'> | null
  /** Off under a day heading, where only the time is needed. */
  showDate?: boolean
  onPress: () => void
  saved?: boolean
  /** Leave out to hide the heart (signed out, delegated). */
  onToggleSaved?: () => void
  className?: string
}

/** The compact event card: poster, date and time, title, province, status, heart. */
export function EventRow({
  event,
  registration,
  showDate = true,
  onPress,
  saved = false,
  onToggleSaved,
  className,
}: EventRowProps) {
  const when = formatEventWhen(event, { showDate })
  const province = event.province ?? (event.online ? 'ออนไลน์' : null)
  const status = eventStatusLine(event, registration)

  return (
    <View className={cn(rowClassName, className)}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={[event.title, when, province, status.label].filter(Boolean).join(', ')}
        onPress={onPress}
        className="flex flex-1 flex-row items-start gap-3 p-2 active:opacity-70"
      >
        <EventPoster uri={event.coverUrl} />
        <View className="flex flex-1 flex-col gap-0.5 py-0.5">
          {when && (
            <Text className="text-xs font-heading-semibold text-base-primary-dark">{when}</Text>
          )}
          <Text
            numberOfLines={2}
            className="text-[15px] leading-6 font-heading-semibold text-base-text-high"
          >
            {event.title}
          </Text>
          {province && (
            <View className="flex flex-row items-center gap-1">
              <Icon icon={MapPinIcon} size={12} className="text-base-text-medium" />
              <Text
                numberOfLines={1}
                className="flex-1 text-xs font-heading-regular text-base-text-medium"
              >
                {province}
              </Text>
            </View>
          )}
          <View className="flex flex-row items-center gap-1">
            {status.checked && (
              <Icon icon={CheckIcon} size={12} className={TONE_CLASS_NAMES[status.tone]} />
            )}
            <Text
              className={cn('flex-1 text-xs font-heading-semibold', TONE_CLASS_NAMES[status.tone])}
            >
              {status.label}
            </Text>
          </View>
        </View>
      </Pressable>
      {onToggleSaved && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`บันทึกกิจกรรม ${event.title}`}
          accessibilityState={{ selected: saved }}
          onPress={onToggleSaved}
          className="m-0.5 size-11 items-center justify-center active:opacity-50"
        >
          <Icon
            icon={HeartIcon}
            size={20}
            fill={saved ? 'currentColor' : 'none'}
            className={saved ? 'text-base-primary-default' : 'text-base-text-medium'}
          />
        </Pressable>
      )}
    </View>
  )
}

export function EventRowSkeleton({ className }: { className?: string }) {
  return (
    <View className={cn(rowClassName, 'gap-3 p-2', className)}>
      <Skeleton className="h-[90px] w-[72px] rounded-[10px]" />
      <View className="flex flex-1 flex-col gap-2 py-1">
        <Skeleton className="h-3 w-24 rounded" />
        <Skeleton className="h-4 w-full rounded" />
        <Skeleton className="h-4 w-2/3 rounded" />
        <Skeleton className="h-3 w-20 rounded" />
      </View>
    </View>
  )
}
