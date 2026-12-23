import { LayoutChangeEvent, View } from 'react-native'

import { Icon } from '@pple-today/ui/icon'
import { cn } from '@pple-today/ui/lib/utils'
import { Text } from '@pple-today/ui/text'
import { H1 } from '@pple-today/ui/typography'
import { HandshakeIcon } from 'lucide-react-native'

import { tabTitleBlockClassName } from '@app/components/page-header'

/** The large title of the กิจกรรม tab, old and new. */
export function ActivityTabTitle(props: { onTitleLayout: (event: LayoutChangeEvent) => void }) {
  return (
    <View className={cn('flex flex-col bg-base-bg-white', tabTitleBlockClassName)}>
      <View className="flex flex-row gap-2 items-center" onLayout={props.onTitleLayout}>
        <Icon
          icon={HandshakeIcon}
          size={32}
          strokeWidth={2}
          className="text-base-primary-default"
        />
        <H1 className="text-3xl font-heading-semibold text-base-primary-default">กิจกรรม</H1>
      </View>
      <Text className="font-heading-regular text-base-text-medium">กิจกรรมจากพรรคประชาชน</Text>
    </View>
  )
}
