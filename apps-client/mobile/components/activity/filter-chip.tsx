import { Pressable, View } from 'react-native'

import { Icon } from '@pple-today/ui/icon'
import { cn } from '@pple-today/ui/lib/utils'
import { Text } from '@pple-today/ui/text'
import { ChevronDownIcon } from 'lucide-react-native'

export interface FilterChipProps {
  label: string
  selected: boolean
  onPress: () => void
  /** It opens a list to choose from. */
  dropdown?: boolean
  accessibilityLabel?: string
}

/** A pill that filters a list: 36pt drawn inside a 44pt target. */
export function FilterChip({
  label,
  selected,
  onPress,
  dropdown = false,
  accessibilityLabel = label,
}: FilterChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected }}
      onPress={onPress}
      className="min-h-11 justify-center active:opacity-70"
    >
      <View
        className={cn(
          'min-h-9 flex-row items-center gap-1 rounded-full border px-3 py-1',
          selected
            ? 'border-base-primary-default bg-primary-50'
            : 'border-base-outline-default bg-base-bg-white'
        )}
      >
        <Text
          className={cn(
            'text-sm',
            selected
              ? 'font-heading-semibold text-base-primary-dark'
              : 'font-heading-medium text-base-text-high'
          )}
        >
          {label}
        </Text>
        {dropdown && (
          <Icon
            icon={ChevronDownIcon}
            size={16}
            className={selected ? 'text-base-primary-dark' : 'text-base-text-high'}
          />
        )}
      </View>
    </Pressable>
  )
}
