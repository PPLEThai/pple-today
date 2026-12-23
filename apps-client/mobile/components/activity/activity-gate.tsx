import { useCallback } from 'react'
import { View } from 'react-native'

import { useFocusEffect, useRouter } from 'expo-router'

import { BackButton } from '@app/components/back-button'
import { Spinner } from '@app/components/spinner'
import { useActivitySwitch } from '@app/libs/activity'

/**
 * Renders `children` only while the กิจกรรม redesign is switched on; off, there
 * is nothing on these routes, so the person is sent to the กิจกรรม tab. A first
 * launch from a deep link waits for the server before deciding.
 */
export function ActivityGate({ children }: { children: React.ReactNode }) {
  const { enabled, checking } = useActivitySwitch()
  if (enabled) return children
  return checking ? <Checking /> : <LeaveForActivityTab />
}

function Checking() {
  const router = useRouter()
  return (
    <View className="flex-1 bg-base-bg-white">
      <View className="px-4 pt-safe-offset-4">
        <View className="self-start">
          <BackButton
            onPress={() => (router.canGoBack() ? router.back() : router.navigate('/activity'))}
          />
        </View>
      </View>
      <View className="flex-1 items-center justify-center">
        <Spinner />
      </View>
    </View>
  )
}

function LeaveForActivityTab() {
  const router = useRouter()
  useFocusEffect(
    useCallback(() => {
      // Out of this tab's stack first, or coming back to it would send them away again.
      if (router.canDismiss()) router.dismissAll()
      router.navigate('/activity')
    }, [router])
  )
  return <View className="flex-1 bg-base-bg-white" />
}
