/**
 * The last answer of `GET /activities/status`, remembered on this phone so the
 * app does not flip between the old and new screens at launch or offline.
 *
 * SecureStore only because it reads synchronously, as the session does: the
 * value is there for the first render. It is the same for everyone on the
 * device, so logout leaves it.
 */

import { getItem, setItem } from 'expo-secure-store'

const STORAGE_KEY = 'activityEnabled'

let cached: boolean | undefined

/** `false` until an answer has been remembered. */
export function getRememberedActivityEnabled(): boolean {
  if (cached === undefined) {
    try {
      cached = getItem(STORAGE_KEY) === 'true'
    } catch {
      return false
    }
  }
  return cached
}

export function rememberActivityEnabled(enabled: boolean): void {
  cached = enabled
  try {
    setItem(STORAGE_KEY, String(enabled))
  } catch {
    // Best effort.
  }
}
