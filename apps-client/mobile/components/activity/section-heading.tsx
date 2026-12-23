import { View } from 'react-native'

import { Button } from '@pple-today/ui/button'
import { Icon } from '@pple-today/ui/icon'
import { cn } from '@pple-today/ui/lib/utils'
import { Text } from '@pple-today/ui/text'
import { H2 } from '@pple-today/ui/typography'
import { ArrowRightIcon, LucideIcon } from 'lucide-react-native'

export interface SectionHeadingProps {
  icon: LucideIcon
  title: string
  /** e.g. "ทั้งหมด 2"; only shown with `onPressLink`. */
  linkLabel?: string
  onPressLink?: () => void
  className?: string
}

/** A section heading of the กิจกรรม tab: icon, title and an optional link. */
export function SectionHeading({
  icon,
  title,
  linkLabel = 'ดูทั้งหมด',
  onPressLink,
  className,
}: SectionHeadingProps) {
  return (
    <View className={cn('flex min-h-10 flex-row items-center justify-between gap-2', className)}>
      <View className="flex flex-1 flex-row items-center gap-2">
        <Icon icon={icon} size={32} className="text-base-primary-default" />
        <H2 className="flex-1 text-2xl font-heading-semibold text-base-text-high">{title}</H2>
      </View>
      {onPressLink && (
        <Button
          variant="ghost"
          className="h-auto min-h-11"
          accessibilityLabel={`${linkLabel} ${title}`}
          onPress={onPressLink}
        >
          <Text>{linkLabel}</Text>
          <Icon icon={ArrowRightIcon} />
        </Button>
      )}
    </View>
  )
}
