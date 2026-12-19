import { describe, expect, test } from 'vitest'

import {
  buildMiniAppAuthCallbackUri,
  buildNavigateToCallbackScript,
  extractValidatedAuthCallbackUrl,
  isInAuthSessionCooldown,
  isMiniAppAuthCallbackUrl,
  MOBILE_AUTH_CALLBACK_PARAM,
  MOBILE_AUTH_RETURN_PARAM,
  parseSecureLoginAuthorizeRequest,
  resolveAppScheme,
} from './mini-app-auth-session'

const OIDC_BASE_URL = 'https://id.peoplesparty.or.th'
const TRUSTED_REDIRECT = 'https://sign.peoplesparty.or.th/callback'

function makeAuthorizeUrl(overrides: Record<string, string | null> = {}, base = OIDC_BASE_URL) {
  const url = new URL('/oauth/v2/authorize', base)
  const params: Record<string, string | null> = {
    client_id: 'client-123',
    redirect_uri: TRUSTED_REDIRECT,
    response_type: 'code',
    scope: 'openid profile phone pple:secure_login',
    state: 'state-xyz',
    code_challenge: 'challenge-123',
    code_challenge_method: 'S256',
    max_age: '3600',
    ...overrides,
  }
  for (const [key, value] of Object.entries(params)) {
    if (value !== null) url.searchParams.set(key, value)
  }
  return url.href
}

describe('resolveAppScheme & buildMiniAppAuthCallbackUri', () => {
  test('normalizes string, array, and missing schemes', () => {
    expect(resolveAppScheme('pple-today')).toBe('pple-today')
    expect(resolveAppScheme(['', 'custom-scheme', 'other'])).toBe('custom-scheme')
    expect(resolveAppScheme(undefined)).toBe('pple-today')
    expect(resolveAppScheme('   ')).toBe('pple-today')
    expect(buildMiniAppAuthCallbackUri('my-app')).toBe('my-app://mini-app-auth-callback')
  })
})

describe('isMiniAppAuthCallbackUrl', () => {
  test.each([
    'pple-today://mini-app-auth-callback',
    'pple-today://mini-app-auth-callback?callback=https%3A%2F%2Fsign.peoplesparty.or.th%2Fcallback%3Fcode%3D1',
    'pple-today:///mini-app-auth-callback?callback=foo',
    'PPLE-TODAY://MINI-APP-AUTH-CALLBACK?callback=foo',
    '/mini-app-auth-callback',
    '/mini-app-auth-callback?callback=foo',
    'mini-app-auth-callback?callback=foo',
  ])('matches %s', (input) => {
    expect(isMiniAppAuthCallbackUrl(input)).toBe(true)
  })

  test.each([
    '',
    '/mini-app-auth-callback-evil',
    'pple-today://mini-app-auth-callback/extra',
    'pple-today://mini-app/my-slug',
    'https://miniapp.peoplesparty.or.th/mini-app-auth-callback',
    'other-scheme://mini-app-auth-callback',
    '/mini-app/sign',
  ])('rejects %s', (input) => {
    expect(isMiniAppAuthCallbackUrl(input)).toBe(false)
  })
})

describe('isInAuthSessionCooldown', () => {
  test('blocks re-open within 1 second of closing', () => {
    expect(isInAuthSessionCooldown(null, 5000)).toBe(false)
    expect(isInAuthSessionCooldown(5000, 5999)).toBe(true)
    expect(isInAuthSessionCooldown(5000, 6000)).toBe(false)
  })
})

describe('parseSecureLoginAuthorizeRequest', () => {
  test('accepts a trusted PPLE ID secure-login request and appends pple_today_return=1 while keeping PKCE params', () => {
    const parsed = parseSecureLoginAuthorizeRequest(makeAuthorizeUrl(), {
      oidcBaseUrl: OIDC_BASE_URL,
      currentMainFrameUrl: 'https://sign.peoplesparty.or.th/login',
    })

    expect(parsed).not.toBeNull()
    expect(parsed?.expectedRedirectOrigin).toBe('https://sign.peoplesparty.or.th')
    expect(parsed?.expectedRedirectPathname).toBe('/callback')

    const authUrl = new URL(parsed!.authUrl)
    expect(authUrl.searchParams.get(MOBILE_AUTH_RETURN_PARAM)).toBe('1')
    expect(authUrl.searchParams.get('code_challenge')).toBe('challenge-123')
    expect(authUrl.searchParams.get('state')).toBe('state-xyz')
    expect(authUrl.searchParams.get('max_age')).toBe('3600')
  })

  test('accepts a same-origin preview HTTPS redirect_uri', () => {
    const previewRedirect = 'https://my-preview.pages.dev/auth/cb'
    const parsed = parseSecureLoginAuthorizeRequest(
      makeAuthorizeUrl({ redirect_uri: previewRedirect }),
      {
        oidcBaseUrl: OIDC_BASE_URL,
        currentMainFrameUrl: 'https://my-preview.pages.dev/home',
      }
    )

    expect(parsed).not.toBeNull()
    expect(parsed?.expectedRedirectOrigin).toBe('https://my-preview.pages.dev')
    expect(parsed?.expectedRedirectPathname).toBe('/auth/cb')
  })

  test('rejects a cross-origin untrusted redirect_uri', () => {
    const parsed = parseSecureLoginAuthorizeRequest(
      makeAuthorizeUrl({ redirect_uri: 'https://evil.example.com/callback' }),
      {
        oidcBaseUrl: OIDC_BASE_URL,
        currentMainFrameUrl: 'https://my-preview.pages.dev/home',
      }
    )
    expect(parsed).toBeNull()
  })

  test('rejects non-OIDC hosts, wrong paths, missing/substring scope, and non-code response_type', () => {
    expect(
      parseSecureLoginAuthorizeRequest(makeAuthorizeUrl({}, 'https://evil.example.com'), {
        oidcBaseUrl: OIDC_BASE_URL,
        currentMainFrameUrl: 'https://sign.peoplesparty.or.th/',
      })
    ).toBeNull()
    expect(
      parseSecureLoginAuthorizeRequest(
        `${OIDC_BASE_URL}/oauth/v2/other?response_type=code&scope=pple:secure_login&redirect_uri=${encodeURIComponent(TRUSTED_REDIRECT)}`,
        {
          oidcBaseUrl: OIDC_BASE_URL,
          currentMainFrameUrl: 'https://sign.peoplesparty.or.th/',
        }
      )
    ).toBeNull()
    expect(
      parseSecureLoginAuthorizeRequest(makeAuthorizeUrl({ scope: 'openid profile' }), {
        oidcBaseUrl: OIDC_BASE_URL,
        currentMainFrameUrl: 'https://sign.peoplesparty.or.th/',
      })
    ).toBeNull()
    expect(
      parseSecureLoginAuthorizeRequest(makeAuthorizeUrl({ scope: 'openid pple:secure_login_v2' }), {
        oidcBaseUrl: OIDC_BASE_URL,
        currentMainFrameUrl: 'https://sign.peoplesparty.or.th/',
      })
    ).toBeNull()
    expect(
      parseSecureLoginAuthorizeRequest(makeAuthorizeUrl({ response_type: 'id_token' }), {
        oidcBaseUrl: OIDC_BASE_URL,
        currentMainFrameUrl: 'https://sign.peoplesparty.or.th/',
      })
    ).toBeNull()
  })

  test('rejects embedded credentials and allows localhost http only when allowLocalHttp is true', () => {
    expect(
      parseSecureLoginAuthorizeRequest(
        makeAuthorizeUrl({ redirect_uri: 'https://user:pass@sign.peoplesparty.or.th/callback' }),
        {
          oidcBaseUrl: OIDC_BASE_URL,
          currentMainFrameUrl: 'https://sign.peoplesparty.or.th/',
        }
      )
    ).toBeNull()

    const localRedirect = 'http://localhost:3000/callback'
    expect(
      parseSecureLoginAuthorizeRequest(makeAuthorizeUrl({ redirect_uri: localRedirect }), {
        oidcBaseUrl: OIDC_BASE_URL,
        currentMainFrameUrl: 'http://localhost:3000/',
        allowLocalHttp: false,
      })
    ).toBeNull()

    const allowedLocal = parseSecureLoginAuthorizeRequest(
      makeAuthorizeUrl({ redirect_uri: localRedirect }),
      {
        oidcBaseUrl: OIDC_BASE_URL,
        currentMainFrameUrl: 'http://localhost:3000/',
        allowLocalHttp: true,
      }
    )
    expect(allowedLocal?.expectedRedirectOrigin).toBe('http://localhost:3000')
    expect(allowedLocal?.expectedRedirectPathname).toBe('/callback')
  })
})

describe('extractValidatedAuthCallbackUrl', () => {
  const callbackUri = 'pple-today://mini-app-auth-callback'
  const expected = {
    redirectOrigin: 'https://sign.peoplesparty.or.th',
    redirectPathname: '/callback',
    callbackUri,
  }

  test('accepts valid code and error callbacks matching expected origin and path', () => {
    const codeCb = 'https://sign.peoplesparty.or.th/callback?code=abc&state=xyz'
    expect(
      extractValidatedAuthCallbackUrl(
        `${callbackUri}?${MOBILE_AUTH_CALLBACK_PARAM}=${encodeURIComponent(codeCb)}`,
        expected
      )
    ).toBe(codeCb)

    const errCb = 'https://sign.peoplesparty.or.th/callback?error=access_denied&state=xyz'
    expect(
      extractValidatedAuthCallbackUrl(
        `${callbackUri}?${MOBILE_AUTH_CALLBACK_PARAM}=${encodeURIComponent(errCb)}`,
        expected
      )
    ).toBe(errCb)
  })

  test('rejects scheme mismatch, origin/path tampering, credentials, and missing code/error', () => {
    const valid = encodeURIComponent('https://sign.peoplesparty.or.th/callback?code=abc')
    expect(
      extractValidatedAuthCallbackUrl(`other://mini-app-auth-callback?callback=${valid}`, expected)
    ).toBeNull()
    expect(
      extractValidatedAuthCallbackUrl(
        `${callbackUri}?callback=${encodeURIComponent('https://evil.example.com/callback?code=abc')}`,
        expected
      )
    ).toBeNull()
    expect(
      extractValidatedAuthCallbackUrl(
        `${callbackUri}?callback=${encodeURIComponent('https://sign.peoplesparty.or.th/other?code=abc')}`,
        expected
      )
    ).toBeNull()
    expect(
      extractValidatedAuthCallbackUrl(
        `${callbackUri}?callback=${encodeURIComponent('https://u:p@sign.peoplesparty.or.th/callback?code=abc')}`,
        expected
      )
    ).toBeNull()
    expect(
      extractValidatedAuthCallbackUrl(
        `${callbackUri}?callback=${encodeURIComponent('https://sign.peoplesparty.or.th/callback?state=xyz')}`,
        expected
      )
    ).toBeNull()
  })
})

describe('buildNavigateToCallbackScript', () => {
  test('JSON-encodes the callback URL safely', () => {
    const cb = 'https://sign.peoplesparty.or.th/callback?code=a&state=b'
    expect(buildNavigateToCallbackScript(cb)).toBe(
      `window.location.replace(${JSON.stringify(cb)}); true;`
    )
  })
})
