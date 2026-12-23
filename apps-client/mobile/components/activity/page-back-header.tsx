import { Text } from '@pple-today/ui/text'

import { BackHeader } from '@app/components/page-header'
import { supportsLiquidGlass } from '@app/utils/liquid-glass'

/** The header of a list behind the กิจกรรม tab. A long title wraps as text grows. */
export function ActivityBackHeader({ title, glass }: { title: string; glass: boolean }) {
  return (
    <BackHeader
      glass={glass}
      title={
        <Text
          accessibilityRole="header"
          className="text-xl font-heading-semibold text-base-text-high"
          // The native bar is a fixed 44pt and doesn't grow for a custom title.
          maxFontSizeMultiplier={supportsLiquidGlass ? 1 : undefined}
        >
          {title}
        </Text>
      }
    />
  )
}
