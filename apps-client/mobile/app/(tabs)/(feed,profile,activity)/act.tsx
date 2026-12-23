import { View } from 'react-native'

import { useLocalSearchParams, useRouter } from 'expo-router'

import { ActivityGate } from '@app/components/activity/activity-gate'
import { useTabBarOverlap } from '@app/components/glass-tab-bar'
import { MiniAppWebView } from '@app/components/mini-app/mini-app-web-view'
import { ACT_MINI_APP_SLUG } from '@app/utils/activity'
import { safeActPath } from '@app/utils/activity-event'

/** PPLE Act inside the app, at `?path=` (one of `actPaths`). */
export default function ActScreen() {
  const router = useRouter()
  const tabBarOverlap = useTabBarOverlap()
  const path = safeActPath(useLocalSearchParams().path)

  const close = () => {
    if (router.canGoBack()) {
      router.back()
    } else {
      router.dismissTo('/activity')
    }
  }

  // As the mini app screen does: the page ends where the tab bar begins.
  return (
    <ActivityGate>
      <View className="flex-1 bg-base-bg-default" style={{ paddingBottom: tabBarOverlap }}>
        <View className="flex-1 border-b border-base-outline-default">
          <MiniAppWebView slug={ACT_MINI_APP_SLUG} path={path} onClose={close} />
        </View>
      </View>
    </ActivityGate>
  )
}
