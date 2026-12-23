import { Linking, Platform, Pressable, ScrollView, Share, View } from 'react-native'

import { Button } from '@pple-today/ui/button'
import { Icon } from '@pple-today/ui/icon'
import { cn } from '@pple-today/ui/lib/utils'
import { Skeleton } from '@pple-today/ui/skeleton'
import { Text } from '@pple-today/ui/text'
import { toast } from '@pple-today/ui/toast'
import { H1, H2 } from '@pple-today/ui/typography'
import { useLocalSearchParams, useRouter } from 'expo-router'
import {
  ArrowLeftIcon,
  CalendarIcon,
  ChevronRightIcon,
  ClipboardPenIcon,
  HeartIcon,
  LucideIcon,
  MapPinIcon,
  PhoneIcon,
  QrCodeIcon,
  Share2Icon,
  TriangleAlertIcon,
  UsersIcon,
} from 'lucide-react-native'

import type { ActivityEvent, GetActivityEventResponse } from '@api/backoffice/app'
import { ActivityGate } from '@app/components/activity/activity-gate'
import { addEventToCalendar, calendarAvailable } from '@app/components/activity/add-to-calendar'
import { EventLinkText } from '@app/components/activity/event-description'
import { EventHero, HeroButton } from '@app/components/activity/event-hero'
import { LoadError } from '@app/components/activity/load-error'
import { openEventLink } from '@app/components/activity/open-event-link'
import { useTabBarOverlap } from '@app/components/glass-tab-bar'
import { MiniAppSignInDialog } from '@app/components/mini-app/sign-in-dialog'
import { useSignInPrompt } from '@app/components/mini-app/use-sign-in-prompt'
import { SafeAreaLayout } from '@app/components/safe-area-layout'
import {
  useActivityEvent,
  useActivityOwner,
  useActivityRefreshOnFocus,
  useBangkokToday,
  useMyActivities,
  useSavedActivities,
} from '@app/libs/activity'
import { actPaths, actRoute, eventActionButton, todoTitle } from '@app/utils/activity'
import {
  eventDateLine,
  eventPlaceLine,
  eventSeatsLine,
  eventShareContent,
  isEventOver,
  OwnStatus,
  ownStatus,
  parseEventId,
  telUrl,
} from '@app/utils/activity-event'

const BUTTON_ICONS = { 'qr-code': QrCodeIcon, form: ClipboardPenIcon }

export default function EventPage() {
  return (
    <ActivityGate>
      <EventScreen />
    </ActivityGate>
  )
}

function EventScreen() {
  const router = useRouter()
  const eventId = parseEventId(useLocalSearchParams().eventId)
  const query = useActivityEvent(eventId ?? 0)
  // Coming back from Act shows what was done there.
  useActivityRefreshOnFocus(eventId ?? undefined)

  // Kept here, not in the page: signing in loads the page again under the dialog.
  const signedIn = useActivityOwner() !== null
  const signInPrompt = useSignInPrompt()
  const register = async (id: number) => {
    if (!signedIn && !(await signInPrompt.ask())) return
    router.push(actRoute(actPaths.join(id)))
  }

  const notFound = eventId === null || (query.error as { status?: number } | null)?.status === 404

  return (
    <SafeAreaLayout className="bg-base-bg-white">
      {notFound ? (
        <EventNotFound />
      ) : query.data ? (
        <EventDetail detail={query.data} onRegister={register} />
      ) : query.isError ? (
        <View className="flex-1 justify-center px-4">
          <LoadError onRetry={() => void query.refetch()} retrying={query.isFetching} />
          <BackOverHero />
        </View>
      ) : (
        <EventSkeleton />
      )}
      {signInPrompt.prompt && (
        <MiniAppSignInDialog appName="ระบบกิจกรรม" {...signInPrompt.prompt} />
      )}
    </SafeAreaLayout>
  )
}

function BackOverHero() {
  const router = useRouter()
  return (
    <HeroButton
      icon={ArrowLeftIcon}
      label="กลับ"
      className="left-3.5"
      onPress={() => (router.canGoBack() ? router.back() : router.navigate('/activity'))}
    />
  )
}

function EventNotFound() {
  const router = useRouter()
  return (
    <View className="flex-1 items-center justify-center gap-4 px-4">
      <Icon icon={TriangleAlertIcon} className="text-base-text-placeholder" size={60} />
      <H1 className="text-center text-2xl font-heading-semibold text-base-text-medium">
        ไม่พบกิจกรรมนี้
      </H1>
      <Button
        className="h-auto min-h-11"
        onPress={() => {
          if (router.canDismiss()) router.dismissAll()
          router.navigate('/activity')
        }}
      >
        <Text>ดูกิจกรรมอื่น</Text>
      </Button>
      <BackOverHero />
    </View>
  )
}

function EventSkeleton() {
  return (
    <View className="flex-1" accessibilityLabel="กำลังโหลดกิจกรรม">
      <Skeleton className="h-[270px] w-full rounded-none" />
      <View className="gap-3 p-4">
        <Skeleton className="h-3 w-40 rounded" />
        <Skeleton className="h-8 w-3/4 rounded" />
        <Skeleton className="h-10 w-full rounded-lg" />
        <Skeleton className="h-10 w-full rounded-lg" />
        <Skeleton className="h-24 w-full rounded-lg" />
      </View>
      <BackOverHero />
    </View>
  )
}

function EventDetail({
  detail,
  onRegister,
}: {
  detail: GetActivityEventResponse
  onRegister: (eventId: number) => Promise<void>
}) {
  const router = useRouter()
  const tabBarOverlap = useTabBarOverlap()
  const today = useBangkokToday()
  const mine = useMyActivities()
  const savedActivities = useSavedActivities()

  const { event, registration, contact, description, descriptionComplete } = detail
  const delegated = detail.action === 'delegated' || !!mine.data?.delegated
  const over = isEventOver(event, today)
  const button = eventActionButton(detail.action)
  const date = eventDateLine(event, today)
  const place = eventPlaceLine(event)
  const seats = over ? null : eventSeatsLine(event)
  const tag = [event.eventTypeLabel, event.organizerLabel].filter(Boolean).join(' · ')
  const missingAnswers =
    registration && registration.status !== 'unable' && !delegated && !over
      ? registration.missingAnswers
      : 0

  const onMainPress = () => {
    switch (button.intent) {
      case 'register':
        void onRegister(event.id)
        break
      case 'event_in_act':
        router.push(actRoute(actPaths.event(event.id)))
        break
      case 'ticket':
        router.push(`/event/${event.id}/ticket`)
        break
    }
  }

  return (
    <View className="flex-1">
      <View className="flex-1">
        <ScrollView contentInsetAdjustmentBehavior="never">
          <EventHero uri={event.coverUrl} />
          <View className="gap-3.5 p-4">
            <View>
              {!!tag && (
                <Text className="text-xs font-heading-semibold text-base-secondary-default">
                  {tag}
                </Text>
              )}
              <H1 className="text-2xl leading-9 font-heading-semibold text-base-text-high">
                {event.title}
              </H1>
            </View>

            {registration && <StatusNote status={ownStatus(registration)} delegated={delegated} />}
            {missingAnswers > 0 && (
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push(actRoute(actPaths.join(event.id)))}
                className="min-h-11 flex-row items-center gap-2 rounded-xl border border-system-warning-light bg-system-warning-extra-light px-3 py-2.5 active:opacity-70"
              >
                <Text className="flex-1 text-sm font-heading-semibold text-system-warning-dark">
                  {todoTitle({ kind: 'fill_form', count: missingAnswers })}
                </Text>
                <Icon icon={ChevronRightIcon} size={20} className="text-base-text-high" />
              </Pressable>
            )}

            <View className="gap-2.5">
              <InfoRow
                icon={CalendarIcon}
                title={date.title}
                subtitle={date.subtitle}
                action={
                  calendarAvailable && !over
                    ? { label: 'เพิ่มลงปฏิทิน', onPress: () => void addEventToCalendar(event) }
                    : undefined
                }
              />
              {place && (
                <InfoRow
                  icon={MapPinIcon}
                  title={place.title}
                  subtitle={place.subtitle}
                  action={
                    event.mapUrl
                      ? {
                          label: event.online ? 'เข้าร่วม' : 'แผนที่',
                          onPress: () => void openEventLink(event.mapUrl),
                        }
                      : undefined
                  }
                />
              )}
              {seats && <InfoRow icon={UsersIcon} title={seats.title} subtitle={seats.subtitle} />}
              {contact && <ContactRow contact={contact} />}
            </View>

            {(!!description || !descriptionComplete) && (
              <View className="gap-1">
                <H2 className="text-base font-heading-semibold text-base-text-high">รายละเอียด</H2>
                {!!description && (
                  <EventLinkText className="text-sm leading-6 font-body-regular text-base-text-high">
                    {description}
                  </EventLinkText>
                )}
                {!descriptionComplete && (
                  <Button
                    variant="outline-primary"
                    className="mt-2 h-auto min-h-11"
                    onPress={() => router.push(actRoute(actPaths.event(event.id)))}
                  >
                    <Text>ดูรายละเอียดทั้งหมด</Text>
                  </Button>
                )}
              </View>
            )}
          </View>
        </ScrollView>
        <BackOverHero />
        <HeroButton
          icon={Share2Icon}
          label="แชร์กิจกรรม"
          className="right-3.5"
          onPress={() => void shareEvent(event)}
        />
      </View>

      <View
        className="flex-row items-center gap-2.5 border-t border-base-outline-default bg-base-bg-white px-4"
        // The floating tab bar of iOS 26 covers the bottom, and leaves 8pt above
        // itself: match that at the top. Elsewhere it sits below.
        style={{ paddingTop: tabBarOverlap ? 8 : 12, paddingBottom: tabBarOverlap || 12 }}
      >
        {savedActivities.canSave && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="บันทึกกิจกรรม"
            accessibilityState={{ selected: detail.saved }}
            onPress={() => savedActivities.toggle(event, detail.saved)}
            className="size-12 items-center justify-center rounded-lg bg-base-bg-default active:opacity-60"
          >
            <Icon
              icon={HeartIcon}
              size={22}
              fill={detail.saved ? 'currentColor' : 'none'}
              className={detail.saved ? 'text-base-primary-default' : 'text-base-text-high'}
            />
          </Pressable>
        )}
        <Button
          className={cn(
            'h-auto min-h-12 flex-1 py-2',
            !button.enabled && 'bg-base-outline-default opacity-100'
          )}
          disabled={!button.enabled}
          onPress={onMainPress}
        >
          {button.icon && <Icon icon={BUTTON_ICONS[button.icon]} size={18} />}
          <Text className={cn('shrink text-center', !button.enabled && 'text-base-text-medium')}>
            {button.label}
          </Text>
        </Button>
      </View>
    </View>
  )
}

async function shareEvent(event: ActivityEvent) {
  try {
    await Share.share(eventShareContent(event, Platform.OS))
  } catch {
    toast.error({ text1: 'แชร์กิจกรรมไม่สำเร็จ' })
  }
}

const STATUS_CLASS_NAMES: Record<OwnStatus['tone'], [string, string]> = {
  success: ['bg-system-success-extra-light', 'text-system-success-dark'],
  warning: ['bg-system-warning-extra-light', 'text-system-warning-dark'],
  muted: ['bg-base-bg-default', 'text-base-text-medium'],
}

function StatusNote({ status, delegated }: { status: OwnStatus; delegated: boolean }) {
  const [background, text] = STATUS_CLASS_NAMES[status.tone]
  return (
    <View className={cn('rounded-xl px-3 py-2.5', background)}>
      <Text className={cn('text-sm font-heading-semibold', text)}>{status.label}</Text>
      {delegated && (
        <Text className="text-xs font-heading-regular text-base-text-medium">
          ของคนที่คุณปฏิบัติงานแทน
        </Text>
      )}
    </View>
  )
}

function InfoRow({
  icon,
  title,
  subtitle,
  action,
}: {
  icon: LucideIcon
  title: string
  subtitle?: string | null
  action?: { label: string; onPress: () => void }
}) {
  return (
    <View className="flex-row items-center gap-3">
      <Icon icon={icon} size={20} className="text-base-primary-default" />
      <View className="flex-1">
        <Text className="text-sm font-heading-semibold text-base-text-high">{title}</Text>
        {!!subtitle && (
          <EventLinkText className="text-xs font-heading-regular text-base-text-medium">
            {subtitle}
          </EventLinkText>
        )}
      </View>
      {action && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={action.label}
          onPress={action.onPress}
          className="-my-1.5 min-h-11 min-w-11 items-end justify-center active:opacity-60"
        >
          <Text className="text-sm font-heading-semibold text-base-primary-dark">
            {action.label}
          </Text>
        </Pressable>
      )}
    </View>
  )
}

function ContactRow({ contact }: { contact: NonNullable<GetActivityEventResponse['contact']> }) {
  const { name, phone, note } = contact
  if (!name && !phone && !note) return null
  const tel = phone ? telUrl(phone) : null
  return (
    <InfoRow
      icon={PhoneIcon}
      title={name || 'ติดต่อผู้จัดกิจกรรม'}
      subtitle={[phone, note].filter(Boolean).join('\n')}
      action={
        tel
          ? {
              label: 'โทร',
              onPress: () => {
                // The error would carry the number: keep it out of the log.
                Linking.openURL(tel).catch(() => toast.error({ text1: 'โทรออกไม่สำเร็จ' }))
              },
            }
          : undefined
      }
    />
  )
}
