import { type RefObject, useCallback, useEffect, useRef } from 'react'
import type WebView from 'react-native-webview'
import type { ShouldStartLoadRequest } from 'react-native-webview/lib/WebViewTypes'

import Constants from 'expo-constants'
import * as WebBrowser from 'expo-web-browser'

import { environment } from '@app/env'
import { getBrowserPackage } from '@app/libs/get-browser-package'
import {
  buildMiniAppAuthCallbackUri,
  buildNavigateToCallbackScript,
  extractValidatedAuthCallbackUrl,
  isInAuthSessionCooldown,
  parseSecureLoginAuthorizeRequest,
  resolveAppScheme,
  type SecureLoginAuthorizeRequest,
} from '@app/utils/mini-app-auth-session'

/**
 * Intercepts top-frame mini-app navigations to PPLE ID `/oauth/v2/authorize`
 * requesting `pple:secure_login` and launches them in the OS system auth
 * browser (`ASWebAuthenticationSession` on iOS / Chrome Custom Tabs on Android)
 * so passkeys work natively inside PPLE Today.
 *
 * Returns `onShouldStartLoadWithRequest` to attach to every `<WebView>` in
 * `MiniAppWebView`.
 */
export function useAuthSession(
  webViewRef: RefObject<WebView | null>,
  mainFrameUrlRef: RefObject<string | null>
) {
  const busy = useRef(false)
  const closedAt = useRef<number | null>(null)
  const mounted = useRef(true)

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  const allowLocalHttp =
    environment.EXPO_PUBLIC_APP_ENVIRONMENT === 'local' ||
    environment.EXPO_PUBLIC_APP_ENVIRONMENT === 'development'
  const callbackUri = buildMiniAppAuthCallbackUri(resolveAppScheme(Constants.expoConfig?.scheme))

  const runAuthSession = useCallback(
    async (parsed: SecureLoginAuthorizeRequest) => {
      busy.current = true
      try {
        const browserPackage = await getBrowserPackage()
        const result = await WebBrowser.openAuthSessionAsync(parsed.authUrl, callbackUri, {
          browserPackage,
          showInRecents: true,
        })
        if (!mounted.current) return
        if (result.type === 'success') {
          const callbackUrl = extractValidatedAuthCallbackUrl(result.url, {
            redirectOrigin: parsed.expectedRedirectOrigin,
            redirectPathname: parsed.expectedRedirectPathname,
            callbackUri,
          })
          if (callbackUrl) {
            webViewRef.current?.injectJavaScript(buildNavigateToCallbackScript(callbackUrl))
          } else {
            console.warn('Mini app auth session returned unexpected callback URL')
          }
        }
      } catch (error) {
        console.warn('Mini app auth session failed', { error })
      } finally {
        busy.current = false
        closedAt.current = Date.now()
      }
    },
    [callbackUri, webViewRef]
  )

  const onShouldStartLoadWithRequest = useCallback(
    (request: ShouldStartLoadRequest): boolean => {
      if (request.isTopFrame === false) return true
      const parsed = parseSecureLoginAuthorizeRequest(request.url, {
        oidcBaseUrl: environment.EXPO_PUBLIC_OIDC_BASE_URL,
        currentMainFrameUrl: mainFrameUrlRef.current,
        allowLocalHttp,
      })
      if (!parsed) return true
      if (busy.current || isInAuthSessionCooldown(closedAt.current, Date.now())) return false
      void runAuthSession(parsed)
      return false
    },
    [allowLocalHttp, mainFrameUrlRef, runAuthSession]
  )

  return { onShouldStartLoadWithRequest }
}
