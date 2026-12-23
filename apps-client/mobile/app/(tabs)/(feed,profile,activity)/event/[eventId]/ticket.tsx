import { useEffect } from 'react'
import { AppState, Pressable, ScrollView, useWindowDimensions, View } from 'react-native'

import { Button } from '@pple-today/ui/button'
import { Icon } from '@pple-today/ui/icon'
import { cn } from '@pple-today/ui/lib/utils'
import { Text } from '@pple-today/ui/text'
import { H1, H2 } from '@pple-today/ui/typography'
import { useQueryClient } from '@tanstack/react-query'
import { useLocalSearchParams, useRouter } from 'expo-router'
import {
  CalendarIcon,
  CalendarPlusIcon,
  LucideIcon,
  MapIcon,
  MapPinIcon,
  PencilLineIcon,
  XIcon,
} from 'lucide-react-native'

import type { ActivityRegistration } from '@api/backoffice/app'
import { ActivityGate } from '@app/components/activity/activity-gate'
import { addEventToCalendar, calendarAvailable } from '@app/components/activity/add-to-calendar'
import { EventLinkText } from '@app/components/activity/event-description'
import { LoadError } from '@app/components/activity/load-error'
import { openEventLink } from '@app/components/activity/open-event-link'
import { TicketCard } from '@app/components/activity/ticket-card'
import { TicketQrCode } from '@app/components/activity/ticket-qr-code'
import { useTicketBrightness } from '@app/components/activity/use-ticket-brightness'
import { useTabBarOverlap } from '@app/components/glass-tab-bar'
import { MiniAppSignInDialog } from '@app/components/mini-app/sign-in-dialog'
import { useSignInPrompt } from '@app/components/mini-app/use-sign-in-prompt'
import { Spinner } from '@app/components/spinner'
import { useLightStatusBar } from '@app/context/status-bar'
import {
  activityKeys,
  useActivityEvent,
  useActivityOwner,
  useActivityRefreshOnFocus,
  useActivityTickets,
  useBangkokToday,
  useMyActivities,
} from '@app/libs/activity'
import { actPaths, actRoute } from '@app/utils/activity'
import {
  eventPlaceLine,
  isEventOver,
  noTicketMessage,
  parseEventId,
  ticketDateLine,
  TicketPill,
  ticketPill,
  TicketScreenState,
  ticketScreenState,
} from '@app/utils/activity-event'

export default function TicketPage() {
  return (
    <ActivityGate>
      <TicketScreen />
    </ActivityGate>
  )
}

function TicketScreen() {
  useLightStatusBar()
  const router = useRouter()
  const queryClient = useQueryClient()
  const tabBarOverlap = useTabBarOverlap()
  const eventId = parseEventId(useLocalSearchParams().eventId)
  const signedIn = useActivityOwner() !== null
  const signInPrompt = useSignInPrompt()
  const tickets = useActivityTickets()
  const mine = useMyActivities()
  const detail = useActivityEvent(eventId ?? 0)
  useActivityRefreshOnFocus(eventId ?? undefined)

  // `/me` is asked again on return to the foreground by itself; a ticket only
  // the event page knows needs its own, to show a check-in at the door.
  useEffect(() => {
    if (eventId === null) return
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') return
      void queryClient.invalidateQueries({ queryKey: activityKeys.eventAll(eventId) })
    })
    return () => subscription.remove()
  }, [queryClient, eventId])

  const state: TicketScreenState | null =
    eventId === null
      ? null
      : ticketScreenState({
          eventId,
          signedIn,
          tickets,
          mine: mine.data ? 'answered' : mine.isError ? 'failed' : 'pending',
          detail: { pending: detail.isPending, data: detail.data },
        })
  const delegated = !!mine.data?.delegated || detail.data?.action === 'delegated'
  useTicketBrightness(state?.kind === 'ticket')

  const close = () => {
    if (router.canGoBack()) router.back()
    else router.dismissTo(eventId === null ? '/activity' : `/event/${eventId}`)
  }

  return (
    <View className="flex-1 bg-base-primary-default pt-safe">
      <View className="flex-row items-center gap-2 px-4 py-2">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="ปิด"
          onPress={close}
          className="size-11 items-center justify-center rounded-full bg-white/95 active:opacity-70"
        >
          <Icon icon={XIcon} size={22} className="text-base-primary-default" />
        </Pressable>
        <H1 className="flex-1 text-center text-lg font-heading-semibold text-base-text-invert">
          ตั๋วเข้ากิจกรรม
        </H1>
        <View className="size-11" />
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: tabBarOverlap + 24 }}>
        {state === null ? (
          <Notice title="ไม่พบกิจกรรมนี้" actionLabel="ปิด" onAction={close} />
        ) : state.kind === 'signedOut' ? (
          <TicketCard
            state={{ kind: 'signedOut' }}
            className="mx-5 mt-1.5"
            onSignIn={() => void signInPrompt.ask()}
          />
        ) : state.kind === 'loading' ? (
          <View
            accessibilityLabel="กำลังโหลดตั๋ว"
            className="mx-5 mt-1.5 items-center rounded-[22px] bg-base-bg-white py-24"
          >
            <Spinner />
          </View>
        ) : state.kind === 'error' ? (
          <LoadError
            className="mx-5 mt-1.5"
            message="โหลดตั๋วไม่สำเร็จ"
            retrying={mine.isFetching || detail.isFetching}
            onRetry={() => {
              tickets.refetch()
              void detail.refetch()
            }}
          />
        ) : state.kind === 'noTicket' ? (
          <Notice
            {...noTicketMessage(state.registration)}
            note={delegated ? 'ของคนที่คุณปฏิบัติงานแทน' : undefined}
            actionLabel="กลับไปที่กิจกรรม"
            onAction={() => router.dismissTo(`/event/${eventId!}`)}
          />
        ) : (
          <Ticket
            registration={state.registration}
            fromPhone={state.fromPhone}
            delegated={delegated}
          />
        )}
      </ScrollView>

      {signInPrompt.prompt && (
        <MiniAppSignInDialog appName="ระบบกิจกรรม" {...signInPrompt.prompt} />
      )}
    </View>
  )
}

function Notice({
  title,
  description,
  note,
  actionLabel,
  onAction,
}: {
  title: string
  description?: string
  note?: string
  actionLabel: string
  onAction: () => void
}) {
  return (
    <View className="mx-5 mt-1.5 items-center gap-1 rounded-[22px] bg-base-bg-white px-5 py-8">
      <H2 className="text-center text-base font-heading-semibold text-base-text-high">{title}</H2>
      {description && (
        <Text className="text-center text-sm font-heading-regular text-base-text-medium">
          {description}
        </Text>
      )}
      {note && (
        <Text className="text-center text-xs font-heading-semibold text-base-secondary-default">
          {note}
        </Text>
      )}
      <Button className="mt-4 h-auto min-h-11" onPress={onAction}>
        <Text>{actionLabel}</Text>
      </Button>
    </View>
  )
}

const PILL_CLASS_NAMES: Record<TicketPill['tone'], [string, string]> = {
  day: ['bg-primary-100', 'text-base-primary-dark'],
  success: ['bg-system-success-light/60', 'text-system-success-dark'],
  neutral: ['bg-base-secondary-extra-light', 'text-base-secondary-default'],
}

function Pill({ tone, label }: TicketPill) {
  const [background, text] = PILL_CLASS_NAMES[tone]
  return (
    <View className={cn('self-start rounded-full px-2.5 py-px', background)}>
      <Text className={cn('text-xs font-heading-semibold', text)}>{label}</Text>
    </View>
  )
}

function Ticket({
  registration,
  fromPhone,
  delegated,
}: {
  registration: ActivityRegistration & { ticket: NonNullable<ActivityRegistration['ticket']> }
  fromPhone: boolean
  delegated: boolean
}) {
  const router = useRouter()
  const { width } = useWindowDimensions()
  const today = useBangkokToday()
  const { event, ticket } = registration
  const over = isEventOver(event, today)
  const place = eventPlaceLine(event)
  // Editing and ไปไม่ได้ both happen on Act's form. A delegate can only look.
  const openForm = () => router.push(actRoute(actPaths.join(event.id)))
  const canEdit = !delegated && !over

  return (
    <>
      <View className="mx-5 mt-1.5 rounded-[22px] bg-base-bg-white">
        <View className="items-center px-4 pb-4 pt-3">
          {/* The card's margins and padding, and no wider than a phone needs. */}
          <TicketQrCode value={ticket.qrText} maxSize={Math.min(width - 72, 300)} />
          <Text className="text-center text-base font-heading-semibold text-base-text-high">
            ตั๋วเลขที่ {ticket.id}
          </Text>
          <Text className="text-center text-xs font-heading-regular text-base-text-medium">
            แสดง QR นี้ที่จุดเช็คอิน
          </Text>
          {fromPhone && (
            <Text className="pt-1 text-center text-xs font-heading-semibold text-base-secondary-default">
              สำเนาที่เก็บไว้ในเครื่องนี้
            </Text>
          )}
        </View>

        <Perforation />

        <View className="items-start gap-1 px-5 pb-5 pt-4">
          {delegated && <Pill tone="neutral" label="ตั๋วของคนที่คุณปฏิบัติงานแทน" />}
          <Pill {...ticketPill(registration, today)} />
          <H2 className="text-lg leading-7 font-heading-semibold text-base-text-high">
            {event.title}
          </H2>
          <View className="flex-row items-start gap-1.5">
            <Icon icon={CalendarIcon} size={16} className="mt-0.5 text-base-text-high" />
            <Text className="flex-1 text-sm font-heading-regular text-base-text-high">
              {ticketDateLine(event)}
            </Text>
          </View>
          {place && (
            <View className="flex-row items-start gap-1.5">
              <Icon icon={MapPinIcon} size={16} className="mt-0.5 text-base-text-high" />
              <View className="flex-1">
                <Text className="text-sm font-heading-regular text-base-text-high">
                  {place.title}
                </Text>
                {event.online && !!place.subtitle && (
                  <EventLinkText className="text-sm font-heading-regular text-base-text-high">
                    {place.subtitle}
                  </EventLinkText>
                )}
              </View>
            </View>
          )}
        </View>
      </View>

      <View className="mx-5 mt-3.5 flex-row gap-2.5">
        {event.mapUrl && (
          <QuickAction
            icon={MapIcon}
            label={event.online ? 'เข้าร่วม' : 'แผนที่'}
            onPress={() => void openEventLink(event.mapUrl)}
          />
        )}
        {calendarAvailable && !over && (
          <QuickAction
            icon={CalendarPlusIcon}
            label="ปฏิทิน"
            onPress={() => void addEventToCalendar(event)}
          />
        )}
        {canEdit && <QuickAction icon={PencilLineIcon} label="แก้ข้อมูล" onPress={openForm} />}
      </View>

      {canEdit && !registration.checkedInAt && (
        <Pressable
          accessibilityRole="button"
          onPress={openForm}
          className="mt-2 min-h-11 items-center justify-center self-center px-4 active:opacity-70"
        >
          <Text className="text-[15px] font-heading-semibold text-base-text-invert">
            ไปไม่ได้แล้ว
          </Text>
        </Pressable>
      )}
    </>
  )
}

/** The dashed tear line, with a notch of the background cut into each side. */
function Perforation() {
  return (
    <View>
      {/* A dashed line on one side only does not draw on iOS: clip a dashed box. */}
      <View className="mx-[18px] h-0.5 overflow-hidden">
        <View className="h-1.5 border-2 border-dashed border-base-outline-medium" />
      </View>
      <View className="absolute -left-3 -top-[11px] size-6 rounded-full bg-base-primary-default" />
      <View className="absolute -right-3 -top-[11px] size-6 rounded-full bg-base-primary-default" />
    </View>
  )
}

function QuickAction({
  icon,
  label,
  onPress,
}: {
  icon: LucideIcon
  label: string
  onPress: () => void
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="min-h-16 flex-1 items-center justify-center gap-1 rounded-[14px] bg-white/95 px-1 py-2.5 active:opacity-70"
    >
      <Icon icon={icon} size={22} className="text-base-text-high" />
      <Text className="text-center text-[13px] font-heading-medium text-base-text-high">
        {label}
      </Text>
    </Pressable>
  )
}
