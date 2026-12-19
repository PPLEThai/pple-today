import { User, UserManager, WebStorageStateStore } from 'oidc-client-ts'

import {
  getHostCapabilities,
  hasBridge,
  hasCapability,
  isMiniAppUserAgent,
  requestRoleSwitchFromHost,
  requestSessionFromHost,
} from './bridge'
import { haptic, type HapticStyle, ready } from './host-features'
import {
  AccessTokenDetails,
  AccessTokenDetailsSchema,
  BridgeSession,
  IdTokenPayloadSchema,
  Kyc,
  KycResult,
  KycResultSchema,
  KycSchema,
  SecureAuth,
  SecureAuthSchema,
  UserInfo,
  UserInfoSchema,
} from './models'
import { openExternal, OpenExternalResult } from './open-external'
import { saveFile, SaveFileOptions, SaveFileResult } from './save-file'
import { fetchRoleInfo, showRoleSwitchDialog, switchRoleOnServer } from './web-role-switcher'

export type {
  HapticStyle,
  Kyc,
  KycResult,
  OpenExternalResult,
  SaveFileOptions,
  SaveFileResult,
  SecureAuth,
  User,
  UserInfo,
}
export { getHostCapabilities, haptic, hasCapability, openExternal, ready, saveFile }

/**
 * How a `switchRole()` call ended. `unavailable` covers every case where no
 * picker was shown: outside PPLE Today, an older host, a logged-out user, or a
 * user with only one role to choose from (`reason` says which).
 */
export type RoleSwitchResult =
  | { status: 'switched'; activePersonId: number }
  | { status: 'unchanged' }
  | { status: 'cancelled' }
  | { status: 'unavailable'; reason: string }

// Refresh slightly early so a request already in flight does not carry a token
// that expires before the server reads it.
const REFRESH_MARGIN_SECONDS = 30

// What the authorization server appends to the redirect URI. They are spent
// once the code is exchanged, and a reload would try to exchange them again.
const AUTH_RESPONSE_PARAMS = ['code', 'state', 'session_state', 'iss']
const AUTH_ERROR_PARAMS = ['error', 'error_description', 'error_uri']

// How older PPLE Today hosts hand the session over in the launch URL.
const LAUNCH_TOKEN_PARAMS = ['access_token', 'id_token', 'token_type', 'expires_in']

// What PPLE ID appends to `return_to` when the user leaves `/kyc`.
const KYC_RESULT_PARAM = 'kyc'

const BASE_SCOPE = 'openid profile phone'
const KYC_SCOPE = 'pple:kyc'
const EMAIL_LOGIN_SCOPE = 'pple:email_login'
const SECURE_LOGIN_SCOPE = 'pple:secure_login'

export type PPLEMiniAppConfig = {
  oauthUrl: string
  oauthClientId: string
  oauthRedirectUri: string
  /**
   * Run PPLE ID KYC as part of browser sign-in, before the user comes back to
   * the app (adds the `pple:kyc` scope). Only the browser sign-in redirect is
   * affected: inside PPLE Today the session comes from the host, so use
   * `startKyc()` there. A user who already has a session is not sent through
   * sign-in again.
   */
  kycOnSignIn?: boolean
  /**
   * Let people without a Thai mobile number sign in to PPLE ID by email: a
   * six-digit code sent to their email, plus a Thai ID card check before the
   * account is created (adds the `pple:email_login` scope). Without it, PPLE ID
   * offers phone sign-in only and refuses an email-only session. Only the
   * browser sign-in redirect is affected: PPLE Today signs people in by phone.
   * On PPLE Platform, set it from the app's Email Login switch, which a
   * Platform Admin turns on; the platform refuses email-only people for apps
   * without it.
   */
  emailLogin?: boolean
  /**
   * Require a short-lived (~1 hour) passkey-backed session (adds the
   * `pple:secure_login` scope). Inside PPLE Today the SDK skips the host's
   * 30-day session bridge and runs OIDC Authorization Code + PKCE instead,
   * which current PPLE Today builds open in the OS auth browser for native
   * passkey support (older builds fall back to fresh OTP inside the WebView).
   * Composes with `kycOnSignIn` and `emailLogin`.
   */
  secureLogin?: boolean
}

export class PPLEMiniApp {
  private config: PPLEMiniAppConfig
  private userManager: UserManager
  private _user: User | null = null
  /**
   * The query string PPLE Today launched the app with, read once at
   * construction.
   *
   * `init()` is async and usually runs from an effect, so a client-side router
   * has every chance to rewrite the URL first — a catch-all redirect, a
   * canonicalising `replace`, a route guard. Re-reading `window.location` then
   * would show no `access_token`, the host would look like a plain browser, and
   * a session PPLE Today had already handed over would be thrown away for a
   * sign-in redirect. The launch URL is a fact about how the app was opened; it
   * does not change when the route does.
   *
   * The URL is not the only source any more: it can be missing altogether (a
   * server-side redirect drops the query string before any JS runs) or carry
   * a token for a different app (after navigating between mini apps), so
   * `init()` falls back to asking the host over the session bridge.
   */
  private readonly launchSearch: string
  /** Shared by concurrent `getAccessToken()` calls so the host is asked once. */
  private refreshPromise: Promise<User | null> | null = null
  private isRoleDialogOpen = false

  private async decodeIdToken(token: string) {
    try {
      const payloadBase64 = token.split('.')[1]
      const payloadJson = atob(payloadBase64.replace(/-/g, '+').replace(/_/g, '/'))
      const result = await IdTokenPayloadSchema.safeParseAsync(JSON.parse(payloadJson))
      return result.success ? result.data : null
    } catch {
      return null
    }
  }

  private async extractJWTPayload(token: string) {
    const payload = await this.decodeIdToken(token)

    if (!payload) throw new Error('[PPLE Mini App] Invalid ID token payload format')

    if (payload.exp <= new Date().getTime() / 1000) {
      await this.logout()
      throw new Error('[PPLE Mini App] ID token has expired')
    }

    return payload
  }

  private async getAccessTokenFromUrl() {
    const searchParams = new URLSearchParams(this.launchSearch)

    const accessTokenDetails = {
      accessToken: searchParams.get('access_token'),
      idToken: searchParams.get('id_token'),
      tokenType: searchParams.get('token_type'),
      expiresIn: searchParams.get('expires_in'),
    }

    const result = await AccessTokenDetailsSchema.safeParseAsync(accessTokenDetails)

    if (!result.success) return null

    return result.data
  }

  private async storeUserInOIDCClient() {
    const user = await this.userManager.getUser()

    if (!user?.profile)
      throw new Error('[PPLE Mini App] No existing user profile found in OIDC client')

    if (user.state && (user.state as Record<string, unknown>).isProfileFetched) {
      return user
    }

    const userInfo = await this.fetchProfileByAccessToken(user.access_token)

    const userWithInfo = new User({
      ...user,
      profile: {
        ...user?.profile,
        ...userInfo,
      },
      userState: {
        isProfileFetched: true,
      },
    })

    await this.userManager.storeUser(userWithInfo)
    return userWithInfo
  }

  private async storeJWTProfileInOIDCClient(accessTokenDetails: AccessTokenDetails) {
    const idTokenDetails = await this.extractJWTPayload(accessTokenDetails.idToken)

    const user = new User({
      access_token: accessTokenDetails.accessToken,
      id_token: accessTokenDetails.idToken,
      token_type: accessTokenDetails.tokenType,
      expires_at: Math.floor(Date.now() / 1000) + Number(accessTokenDetails.expiresIn),
      profile: {
        sub: idTokenDetails.sub,
        aud: idTokenDetails.aud,
        iss: idTokenDetails.iss,
        exp: idTokenDetails.exp,
        iat: idTokenDetails.iat,
      },
    })

    await this.userManager.storeUser(user)
    return user
  }

  private async fetchProfileByAccessToken(accessToken: string) {
    const userInfoEndpoint = await this.userManager.metadataService.getUserInfoEndpoint()
    const headers = { Authorization: `Bearer ${accessToken}` }

    // Both requests start together; the KYC Status one never rejects.
    const [userInfoResult, kycStatus] = await Promise.all([
      fetch(userInfoEndpoint, { headers }),
      this.fetchKycStatus(headers),
    ])

    if (!userInfoResult.ok) {
      throw new Error('[PPLE Mini App] Failed to fetch user info from OAuth server')
    }

    const userInfoBody = await userInfoResult.json()
    const userInfo = UserInfoSchema.safeParse(userInfoBody)

    if (!userInfo.success) {
      throw new Error('[PPLE Mini App] Invalid user info format received from OAuth server')
    }

    // Keep any claims this SDK does not model, but never a `kyc` or
    // `secure_auth` block it could not read. Userinfo's `kyc` is only the
    // fallback while PPLE ID still sends it.
    return {
      ...userInfoBody,
      kyc: kycStatus ?? userInfo.data.kyc,
      secure_auth: userInfo.data.secure_auth,
    }
  }

  /**
   * The user's KYC Status from PPLE ID's `/api/kyc/status`, or `undefined` when
   * it cannot be read (any non-200, network error or unreadable body).
   */
  private async fetchKycStatus(headers: Record<string, string>): Promise<Kyc | undefined> {
    try {
      const result = await fetch(new URL('/api/kyc/status', this.config.oauthUrl), { headers })
      if (!result.ok) return undefined

      const kyc = KycSchema.safeParse(await result.json())
      return kyc.success ? kyc.data : undefined
    } catch {
      return undefined
    }
  }

  /**
   * A launch token is only usable if it was minted for this app and is still
   * valid. The host may have loaded another mini app first, and an expired
   * token must not stop us from asking the bridge for a fresh one.
   *
   * Without a bridge there is nothing better to fall back to, so an older host's
   * launch token is taken as it always was — the audience check would otherwise
   * turn away a token this SDK used to accept.
   */
  private async isLaunchTokenUsable(token: AccessTokenDetails) {
    if (!hasBridge()) return true

    const payload = await this.decodeIdToken(token.idToken)
    if (!payload) return false

    const clientId = this.config.oauthClientId
    const audiences = Array.isArray(payload.aud) ? payload.aud : [payload.aud]
    const isForThisApp = audiences.includes(clientId) || payload.azp === clientId

    return isForThisApp && payload.exp > Date.now() / 1000
  }

  private async requestUserFromBridge() {
    const session = await requestSessionFromHost(this.config.oauthClientId)
    if (!session) return null

    return await this.storeBridgeSession(session)
  }

  private async storeBridgeSession(session: BridgeSession) {
    try {
      return await this.storeJWTProfileInOIDCClient({
        accessToken: session.accessToken,
        idToken: session.idToken,
        tokenType: session.tokenType,
        expiresIn: session.expiresIn.toString(),
      })
    } catch (error) {
      console.warn('[PPLE Mini App] Could not use the session from the host', error)
      return null
    }
  }

  /**
   * Drops the spent authorization response from the address bar without a
   * navigation, keeping the rest of the URL and the router's history state.
   */
  private removeAuthResponseFromUrl(params: readonly string[] = AUTH_RESPONSE_PARAMS) {
    if (!window.history?.replaceState) return
    const url = new URL(window.location.href)
    const hadParams = params.some((param) => url.searchParams.has(param))
    if (!hadParams) return

    params.forEach((param) => url.searchParams.delete(param))
    window.history.replaceState(window.history.state, '', url.toString())
  }

  constructor(config: PPLEMiniAppConfig) {
    if (typeof window === 'undefined') {
      throw new Error(
        '[PPLE Mini App] PPLEMiniApp can only be instantiated in a browser environment'
      )
    }

    this.launchSearch = window.location.search

    const isMiniApp = this.isMiniApp()

    this.config = config
    this.userManager = new UserManager({
      authority: this.config.oauthUrl,
      client_id: this.config.oauthClientId,
      redirect_uri: this.config.oauthRedirectUri,
      response_type: 'code',
      scope: [
        BASE_SCOPE,
        config.kycOnSignIn ? KYC_SCOPE : null,
        config.emailLogin ? EMAIL_LOGIN_SCOPE : null,
        config.secureLogin ? SECURE_LOGIN_SCOPE : null,
      ]
        .filter(Boolean)
        .join(' '),
      userStore: new WebStorageStateStore({
        store: isMiniApp ? window.sessionStorage : window.localStorage,
      }),
    })
  }

  async init() {
    console.log('[PPLE Mini App] Initializing PPLE Mini App...')

    if (this.isMiniApp() && !this.config.secureLogin) {
      // Fast path: older hosts (and the first app a new host opens) put the
      // session in the launch URL, which needs no round trip.
      const token = await this.getAccessTokenFromUrl()

      if (token && (await this.isLaunchTokenUsable(token))) {
        this._user = await this.storeJWTProfileInOIDCClient(token)

        console.log('[PPLE Mini App] User signed in successfully via Mini App URL parameters')
        return
      }

      if (hasBridge()) {
        const user = await this.requestUserFromBridge()

        if (user) {
          this._user = user
          console.log('[PPLE Mini App] User signed in successfully via host session bridge')
          return
        }
      }

      const currentUser = await this.userManager.getUser()

      if (currentUser) {
        this._user = currentUser
        console.log('[PPLE Mini App] Existing user found, no need to sign in again')
        return
      }

      throw new Error('[PPLE Mini App] No user is currently logged in in Mini App')
    } else {
      try {
        const user = await this.userManager.signinCallback()
        if (user) {
          this.removeAuthResponseFromUrl()

          const accessTokenDetails = {
            accessToken: user.access_token,
            idToken: user.id_token as string,
            tokenType: 'Bearer',
            expiresIn: (user.expires_in || 3600).toString(),
          }

          const storedUser = await this.storeJWTProfileInOIDCClient(accessTokenDetails)
          this._user = storedUser

          console.log('[PPLE Mini App] User signed in successfully')
          return
        }

        console.error('[PPLE Mini App] Signin callback did not return a user')
      } catch (error) {
        if (new URLSearchParams(window.location.search).has('error')) {
          this.removeAuthResponseFromUrl([...AUTH_RESPONSE_PARAMS, ...AUTH_ERROR_PARAMS])
          throw error
        }

        console.warn('[PPLE Mini App] No signin callback to process')

        const currentUser = await this.userManager.getUser()

        if (currentUser) {
          if (this.config.secureLogin && currentUser.expired) {
            await this.userManager.removeUser()
          } else {
            this._user = currentUser
            console.log('[PPLE Mini App] Existing user found, no need to sign in again')
            return
          }
        }
      }

      console.warn('[PPLE Mini App] Redirecting to sign-in page...')
      await this.userManager.signinRedirect()
    }
  }

  async getAccessToken() {
    if (!this._user) throw new Error('[PPLE Mini App] No user is currently logged in')

    const user = this._user
    const isExpiring =
      user.expires_at !== undefined && user.expires_at - Date.now() / 1000 <= REFRESH_MARGIN_SECONDS

    if (!isExpiring || !hasBridge() || this.config.secureLogin) return user.access_token

    this.refreshPromise ??= this.requestUserFromBridge().finally(() => {
      this.refreshPromise = null
    })

    const refreshed = await this.refreshPromise
    if (refreshed) this._user = refreshed

    // If the host could not refresh, the old token may still work for a moment.
    return (refreshed ?? user).access_token
  }

  /**
   * Lets the user switch บทบาท without leaving the app, and resolves once they
   * have chosen.
   *
   * Inside PPLE Today the host shows its native picker. Anywhere else — a
   * browser, or an older PPLE Today without the session bridge — the SDK shows
   * its own picker and switches through PPLE ID directly.
   *
   * On `switched`, read whatever the app shows per role again: inside PPLE
   * Today the session has already been replaced with one minted for the new
   * role, and `getProfile()` refetches the profile in both cases.
   */
  async switchRole(): Promise<RoleSwitchResult> {
    if (hasBridge()) {
      const response = await requestRoleSwitchFromHost(this.config.oauthClientId)

      // A host that never answered is an older one: its WebView is still a
      // browser, so the SDK's own picker works there too.
      if (response.status !== 'unavailable' || response.reason !== 'no-ack') {
        return await this.applyHostRoleSwitch(response)
      }
    }

    return await this.switchRoleInPage()
  }

  private async applyHostRoleSwitch(
    response: Exclude<Awaited<ReturnType<typeof requestRoleSwitchFromHost>>, { reason: 'no-ack' }>
  ): Promise<RoleSwitchResult> {
    switch (response.status) {
      case 'switched': {
        if (response.session) {
          const user = await this.storeBridgeSession(response.session)
          if (user) this._user = user
        }
        return { status: 'switched', activePersonId: response.activePersonId }
      }
      case 'unchanged':
      case 'cancelled':
        return { status: response.status }
      default:
        return { status: 'unavailable', reason: response.reason }
    }
  }

  private async switchRoleInPage(): Promise<RoleSwitchResult> {
    if (!this._user) return { status: 'unavailable', reason: 'not-signed-in' }
    // One picker at a time; a second call while one is open would stack them.
    if (this.isRoleDialogOpen) return { status: 'unavailable', reason: 'busy' }

    const accessToken = await this.getAccessToken()

    let roleInfo
    try {
      roleInfo = await fetchRoleInfo(this.config.oauthUrl, accessToken)
    } catch (error) {
      // A CORS failure lands here too: PPLE ID must allow this app's origin.
      console.warn('[PPLE Mini App] Could not load roles from PPLE ID', error)
      return { status: 'unavailable', reason: 'error' }
    }

    if (roleInfo.persons.length < 2) return { status: 'unavailable', reason: 'no-eligible-persons' }

    this.isRoleDialogOpen = true
    try {
      const chosen = await showRoleSwitchDialog({
        persons: roleInfo.persons,
        activePersonId: roleInfo.activePersonId,
        onConfirm: (person) => switchRoleOnServer(this.config.oauthUrl, accessToken, person),
      })

      if (!chosen) return { status: 'cancelled' }
      if (chosen.id === roleInfo.activePersonId) return { status: 'unchanged' }

      await this.markProfileStale()
      return { status: 'switched', activePersonId: chosen.id }
    } finally {
      this.isRoleDialogOpen = false
    }
  }

  /** The cached profile was fetched for the previous role; refetch it next time. */
  private async markProfileStale() {
    if (!this._user) return

    const user = new User({ ...this._user, userState: { isProfileFetched: false } })
    await this.userManager.storeUser(user)
    this._user = user
  }

  /**
   * The signed-in user's PPLE ID profile.
   *
   * `kyc` is PPLE ID's KYC Status, read from its `/api/kyc/status` endpoint
   * (falling back to the userinfo `kyc` block while PPLE ID still sends it). It
   * is `undefined` when PPLE ID cannot tell, e.g. KYC is not enabled or the
   * status request failed.
   */
  async getProfile(): Promise<UserInfo | null> {
    if (!this._user) throw new Error('[PPLE Mini App] No user is currently logged in')

    const newUser = await this.storeUserInOIDCClient()
    this._user = newUser

    const kyc = KycSchema.safeParse(this._user.profile.kyc)
    const secureAuth = SecureAuthSchema.safeParse(this._user.profile.secure_auth)

    return {
      sub: this._user.profile.sub,
      family_name: this._user.profile.family_name,
      given_name: this._user.profile.given_name,
      phone_number: this._user.profile.phone_number,
      name: this._user.profile.name,
      phone_number_verified: this._user.profile.phone_number_verified,
      updated_at: this._user.profile.updated_at,
      kyc: kyc.success ? kyc.data : undefined,
      secure_auth: secureAuth.success ? secureAuth.data : undefined,
    }
  }

  /**
   * Fetches the profile from PPLE ID again, never from a cache, e.g. to read
   * `kyc` (the KYC Status) after the user comes back from `startKyc()`.
   */
  async refreshProfile(): Promise<UserInfo | null> {
    if (!this._user) throw new Error('[PPLE Mini App] No user is currently logged in')

    await this.markProfileStale()
    return await this.getProfile()
  }

  /**
   * Sends the user to PPLE ID to verify their identity with their Thai ID card.
   * This is a full-page navigation, the same inside PPLE Today and in a
   * browser; PPLE ID sends the user back to `returnTo` with `?kyc=<result>`
   * (read it with `consumeKycResult()`).
   *
   * `returnTo` defaults to the current page. Its scheme and host must match
   * one of the app's registered redirect URIs. Session tokens and a spent
   * sign-in response are removed from it, so they never travel to PPLE ID; a
   * mini app inside PPLE Today gets its session back over the bridge.
   */
  startKyc(options: { returnTo?: string } = {}): void {
    const returnTo = new URL(options.returnTo ?? window.location.href, window.location.href)
    ;[KYC_RESULT_PARAM, ...LAUNCH_TOKEN_PARAMS, ...AUTH_RESPONSE_PARAMS].forEach((param) =>
      returnTo.searchParams.delete(param)
    )

    const kycUrl = new URL('/kyc', this.config.oauthUrl)
    kycUrl.searchParams.set('client_id', this.config.oauthClientId)
    kycUrl.searchParams.set('return_to', returnTo.toString())

    window.location.assign(kycUrl.toString())
  }

  /**
   * How the user left PPLE ID KYC, if this page is where they came back to:
   * `passed`, `pending_review` (a person will review the card), `cancelled`, or
   * `null` when the page was not opened from KYC.
   *
   * **This is a UI hint only.** Anyone can type `?kyc=passed` into the address
   * bar. To know whether the user is verified, read `kyc` (the KYC Status
   * PPLE ID reports) from `refreshProfile()` — and on the server, ask the
   * PPLE Platform.
   *
   * The value is read from the URL the page was opened with and removed from
   * the address bar, so reloading the page does not show the result again.
   * Calling it again during the same page load returns the same value.
   */
  consumeKycResult(): KycResult | null {
    const url = new URL(window.location.href)
    if (url.searchParams.has(KYC_RESULT_PARAM)) {
      url.searchParams.delete(KYC_RESULT_PARAM)
      window.history.replaceState(window.history.state, '', url.toString())
    }

    const result = KycResultSchema.safeParse(
      new URLSearchParams(this.launchSearch).get(KYC_RESULT_PARAM)
    )
    return result.success ? result.data : null
  }

  /**
   * Saves a file — a `Blob`/`File` or a URL — through PPLE Today's share sheet,
   * or the browser's own way elsewhere. The same as the exported `saveFile()`,
   * which needs no `init()`.
   */
  saveFile(source: Blob | string, options?: SaveFileOptions): Promise<SaveFileResult> {
    return saveFile(source, options)
  }

  /**
   * Opens a URL in the system browser, or the app that claims it. The same as
   * the exported `openExternal()`, which needs no `init()`.
   */
  openExternal(url: string): Promise<OpenExternalResult> {
    return openExternal(url)
  }

  /** Plays a haptic tap inside PPLE Today. The same as the exported `haptic()`, which needs no `init()`. */
  haptic(style: HapticStyle): void {
    haptic(style)
  }

  /** Tells PPLE Today the first screen has rendered. The same as the exported `ready()`. */
  ready(): void {
    ready()
  }

  isMiniApp() {
    const queryParams = new URLSearchParams(this.launchSearch)

    const isHeaderMatch = isMiniAppUserAgent()
    const isAccessTokenParamsInUrl = queryParams.has('access_token')

    // Either way of receiving a session counts: the URL (older hosts) or the
    // bridge, which works even after a redirect dropped the query string.
    return isHeaderMatch && (hasBridge() || isAccessTokenParamsInUrl)
  }

  async logout() {
    await this.userManager.revokeTokens(['access_token'])
    await this.userManager.removeUser()
  }
}
