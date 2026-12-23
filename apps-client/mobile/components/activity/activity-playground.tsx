import { useState } from 'react'
import { View } from 'react-native'

import { Text } from '@pple-today/ui/text'
import { toast } from '@pple-today/ui/toast'
import { H2 } from '@pple-today/ui/typography'
import { CalendarHeartIcon, TicketIcon } from 'lucide-react-native'

import type { ActivityEvent, ActivityRegistration, ActivityTodo } from '@api/backoffice/app'
import { bangkokToday, TicketCardState } from '@app/utils/activity'

import { EventRow, EventRowSkeleton } from './event-row'
import { LoadError } from './load-error'
import { SectionHeading } from './section-heading'
import { TicketCard, TicketCardProps, TicketCardSkeleton } from './ticket-card'
import { TodoRow } from './todo-row'

const today = bangkokToday()

const event: ActivityEvent = {
  id: 1,
  title: 'SUP & SAVE @ท่าคา พาย SUP เก็บขยะ เที่ยวตลาดน้ำ',
  startDate: today,
  endDate: today,
  startTime: '08:00',
  endTime: '14:00',
  online: false,
  province: 'สมุทรสงคราม',
  place: 'วัดเทพประสิทธิ์คณาวาส',
  mapUrl: 'https://maps.google.com',
  coverUrl: 'https://picsum.photos/seed/act/400/600',
  url: 'https://act.ppleth.ai',
  eventType: null,
  eventTypeLabel: null,
  organizerLabel: null,
  membersOnly: false,
  guestListOnly: false,
  registrationOpen: true,
  capacity: 80,
  seatsLeft: 12,
  waitlistOpen: false,
}

const registration: ActivityRegistration = {
  event,
  daysUntil: 0,
  status: 'registered',
  waitlistPosition: null,
  ticket: { id: 300412, qrText: 'demo' },
  checkedInAt: null,
  missingAnswers: 0,
}

const later: ActivityRegistration = { ...registration, daysUntil: 1 }

const ticketStates: [string, TicketCardState | { kind: 'signedOut' }][] = [
  ['Upcoming', { kind: 'upcoming', registration: later, delegated: false }],
  ['Event day, vote open', { kind: 'today', registration, openVotes: 1, delegated: false }],
  [
    'Checked in',
    {
      kind: 'checkedIn',
      registration: { ...registration, checkedInAt: `${today}T01:12:00.000Z` },
      delegated: false,
    },
  ],
  [
    'Waiting list',
    {
      kind: 'waitlisted',
      registration: { ...later, status: 'waitlisted', waitlistPosition: 3, ticket: null },
      delegated: false,
    },
  ],
  ['Acting for someone else', { kind: 'upcoming', registration: later, delegated: true }],
  ['Nothing registered', { kind: 'none', delegated: false }],
  ['Signed out', { kind: 'signedOut' }],
]

const rows: [string, Partial<ActivityEvent>, ActivityRegistration['status'] | null][] = [
  ['Registered', {}, 'registered'],
  ['On the waiting list', {}, 'waitlisted'],
  ['Said unable', {}, 'unable'],
  ['Members only', { membersOnly: true }, null],
  ['Invited only', { guestListOnly: true }, null],
  ['Seats left', {}, null],
  ['Full, waiting list open', { seatsLeft: 0, waitlistOpen: true }, null],
  ['Full', { seatsLeft: 0 }, null],
  ['Closed', { registrationOpen: false }, null],
  ['Open, no limit, no cover', { seatsLeft: null, capacity: null, coverUrl: null }, null],
]

const todos: ActivityTodo[] = [
  { kind: 'fill_form', eventId: 1, eventTitle: event.title, count: 2 },
  { kind: 'vote', eventId: 1, eventTitle: event.title, count: 1 },
]

const say = (text1: string) => () => toast({ text1 })

const ticketCallbacks: Omit<TicketCardProps, 'state'> = {
  onShowTicket: say('แสดงตั๋ว'),
  onOpenMap: say('แผนที่'),
  onPress: say('ดูกิจกรรม'),
  onOpenVote: say('โหวต'),
  onSignIn: say('เข้าสู่ระบบ'),
}

/** Every กิจกรรม component in every state, on sample data. */
export function ActivityPlayground() {
  const [saved, setSaved] = useState(false)
  return (
    <View className="-mx-4 flex flex-col gap-3 bg-base-bg-default p-4">
      <H2 className="font-inter-bold">Activity</H2>
      <SectionHeading
        icon={TicketIcon}
        title="กิจกรรมของฉัน"
        linkLabel="ทั้งหมด 2"
        onPressLink={say('ทั้งหมด')}
      />
      {ticketStates.map(([name, state]) => (
        <View key={name} className="flex flex-col gap-1">
          <Text className="text-xs">{name}</Text>
          <TicketCard state={state} {...ticketCallbacks} />
        </View>
      ))}
      <TicketCard state={{ kind: 'none', delegated: false }} compactEmpty />
      <TicketCardSkeleton />
      {todos.map((todo) => (
        <TodoRow key={todo.kind} todo={todo} event={event} onPress={say(todo.kind)} />
      ))}
      <SectionHeading icon={CalendarHeartIcon} title="กิจกรรมที่เปิดรับ" />
      {rows.map(([name, changes, status], index) => (
        <View key={name} className="flex flex-col gap-1">
          <Text className="text-xs">{name}</Text>
          <EventRow
            event={{ ...event, ...changes }}
            registration={status && { status }}
            showDate={index % 2 === 0}
            onPress={say(name)}
            saved={saved}
            onToggleSaved={() => setSaved((value) => !value)}
          />
        </View>
      ))}
      <Text className="text-xs">No heart (signed out or delegated)</Text>
      <EventRow event={event} onPress={say('no heart')} />
      <EventRowSkeleton />
      <LoadError onRetry={say('ลองใหม่')} />
    </View>
  )
}
