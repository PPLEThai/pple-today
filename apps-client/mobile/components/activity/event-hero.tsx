import { memo, useCallback, useMemo, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'

import { Icon } from '@pple-today/ui/icon'
import { cn } from '@pple-today/ui/lib/utils'
import { GlassView } from 'expo-glass-effect'
import { Image } from 'expo-image'
import { LucideIcon } from 'lucide-react-native'

import PPLEIcon from '@app/assets/pple-icon.svg'
import { LightboxSource, LightboxView } from '@app/components/feed/lightbox-viewer'
import { supportsLiquidGlass } from '@app/utils/liquid-glass'

/**
 * The whole poster on a blurred copy of itself, which opens full screen, or the
 * party's mark. The cover is loaded as it is (see `EventPoster`).
 */
export function EventHero({ uri }: { uri: string | null }) {
  const [failedUri, setFailedUri] = useState<string | null>(null)
  const [fullScreen, setFullScreen] = useState(false)
  const close = useCallback(() => setFullScreen(false), [])

  if (!uri || uri === failedUri) {
    return (
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        className="h-[270px] items-center justify-center bg-base-primary-default"
      >
        <Icon icon={PPLEIcon} className="text-white" width={96} height={96} />
      </View>
    )
  }
  return (
    <>
      <Pressable
        accessibilityRole="imagebutton"
        accessibilityLabel="ดูภาพกิจกรรมเต็มจอ"
        onPress={() => setFullScreen(true)}
        className="h-[270px] overflow-hidden bg-base-secondary-default"
      >
        <Image source={{ uri }} style={StyleSheet.absoluteFill} blurRadius={18} />
        <View className="absolute inset-0 bg-black/25" />
        <Image
          source={{ uri }}
          style={styles.poster}
          contentFit="contain"
          onError={() => setFailedUri(uri)}
        />
      </Pressable>
      {fullScreen && <FullScreenPoster uri={uri} onClose={close} />}
    </>
  )
}

/**
 * The feed's viewer: pinch or double tap to zoom, drag to pan, swipe to close.
 * Memoized, as drawing it again loses the zoom on Android and the event page is
 * drawn again whenever its data refreshes.
 */
const FullScreenPoster = memo(function FullScreenPoster({
  uri,
  onClose,
}: {
  uri: string
  onClose: () => void
}) {
  const sources = useMemo<LightboxSource[]>(() => [{ type: 'IMAGE', src: { uri } }], [uri])
  return <LightboxView sources={sources} index={0} visible onRequestClose={onClose} />
})

// Posters come in every colour: near-white glass keeps the dark icon readable.
const BUTTON_TINT = 'rgba(255,255,255,0.8)'

/** A round button that floats over the hero: Liquid Glass on iOS 26. */
export function HeroButton({
  icon,
  label,
  onPress,
  className,
}: {
  icon: LucideIcon
  label: string
  onPress: () => void
  className?: string
}) {
  const content = <Icon icon={icon} size={22} className="text-base-text-high" />
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className={cn('absolute top-2 size-11 active:opacity-70', className)}
    >
      {supportsLiquidGlass ? (
        <GlassView
          glassEffectStyle="regular"
          tintColor={BUTTON_TINT}
          isInteractive
          style={styles.glass}
        >
          {content}
        </GlassView>
      ) : (
        <View className="size-11 items-center justify-center rounded-full bg-white/90 shadow-sm">
          {content}
        </View>
      )}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  poster: { position: 'absolute', top: 14, bottom: 14, left: 0, right: 0 },
  glass: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
