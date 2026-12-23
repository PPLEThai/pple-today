import { Pressable, View } from 'react-native'

import { Icon } from '@pple-today/ui/icon'
import { cn } from '@pple-today/ui/lib/utils'
import { Text } from '@pple-today/ui/text'
import { ChevronRightIcon } from 'lucide-react-native'

import type { ActivityEvent, ActivityTodo } from '@api/backoffice/app'
import { formatThaiDateShort, todoTitle } from '@app/utils/activity'

import { EventPoster } from './event-poster'

export interface TodoRowProps {
  todo: ActivityTodo
  /** The to-do's event when known (from `registered`), for its poster and date. */
  event?: Pick<ActivityEvent, 'coverUrl' | 'startDate'> | null
  onPress: () => void
  className?: string
}

/** The amber row for something unfinished: questions to answer, or an open vote. */
export function TodoRow({ todo, event, onPress, className }: TodoRowProps) {
  const title = todoTitle(todo)
  const subtitle = event
    ? `${todo.eventTitle} · ${formatThaiDateShort(event.startDate)}`
    : todo.eventTitle
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${subtitle}`}
      onPress={onPress}
      className={cn(
        'flex flex-row items-center gap-3 rounded-2xl border border-system-warning-light bg-system-warning-extra-light px-3 py-2.5 active:opacity-70',
        className
      )}
    >
      <EventPoster uri={event?.coverUrl ?? null} className="h-11 w-10 rounded-lg" />
      <View className="flex flex-1 flex-col">
        <Text className="text-sm font-heading-semibold text-system-warning-dark">{title}</Text>
        <Text numberOfLines={1} className="text-xs font-heading-regular text-base-text-medium">
          {subtitle}
        </Text>
      </View>
      <Icon icon={ChevronRightIcon} size={20} className="text-base-text-high" />
    </Pressable>
  )
}
