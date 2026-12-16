import React from 'react'
import {
  LayoutChangeEvent,
  Linking,
  Platform,
  Pressable,
  PressableProps,
  RefreshControl,
  View,
} from 'react-native'
import { ScrollView } from 'react-native-gesture-handler'
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'

import { ExtractBodyResponse } from '@pple-today/api-client'
import { Avatar, AvatarFallback, AvatarImage } from '@pple-today/ui/avatar'
import { Badge } from '@pple-today/ui/badge'
import { Button } from '@pple-today/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@pple-today/ui/dialog'
import { Icon } from '@pple-today/ui/icon'
import { cn } from '@pple-today/ui/lib/utils'
import { Text } from '@pple-today/ui/text'
import { toast } from '@pple-today/ui/toast'
import { H1, H2 } from '@pple-today/ui/typography'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import dayjs from 'dayjs'
import { useRouter } from 'expo-router'
import { PermissionStatus, useTrackingPermissions } from 'expo-tracking-transparency'
import * as WebBrowser from 'expo-web-browser'
import {
  ArrowLeftToLineIcon,
  CalendarIcon,
  CircleArrowRightIcon,
  CircleUserRoundIcon,
  Clock3Icon,
  HandIcon,
  HeartIcon,
  IdCardIcon,
  MapPinnedIcon,
  MessageCircleQuestionIcon,
  MessageSquareHeartIcon,
  PencilIcon,
  PlusIcon,
  ScrollTextIcon,
  TicketIcon,
  TrashIcon,
  TriangleAlertIcon,
  TrophyIcon,
  VoteIcon,
} from 'lucide-react-native'

import { ApplicationApiSchema, GetUserRecentParticipationResponse } from '@api/backoffice/app'
import FacebookIcon from '@app/assets/facebook-icon.svg'
import PPLEIcon from '@app/assets/pple-icon.svg'
import { AvatarPPLEFallback } from '@app/components/avatar-pple-fallback'
import { ElectionStatusBadge } from '@app/components/election/election-card'
import {
  TabHeader,
  TabScreenLayout,
  tabTitleBlockClassName,
  useCollapsingTitle,
} from '@app/components/page-header'
import { PartyInformationSection } from '@app/components/party-information'
import { PollStatusBadge } from '@app/components/poll/poll-card'
import { SafeAreaLayout } from '@app/components/safe-area-layout'
import { environment } from '@app/env'
import { logMiniAppOpen } from '@app/libs/analytics'
import { reactQueryClient } from '@app/libs/api-client'
import {
  useAuthMe,
  useDiscoveryQuery,
  useLoginMutation,
  useLogoutMutation,
  usePartyMembership,
  usePartyMembershipQuery,
  useSession,
} from '@app/libs/auth'
import { exhaustiveGuard } from '@app/libs/exhaustive-guard'
import {
  describeFacebookError,
  FACEBOOK_MISSING_PERMISSIONS_MESSAGE,
  FacebookLoginCancelledError,
  FacebookMissingPermissionsError,
  useFacebookConfigQuery,
} from '@app/libs/facebook'
import {
  finishActiveFacebookConnectAttempt,
  finishFacebookLoginAttempt,
  getActiveFacebookConnectAttempt,
  getFacebookPageAccessTokenWithTrace,
  getOrStartFacebookConnectAttempt,
  referenceCodeToastText,
  startFacebookConnectAttempt,
} from '@app/libs/facebook-connect-attempt'
import { formatDateInterval } from '@app/libs/format-date-interval'
import { getRoleName } from '@app/utils/get-role-name'
import { createImageUrl } from '@app/utils/image'
import { miniAppRoute } from '@app/utils/mini-app'
import {
  formatMembershipDate,
  isFeeOverdue,
  membershipTypeLabel,
} from '@app/utils/party-membership'

import packageJson from '../../../package.json'
import { useBottomTabOnPress } from '../_layout'

export default function Index() {
  const session = useSession()
  if (session) {
    // User is already logged in
    return <ProfileSetting />
  }
  return <Login />
}

const Login = () => {
  const discoveryQuery = useDiscoveryQuery()
  const loginMutation = useLoginMutation()
  return (
    <SafeAreaLayout>
      <View className="flex flex-col flex-1 items-center justify-center gap-10 bg-base-bg-light">
        <View className="flex flex-col items-center gap-2">
          <View className="w-[100px] h-[100px] flex flex-col items-center justify-center">
            <PPLEIcon />
          </View>
          <H1 className="text-2xl">พรรคประชาชน</H1>
        </View>
        <View className="flex flex-col gap-4 max-w-[279px] w-full">
          <Button
            onPress={() => loginMutation.mutate({ discovery: discoveryQuery.data! })}
            disabled={!discoveryQuery.data || loginMutation.isPending}
          >
            <Text>เข้าสู่ระบบ</Text>
          </Button>
          <Button
            variant="outline"
            onPress={() => loginMutation.mutate({ discovery: discoveryQuery.data! })}
            disabled={!discoveryQuery.data || loginMutation.isPending}
          >
            <Text>สมัครสมาชิก</Text>
          </Button>
        </View>
        <Text className="text-center text-xs text-base-text-medium absolute bottom-4">
          v.{packageJson.version}
        </Text>
      </View>
    </SafeAreaLayout>
  )
}

const ProfileSetting = () => {
  const [refreshing, setRefreshing] = React.useState(false)
  const queryClient = useQueryClient()
  const onRefresh = React.useCallback(async () => {
    setRefreshing(true)
    try {
      queryClient.invalidateQueries({ queryKey: reactQueryClient.getQueryKey('/auth/me') })
      queryClient.invalidateQueries({
        queryKey: reactQueryClient.getQueryKey('/facebook/linked-page'),
      })
      queryClient.invalidateQueries({ queryKey: usePartyMembershipQuery.getKey() })
      await queryClient.resetQueries({ queryKey: reactQueryClient.getQueryKey('/profile/me') })
      await queryClient.resetQueries({
        queryKey: reactQueryClient.getQueryKey('/profile/participation/recent'),
      })
      setRefreshing(false)
    } catch (error) {
      console.error('Error refreshing feed:', error)
      setRefreshing(false)
    }
  }, [queryClient])

  const collapsing = useCollapsingTitle()
  const ref = React.useRef<ScrollView>(null)
  useBottomTabOnPress(() => {
    ref.current?.scrollTo({ y: collapsing.topOffset, animated: true })
  })
  return (
    <TabScreenLayout>
      <TabHeader
        title="โปรไฟล์"
        icon={
          <Icon
            icon={CircleUserRoundIcon}
            size={26}
            strokeWidth={2}
            className="text-base-primary-default"
          />
        }
        collapsing={collapsing}
      />
      <AnimatedScrollView
        ref={ref}
        {...collapsing.scrollProps}
        className="flex-1"
        contentContainerClassName="flex-grow"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#FF6A13']} // base-primary-default
          />
        }
      >
        <View className="bg-base-bg-white flex flex-col">
          <HeaderSection onTitleLayout={collapsing.onTitleLayout} />
          <View className="p-4 flex flex-col gap-3">
            <ProfileSection />
            <AddressSection />
          </View>
        </View>
        <View className="bg-base-bg-light flex-1 flex flex-col gap-3 px-4 py-2.5">
          <PartyMembershipSection />
          <FacebookPageSection />
          <FollowingSection />
          <ParticipationSection />
          {/* <ActivitySection /> */}
          <PartyInformationSection className="py-1" />
          <SettingSection />
        </View>
      </AnimatedScrollView>
    </TabScreenLayout>
  )
}

// Gesture handler's ScrollView, driven by a reanimated scroll handler.
const AnimatedScrollView = Animated.createAnimatedComponent(ScrollView)

const HeaderSection = (props: { onTitleLayout: (event: LayoutChangeEvent) => void }) => {
  return (
    <View className={cn('flex flex-col gap-1', tabTitleBlockClassName)}>
      <View className="flex flex-row gap-1 items-center" onLayout={props.onTitleLayout}>
        <Icon
          icon={CircleUserRoundIcon}
          size={32}
          className="text-base-primary-default"
          strokeWidth={2}
        />
        <H1 className="text-3xl leading-normal text-base-primary-default font-heading-semibold">
          โปรไฟล์
        </H1>
      </View>
      <Text className="text-base text-base-text-medium font-heading-regular">
        จัดการโปรไฟล์ของคุณ
      </Text>
    </View>
  )
}
const ProfileSection = () => {
  const router = useRouter()
  const profileQuery = reactQueryClient.useQuery('/profile/me', {})
  const Profile =
    profileQuery.isLoading || !profileQuery.data ? (
      <>
        <View className="rounded-full size-16 bg-base-bg-default" />
        <View className="flex flex-col gap-2 items-start">
          <View className="rounded-full h-6 mt-2 bg-base-bg-default w-[160px]" />
          <View className="rounded-full h-6 bg-base-bg-default w-[80px]" />
        </View>
      </>
    ) : (
      <>
        <Avatar className="size-16" alt={profileQuery.data.name}>
          <AvatarImage
            source={{
              uri: profileQuery.data.profileImage
                ? createImageUrl(profileQuery.data.profileImage, { width: 64, height: 64 })
                : undefined,
            }}
          />
          <AvatarPPLEFallback />
        </Avatar>
        <View className="flex flex-col gap-2 items-start flex-1">
          <Text className="text-base-text-high font-heading-semibold text-2xl line-clamp-1">
            {profileQuery.data.name}
          </Text>
          <View className="flex flex-row flex-wrap gap-1">
            <Badge>
              <Text>{getRoleName(profileQuery.data.roles, profileQuery.data.publicRole)}</Text>
            </Badge>
            <PartyMembershipBadge />
          </View>
        </View>
      </>
    )
  return (
    <View className="flex flex-row justify-between items-center">
      <View className="flex flex-row items-center gap-4 flex-1">{Profile}</View>
      <Button
        size="icon"
        variant="outline"
        className="border-base-outline-default"
        onPress={(e) => {
          router.push('/edit/edit-profile')
        }}
      >
        <Icon icon={PencilIcon} strokeWidth={1} size={20} />
      </Button>
    </View>
  )
}
/**
 * สมาชิกรายปี / สมาชิกตลอดชีพ, from PPLE ID. Shown whether or not the member
 * system mini app is configured: it only reads what PPLE ID already knows.
 */
const PartyMembershipBadge = () => {
  const membershipQuery = usePartyMembership()
  if (!membershipQuery.data) return null
  return (
    <Badge variant="outline" className="border-base-primary-default">
      <Text className="text-base-primary-default">
        {membershipTypeLabel(membershipQuery.data.type)}
      </Text>
    </Badge>
  )
}

type MemberMiniAppPage = 'register' | 'renew' | 'profile'

const MEMBER_MINI_APP_PATHS: Record<MemberMiniAppPage, string | undefined> = {
  register: environment.EXPO_PUBLIC_MEMBER_MINI_APP_REGISTER_PATH,
  renew: environment.EXPO_PUBLIC_MEMBER_MINI_APP_RENEW_PATH,
  profile: environment.EXPO_PUBLIC_MEMBER_MINI_APP_PROFILE_PATH,
}

/**
 * สถานะสมาชิกพรรค. The status comes from PPLE ID, so it shows whether or not the
 * member system mini app is out yet; the buttons that open the mini app only
 * show once EXPO_PUBLIC_MEMBER_MINI_APP_SLUG is set.
 */
const PartyMembershipSection = () => {
  const router = useRouter()
  const membershipQuery = usePartyMembership()
  const slug = environment.EXPO_PUBLIC_MEMBER_MINI_APP_SLUG
  const openMemberMiniApp = slug
    ? (page: MemberMiniAppPage) => {
        logMiniAppOpen(slug, 'profile_membership')
        router.push(miniAppRoute(slug, MEMBER_MINI_APP_PATHS[page]))
      }
    : undefined

  let body: React.ReactNode
  if (membershipQuery.isPending) {
    body = <View className="bg-base-bg-default h-10 rounded-lg w-full" />
  } else if (membershipQuery.isError) {
    body = (
      <View className="flex flex-col gap-3">
        <Text className="text-sm text-base-text-medium font-body-regular">
          ไม่สามารถตรวจสอบสถานะสมาชิกได้ในขณะนี้
        </Text>
        <Button variant="outline" onPress={() => membershipQuery.refetch()}>
          <Text>ลองอีกครั้ง</Text>
        </Button>
      </View>
    )
  } else if (!membershipQuery.data) {
    body = (
      <View className="flex flex-col gap-3">
        <Text className="text-sm text-base-text-medium font-body-regular">ไม่พบข้อมูลสมาชิก</Text>
        {openMemberMiniApp && (
          <Button onPress={() => openMemberMiniApp('register')}>
            <Text>สมัครสมาชิก</Text>
          </Button>
        )}
      </View>
    )
  } else {
    const membership = membershipQuery.data
    const overdue = isFeeOverdue(membership)
    body = (
      <View className="flex flex-col gap-3">
        <View className="flex flex-col gap-1">
          <MembershipRow label="สมาชิกเมื่อ" value={formatMembershipDate(membership.memberSince)} />
          <MembershipRow label="สถานะ" value={membershipTypeLabel(membership.type)} />
          {membership.feeDueDate && (
            <MembershipRow
              label="วันครบกำหนดชำระค่าบำรุง"
              value={formatMembershipDate(membership.feeDueDate)}
              valueClassName={overdue ? 'text-system-danger-default' : undefined}
            />
          )}
        </View>
        {openMemberMiniApp && overdue && (
          <Button onPress={() => openMemberMiniApp('renew')}>
            <Text>ชำระค่าบำรุงสมาชิกรายปี</Text>
          </Button>
        )}
        {openMemberMiniApp && (
          <Button variant="outline" onPress={() => openMemberMiniApp('profile')}>
            <Text>ดูข้อมูลสมาชิกพรรค</Text>
          </Button>
        )}
      </View>
    )
  }

  return (
    <View className="flex flex-col gap-3 border border-base-outline-default rounded-xl py-3 px-4 bg-base-bg-white">
      <View className="flex flex-row items-center pb-2.5 gap-2 border-b border-base-outline-default">
        <Icon icon={IdCardIcon} size={32} strokeWidth={1.5} className="text-base-primary-default" />
        <H2 className="text-xl text-base-text-high font-heading-semibold flex-1">
          สถานะสมาชิกพรรค
        </H2>
      </View>
      {body}
    </View>
  )
}

const MembershipRow = (props: { label: string; value: string; valueClassName?: string }) => (
  <View className="flex flex-row flex-wrap gap-1">
    <Text className="text-sm text-base-text-medium font-body-regular">{props.label} :</Text>
    <Text className={cn('text-sm text-base-text-high font-body-semibold', props.valueClassName)}>
      {props.value}
    </Text>
  </View>
)

export const AchievementSection = () => {
  return (
    <View className="rounded-xl border border-base-outline-default px-4 py-2 flex flex-col gap-2">
      <View className="flex flex-row gap-2 items-center">
        <Icon icon={TrophyIcon} className="text-base-primary-default" size={24} />
        <H2 className="text-sm text-base-text-high font-heading-semibold">ความสำเร็จของคุณ</H2>
      </View>
      <View className="flex flex-row gap-2 flex-wrap">
        {['Top Donate', 'ประชาชนยอดเยี่ยม', 'ผู้ออกความเห็น', 'นักวิจารณ์', 'Content Master'].map(
          (achievement) => (
            <Badge variant="outline" key={achievement} className="border-base-primary-default">
              <Text className="text-base-primary-default">{achievement}</Text>
            </Badge>
          )
        )}
      </View>
    </View>
  )
}

const AddressSection = () => {
  const profileQuery = reactQueryClient.useQuery('/profile/me', {})
  if (profileQuery.data && profileQuery.data.address === undefined) {
    return null
  }
  const Address =
    profileQuery.isLoading || profileQuery.data === undefined ? (
      <>
        <View className="rounded-full h-[18px] mt-2.5 w-[60px]" />
        <View className="rounded-full h-[14px] mt-1.5 w-[40px]" />
      </>
    ) : (
      <>
        <Text className="text-lg font-heading-bold text-base-primary-default">
          {profileQuery.data.address!.subDistrict}, {profileQuery.data.address!.district}
        </Text>
        <Text className="text-sm text-base-text-high font-heading-regular">
          {profileQuery.data.address!.province}
        </Text>
      </>
    )
  return (
    <View className="rounded-xl border border-base-outline-default px-4 py-2 flex flex-row gap-2">
      <View className="flex flex-row gap-2 items-center">
        <Icon icon={MapPinnedIcon} className="text-base-primary-default" size={24} />
        <H2 className="text-sm text-base-text-high font-heading-semibold">พื้นที่ของคุณ</H2>
      </View>
      <View className="flex flex-col flex-1 items-end">{Address}</View>
    </View>
  )
}

export const PointSection = () => {
  const profileQuery = reactQueryClient.useQuery('/profile/me', {})
  return (
    <View className="rounded-xl bg-base-primary-default p-2 flex flex-row justify-between items-center">
      <View className="flex flex-col">
        <View className="flex flex-row gap-1 items-center">
          <PPLEIcon width={16} height={16} color="white" />
          <H2 className="text-base-text-invert text-sm font-heading-bold">PPLE Points</H2>
        </View>
        <Text className="text-base-text-invert text-3xl font-heading-bold ios:pt-4 ios:-mb-1">
          {profileQuery.data ? profileQuery.data.point.toLocaleString() : ''}
        </Text>
      </View>
      {/* TODO: active style */}
      <Button
        variant="outline"
        className="bg-base-primary-default border-base-text-invert active:bg-base-primary-medium"
      >
        <Text className="text-base-text-invert group-active:text-base-text-invert">
          ดูประวัติคะแนน
        </Text>
      </Button>
    </View>
  )
}

const FacebookPageStatusBadge = (
  linkedPage: ExtractBodyResponse<ApplicationApiSchema, 'get', '/facebook/linked-page'>
) => {
  if (!linkedPage.linkedFacebookPage) return null

  switch (linkedPage.linkedFacebookPage.status) {
    case 'PENDING':
      return (
        <Badge>
          <Text>รอการอนุมัติ</Text>
        </Badge>
      )
    case 'APPROVED':
      return (
        <Badge variant="success">
          <Text>อนุมัติ</Text>
        </Badge>
      )
    case 'REJECTED':
      return (
        <Badge variant="destructive">
          <Text>ไม่อนุมัติ</Text>
        </Badge>
      )
    case 'SUSPENDED':
      return (
        <Badge variant="secondary">
          <Text>ถูกระงับ</Text>
        </Badge>
      )
    default:
      return null
  }
}

const FacebookPageSection = () => {
  const linkedPageQuery = reactQueryClient.useQuery('/facebook/linked-page', {})
  const facebookConfigQuery = useFacebookConfigQuery()

  // Whether this section belongs to the user is the backend's call, decided from
  // their SSO AD roles — the same check the `/facebook` routes make. Matching
  // roles here instead would read `/auth/me`, which carries the OIDC token's
  // roles rather than the AD ones the API actually gates on.
  if (!facebookConfigQuery.data?.canConnectPage) {
    return null
  }
  return (
    <View className="flex flex-col gap-3 border border-base-outline-default rounded-xl py-3 px-4 bg-base-bg-white">
      <View className="flex flex-row items-center pb-2.5 gap-2 border-b border-base-outline-default">
        <FacebookIcon size={32} />
        <H2 className="text-xl text-base-text-high font-heading-semibold flex-1">
          เพจ Facebook ที่ดูแล
        </H2>
        {linkedPageQuery.data?.linkedFacebookPage ? (
          <UnlinkFacebookPageDialog />
        ) : (
          <View className="h-9" />
        )}
      </View>
      {linkedPageQuery.status !== 'success' ? (
        <View className="bg-base-bg-default h-10 rounded-lg w-full" />
      ) : linkedPageQuery.data.linkedFacebookPage ? (
        <View className="flex flex-col gap-2">
          <View className="flex flex-row gap-3 items-center">
            <Avatar alt={linkedPageQuery.data.linkedFacebookPage.name} className="size-8">
              <AvatarImage
                source={{
                  uri: createImageUrl(linkedPageQuery.data.linkedFacebookPage.profilePictureUrl, {
                    width: 32,
                    height: 32,
                  }),
                }}
              />
              <AvatarFallback />
            </Avatar>
            <Text className="text-base-text-medium text-sm font-heading-semibold flex-1 line-clamp-2">
              {linkedPageQuery.data.linkedFacebookPage.name}
            </Text>
            <FacebookPageStatusBadge linkedFacebookPage={linkedPageQuery.data.linkedFacebookPage} />
          </View>
          {linkedPageQuery.data.linkedFacebookPage.status === 'REJECTED' && (
            <Text className="text-sm text-base-text-medium font-body-regular">
              สามารถลบเพจแล้วเชื่อมต่อใหม่ได้
            </Text>
          )}
        </View>
      ) : (
        <LinkFacebookPage />
      )}
    </View>
  )
}

function LinkFacebookPage() {
  const [permissionStatus, requestPermission] = useTrackingPermissions()
  const [permissionDialogOpen, setPermissionDialogOpen] = React.useState(false)
  const router = useRouter()
  const user = useAuthMe()

  const logitWithFacebookMutation = useMutation({
    mutationFn: () =>
      getFacebookPageAccessTokenWithTrace(getOrStartFacebookConnectAttempt('profile_button')),
    onSuccess: (facebookAccessToken) => {
      router.push(
        `/profile/facebook?facebookAccessToken=${encodeURIComponent(facebookAccessToken)}`
      )
    },
    onError: (error) => {
      const referenceCode = finishFacebookLoginAttempt(error)
      if (error instanceof FacebookLoginCancelledError) {
        toast({ type: 'info', text1: 'ยกเลิกการเชื่อมต่อ Facebook' })
        return
      }
      if (error instanceof FacebookMissingPermissionsError) {
        toast.error({
          text1: FACEBOOK_MISSING_PERMISSIONS_MESSAGE.text1,
          text2: [
            FACEBOOK_MISSING_PERMISSIONS_MESSAGE.text2,
            referenceCode && referenceCodeToastText(referenceCode),
          ]
            .filter(Boolean)
            .join(' · '),
        })
        return
      }
      console.error('Login Error: ', error)
      toast({
        type: 'error',
        text1: 'เชื่อมต่อ Facebook ไม่สำเร็จ',
        // The reference code first, so it survives the toast truncating the error
        text2: [
          referenceCode && referenceCodeToastText(referenceCode),
          describeFacebookError(error),
        ]
          .filter(Boolean)
          .join(' · '),
      })
    },
  })
  const [explainerOpen, setExplainerOpen] = React.useState(false)
  function proceedAfterExplainer() {
    setExplainerOpen(false)
    // Wait for the dialog to close: on iOS, starting Facebook login (or the
    // tracking dialog) while it animates out cancels the login.
    setTimeout(addFacebookPage, Platform.OS === 'ios' ? 1000 : 300)
  }
  function addFacebookPage() {
    if (user.data?.isSuspended) {
      return
    }
    if (Platform.OS !== 'ios') {
      logitWithFacebookMutation.mutate()
      return
    }
    if (permissionStatus === null) {
      return
    }
    const attempt = startFacebookConnectAttempt()
    if (permissionStatus.status !== PermissionStatus.GRANTED) {
      attempt.record('tracking_prompt', { status: permissionStatus.status })
      setPermissionDialogOpen(true)
      return
    }
    logitWithFacebookMutation.mutate()
  }
  /* This dialog should only open on iOS when permission is not granted */
  return (
    <>
      <FacebookConnectExplainerDialog
        open={explainerOpen}
        onOpenChange={setExplainerOpen}
        onContinue={proceedAfterExplainer}
      />
      <Dialog
        open={permissionDialogOpen}
        onOpenChange={(open) => {
          setPermissionDialogOpen(open)
          if (!open)
            finishActiveFacebookConnectAttempt('CANCELLED', { failedStep: 'tracking_prompt' })
        }}
      >
        <Button
          variant="secondary"
          disabled={
            permissionStatus === null ||
            logitWithFacebookMutation.isPending ||
            user.data?.isSuspended
          }
          onPress={() => setExplainerOpen(true)}
        >
          <Icon icon={PlusIcon} />
          <Text>เพิ่มเพจที่ดูแล</Text>
        </Button>
        <DialogContent className="gap-6">
          <DialogHeader className="gap-4">
            <Icon icon={TriangleAlertIcon} size={40} strokeWidth={1.5} />
            <DialogTitle>กรุณาอนุญาตการติดตาม</DialogTitle>
            <DialogDescription>
              {
                'เพื่อเชื่อมต่อข้อมูลเพจ Facebook\nกรุณาเปิดใช้งานการติดตามในการตั้งค่า\nความเป็นส่วนตัว'
              }
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="ghost"
              onPress={() => {
                setPermissionDialogOpen(false)
                finishActiveFacebookConnectAttempt('CANCELLED', { failedStep: 'tracking_prompt' })
              }}
            >
              <Text>ยกเลิก</Text>
            </Button>
            <Button
              onPress={async () => {
                if (permissionStatus === null) {
                  console.warn('permissionStatus is null')
                  return
                }
                if (!permissionStatus.granted) {
                  if (permissionStatus.canAskAgain) {
                    const { status } = await requestPermission()
                    getActiveFacebookConnectAttempt()?.record('tracking_prompt_result', { status })
                    if (status !== PermissionStatus.GRANTED) {
                      console.log('Permission not granted')
                      const referenceCode = finishActiveFacebookConnectAttempt('FAILED', {
                        failedStep: 'tracking_permission',
                        error: { code: status },
                      })
                      toast({
                        text1: 'Permission not granted',
                        text2: referenceCode ? referenceCodeToastText(referenceCode) : undefined,
                      })
                      return
                    }
                    setPermissionDialogOpen(false)
                    // add a delay to wait for dialog to close
                    // otherwise loginWithFacebook will be cancelled
                    setTimeout(() => logitWithFacebookMutation.mutate(), 1000)
                    return
                  }
                  finishActiveFacebookConnectAttempt('ABANDONED', { failedStep: 'opened_settings' })
                  Linking.openSettings()
                  return
                }
                setPermissionDialogOpen(false)
                setTimeout(() => logitWithFacebookMutation.mutate(), 1000)
              }}
            >
              <Text>ตกลง</Text>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

/**
 * Explains the Facebook page feature before the user leaves for Facebook
 * login, including what to pick in Facebook's dialog so the page passes the
 * permission check at link time.
 */
function FacebookConnectExplainerDialog(props: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onContinue: () => void
}) {
  const profileQuery = reactQueryClient.useQuery('/profile/me', {})
  const fullName = profileQuery.data?.name
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>เชื่อมต่อเพจ Facebook</DialogTitle>
          <DialogDescription className="text-left font-body-regular">
            {
              'เมื่อเชื่อมต่อเพจที่คุณดูแลและได้รับการอนุมัติจากทีมผู้ดูแลแล้ว โพสต์จากเพจของคุณจะแสดงบนฟีดของ PPLE Today โดยอัตโนมัติ'
            }
            {fullName ? (
              <>
                {' ภายใต้ชื่อ\n\n'}
                <Text className="font-body-bold">{fullName}</Text>
                {'\n'}
              </>
            ) : null}
          </DialogDescription>
          <DialogDescription className="text-left font-body-regular">
            {[
              'ก่อนดำเนินการต่อ กรุณาตรวจสอบว่า',
              '• คุณเป็นผู้มีสิทธิสูงสุดของเพจนั้น',
              '• ในหน้าต่าง Facebook ให้เลือกเพจที่ต้องการเชื่อมต่อ และอนุญาตสิทธิ์ทั้งหมดที่แอปฯขอ',
              '• หากเลือกเพจผิด หรือให้สิทธิ์ไม่ครบ สามารถกด "ยกเลิกการเชื่อมต่อ" แล้วเริ่มใหม่ได้',
            ].join('\n')}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary">
              <Text>ยกเลิก</Text>
            </Button>
          </DialogClose>
          <Button onPress={props.onContinue}>
            <Text>ดำเนินการต่อ</Text>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function UnlinkFacebookPageDialog() {
  const [unlinkDialogOpen, setUnlinkDialogOpen] = React.useState(false)
  const unlinkPageMutation = reactQueryClient.useMutation('delete', '/facebook/linked-page')
  const queryClient = useQueryClient()
  return (
    <Dialog open={unlinkDialogOpen} onOpenChange={setUnlinkDialogOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="size-9"
          aria-label="ลบเพจ"
          onPress={() => setUnlinkDialogOpen(true)}
        >
          <Icon icon={TrashIcon} className="size-5 text-system-danger-default" strokeWidth={1} />
        </Button>
      </DialogTrigger>
      <DialogContent>
        {/* TODO: content */}
        <DialogHeader>
          <DialogTitle>ยืนยันการลบเพจ</DialogTitle>
        </DialogHeader>
        <DialogDescription>คุณแน่ใจหรือว่าต้องการลบเพจ Facebook นี้?</DialogDescription>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary">
              <Text>ยกเลิก</Text>
            </Button>
          </DialogClose>
          <Button
            variant="destructive"
            disabled={unlinkPageMutation.isPending}
            onPress={() => {
              unlinkPageMutation.mutateAsync(
                {},
                {
                  onSuccess: () => {
                    queryClient.setQueryData(
                      reactQueryClient.getQueryKey('/facebook/linked-page'),
                      { linkedFacebookPage: null }
                    )
                    queryClient.invalidateQueries({
                      queryKey: reactQueryClient.getQueryKey('/facebook/linked-page'),
                    })
                    toast({ text1: 'ลบเพจ Facebook สำเร็จ' })
                    setUnlinkDialogOpen(false)
                  },
                  onError: (error) => {
                    toast({ text1: 'เกิดข้อผิดพลาดบางอย่าง' })
                    console.error('Error removing linked Facebook page', JSON.stringify(error))
                  },
                }
              )
            }}
          >
            <Text>ยืนยันการลบเพจ</Text>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

const FollowingSection = () => {
  const router = useRouter()
  const profileQuery = reactQueryClient.useQuery('/profile/me', {})
  return (
    <View className="flex flex-col gap-3 border border-base-outline-default rounded-xl py-3 px-4 bg-base-bg-white">
      <View className="flex flex-row items-center justify-between pb-2 border-b border-base-outline-default">
        <View className="flex flex-row gap-2 items-center">
          <Icon icon={HeartIcon} className="text-base-primary-default" size={32} />
          <H2 className="text-xl text-base-text-high font-heading-semibold">เนื้อหาที่ติดตาม</H2>
        </View>
        <Button
          variant="ghost"
          size="icon"
          className="size-9"
          onPress={() => {
            router.push('/follow')
          }}
        >
          <Icon icon={PencilIcon} strokeWidth={1} size={20} className="text-base-text-high" />
        </Button>
      </View>
      <View className="flex flex-row items-center justify-between px-1">
        <View className="flex flex-row gap-2 items-center">
          <Icon
            icon={MessageSquareHeartIcon}
            className="text-base-primary-default"
            size={24}
            strokeWidth={1}
          />
          <Text className="text-base text-base-text-high font-heading-semibold">หัวข้อ</Text>
        </View>
        <Text className="text-base text-base-text-high font-heading-regular">
          {profileQuery.isLoading || !profileQuery.data ? (
            <View className="rounded-full bg-base-bg-default mt-2 h-4" />
          ) : (
            <Text className="text-base text-base-primary-medium font-heading-semibold">
              {profileQuery.data.numberOfFollowingTopics}
            </Text>
          )}{' '}
          หัวข้อ
        </Text>
      </View>
      <View className="flex flex-row items-center justify-between px-1">
        <View className="flex flex-row gap-2 items-center">
          <Icon
            icon={CircleUserRoundIcon}
            className="text-base-primary-default"
            size={24}
            strokeWidth={1}
          />
          <Text className="text-base text-base-text-high font-heading-semibold">ผู้คน</Text>
        </View>
        <Text className="text-base text-base-text-high font-heading-regular">
          {profileQuery.isLoading || !profileQuery.data ? (
            <View className="rounded-full bg-base-bg-default mt-2 h-4" />
          ) : (
            <Text className="text-base text-base-primary-medium font-heading-semibold">
              {profileQuery.data.numberOfFollowing}
            </Text>
          )}{' '}
          คน
        </Text>
      </View>
    </View>
  )
}
const ParticipationSection = () => {
  const router = useRouter()
  const participationQuery = reactQueryClient.useQuery('/profile/participation/recent', {})
  if (
    participationQuery.isLoading ||
    !participationQuery.data ||
    participationQuery.data.length === 0
  ) {
    return null
  }

  return (
    <View className="flex flex-col border border-base-outline-default rounded-xl py-3 bg-base-bg-white gap-4">
      <View className="flex flex-row items-center justify-between mx-4">
        <View className="flex flex-row gap-2 items-center border-b border-base-outline-default flex-grow pt-0.5 pb-2.5">
          <Icon icon={HandIcon} className="text-base-primary-default" size={32} />
          <H2 className="text-xl text-base-text-high font-heading-semibold">การเข้าร่วมของฉัน</H2>
        </View>
      </View>
      {participationQuery.data.slice(0, 3).map((participation, index) => (
        <Participation key={index} participation={participation} />
      ))}
      {participationQuery.data.length > 0 && (
        <Button
          variant={'secondary'}
          onPress={() => router.navigate('/participation')}
          className="mx-4"
        >
          <Text>ดูเพิ่มเติม</Text>
        </Button>
      )}
    </View>
  )
}

export const Participation = ({
  participation,
}: {
  participation: GetUserRecentParticipationResponse[number]
}) => {
  const router = useRouter()
  switch (participation.type) {
    case 'POLL':
      return (
        <Pressable
          onPress={() => router.navigate(`/feed/${participation.feedItemId}`)}
          className="flex flex-row items-center justify-between px-4 h-[60px]"
        >
          <View className="flex flex-row gap-3 items-center flex-1">
            <Icon
              icon={MessageCircleQuestionIcon}
              className="text-base-primary-default"
              size={32}
              strokeWidth={2}
            />
            <View className="flex flex-col gap-1 flex-1 justify-between shrink-0 ">
              <Text className="text-sm text-base-text-high font-heading-medium line-clamp-2">
                {participation.title}
              </Text>
              <View className="flex flex-row items-center justify-between">
                <View className="flex flex-row items-center gap-0.5">
                  <Icon
                    icon={Clock3Icon}
                    size={12}
                    strokeWidth={2}
                    className="text-base-text-placeholder"
                  />
                  <Text className="text-xs text-base-text-placeholder font-heading-regular">
                    {formatDateInterval(participation.submittedAt.toString())}
                  </Text>
                </View>
                <PollStatusBadge isEnded={dayjs(participation.endAt).isBefore(dayjs())} />
              </View>
            </View>
          </View>
          <View className="p-2">
            <Icon
              icon={CircleArrowRightIcon}
              className="text-base-text-high"
              size={24}
              strokeWidth={1}
            />
          </View>
        </Pressable>
      )
    case 'ELECTION':
      return (
        <Pressable
          onPress={() => router.navigate(`/election/${participation.electionId}`)}
          className="flex flex-row items-center justify-between gap-1 mx-4 h-[60px]"
        >
          <View className="flex flex-row gap-3 items-center flex-1">
            <Icon icon={VoteIcon} className="text-base-primary-default" size={32} strokeWidth={2} />
            <View className="flex flex-col justify-between gap-1 flex-1 shrink-0">
              <Text className="text-sm text-base-text-high font-heading-medium line-clamp-2">
                {participation.name}
              </Text>
              <View className="flex flex-row items-center justify-between">
                <View className="flex flex-row items-center gap-0.5">
                  <Icon
                    icon={Clock3Icon}
                    size={12}
                    strokeWidth={2}
                    className="text-base-text-placeholder"
                  />
                  <Text className="text-xs text-base-text-placeholder font-heading-regular">
                    {formatDateInterval(participation.submittedAt.toString())}
                  </Text>
                </View>
                <ElectionStatusBadge status={participation.electionStatus} />
              </View>
            </View>
          </View>
          <View className="p-2">
            <Icon
              icon={CircleArrowRightIcon}
              className="text-base-text-high"
              size={24}
              strokeWidth={1}
            />
          </View>
        </Pressable>
      )
    default:
      return exhaustiveGuard(participation)
  }
}

export const ActivitySection = () => {
  return (
    <View className="flex flex-col gap-3 border border-base-outline-default rounded-xl py-3 px-4 bg-base-bg-white">
      <View className="flex flex-row items-center justify-between pb-2 border-b border-base-outline-default">
        <View className="flex flex-row gap-2 items-center">
          <Icon icon={TicketIcon} className="text-base-primary-default" size={32} />
          <H2 className="text-xl text-base-text-high font-heading-semibold">กิจกรรมของฉัน</H2>
        </View>
      </View>
      <View className="flex flex-row items-center gap-1">
        <View className="flex flex-row gap-3 items-center flex-1">
          {/* TODO: image */}
          <View className="rounded-lg size-12 bg-slate-500" />
          <View className="flex flex-col gap-1 flex-1">
            <Text className="text-sm text-base-text-high font-heading-semibold line-clamp-2">
              Knowledge Center ครั้งที่ 1 – “เอาชีวิตรอดอย่างโปร ปฐมพยาบาล
            </Text>
            <View className="flex flex-row gap-1 items-center">
              <Icon
                icon={CalendarIcon}
                className="text-base-primary-default"
                strokeWidth={1.5}
                size={12}
              />
              <Text className="text-xs text-base-primary-default font-heading-regular">
                อ, 20 พ.ค. - 22 พ.ค. 68
              </Text>
            </View>
          </View>
        </View>
        <Button variant="ghost" size="icon">
          <Icon
            icon={CircleArrowRightIcon}
            className="text-base-text-high"
            size={24}
            strokeWidth={1}
          />
        </Button>
      </View>
    </View>
  )
}
const SettingSection = () => {
  const discoveryQuery = useDiscoveryQuery()
  const session = useSession()
  const logoutMutation = useLogoutMutation()

  return (
    <View className="flex flex-col gap-2">
      <H2 className="text-base text-base-text-high font-heading-semibold">ตั้งค่า</H2>
      {/* <SettingItem>
        <Icon icon={BellIcon} className="text-base-primary-default" strokeWidth={1} size={24} />
        <Text className="text-base text-base-text-high font-heading-regular">การแจ้งเตือน</Text>
      </SettingItem> */}
      {/* TODO: dismiss button inside webview */}
      <SettingItem
        onPress={() =>
          WebBrowser.openBrowserAsync(environment.EXPO_PUBLIC_OIDC_BASE_URL + '/privacy-policy')
        }
      >
        <Icon
          icon={ScrollTextIcon}
          className="text-base-primary-default"
          strokeWidth={1}
          size={24}
        />
        <Text className="text-base text-base-text-high font-heading-regular">
          ข้อกำหนดและเงื่อนไข
        </Text>
      </SettingItem>
      <SettingItem
        onPress={() =>
          logoutMutation.mutate({ session: session!, discovery: discoveryQuery.data! })
        }
        disabled={!session || !discoveryQuery.data || logoutMutation.isPending}
      >
        <Icon
          icon={ArrowLeftToLineIcon}
          className="text-base-primary-default"
          strokeWidth={1}
          size={24}
        />
        <Text className="text-base text-base-text-high font-heading-regular">ออกจากระบบ</Text>
      </SettingItem>
      <Text className="text-center text-xs text-base-text-medium">v.{packageJson.version}</Text>
    </View>
  )
}

interface SettingItemProps extends PressableProps {
  children: React.ReactNode
}
const SettingItem = ({ children, ...props }: SettingItemProps) => {
  const opacity = useSharedValue(1)
  const onPressIn = () => {
    opacity.value = withTiming(0.5, { duration: 150 })
  }
  const onPressOut = () => {
    opacity.value = withTiming(1, { duration: 150 })
  }
  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }))
  return (
    <Pressable
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      {...props}
      className="disabled:opacity-50"
    >
      <Animated.View
        style={animatedStyle}
        className="flex flex-row gap-2 items-center px-4 py-3 rounded-2xl bg-base-bg-white border border-base-outline-default"
      >
        {children}
      </Animated.View>
    </Pressable>
  )
}
