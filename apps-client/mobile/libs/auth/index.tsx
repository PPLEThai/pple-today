import { useCallback, useEffect, useState } from 'react'
import { createMutation, createQuery } from 'react-query-kit'

import { Button } from '@pple-today/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@pple-today/ui/dialog'
import { Icon } from '@pple-today/ui/icon'
import { Text } from '@pple-today/ui/text'
import { getMessaging, getToken } from '@react-native-firebase/messaging'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  AuthRequest,
  AuthSessionResult,
  CodeChallengeMethod,
  DiscoveryDocument,
  exchangeCodeAsync,
  fetchDiscoveryAsync,
  fetchUserInfoAsync,
  makeRedirectUri,
  ResponseType,
} from 'expo-auth-session'
import Constants from 'expo-constants'
import { useRouter } from 'expo-router'
import { TriangleAlertIcon } from 'lucide-react-native'
import { z } from 'zod/v4'

import type { GetAuthMeResponse } from '@api/backoffice/app'
import { environment } from '@app/env'
import { type ActiveRoleInfo, activeRoleInfoFromUserInfo } from '@app/utils/active-role'
import { type PartyMembership, partyMembershipFromUserInfo } from '@app/utils/party-membership'

import { AuthSession, getAuthSession, getAuthSessionAsync, setAuthSession } from './session'

import { activityKeys } from '../activity-cache'
import { clearActivityTickets } from '../activity-ticket-storage'
import { fetchClient, reactQueryClient } from '../api-client'
import { clearRecentMiniApps } from '../apps-tab-storage'
import { getBrowserPackage } from '../get-browser-package'
import { clearInteractiveNotifications } from '../notification-display'
import { forgetDeviceRegistration } from '../notification-registration'

const authRequest: AuthRequest = new AuthRequest({
  responseType: ResponseType.Code,
  clientId: environment.EXPO_PUBLIC_OIDC_CLIENT_ID,
  usePKCE: true,
  scopes: ['openid', 'profile', 'phone'],
  codeChallengeMethod: CodeChallengeMethod.S256,
  redirectUri: makeRedirectUri({
    native: `${Constants.expoConfig?.scheme}:///loading`,
  }),
})

// TODO: try queryOptions
export const useDiscoveryQuery = createQuery({
  queryKey: ['discovery'],
  fetcher: () => {
    return fetchDiscoveryAsync(environment.EXPO_PUBLIC_OIDC_BASE_URL)
  },
})

export function useSession(): AuthSession | null {
  const sessionQuery = useSessionQuery()
  return sessionQuery.data!
}

export const useSessionQuery = createQuery({
  queryKey: ['session'],
  fetcher: getAuthSessionAsync,
  initialData: getAuthSession,
})

const useSetSessionMutation = createMutation({
  mutationKey: ['session'],
  mutationFn: setAuthSession,
})

export const useSessionMutation = () => {
  const queryClient = useQueryClient()
  return useSetSessionMutation({
    onMutate: (session) => {
      // Every way a session ends or is replaced comes through here (logout,
      // expiry, a failed read, a new login): the kept tickets go with the old one.
      void clearActivityTickets()
      // Optimistically update the session query cache
      queryClient.setQueryData(useSessionQuery.getKey(), session)
      if (!session) {
        queryClient.setQueryData(useUserQuery.getKey(), null)
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: useSessionQuery.getKey() })
      queryClient.invalidateQueries({ queryKey: useUserQuery.getKey() })
    },
  })
}

const UserInfoSchema = z.object({
  sub: z.string(),
  name: z.string(),
  given_name: z.string(),
  family_name: z.string(),
  locale: z.nullable(z.string()),
  updated_at: z.number(),
  preferred_username: z.string(),
  phone_number: z.string(),
  phone_number_verified: z.boolean(),
})
type UserInfo = z.infer<typeof UserInfoSchema>
interface UseUserQueryVariables {
  session: AuthSession
  discovery: DiscoveryDocument
}
export const useUserQuery = createQuery<
  UserInfo | null,
  UseUserQueryVariables,
  Record<string, any>
>({
  queryKey: ['user'],
  fetcher: async (variables: UseUserQueryVariables) => {
    const userInfo = await fetchUserInfoAsync(
      { accessToken: variables.session.accessToken },
      variables.discovery
    )
    if (userInfo?.error) {
      throw userInfo
    }
    const userInfoResult = UserInfoSchema.safeParse(userInfo)
    if (userInfoResult.error) {
      console.error('Error parsing user info:', userInfoResult.error, userInfo)
      throw userInfoResult.error
    }
    return userInfoResult.data
  },
  initialData: null,
  retry: false,
})

export const useUser = () => {
  const sessionQuery = useSessionQuery()
  const discoveryQuery = useDiscoveryQuery()
  return useUserQuery({
    variables: {
      session: sessionQuery.data!,
      discovery: discoveryQuery.data!,
    },
    enabled: !!discoveryQuery.data && !!sessionQuery.data,
  })
}

export type { ActiveRoleInfo }

const ACTIVE_ROLE_POLL_INTERVAL_MS = 10_000

export const useActiveRoleQuery = createQuery<
  ActiveRoleInfo | null,
  UseUserQueryVariables,
  Record<string, any>
>({
  queryKey: ['ad-active-role'],
  fetcher: async (variables: UseUserQueryVariables) => {
    const userInfo = await fetchUserInfoAsync(
      { accessToken: variables.session.accessToken },
      variables.discovery
    )
    if (userInfo?.error) {
      throw userInfo
    }
    try {
      return activeRoleInfoFromUserInfo(userInfo)
    } catch (error) {
      console.error('Error parsing AD active role:', error, userInfo)
      throw error
    }
  },
  initialData: null,
  retry: false,
})

export const useActiveRole = () => {
  const sessionQuery = useSessionQuery()
  const discoveryQuery = useDiscoveryQuery()
  return useActiveRoleQuery({
    variables: {
      session: sessionQuery.data!,
      discovery: discoveryQuery.data!,
    },
    enabled: !!discoveryQuery.data && !!sessionQuery.data,
    refetchInterval: ACTIVE_ROLE_POLL_INTERVAL_MS,
  })
}

// PPLE ID caches a membership answer for five minutes, so asking more often
// than that cannot see a renewal any sooner.
const PARTY_MEMBERSHIP_STALE_TIME_MS = 5 * 60 * 1000

// No `initialData`: a seeded `null` would read as "not a member" — and offer
// สมัครสมาชิก to a member — until the first answer arrived.
export const usePartyMembershipQuery = createQuery<
  PartyMembership | null,
  UseUserQueryVariables,
  Record<string, any>
>({
  queryKey: ['party-membership'],
  fetcher: async (variables: UseUserQueryVariables) => {
    const userInfo = await fetchUserInfoAsync(
      { accessToken: variables.session.accessToken },
      variables.discovery
    )
    if (userInfo?.error) {
      throw userInfo
    }
    try {
      return partyMembershipFromUserInfo(userInfo)
    } catch (error) {
      console.error('Error parsing party membership:', error, userInfo?.membership)
      throw error
    }
  },
  retry: 1,
})

/** The signed-in person's party membership from PPLE ID; `null` = not a member. */
export const usePartyMembership = () => {
  const sessionQuery = useSessionQuery()
  const discoveryQuery = useDiscoveryQuery()
  return usePartyMembershipQuery({
    variables: {
      session: sessionQuery.data!,
      discovery: discoveryQuery.data!,
    },
    enabled: !!discoveryQuery.data && !!sessionQuery.data,
    staleTime: PARTY_MEMBERSHIP_STALE_TIME_MS,
  })
}

export const switchActiveRole = async ({
  pplePersonId,
  slug = environment.EXPO_PUBLIC_PPLE_ID_MINI_APP_SLUG,
}: {
  pplePersonId: number
  slug?: string
}) => {
  // The SSO `switch-role` endpoint rejects the PPLE Today client token; it only
  // accepts a mini-app-scoped token. Mint one via the backend mini-app token
  // exchange (defaulting to the `pple-id` app) and use it to switch the role.
  const tokenExchange = await fetchClient('/auth/mini-app/:slug', {
    method: 'POST',
    params: { slug },
    query: {},
  })
  if (tokenExchange.error) {
    throw tokenExchange.error
  }
  // Prefer the session field; the URL's query string is kept as a fallback for
  // a backend that predates it.
  const accessToken =
    tokenExchange.data.session?.accessToken ??
    new URL(tokenExchange.data.url).searchParams.get('access_token')
  if (!accessToken) {
    throw new Error('Mini app token exchange did not return an access token')
  }
  const response = await fetch(`${environment.EXPO_PUBLIC_OIDC_BASE_URL}/api/me/switch-role`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ pple_person_id: pplePersonId }),
  })
  if (!response.ok) {
    const detail = await response.text().catch(() => '')
    throw new Error(`Failed to switch role: ${response.status} ${detail}`)
  }
  return response.json().catch(() => ({}))
}

export const useSwitchRoleMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: switchActiveRole,
    onSuccess: () => {
      // Registrations, hearts and tickets are the previous person's.
      void clearActivityTickets()
      queryClient.resetQueries({ queryKey: activityKeys.all })
      // Refresh the active person so the picker (and the app-list effect) react.
      queryClient.invalidateQueries({ queryKey: useActiveRoleQuery.getKey() })
      // Anything the backend decides from the active role has to be asked again
      // — otherwise its long cache would outlive the role it was answered for.
      queryClient.invalidateQueries({
        queryKey: reactQueryClient.getQueryKey('/facebook/config'),
      })
    },
  })
}

export const useAuthMe = () => {
  const session = useSession()
  return reactQueryClient.useQuery(
    '/auth/me',
    {},
    {
      enabled: !!session,
      select: useCallback(
        ({ status, ...user }: GetAuthMeResponse) => ({
          ...user,
          isSuspended: status !== 'ACTIVE',
        }),
        []
      ),
    }
  )
}

export const codeExchange = async ({
  code,
  discovery,
}: {
  code: string
  discovery: DiscoveryDocument
}) => {
  if (!authRequest.codeVerifier) {
    console.error('Code verifier is not set. This should not happen.')
    throw new Error('Code verifier is not set. This should not happen.')
  }
  try {
    return await exchangeCodeAsync(
      {
        clientId: authRequest.clientId,
        redirectUri: authRequest.redirectUri,
        code: code,
        extraParams: { code_verifier: authRequest.codeVerifier },
      },
      discovery
    )
  } catch (error) {
    console.error('Error exchanging code:', error)
    throw error
  }
}

export const AuthLifeCycleHook = () => {
  const discoveryQuery = useDiscoveryQuery()
  useEffect(() => {
    if (discoveryQuery.error) {
      console.error('Error fetching discovery document:', discoveryQuery.error)
    }
  }, [discoveryQuery.error])

  const sessionQuery = useSessionQuery()
  const sessionMutation = useSessionMutation()
  useEffect(() => {
    if (sessionQuery.error) {
      console.error('Error fetching session:', JSON.stringify(sessionQuery.error))
      sessionMutation.mutate(null)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionQuery.error])

  const userQuery = useUserQuery({
    variables: {
      session: sessionQuery.data!,
      discovery: discoveryQuery.data!,
    },
    enabled: !!discoveryQuery.data && !!sessionQuery.data,
  })
  const [dialogOpen, setDialogOpen] = useState(false)
  const router = useRouter()
  useEffect(() => {
    // incase the session's access token is expired
    if (userQuery.error?.error === 'access_denied') {
      console.log('Error fetching user info:', userQuery.error)
      sessionMutation.mutate(null)
      setDialogOpen(true)
      return
    }
    if (userQuery.error) {
      console.error('Error fetching user info:', userQuery.error)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userQuery.error])

  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      <DialogContent>
        <DialogHeader>
          <Icon icon={TriangleAlertIcon} size={40} strokeWidth={1} />
          <DialogTitle className="text-2xl font-heading-semibold">
            กรุณาเข้าสู่ระบบอีกครั้ง
          </DialogTitle>
        </DialogHeader>
        <DialogDescription>
          {'ขณะนี้ได้หมดเวลาการใช้งานของคุณ\nกรุณาเข้าสู่ระบบใหม่อีกครั้งเพื่อใช้งานต่อ'}
        </DialogDescription>
        <DialogFooter>
          <Button
            onPress={async () => {
              await sessionMutation.mutateAsync(null)
              await clearInteractiveNotifications()
              router.navigate('/profile')
              setDialogOpen(false)
            }}
          >
            <Text>เข้าสู่ระบบ</Text>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// Might consider using neverthrow
export const login = async ({ discovery }: { discovery: DiscoveryDocument }) => {
  let loginResult: AuthSessionResult
  const browserPackage = await getBrowserPackage()
  try {
    // open in-app browser to login flow in PPLE SSO
    loginResult = await authRequest.promptAsync(discovery, {
      browserPackage,
      showInRecents: true,
    })
  } catch (error) {
    console.error('Error during authentication prompt:', error)
    throw new Error('Error during authentication prompt')
  }
  if (loginResult.type !== 'success') {
    if (loginResult.type === 'error') {
      console.error('Authentication error:', loginResult.error)
    } else {
      console.warn('Authentication cancelled or unknown result type:', loginResult.type)
    }
    throw new Error('Authentication failed or was cancelled')
  }
  const tokenResponse = await codeExchange({
    code: loginResult.params.code,
    discovery: discovery,
  })
  try {
    const registerResponse = await fetchClient('/auth/register', {
      headers: { Authorization: `Bearer ${tokenResponse.accessToken}` },
      method: 'POST',
      query: { role: 'USER' },
    })
    if (registerResponse.error?.status === 409) {
      console.log('User already exists:', JSON.stringify(registerResponse.error))
      return { tokenResponse, action: 'login' } as const
    }
    if (registerResponse.error) {
      throw registerResponse.error
    }
    return { tokenResponse, action: 'register' } as const
  } catch (error) {
    console.error('Error during registration:', JSON.stringify(error))
    throw error
  }
}

export const useLoginMutation = () => {
  const sessionMutation = useSessionMutation()
  const queryClient = useQueryClient()
  const router = useRouter()
  return useMutation({
    mutationFn: login,
    onMutate: () => {
      router.push('/loading')
    },
    onError: (error) => {
      console.error('Error logging in: ', JSON.stringify(error))
      router.dismissTo('/profile')
    },
    onSuccess: async (result) => {
      // save session in expo session store
      await sessionMutation.mutateAsync({
        accessToken: result.tokenResponse.accessToken,
        refreshToken: result.tokenResponse.refreshToken ?? '',
        idToken: result.tokenResponse.idToken ?? null,
      })
      // reset all reactQueryClient cache
      queryClient.resetQueries({ queryKey: reactQueryClient.getKey() })
      if (result.action === 'register') {
        router.dismissTo('/onboarding')
      } else if (result.action === 'login') {
        router.dismissTo('/')
      }
    },
  })
}

/**
 * Sign in without leaving the screen — for when something on screen is waiting
 * on the answer (a mini app asking the host for a session). Unlike
 * `useLoginMutation` it neither navigates nor resets the API cache: a reset
 * empties the queries that screen is rendered from, and swapping it for a
 * spinner would drop whatever was waiting. Queries are refetched in place
 * instead, now as the signed-in user.
 *
 * A brand-new account is not sent to onboarding here: the user came to use
 * the mini app, and nothing in the app requires onboarding to be finished.
 */
export const useSignInInPlaceMutation = () => {
  const sessionMutation = useSessionMutation()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: login,
    onSuccess: async (result) => {
      await sessionMutation.mutateAsync({
        accessToken: result.tokenResponse.accessToken,
        refreshToken: result.tokenResponse.refreshToken ?? '',
        idToken: result.tokenResponse.idToken ?? null,
      })
      await queryClient.invalidateQueries({ queryKey: reactQueryClient.getKey() })
    },
  })
}

const UNREGISTER_TIMEOUT_MS = 5000

/** Best effort: logout must not hang or fail because of it. */
const unregisterDeviceToken = async (session: AuthSession) => {
  // Whatever happens below, the next sign-in must register this device again.
  forgetDeviceRegistration()
  try {
    const deviceToken = await getToken(getMessaging())
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), UNREGISTER_TIMEOUT_MS)
    try {
      await fetchClient('/notifications/unregister', {
        method: 'POST',
        headers: { Authorization: `Bearer ${session.accessToken}` },
        body: { deviceToken },
        signal: controller.signal,
      })
    } finally {
      clearTimeout(timer)
    }
  } catch (error) {
    console.error('Failed to unregister the device token on logout', error)
  }
}

export const logout = async ({
  discovery,
  session,
}: {
  discovery: DiscoveryDocument
  session: AuthSession
}) => {
  if (!discovery.revocationEndpoint) {
    throw new Error('Revocation endpoint is not available.')
  }
  // Forget this device for this user while the session is still valid, so it
  // stops getting their pushes and its tray response tokens stop working.
  await unregisterDeviceToken(session)
  return fetch(discovery.revocationEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      token: session.accessToken,
      client_id: environment.EXPO_PUBLIC_OIDC_CLIENT_ID,
    }),
  })
}

export const useLogoutMutation = () => {
  const sessionMutation = useSessionMutation()
  const queryClient = useQueryClient()
  const router = useRouter()
  return useMutation({
    mutationFn: logout,
    onMutate: () => {
      router.push('/loading')
    },
    onSettled: async (_data, error) => {
      if (error) {
        console.error('Revocation failed', error)
      }
      // Even error occurred, reset session anyway
      // Clear tokens from secure storage
      await sessionMutation.mutateAsync(null)
      await clearInteractiveNotifications()
      // The next person on this device shouldn't see this one's recent apps.
      await clearRecentMiniApps()
      // Nor their tickets.
      await clearActivityTickets()
      // reset all reactQueryClient cache
      queryClient.resetQueries({ queryKey: reactQueryClient.getKey() })
      // Membership is read from PPLE ID, not the API, so the reset above misses it.
      queryClient.removeQueries({ queryKey: usePartyMembershipQuery.getKey() })
      router.dismissTo('/profile')
    },
  })
}
