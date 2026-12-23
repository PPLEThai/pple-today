import { useRef, useState } from 'react'
import { FlatList, Keyboard, ScrollView, View } from 'react-native'

import { BottomSheetModal } from '@pple-today/ui/bottom-sheet/index'
import { Button } from '@pple-today/ui/button'
import { cn } from '@pple-today/ui/lib/utils'
import { Text } from '@pple-today/ui/text'
import { useDebouncedValue } from '@tanstack/react-pacer'
import { useRouter } from 'expo-router'

import type { ActivityEvent } from '@api/backoffice/app'
import { useTabBarScrollInsets } from '@app/components/glass-tab-bar'
import { usePageHeaderInset } from '@app/components/page-header'
import { RefreshControl } from '@app/components/refresh-control'
import { SearchHeader, SearchInput } from '@app/components/search/search-header'
import {
  useActivityEvents,
  useActivityFilters,
  useBangkokToday,
  useMyActivities,
  useRefreshActivities,
  useSavedActivities,
} from '@app/libs/activity'
import {
  DAY_OPTIONS,
  DayListItem,
  dayListItems,
  EventSearch,
  isFiltered,
  MAX_QUERY_LENGTH,
  NO_SEARCH,
  ONLINE_PROVINCE,
  toEventFilters,
} from '@app/utils/activity-screens'
import { supportsLiquidGlass } from '@app/utils/liquid-glass'

import { EventRow, EventRowSkeleton } from './event-row'
import { FilterChip } from './filter-chip'
import { OptionSheet, ProvinceSheet } from './filter-sheets'
import { LoadError } from './load-error'
import { useActivityLinks } from './use-activity-links'

// The glass search field ends where the native bar does, with no room of its own
// below. With the chips' 4pt this makes 12pt, as much as under them.
const FILTERS_TOP_GAP = supportsLiquidGlass ? 8 : 0

/** ทุกกิจกรรม: everything coming up, by day, with search and filters. */
export function AllEventsPage({
  initialSearch,
  autoFocus,
}: {
  initialSearch: EventSearch
  autoFocus: boolean
}) {
  const router = useRouter()
  const links = useActivityLinks()
  const headerInset = usePageHeaderInset()
  const tabBarInsets = useTabBarScrollInsets()

  const [search, setSearch] = useState(initialSearch)
  const [q] = useDebouncedValue(search.q, { wait: 300 })
  const today = useBangkokToday()

  const events = useActivityEvents(toEventFilters({ ...search, q }, today))
  const filters = useActivityFilters()
  const mine = useMyActivities()
  const saved = useSavedActivities()
  const onRefresh = useRefreshActivities()

  const listRef = useRef<FlatList<DayListItem<ActivityEvent>>>(null)
  const provinceSheet = useRef<BottomSheetModal>(null)
  const daySheet = useRef<BottomSheetModal>(null)
  const typeSheet = useRef<BottomSheetModal>(null)

  const change = (changes: Partial<EventSearch>) => {
    setSearch((current) => ({ ...current, ...changes }))
    listRef.current?.scrollToOffset({ offset: 0, animated: false })
  }
  const openSheet = (sheet: React.RefObject<BottomSheetModal | null>) => {
    Keyboard.dismiss()
    sheet.current?.present()
  }

  const items = events.data ? dayListItems(events.data.events, today) : []
  const registered = mine.data?.registered ?? []
  const online = search.province === ONLINE_PROVINCE
  const type = filters.data?.eventTypes.find((option) => option.key === search.eventType)
  const dayLabel = DAY_OPTIONS.find((option) => option.value === search.day)!.label

  const onEndReached = () => {
    if (
      events.hasNextPage &&
      !events.isFetchingNextPage &&
      !events.isFetchNextPageError &&
      !events.isPlaceholderData
    ) {
      void events.fetchNextPage()
    }
  }

  const filtersFallback = filters.isError ? (
    <LoadError retrying={filters.isFetching} onRetry={() => void filters.refetch()} />
  ) : (
    <Text className="py-4 text-center text-sm font-heading-regular text-base-text-medium">
      กำลังโหลด…
    </Text>
  )

  return (
    <View className="flex-1 bg-base-bg-white">
      <SearchHeader
        onBack={() => (router.canGoBack() ? router.back() : router.replace('/activity'))}
      >
        <SearchInput
          autoFocus={autoFocus}
          placeholder="ค้นหากิจกรรม"
          accessibilityLabel="ค้นหากิจกรรม"
          value={search.q}
          onChangeText={(text) => change({ q: text })}
          maxLength={MAX_QUERY_LENGTH}
          clearButtonMode="while-editing"
        />
      </SearchHeader>
      <View
        className="border-b border-base-outline-default pb-2"
        style={{ paddingTop: headerInset + FILTERS_TOP_GAP }}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentInsetAdjustmentBehavior="never"
          contentContainerClassName="flex flex-row gap-2 px-4"
        >
          <FilterChip
            label={search.province && !online ? search.province : 'ทุกจังหวัด'}
            selected={!online}
            dropdown
            onPress={() => openSheet(provinceSheet)}
          />
          <FilterChip
            label={dayLabel}
            selected={search.day !== 'all'}
            dropdown
            onPress={() => openSheet(daySheet)}
          />
          <FilterChip
            label={search.eventType ? (type?.label ?? 'ประเภท') : 'ประเภท'}
            selected={search.eventType !== null}
            dropdown
            onPress={() => openSheet(typeSheet)}
          />
          <FilterChip
            label="ออนไลน์"
            selected={online}
            onPress={() => change({ province: online ? null : ONLINE_PROVINCE })}
          />
          <FilterChip
            label="เปิดรับอยู่"
            selected={search.openOnly}
            onPress={() => change({ openOnly: !search.openOnly })}
          />
        </ScrollView>
      </View>
      <FlatList
        {...tabBarInsets}
        ref={listRef}
        className={cn('flex-1 bg-base-bg-default', events.isPlaceholderData && 'opacity-50')}
        contentContainerClassName="flex-grow px-4 pb-4"
        contentInsetAdjustmentBehavior="never"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        refreshControl={<RefreshControl onRefresh={onRefresh} />}
        data={items}
        keyExtractor={(item) => item.key}
        onEndReached={onEndReached}
        onEndReachedThreshold={1}
        renderItem={({ item }) =>
          item.type === 'day' ? (
            <View
              accessible
              accessibilityRole="header"
              accessibilityLabel={`${item.label} ${item.dateLabel}`}
              // Closer to its own events, which start 12pt lower, than to the day before.
              className="-mb-1 pt-5"
            >
              {/* One text: two side by side do not share a baseline on iOS. */}
              <Text className="text-base font-heading-semibold text-base-text-high">
                {item.label}
                {'  '}
                <Text className="text-xs font-heading-semibold text-base-text-medium">
                  {item.dateLabel}
                </Text>
              </Text>
            </View>
          ) : (
            <EventRow
              className="mt-3"
              showDate={false}
              event={item.event}
              registration={registered.find((entry) => entry.event.id === item.event.id)}
              onPress={() => links.openEvent(item.event.id)}
              saved={saved.isSaved(item.event.id)}
              onToggleSaved={saved.canSave ? () => saved.toggle(item.event) : undefined}
            />
          )
        }
        ListEmptyComponent={
          events.isError ? (
            <LoadError
              className="mt-4"
              retrying={events.isFetching}
              onRetry={() => void events.refetch()}
            />
          ) : events.isPending || events.isPlaceholderData ? (
            <View className="gap-3 pt-4">
              <EventRowSkeleton />
              <EventRowSkeleton />
              <EventRowSkeleton />
            </View>
          ) : (
            <View className="items-center gap-3 py-12">
              <Text className="text-center text-sm font-heading-semibold text-base-text-medium">
                {isFiltered(search) ? 'ไม่พบกิจกรรมที่ตรงกับที่เลือก' : 'ยังไม่มีกิจกรรม'}
              </Text>
              {isFiltered(search) && (
                <Button
                  variant="outline-primary"
                  className="h-auto min-h-11"
                  onPress={() => change(NO_SEARCH)}
                >
                  <Text>ล้างตัวกรอง</Text>
                </Button>
              )}
            </View>
          )
        }
        ListFooterComponent={
          events.isFetchNextPageError ? (
            <LoadError
              className="mt-3"
              retrying={events.isFetchingNextPage}
              onRetry={() => void events.fetchNextPage()}
            />
          ) : events.isFetchingNextPage ? (
            <EventRowSkeleton className="mt-3" />
          ) : null
        }
      />

      <ProvinceSheet
        ref={provinceSheet}
        filters={filters.data}
        myProvince={mine.data?.province ?? null}
        selected={search.province}
        fallback={filtersFallback}
        onSelect={(province) => {
          change({ province })
          provinceSheet.current?.dismiss()
        }}
      />
      <OptionSheet
        ref={daySheet}
        title="เลือกวัน"
        options={DAY_OPTIONS}
        selected={search.day}
        onSelect={(day) => {
          change({ day })
          daySheet.current?.dismiss()
        }}
      />
      <OptionSheet<string | null>
        ref={typeSheet}
        title="เลือกประเภท"
        options={[
          { value: null, label: 'ทุกประเภท' },
          ...(filters.data?.eventTypes.map((option) => ({
            value: option.key,
            label: option.label,
            detail: `${option.count} กิจกรรม`,
          })) ?? []),
        ]}
        selected={search.eventType}
        footer={filters.data ? null : <View className="pt-3">{filtersFallback}</View>}
        onSelect={(eventType) => {
          change({ eventType })
          typeSheet.current?.dismiss()
        }}
      />
    </View>
  )
}
