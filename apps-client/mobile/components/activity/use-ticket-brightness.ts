import { useCallback } from 'react'
import { AppState, Platform } from 'react-native'

import * as Brightness from 'expo-brightness'
import { useFocusEffect } from 'expo-router'

import { createBrightnessBoost } from '@app/utils/brightness-boost'

// One for the app, so two ticket screens cannot remember each other's brightness.
const boost = createBrightnessBoost(async () => {
  // On Android this is the app window's brightness, and handing it back to the
  // system restores it. On iOS it is the screen's, so the old value is kept.
  if (Platform.OS === 'android') {
    await Brightness.setBrightnessAsync(1)
    return () => Brightness.restoreSystemBrightnessAsync()
  }
  const previous = await Brightness.getBrightnessAsync()
  await Brightness.setBrightnessAsync(1)
  return () => Brightness.setBrightnessAsync(previous)
})

/**
 * Full screen brightness while `enabled`, the screen is focused and the app is in
 * front; restored on blur, on leaving the app and on unmount.
 */
export function useTicketBrightness(enabled: boolean) {
  useFocusEffect(
    useCallback(() => {
      if (!enabled) return
      // iOS says `inactive` before `background`, while it can still be restored.
      const subscription = AppState.addEventListener('change', (state) => {
        void boost(state === 'active')
      })
      const { currentState } = AppState
      void boost(currentState !== 'background' && currentState !== 'inactive')
      return () => {
        subscription.remove()
        void boost(false)
      }
    }, [enabled])
  )
}
