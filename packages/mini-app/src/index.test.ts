import { User, UserManager } from 'oidc-client-ts'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { PPLEMiniApp } from './index'

const config = {
  oauthUrl: 'https://sso.example.com',
  oauthClientId: 'client-id',
  oauthRedirectUri: 'https://miniapp.example.com/callback',
}

const memoryStorage = (): Storage => {
  const items = new Map<string, string>()
  return {
    get length() {
      return items.size
    },
    clear: () => items.clear(),
    getItem: (key) => items.get(key) ?? null,
    key: (index) => Array.from(items.keys())[index] ?? null,
    removeItem: (key) => void items.delete(key),
    setItem: (key, value) => void items.set(key, value),
  }
}

const createMiniApp = (userAgent: string, search: string) => {
  vi.stubGlobal('navigator', { userAgent })
  vi.stubGlobal('window', {
    location: { search, href: `https://miniapp.example.com/${search}` },
    localStorage: memoryStorage(),
    sessionStorage: memoryStorage(),
  })
  return new PPLEMiniApp(config)
}

const browserUserAgent =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('PPLEMiniApp.isMiniApp', () => {
  test.each(['2.9.0', '2.10.0', '10.0.0'])(
    'is true for PPLE Today %s with an access_token',
    (version) => {
      const miniApp = createMiniApp(
        `${browserUserAgent} PPLETodayApp/${version} MiniApp`,
        '?access_token=token'
      )

      expect(miniApp.isMiniApp()).toBe(true)
    }
  )

  test.each(['2.9.0', '2.10.0', '10.0.0'])(
    'is false for PPLE Today %s without an access_token',
    (version) => {
      const miniApp = createMiniApp(`${browserUserAgent} PPLETodayApp/${version} MiniApp`, '')

      expect(miniApp.isMiniApp()).toBe(false)
    }
  )

  test('is false for a plain browser with an access_token', () => {
    const miniApp = createMiniApp(browserUserAgent, '?access_token=token')

    expect(miniApp.isMiniApp()).toBe(false)
  })

  test('is false for a plain browser without an access_token', () => {
    const miniApp = createMiniApp(browserUserAgent, '')

    expect(miniApp.isMiniApp()).toBe(false)
  })
})

describe('PPLEMiniApp.init in a browser', () => {
  const toBase64Url = (value: object) =>
    btoa(JSON.stringify(value)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')

  const now = Math.floor(Date.now() / 1000)
  const idToken = [
    toBase64Url({ alg: 'none' }),
    toBase64Url({
      sub: 'user-1',
      aud: 'client-id',
      iss: 'https://sso.example.com',
      iat: now,
      exp: now + 3600,
    }),
    'signature',
  ].join('.')

  test('removes the spent code and state from the URL after the exchange', async () => {
    const search = '?code=abc&state=xyz&iss=https%3A%2F%2Fsso.example.com&tab=news'
    const replaceState = vi.fn()
    vi.stubGlobal('navigator', { userAgent: browserUserAgent })
    vi.stubGlobal('window', {
      location: { search, href: `https://miniapp.example.com/callback${search}#top` },
      history: { state: { key: 'router' }, replaceState },
      localStorage: memoryStorage(),
      sessionStorage: memoryStorage(),
    })
    vi.spyOn(UserManager.prototype, 'signinCallback').mockResolvedValue(
      new User({
        access_token: 'access',
        id_token: idToken,
        token_type: 'Bearer',
        profile: {} as never,
      })
    )

    await new PPLEMiniApp(config).init()

    expect(replaceState).toHaveBeenCalledWith(
      { key: 'router' },
      '',
      'https://miniapp.example.com/callback?tab=news#top'
    )
  })
})

describe('PPLEMiniApp KYC', () => {
  const stubBrowser = (href: string) => {
    const url = new URL(href)
    const assign = vi.fn()
    const replaceState = vi.fn()
    vi.stubGlobal('navigator', { userAgent: browserUserAgent })
    vi.stubGlobal('window', {
      location: { search: url.search, href, assign },
      history: { state: { key: 'router' }, replaceState },
      localStorage: memoryStorage(),
      sessionStorage: memoryStorage(),
    })
    return { assign, replaceState }
  }

  test('startKyc sends the user to PPLE ID with the current page as return_to', () => {
    const { assign } = stubBrowser(
      'https://miniapp.example.com/shop?access_token=a&id_token=b&token_type=Bearer&expires_in=3600&kyc=cancelled&item=7#cart'
    )

    new PPLEMiniApp(config).startKyc()

    const target = new URL(assign.mock.calls[0][0])
    expect(target.origin + target.pathname).toBe('https://sso.example.com/kyc')
    expect(target.searchParams.get('client_id')).toBe('client-id')
    expect(target.searchParams.get('return_to')).toBe(
      'https://miniapp.example.com/shop?item=7#cart'
    )
  })

  test('startKyc uses the given returnTo', () => {
    const { assign } = stubBrowser('https://miniapp.example.com/shop')

    new PPLEMiniApp(config).startKyc({ returnTo: '/verified?kyc=passed' })

    const target = new URL(assign.mock.calls[0][0])
    expect(target.searchParams.get('return_to')).toBe('https://miniapp.example.com/verified')
  })

  test.each(['passed', 'pending_review', 'cancelled'] as const)(
    'consumeKycResult returns %s and removes it from the URL',
    (result) => {
      const { replaceState } = stubBrowser(
        `https://miniapp.example.com/shop?kyc=${result}&item=7#cart`
      )
      const miniApp = new PPLEMiniApp(config)

      expect(miniApp.consumeKycResult()).toBe(result)
      expect(replaceState).toHaveBeenCalledWith(
        { key: 'router' },
        '',
        'https://miniapp.example.com/shop?item=7#cart'
      )
    }
  )

  test('consumeKycResult reads the launch URL even after the router rewrote it', () => {
    stubBrowser('https://miniapp.example.com/shop?kyc=passed')
    const miniApp = new PPLEMiniApp(config)
    window.location.href = 'https://miniapp.example.com/th/shop'

    expect(miniApp.consumeKycResult()).toBe('passed')
    expect(window.history.replaceState).not.toHaveBeenCalled()
  })

  test('consumeKycResult is null without a known result', () => {
    stubBrowser('https://miniapp.example.com/shop')
    expect(new PPLEMiniApp(config).consumeKycResult()).toBeNull()

    const { replaceState } = stubBrowser('https://miniapp.example.com/shop?kyc=bogus')
    expect(new PPLEMiniApp(config).consumeKycResult()).toBeNull()
    expect(replaceState).toHaveBeenCalled()
  })

  test.each([
    [undefined, undefined, undefined, 'openid profile phone'],
    [true, undefined, undefined, 'openid profile phone pple:kyc'],
    [undefined, true, undefined, 'openid profile phone pple:email_login'],
    [undefined, undefined, true, 'openid profile phone pple:secure_login'],
    [true, true, undefined, 'openid profile phone pple:kyc pple:email_login'],
    [true, true, true, 'openid profile phone pple:kyc pple:email_login pple:secure_login'],
    [false, false, false, 'openid profile phone'],
  ])(
    'kycOnSignIn %s, emailLogin %s, secureLogin %s requests scope "%s"',
    (kycOnSignIn, emailLogin, secureLogin, scope) => {
      stubBrowser('https://miniapp.example.com/')
      const miniApp = new PPLEMiniApp({ ...config, kycOnSignIn, emailLogin, secureLogin })

      expect((miniApp as unknown as { userManager: UserManager }).userManager.settings.scope).toBe(
        scope
      )
    }
  )

  describe('getProfile', () => {
    const kyc = {
      status: 'verified',
      verified: true,
      verifiedAt: '2026-11-01T00:00:00Z',
      source: 'kyc',
    }

    // What the KYC Status endpoint answers; tests replace it.
    let kycStatus: () => Response | Promise<Response> = () => new Response(null, { status: 404 })

    const signedIn = async (href: string, userInfo: () => object) => {
      stubBrowser(href)
      const fetchMock = vi.fn(async (input: string | URL | Request, _init?: RequestInit) =>
        String(input) === 'https://sso.example.com/api/kyc/status'
          ? kycStatus()
          : Response.json(userInfo())
      )
      vi.stubGlobal('fetch', fetchMock)
      vi.spyOn(UserManager.prototype, 'signinCallback').mockRejectedValue(new Error('no callback'))
      vi.spyOn(UserManager.prototype, 'getUser').mockImplementation(async function (
        this: UserManager
      ) {
        const stored = await this.settings.userStore.get(
          `user:${config.oauthUrl}:${config.oauthClientId}`
        )
        return stored ? User.fromStorageString(stored) : null
      })
      vi.spyOn(UserManager.prototype, 'metadataService', 'get').mockReturnValue({
        getUserInfoEndpoint: async () => 'https://sso.example.com/userinfo',
      } as never)

      const miniApp = new PPLEMiniApp(config)
      const manager = (miniApp as unknown as { userManager: UserManager }).userManager
      await manager.storeUser(
        new User({
          access_token: 'access',
          token_type: 'Bearer',
          profile: { sub: 'user-1' } as never,
        })
      )
      await miniApp.init()
      return { miniApp, fetchMock }
    }

    afterEach(() => {
      vi.restoreAllMocks()
      kycStatus = () => new Response(null, { status: 404 })
    })

    test('returns the kyc block', async () => {
      const { miniApp } = await signedIn('https://miniapp.example.com/', () => ({
        sub: 'user-1',
        kyc,
      }))

      expect((await miniApp.getProfile())?.kyc).toEqual(kyc)
    })

    test('has no kyc block when PPLE ID does not send one', async () => {
      const { miniApp } = await signedIn('https://miniapp.example.com/', () => ({ sub: 'user-1' }))

      expect((await miniApp.getProfile())?.kyc).toBeUndefined()
    })

    test('drops a kyc block it cannot read instead of failing', async () => {
      const { miniApp } = await signedIn('https://miniapp.example.com/', () => ({
        sub: 'user-1',
        kyc: { status: 'something-new' },
      }))

      const profile = await miniApp.getProfile()
      expect(profile?.sub).toBe('user-1')
      expect(profile?.kyc).toBeUndefined()
    })

    describe('KYC Status endpoint', () => {
      const userInfoKyc = { ...kyc, status: 'pending_review', verified: false, verifiedAt: null }
      const withUserInfoKyc = () => ({ sub: 'user-1', kyc: userInfoKyc })

      test('wins over the userinfo kyc block', async () => {
        kycStatus = () => Response.json(kyc)
        const { miniApp } = await signedIn('https://miniapp.example.com/', withUserInfoKyc)

        expect((await miniApp.getProfile())?.kyc).toEqual(kyc)
      })

      test('is read without userinfo having a kyc block', async () => {
        kycStatus = () => Response.json(kyc)
        const { miniApp } = await signedIn('https://miniapp.example.com/', () => ({
          sub: 'user-1',
        }))

        expect((await miniApp.getProfile())?.kyc).toEqual(kyc)
      })

      test.each([
        ['503', () => Response.json({ error: 'kyc_status_unavailable' }, { status: 503 })],
        ['401', () => Response.json({ error: 'invalid_token' }, { status: 401 })],
        ['a network error', () => Promise.reject(new TypeError('Failed to fetch'))],
        ['a body it cannot read', () => Response.json({ status: 'something-new' })],
        ['a body that is not JSON', () => new Response('<html>', { status: 200 })],
      ])('falls back to the userinfo kyc block on %s', async (_name, response) => {
        kycStatus = response
        const { miniApp } = await signedIn('https://miniapp.example.com/', withUserInfoKyc)

        const profile = await miniApp.getProfile()
        expect(profile?.sub).toBe('user-1')
        expect(profile?.kyc).toEqual(userInfoKyc)
      })

      test('leaves kyc undefined, and still returns the profile, when both are missing', async () => {
        kycStatus = () => Response.json({ error: 'kyc_status_unavailable' }, { status: 503 })
        const { miniApp } = await signedIn('https://miniapp.example.com/', () => ({
          sub: 'user-1',
        }))

        const profile = await miniApp.getProfile()
        expect(profile?.sub).toBe('user-1')
        expect(profile?.kyc).toBeUndefined()
      })

      test('is requested from the oauthUrl with the access token', async () => {
        kycStatus = () => Response.json(kyc)
        const { miniApp, fetchMock } = await signedIn('https://miniapp.example.com/', () => ({
          sub: 'user-1',
        }))
        await miniApp.getProfile()

        const statusCall = fetchMock.mock.calls.find(
          ([input]) => String(input) === 'https://sso.example.com/api/kyc/status'
        )
        expect(statusCall?.[1]).toEqual({ headers: { Authorization: 'Bearer access' } })
      })

      test('is requested while userinfo is still in flight', async () => {
        const started: string[] = []
        let releaseUserInfo: () => void = () => {}
        const userInfoGate = new Promise<void>((resolve) => (releaseUserInfo = resolve))
        const { miniApp, fetchMock } = await signedIn('https://miniapp.example.com/', () => ({
          sub: 'user-1',
        }))
        fetchMock.mockImplementation(async (input: string | URL | Request) => {
          started.push(String(input))
          if (String(input) === 'https://sso.example.com/userinfo') {
            await userInfoGate
            return Response.json({ sub: 'user-1' })
          }
          return Response.json(kyc)
        })

        const profile = miniApp.refreshProfile()
        await vi.waitFor(() =>
          expect(started).toEqual([
            'https://sso.example.com/userinfo',
            'https://sso.example.com/api/kyc/status',
          ])
        )
        releaseUserInfo()

        expect((await profile)?.kyc).toEqual(kyc)
      })

      test('refreshProfile picks up a changed status', async () => {
        kycStatus = () => Response.json({ ...kyc, status: 'none', verified: false })
        const { miniApp } = await signedIn('https://miniapp.example.com/', () => ({
          sub: 'user-1',
        }))
        expect((await miniApp.getProfile())?.kyc?.verified).toBe(false)

        kycStatus = () => Response.json(kyc)
        expect((await miniApp.refreshProfile())?.kyc?.verified).toBe(true)
      })
    })

    test('refreshProfile refetches userinfo', async () => {
      let status = 'none'
      const { miniApp, fetchMock } = await signedIn('https://miniapp.example.com/', () => ({
        sub: 'user-1',
        kyc: { ...kyc, status, verified: status === 'verified' },
      }))

      expect((await miniApp.getProfile())?.kyc?.status).toBe('none')
      status = 'verified'
      expect((await miniApp.refreshProfile())?.kyc?.status).toBe('verified')
      expect(fetchMock).toHaveBeenCalledWith('https://sso.example.com/userinfo', {
        headers: { Authorization: 'Bearer access' },
      })
    })
  })
})

describe('PPLEMiniApp secureLogin', () => {
  const toBase64Url = (value: object) =>
    btoa(JSON.stringify(value)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')

  const makeIdToken = (expOffsetSeconds = 3600) => {
    const now = Math.floor(Date.now() / 1000)
    return [
      toBase64Url({ alg: 'none' }),
      toBase64Url({
        sub: 'user-1',
        aud: 'client-id',
        iss: 'https://sso.example.com',
        iat: now,
        exp: now + expOffsetSeconds,
      }),
      'signature',
    ].join('.')
  }

  const miniAppUserAgent = `${browserUserAgent} PPLETodayApp/2.10.0 MiniApp`

  const stubMiniApp = (href: string, postMessage = vi.fn()) => {
    const url = new URL(href)
    const replaceState = vi.fn()
    vi.stubGlobal('navigator', { userAgent: miniAppUserAgent })
    vi.stubGlobal('window', {
      location: { search: url.search, href },
      history: { state: { key: 'router' }, replaceState },
      localStorage: memoryStorage(),
      sessionStorage: memoryStorage(),
      ReactNativeWebView: { postMessage },
    })
    return { postMessage, replaceState }
  }

  afterEach(() => {
    vi.restoreAllMocks()
  })

  test('skips launch URL token and host session bridge inside PPLE Today and runs signinRedirect', async () => {
    const { postMessage } = stubMiniApp('https://miniapp.example.com/?access_token=host-token')
    vi.spyOn(UserManager.prototype, 'signinCallback').mockRejectedValue(new Error('no callback'))
    vi.spyOn(UserManager.prototype, 'getUser').mockResolvedValue(null)
    const signinRedirect = vi.spyOn(UserManager.prototype, 'signinRedirect').mockResolvedValue()

    const miniApp = new PPLEMiniApp({ ...config, secureLogin: true })
    await miniApp.init()

    expect(postMessage).not.toHaveBeenCalled()
    expect(signinRedirect).toHaveBeenCalledTimes(1)
  })

  test('processes signinCallback inside PPLE Today when returning from the OS auth browser', async () => {
    const { replaceState } = stubMiniApp(
      'https://miniapp.example.com/callback?code=abc&state=xyz&iss=https%3A%2F%2Fsso.example.com'
    )
    vi.spyOn(UserManager.prototype, 'signinCallback').mockResolvedValue(
      new User({
        access_token: 'secure-access',
        id_token: makeIdToken(),
        token_type: 'Bearer',
        expires_at: Math.floor(Date.now() / 1000) + 3600,
        profile: {} as never,
      })
    )

    const miniApp = new PPLEMiniApp({ ...config, secureLogin: true })
    await miniApp.init()

    expect(await miniApp.getAccessToken()).toBe('secure-access')
    expect(replaceState).toHaveBeenCalledWith(
      { key: 'router' },
      '',
      'https://miniapp.example.com/callback'
    )
  })

  test('removes an expired stored user and triggers signinRedirect, while reusing a valid one', async () => {
    stubMiniApp('https://miniapp.example.com/')
    vi.spyOn(UserManager.prototype, 'signinCallback').mockRejectedValue(new Error('no callback'))
    const expiredUser = new User({
      access_token: 'expired',
      token_type: 'Bearer',
      expires_at: Math.floor(Date.now() / 1000) - 60,
      profile: { sub: 'user-1' } as never,
    })
    vi.spyOn(UserManager.prototype, 'getUser').mockResolvedValue(expiredUser)
    const removeUser = vi.spyOn(UserManager.prototype, 'removeUser').mockResolvedValue()
    const signinRedirect = vi.spyOn(UserManager.prototype, 'signinRedirect').mockResolvedValue()

    await new PPLEMiniApp({ ...config, secureLogin: true }).init()

    expect(removeUser).toHaveBeenCalledTimes(1)
    expect(signinRedirect).toHaveBeenCalledTimes(1)

    vi.restoreAllMocks()
    stubMiniApp('https://miniapp.example.com/')
    vi.spyOn(UserManager.prototype, 'signinCallback').mockRejectedValue(new Error('no callback'))
    const validUser = new User({
      access_token: 'valid',
      token_type: 'Bearer',
      expires_at: Math.floor(Date.now() / 1000) + 1800,
      profile: { sub: 'user-1' } as never,
    })
    vi.spyOn(UserManager.prototype, 'getUser').mockResolvedValue(validUser)
    const removeUser2 = vi.spyOn(UserManager.prototype, 'removeUser').mockResolvedValue()
    const signinRedirect2 = vi.spyOn(UserManager.prototype, 'signinRedirect').mockResolvedValue()

    const miniApp = new PPLEMiniApp({ ...config, secureLogin: true })
    await miniApp.init()

    expect(removeUser2).not.toHaveBeenCalled()
    expect(signinRedirect2).not.toHaveBeenCalled()
    expect(await miniApp.getAccessToken()).toBe('valid')
  })

  test('strips error params and rejects without redirecting on OAuth error callback', async () => {
    const { replaceState } = stubMiniApp(
      'https://miniapp.example.com/callback?error=access_denied&error_description=User+cancelled&state=xyz&tab=sign'
    )
    const callbackError = new Error('User cancelled')
    vi.spyOn(UserManager.prototype, 'signinCallback').mockRejectedValue(callbackError)
    const signinRedirect = vi.spyOn(UserManager.prototype, 'signinRedirect').mockResolvedValue()

    await expect(new PPLEMiniApp({ ...config, secureLogin: true }).init()).rejects.toBe(
      callbackError
    )
    expect(replaceState).toHaveBeenCalledWith(
      { key: 'router' },
      '',
      'https://miniapp.example.com/callback?tab=sign'
    )
    expect(signinRedirect).not.toHaveBeenCalled()
  })

  test('does not refresh via the host session bridge when token is expiring', async () => {
    const { postMessage } = stubMiniApp('https://miniapp.example.com/')
    vi.spyOn(UserManager.prototype, 'signinCallback').mockRejectedValue(new Error('no callback'))
    vi.spyOn(UserManager.prototype, 'getUser').mockResolvedValue(
      new User({
        access_token: 'soon-expiring',
        token_type: 'Bearer',
        expires_at: Math.floor(Date.now() / 1000) + 10,
        profile: { sub: 'user-1' } as never,
      })
    )

    const miniApp = new PPLEMiniApp({ ...config, secureLogin: true })
    await miniApp.init()

    expect(await miniApp.getAccessToken()).toBe('soon-expiring')
    expect(postMessage).not.toHaveBeenCalled()
  })

  test('getProfile returns valid secure_auth and drops malformed secure_auth', async () => {
    const validSecureAuth = {
      active: true,
      auth_method: 'passkey' as const,
      auth_time: 1797660434,
      expires_at: 1797664034,
    }

    const setupSignedIn = async (secureAuthPayload: unknown) => {
      stubMiniApp('https://miniapp.example.com/')
      vi.stubGlobal(
        'fetch',
        vi.fn(async (input: string | URL | Request) =>
          String(input) === 'https://sso.example.com/api/kyc/status'
            ? new Response(null, { status: 404 })
            : Response.json({ sub: 'user-1', secure_auth: secureAuthPayload })
        )
      )
      vi.spyOn(UserManager.prototype, 'signinCallback').mockRejectedValue(new Error('no callback'))
      vi.spyOn(UserManager.prototype, 'getUser').mockImplementation(async function (
        this: UserManager
      ) {
        const stored = await this.settings.userStore.get(
          `user:${config.oauthUrl}:${config.oauthClientId}`
        )
        return stored ? User.fromStorageString(stored) : null
      })
      vi.spyOn(UserManager.prototype, 'metadataService', 'get').mockReturnValue({
        getUserInfoEndpoint: async () => 'https://sso.example.com/userinfo',
      } as never)

      const miniApp = new PPLEMiniApp({ ...config, secureLogin: true })
      const manager = (miniApp as unknown as { userManager: UserManager }).userManager
      await manager.storeUser(
        new User({
          access_token: 'access',
          token_type: 'Bearer',
          expires_at: Math.floor(Date.now() / 1000) + 1800,
          profile: { sub: 'user-1' } as never,
        })
      )
      await miniApp.init()
      return miniApp
    }

    const validMiniApp = await setupSignedIn(validSecureAuth)
    expect((await validMiniApp.getProfile())?.secure_auth).toEqual(validSecureAuth)

    vi.restoreAllMocks()
    const invalidMiniApp = await setupSignedIn({ active: true, auth_method: 'unknown_future' })
    const invalidProfile = await invalidMiniApp.getProfile()
    expect(invalidProfile?.sub).toBe('user-1')
    expect(invalidProfile?.secure_auth).toBeUndefined()
  })
})
