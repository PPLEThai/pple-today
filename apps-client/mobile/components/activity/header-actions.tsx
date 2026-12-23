import { View } from 'react-native'

import { Button } from '@pple-today/ui/button'
import { Icon } from '@pple-today/ui/icon'
import { HeartIcon, LucideIcon, SearchIcon } from 'lucide-react-native'

import { supportsLiquidGlass } from '@app/utils/liquid-glass'

/** The heart and search buttons of the กิจกรรม tab's header. */
export function HeaderActions(props: {
  /** Left out: no heart. */
  onOpenSaved?: () => void
  onSearch: () => void
}) {
  return (
    <View className="flex flex-row gap-2">
      {props.onOpenSaved && (
        <HeaderButton icon={HeartIcon} label="กิจกรรมที่บันทึกไว้" onPress={props.onOpenSaved} />
      )}
      <HeaderButton icon={SearchIcon} label="ค้นหากิจกรรม" onPress={props.onSearch} />
    </View>
  )
}

function HeaderButton(props: { icon: LucideIcon; label: string; onPress: () => void }) {
  return (
    <Button
      // On iOS 26 the native bar gives its items their glass.
      variant={supportsLiquidGlass ? 'ghost' : 'secondary'}
      size="icon"
      className="size-11"
      accessibilityLabel={props.label}
      onPress={props.onPress}
    >
      <Icon icon={props.icon} size={22} className="text-base-text-high" />
    </Button>
  )
}
