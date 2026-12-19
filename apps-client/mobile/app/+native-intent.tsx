import { isFacebookCallbackUrl } from '@app/utils/facebook-callback-url'
import { resolveIncomingDeepLinkPath } from '@app/utils/mini-app'
import { isMiniAppAuthCallbackUrl } from '@app/utils/mini-app-auth-session'

/**
 * Rewrites Universal Link / App Link paths on the mini-app host into Expo Router routes.
 * @see https://docs.expo.dev/router/advanced/native-intent/
 */
export function redirectSystemPath({ path }: { path: string; initial: boolean }): string | null {
  try {
    // The Facebook SDK handles its login callback natively; returning null keeps
    // Expo Router from navigating to it (which would show the not-found screen).
    if (isFacebookCallbackUrl(path)) {
      return null
    }

    // Mini-app secure-login OAuth sessions return from the OS auth browser via
    // `pple-today://mini-app-auth-callback`; expo-web-browser consumes it via
    // Linking, so returning null keeps Expo Router from routing to not-found.
    if (isMiniAppAuthCallbackUrl(path)) {
      return null
    }

    const miniAppRoute = resolveIncomingDeepLinkPath(path)

    if (miniAppRoute) {
      return miniAppRoute
    }

    return path
  } catch {
    return '/'
  }
}
