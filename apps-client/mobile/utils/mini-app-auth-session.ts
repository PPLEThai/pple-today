/**
 * Pure helpers for intercepting PPLE ID `pple:secure_login` OAuth flows in
 * `MiniAppWebView` and handing them to the OS system auth browser
 * (`ASWebAuthenticationSession` on iOS / Chrome Custom Tabs on Android via
 * `expo-web-browser`).
 *
 * Kept free of `react-native`, `expo-*`, and `@app/env` imports so unit tests
 * run cleanly in Node and `app/+native-intent.tsx` stays lightweight.
 */

import { originOf } from './mini-app-bridge'
import { isTrustedMiniAppOrigin } from './mini-app-capabilities'

export const SECURE_LOGIN_SCOPE = 'pple:secure_login'
export const MOBILE_AUTH_RETURN_PARAM = 'pple_today_return'
export const MOBILE_AUTH_CALLBACK_HOST = 'mini-app-auth-callback'
export const MOBILE_AUTH_CALLBACK_PARAM = 'callback'
export const AUTH_SESSION_COOLDOWN_MS = 1_000
export const DEFAULT_APP_SCHEME = 'pple-today'

const LOCAL_HTTP_HOSTNAMES = new Set(['localhost', '127.0.0.1', '[::1]'])

export type SecureLoginAuthorizeRequest = {
  authUrl: string
  expectedRedirectOrigin: string
  expectedRedirectPathname: string
}

/** Normalizes Expo's `scheme` config field (string or string array) to one scheme name. */
export function resolveAppScheme(scheme: string | string[] | undefined): string {
  if (typeof scheme === 'string') {
    const trimmed = scheme.trim()
    return trimmed.length > 0 ? trimmed : DEFAULT_APP_SCHEME
  }
  if (Array.isArray(scheme)) {
    const first = scheme.find((entry) => typeof entry === 'string' && entry.trim().length > 0)
    if (first) return first.trim()
  }
  return DEFAULT_APP_SCHEME
}

/** Builds the custom-scheme return URI registered with `expo-web-browser`. */
export function buildMiniAppAuthCallbackUri(scheme = DEFAULT_APP_SCHEME): string {
  return `${scheme}://${MOBILE_AUTH_CALLBACK_HOST}`
}

/**
 * Matches incoming `pple-today://mini-app-auth-callback` URLs as well as the
 * pathname-stripped form Expo Router passes to `+native-intent.tsx`.
 */
export function isMiniAppAuthCallbackUrl(pathOrUrl: string, scheme = DEFAULT_APP_SCHEME): boolean {
  const trimmed = pathOrUrl.trim()
  if (!trimmed) return false

  if (trimmed.includes('://')) {
    try {
      const parsed = new URL(trimmed)
      if (parsed.protocol.toLowerCase() !== `${scheme.toLowerCase()}:`) return false
      const host = parsed.hostname.toLowerCase()
      if (host === MOBILE_AUTH_CALLBACK_HOST) {
        return parsed.pathname === '' || parsed.pathname === '/'
      }
      if (host === '') {
        return (
          parsed.pathname === `/${MOBILE_AUTH_CALLBACK_HOST}` ||
          parsed.pathname === `///${MOBILE_AUTH_CALLBACK_HOST}`
        )
      }
      return false
    } catch {
      return false
    }
  }

  const withoutQueryOrHash = trimmed.split(/[?#]/, 1)[0] ?? ''
  return (
    withoutQueryOrHash === MOBILE_AUTH_CALLBACK_HOST ||
    withoutQueryOrHash === `/${MOBILE_AUTH_CALLBACK_HOST}`
  )
}

/** Whether an auth session that closed at `closedAt` still holds off re-opening at `now`. */
export function isInAuthSessionCooldown(closedAt: number | null, now: number): boolean {
  return closedAt !== null && now - closedAt < AUTH_SESSION_COOLDOWN_MS
}

function isAllowedRedirectProtocol(url: URL, allowLocalHttp: boolean): boolean {
  if (!url.hostname || url.username || url.password) return false
  if (url.protocol === 'https:') return true
  if (url.protocol === 'http:') return allowLocalHttp && LOCAL_HTTP_HOSTNAMES.has(url.hostname)
  return false
}

/**
 * Inspects a WebView top-frame navigation URL and returns the normalized
 * OS-browser auth URL (with `pple_today_return=1`) when it is a valid
 * `pple:secure_login` authorization-code request to PPLE ID.
 */
export function parseSecureLoginAuthorizeRequest(
  requestUrl: string,
  options: {
    oidcBaseUrl: string
    currentMainFrameUrl: string | null | undefined
    allowLocalHttp?: boolean
  }
): SecureLoginAuthorizeRequest | null {
  let url: URL
  let oidcUrl: URL
  try {
    url = new URL(requestUrl)
    oidcUrl = new URL(options.oidcBaseUrl)
  } catch {
    return null
  }

  if (url.origin !== oidcUrl.origin) return null
  if (url.pathname !== '/oauth/v2/authorize') return null

  const scopes = (url.searchParams.get('scope') ?? '').split(/\s+/).filter(Boolean)
  if (!scopes.includes(SECURE_LOGIN_SCOPE)) return null

  const responseTypes = (url.searchParams.get('response_type') ?? '').split(/\s+/).filter(Boolean)
  if (!responseTypes.includes('code')) return null

  const rawRedirectUri = url.searchParams.get('redirect_uri')
  if (!rawRedirectUri) return null

  let redirectUrl: URL
  try {
    redirectUrl = new URL(rawRedirectUri)
  } catch {
    return null
  }

  if (!isAllowedRedirectProtocol(redirectUrl, options.allowLocalHttp === true)) return null

  const currentOrigin = originOf(options.currentMainFrameUrl)
  const isTrusted = isTrustedMiniAppOrigin(redirectUrl.href)
  const isSameOrigin = currentOrigin !== null && redirectUrl.origin === currentOrigin
  if (!isTrusted && !isSameOrigin) return null

  const authUrl = new URL(url.href)
  authUrl.searchParams.set(MOBILE_AUTH_RETURN_PARAM, '1')

  return {
    authUrl: authUrl.href,
    expectedRedirectOrigin: redirectUrl.origin,
    expectedRedirectPathname: redirectUrl.pathname,
  }
}

/**
 * Extracts and validates the inner OAuth callback URL returned by PPLE ID via
 * `pple-today://mini-app-auth-callback?callback=...`.
 */
export function extractValidatedAuthCallbackUrl(
  returnedUrl: string,
  expected: {
    redirectOrigin: string
    redirectPathname: string
    callbackUri: string
  }
): string | null {
  let returned: URL
  let expectedPrefix: URL
  try {
    returned = new URL(returnedUrl)
    expectedPrefix = new URL(expected.callbackUri)
  } catch {
    return null
  }

  if (returned.protocol.toLowerCase() !== expectedPrefix.protocol.toLowerCase()) return null
  if (returned.host.toLowerCase() !== expectedPrefix.host.toLowerCase()) return null
  if (returned.pathname !== expectedPrefix.pathname) return null

  const rawCallback = returned.searchParams.get(MOBILE_AUTH_CALLBACK_PARAM)
  if (!rawCallback) return null

  let callback: URL
  try {
    callback = new URL(rawCallback)
  } catch {
    return null
  }

  if (!callback.hostname || callback.username || callback.password) return null
  if (callback.origin !== expected.redirectOrigin) return null
  if (callback.pathname !== expected.redirectPathname) return null
  if (!callback.searchParams.has('code') && !callback.searchParams.has('error')) return null

  return callback.href
}

/** Builds the JS snippet that navigates the mini-app WebView to the validated callback URL. */
export function buildNavigateToCallbackScript(callbackUrl: string): string {
  return `window.location.replace(${JSON.stringify(callbackUrl)}); true;`
}
