import { Pressable, View } from 'react-native'

import { Button } from '@pple-today/ui/button'
import { Icon } from '@pple-today/ui/icon'
import { cn } from '@pple-today/ui/lib/utils'
import { Skeleton } from '@pple-today/ui/skeleton'
import { Text } from '@pple-today/ui/text'
import {
  ChevronRightIcon,
  LogInIcon,
  MapIcon,
  MapPinIcon,
  NavigationIcon,
  QrCodeIcon,
  VoteIcon,
} from 'lucide-react-native'

import type { ActivityRegistration } from '@api/backoffice/app'
import {
  formatBangkokTime,
  formatThaiDateShort,
  relativeDayLabel,
  TicketCardState,
} from '@app/utils/activity'

import { EventPoster } from './event-poster'

export interface TicketCardProps {
  /** `useActivityTickets().card` */
  state: TicketCardState | { kind: 'signedOut' }
  /** แสดงตั๋ว; hidden without it, or when there is no QR. */
  onShowTicket?: (registration: ActivityRegistration) => void
  /** แผนที่ / นำทาง; hidden without it, or when the event has no `mapUrl`. */
  onOpenMap?: (registration: ActivityRegistration) => void
  /** The card itself, and ดูกิจกรรม after check-in. */
  onPress?: (registration: ActivityRegistration) => void
  /** The "โหวตเปิดอยู่" row on the day; hidden without it. */
  onOpenVote?: (registration: ActivityRegistration) => void
  /** เข้าสู่ระบบ, signed out. */
  onSignIn?: () => void
  /** Only the one line when nothing is registered, as under กิจกรรมที่คุณดูแล. */
  compactEmpty?: boolean
  /** The colour behind the card, for the ticket's notches. */
  notchClassName?: string
  className?: string
}

/** The big card of กิจกรรมของฉัน, in every state of the design. */
export function TicketCard({ state, ...props }: TicketCardProps) {
  if (state.kind === 'signedOut') {
    return (
      <EmptyCard
        title="เข้าสู่ระบบเพื่อดูตั๋วของคุณ"
        description="ดูกิจกรรมที่เปิดรับได้โดยไม่ต้องเข้าสู่ระบบ"
        className={props.className}
      >
        {props.onSignIn && (
          <Button className="mt-2.5 h-auto min-h-11" onPress={props.onSignIn}>
            <Icon icon={LogInIcon} size={18} />
            <Text>เข้าสู่ระบบ</Text>
          </Button>
        )}
      </EmptyCard>
    )
  }
  if (state.kind === 'none') {
    return (
      <EmptyCard
        title="ยังไม่ได้ลงทะเบียนกิจกรรมใด"
        description={props.compactEmpty ? undefined : 'ลงทะเบียนแล้ว ตั๋วเข้ากิจกรรมจะขึ้นที่นี่'}
        className={cn(props.compactEmpty && 'py-3.5', props.className)}
      />
    )
  }
  return <RegistrationCard state={state} {...props} />
}

/** The dashed card for when there is nothing to show, or nobody signed in. */
export function EmptyCard({
  title,
  description,
  className,
  children,
}: {
  title: string
  description?: string
  className?: string
  children?: React.ReactNode
}) {
  return (
    <View
      className={cn(
        'flex flex-col items-center gap-1 rounded-2xl border border-dashed border-base-outline-medium bg-base-bg-white px-4 py-6',
        className
      )}
    >
      <Text className="text-center text-sm font-heading-semibold text-base-text-high">{title}</Text>
      {description && (
        <Text className="text-center text-xs font-heading-regular text-base-text-medium">
          {description}
        </Text>
      )}
      {children}
    </View>
  )
}

const PILL_TONES = {
  day: ['bg-primary-100', 'text-base-primary-dark'],
  live: ['bg-base-bg-white', 'text-base-primary-dark'],
  success: ['bg-system-success-light/60', 'text-system-success-dark'],
  warning: ['bg-system-warning-light/60', 'text-system-warning-dark'],
  neutral: ['bg-base-secondary-extra-light', 'text-base-secondary-default'],
}

export function Pill({ tone, label }: { tone: keyof typeof PILL_TONES; label: string }) {
  const [background, text] = PILL_TONES[tone]
  return (
    <View className={cn('self-start rounded-full px-2.5 py-px', background)}>
      <Text className={cn('text-xs font-heading-semibold', text)}>{label}</Text>
    </View>
  )
}

function RegistrationCard({
  state,
  onShowTicket,
  onOpenMap,
  onPress,
  onOpenVote,
  notchClassName = 'bg-base-bg-default',
  className,
}: Omit<TicketCardProps, 'state'> & {
  state: Exclude<TicketCardState, { kind: 'none' }>
}) {
  const { kind, registration, delegated } = state
  const { event, daysUntil } = registration
  // The solid orange card is for the person's own ticket, on the day.
  const live = kind === 'today' && !delegated
  const start = event.startTime ? `${event.startTime.slice(0, 5)} น.` : null

  const pills: { tone: keyof typeof PILL_TONES; label: string }[] = []
  if (delegated) pills.push({ tone: 'neutral', label: 'ตั๋วของคนที่คุณปฏิบัติงานแทน' })
  if (kind === 'waitlisted') {
    const position = registration.waitlistPosition
    pills.push({
      tone: 'warning',
      label: position === null ? 'รายชื่อสำรอง' : `รายชื่อสำรอง ลำดับที่ ${position}`,
    })
  } else if (kind === 'checkedIn') {
    const time = registration.checkedInAt && formatBangkokTime(registration.checkedInAt)
    pills.push({ tone: 'success', label: time ? `เช็คอินแล้ว ${time} น.` : 'เช็คอินแล้ว' })
  } else if (!delegated) {
    const day = relativeDayLabel(daysUntil)
    pills.push(
      live
        ? { tone: 'live', label: start ? `${day} · ${start}` : day }
        : { tone: 'day', label: day }
    )
  }

  let when: string | null = null
  if (kind === 'checkedIn') {
    when = event.endTime ? `วันนี้ · ถึง ${event.endTime.slice(0, 5)} น.` : 'วันนี้'
  } else if (!live) {
    const date = kind === 'today' ? 'วันนี้' : formatThaiDateShort(event.startDate, event.endDate)
    when = start ? `${date} · ${start}` : date
  }

  const showsPlace = !delegated && (kind === 'today' || kind === 'upcoming')
  const place = showsPlace ? (event.place ?? event.province) : null

  const canShow = (kind === 'today' || kind === 'upcoming') && !!registration.ticket
  const showButton = canShow && !!onShowTicket
  const mapButton =
    (kind === 'today' || kind === 'upcoming') && !delegated && !!event.mapUrl && !!onOpenMap
  const votes = state.kind === 'today' && live ? state.openVotes : 0

  return (
    <View
      className={cn(
        'overflow-hidden rounded-2xl border',
        live
          ? 'border-base-primary-default bg-base-primary-default'
          : 'border-base-outline-default bg-base-bg-white',
        className
      )}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={[...pills.map((pill) => pill.label), event.title, when, place]
          .filter(Boolean)
          .join(', ')}
        disabled={!onPress}
        onPress={() => onPress?.(registration)}
        className="flex flex-row items-start gap-3 p-3 active:opacity-70"
      >
        <EventPoster uri={event.coverUrl} />
        <View className="flex flex-1 flex-col items-start gap-1">
          {pills.map((pill) => (
            <Pill key={pill.label} {...pill} />
          ))}
          <Text
            numberOfLines={2}
            className={cn(
              'text-[15px] leading-6 font-heading-semibold',
              live ? 'text-base-text-invert' : 'text-base-text-high'
            )}
          >
            {event.title}
          </Text>
          {when && (
            <Text className="text-xs font-heading-semibold text-base-primary-dark">{when}</Text>
          )}
          {place && (
            <View className="flex flex-row items-center gap-1">
              <Icon
                icon={MapPinIcon}
                size={12}
                className={live ? 'text-base-text-invert' : 'text-base-text-medium'}
              />
              <Text
                numberOfLines={1}
                className={cn(
                  'flex-1 text-xs font-heading-regular',
                  live ? 'text-base-text-invert' : 'text-base-text-medium'
                )}
              >
                {place}
              </Text>
            </View>
          )}
        </View>
      </Pressable>

      {kind === 'waitlisted' && !delegated && (
        <View className="border-t border-base-outline-default px-3.5 py-2.5">
          <Text className="text-sm font-heading-medium text-system-warning-dark">
            แจ้งเตือนทันทีที่ได้ที่นั่ง
          </Text>
        </View>
      )}

      {(showButton || mapButton) && (
        <>
          <Perforation live={live} notchClassName={notchClassName} />
          <View className="flex flex-row gap-2 p-3">
            {showButton && (
              <Button
                className={cn(
                  'h-auto min-h-11 flex-1',
                  live && 'bg-base-bg-white active:bg-base-primary-extra-light'
                )}
                onPress={() => onShowTicket(registration)}
              >
                <Icon
                  icon={QrCodeIcon}
                  size={18}
                  className={cn(live && 'text-base-primary-dark')}
                />
                <Text className={cn(live && 'text-base-primary-dark')}>แสดงตั๋ว</Text>
              </Button>
            )}
            {mapButton && (
              <Button
                variant="secondary"
                className={cn(
                  'h-auto min-h-11 px-3',
                  !showButton && 'flex-1',
                  live && 'border border-base-bg-white bg-transparent active:bg-base-primary-medium'
                )}
                onPress={() => onOpenMap(registration)}
              >
                <Icon
                  icon={kind === 'today' ? NavigationIcon : MapIcon}
                  size={18}
                  className={cn(live && 'text-base-text-invert')}
                />
                <Text className={cn(live && 'text-base-text-invert')}>
                  {kind === 'today' ? 'นำทาง' : 'แผนที่'}
                </Text>
              </Button>
            )}
          </View>
        </>
      )}

      {kind === 'checkedIn' && onPress && (
        <>
          <Perforation live={false} notchClassName={notchClassName} />
          <View className="p-3">
            <Button
              variant="secondary"
              className="h-auto min-h-11"
              onPress={() => onPress(registration)}
            >
              <Text>ดูกิจกรรม</Text>
            </Button>
          </View>
        </>
      )}

      {votes > 0 && onOpenVote && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`โหวตเปิดอยู่ ${votes} เรื่อง`}
          onPress={() => onOpenVote(registration)}
          className="flex min-h-11 flex-row items-center gap-2 bg-base-primary-dark px-3.5 py-2.5 active:opacity-80"
        >
          <Icon icon={VoteIcon} size={18} className="text-base-text-invert" />
          <Text className="flex-1 text-sm font-heading-semibold text-base-text-invert">
            โหวตเปิดอยู่ {votes} เรื่อง
          </Text>
          <Icon icon={ChevronRightIcon} size={18} className="text-base-text-invert" />
        </Pressable>
      )}
    </View>
  )
}

/** The dashed tear line, with a notch cut into each side. */
function Perforation({ live, notchClassName }: { live: boolean; notchClassName: string }) {
  const notch = cn(
    'absolute -top-[7px] size-4 rounded-full',
    !live && 'border border-base-outline-default',
    notchClassName
  )
  return (
    <View>
      {/* A dashed line on one side only does not draw on iOS: clip a dashed box. */}
      <View className="h-0.5 overflow-hidden">
        <View
          className={cn(
            'h-1.5 border-2 border-dashed',
            live ? 'border-white/55' : 'border-base-outline-default'
          )}
        />
      </View>
      <View className={cn(notch, '-left-[9px]')} />
      <View className={cn(notch, '-right-[9px]')} />
    </View>
  )
}

export function TicketCardSkeleton({ className }: { className?: string }) {
  return (
    <View
      className={cn('rounded-2xl border border-base-outline-default bg-base-bg-white', className)}
    >
      <View className="flex flex-row gap-3 p-3">
        <Skeleton className="h-[90px] w-[72px] rounded-[10px]" />
        <View className="flex flex-1 flex-col gap-2 py-1">
          <Skeleton className="h-4 w-16 rounded-full" />
          <Skeleton className="h-4 w-full rounded" />
          <Skeleton className="h-4 w-2/3 rounded" />
          <Skeleton className="h-3 w-24 rounded" />
        </View>
      </View>
      <View className="border-t border-base-outline-default p-3">
        <Skeleton className="h-11 w-full rounded-lg" />
      </View>
    </View>
  )
}
