import { useState } from 'react'
import { ScrollView, View } from 'react-native'

import { Button } from '@pple-today/ui/button'
import { Text } from '@pple-today/ui/text'
import { CalendarHeartIcon } from 'lucide-react-native'

import {
  useActivityEvents,
  useActivityFilters,
  useActivityOwner,
  useBangkokToday,
  useMyActivities,
  useSavedActivities,
} from '@app/libs/activity'
import { notOver, openingScope, openRows, scopeChips } from '@app/utils/activity-screens'

import { EventRow, EventRowSkeleton } from './event-row'
import { FilterChip } from './filter-chip'
import { LoadError } from './load-error'
import { SectionHeading } from './section-heading'
import { useActivityLinks } from './use-activity-links'

// More than the three shown, so there are others when the person has some already.
const PAGE = 20

/**
 * กิจกรรมที่เปิดรับ. Give it a `key` per person: the scope it opens on is decided
 * once, and a chip the person taps stays.
 */
export function OpenEventsSection() {
  const links = useActivityLinks()
  const signedIn = useActivityOwner() !== null
  const mine = useMyActivities()
  const saved = useSavedActivities()
  const filters = useActivityFilters()
  const today = useBangkokToday()

  const myProvince = mine.data?.province ?? null
  const provinceQuery = useActivityEvents(
    { province: myProvince ?? undefined, openOnly: true, limit: PAGE },
    { enabled: myProvince !== null }
  )

  // `null` is ทั่วประเทศ, `undefined` not decided yet.
  const [scope, setScope] = useState<string | null | undefined>(undefined)
  const opening = openingScope({
    signedIn,
    mine: mine.data,
    mineFailed: mine.isError,
    provinceEvents: provinceQuery.isPlaceholderData ? undefined : provinceQuery.data?.events,
    provinceFailed: provinceQuery.isError,
  })
  if (scope === undefined && opening !== undefined) setScope(opening)
  const shown = scope === undefined ? opening : scope

  const events = useActivityEvents(
    { province: shown ?? undefined, openOnly: true, limit: PAGE },
    { enabled: shown !== undefined }
  )

  const registered = mine.data?.registered ?? []
  const rows =
    shown === undefined || events.isPlaceholderData || !events.data
      ? null
      : openRows(notOver(events.data.events, today), registered)

  const chips = scopeChips(filters.data, myProvince)
  const count = !filters.data
    ? null
    : shown
      ? (filters.data.provinces.find((entry) => entry.name === shown)?.count ?? 0)
      : filters.data.total
  // Nothing to show for the chosen scope: the button leads to everything.
  const allProvince = count === 0 ? null : (shown ?? null)
  const allCount = count === 0 ? (filters.data?.total ?? null) : count

  const openAll = (province: string | null) => links.openAllEvents(province ? { province } : {})

  return (
    <View className="flex flex-col gap-3">
      <SectionHeading
        icon={CalendarHeartIcon}
        title="กิจกรรมที่เปิดรับ"
        onPressLink={() => openAll(shown ?? null)}
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentInsetAdjustmentBehavior="never"
        className="-mx-4 -my-1"
        contentContainerClassName="flex flex-row gap-1.5 px-4"
      >
        {chips.map((chip) => (
          <FilterChip
            key={chip.province ?? ''}
            label={chip.count === null ? chip.label : `${chip.label} ${chip.count}`}
            selected={chip.province === shown}
            onPress={() => setScope(chip.province)}
          />
        ))}
      </ScrollView>
      {rows ? (
        rows.length === 0 ? (
          <Text className="py-4 text-center text-sm font-heading-semibold text-base-text-medium">
            ยังไม่มีกิจกรรมที่เปิดรับ
          </Text>
        ) : (
          rows.map((event) => (
            <EventRow
              key={event.id}
              event={event}
              registration={registered.find((entry) => entry.event.id === event.id)}
              onPress={() => links.openEvent(event.id)}
              saved={saved.isSaved(event.id)}
              onToggleSaved={saved.canSave ? () => saved.toggle(event) : undefined}
            />
          ))
        )
      ) : events.isError ? (
        <LoadError
          retrying={events.isFetching}
          onRetry={() => {
            void events.refetch()
            void filters.refetch()
          }}
        />
      ) : (
        <>
          <EventRowSkeleton />
          <EventRowSkeleton />
          <EventRowSkeleton />
        </>
      )}
      {rows && (
        <Button
          variant="secondary"
          className="h-auto min-h-11 border border-base-outline-default bg-base-bg-white"
          onPress={() => openAll(allProvince)}
        >
          <Text>{allCount === null ? 'ดูกิจกรรมทั้งหมด' : `ดูกิจกรรมทั้งหมด (${allCount})`}</Text>
        </Button>
      )}
    </View>
  )
}
