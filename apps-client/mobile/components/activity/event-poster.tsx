import { useState } from 'react'
import { View } from 'react-native'

import { Icon } from '@pple-today/ui/icon'
import { cn } from '@pple-today/ui/lib/utils'
import { Image } from 'expo-image'

import PPLEIcon from '@app/assets/pple-icon.svg'

/**
 * An event's poster, cropped from the top (that is where posters put the name),
 * or the party's mark when there is none or it does not load. 72×90 unless
 * `className` says otherwise. Decorative: screen readers skip it.
 *
 * The cover is loaded as it is: it is on PPLE Act's host, which does not take
 * `createImageUrl`'s resize parameters.
 */
export function EventPoster({ uri, className }: { uri: string | null; className?: string }) {
  const [failedUri, setFailedUri] = useState<string | null>(null)
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      className={cn(
        'h-[90px] w-[72px] overflow-hidden rounded-[10px] bg-base-bg-default',
        className
      )}
    >
      {uri && uri !== failedUri ? (
        <Image
          source={{ uri }}
          style={{ width: '100%', height: '100%' }}
          contentFit="cover"
          contentPosition="top"
          recyclingKey={uri}
          onError={() => setFailedUri(uri)}
        />
      ) : (
        <View className="flex-1 items-center justify-center bg-base-primary-default">
          <Icon icon={PPLEIcon} className="text-white" width="50%" height="50%" />
        </View>
      )}
    </View>
  )
}
