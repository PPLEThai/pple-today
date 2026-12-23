import { useState } from 'react'
import { Pressable, View } from 'react-native'

import { BottomSheetFlatList, BottomSheetTextInput } from '@gorhom/bottom-sheet'
import { BottomSheetModal, BottomSheetScrollView } from '@pple-today/ui/bottom-sheet/index'
import { Icon } from '@pple-today/ui/icon'
import { cn } from '@pple-today/ui/lib/utils'
import { Text } from '@pple-today/ui/text'
import { CheckIcon, SearchIcon } from 'lucide-react-native'
import { cssInterop } from 'nativewind'

import type { GetActivityFiltersResponse } from '@api/backoffice/app'
import { provinceOptions } from '@app/utils/activity-screens'

const SheetTextInput = cssInterop(BottomSheetTextInput, { className: 'style' })

/** One choice in a filter sheet. */
function SheetOption({
  label,
  note,
  detail,
  selected,
  muted = false,
  onPress,
}: {
  label: string
  /** Under the label. */
  note?: string
  /** At the right, e.g. how many events. */
  detail?: string
  selected: boolean
  muted?: boolean
  onPress: () => void
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[label, note, detail].filter(Boolean).join(', ')}
      accessibilityState={{ selected }}
      onPress={onPress}
      className="min-h-[52px] flex-row items-center gap-2.5 border-b border-base-outline-default py-2 active:opacity-70"
    >
      <View className="flex-1">
        <Text
          className={cn(
            'text-base',
            selected
              ? 'font-heading-semibold text-base-primary-dark'
              : muted
                ? 'font-heading-regular text-base-text-medium'
                : 'font-heading-regular text-base-text-high'
          )}
        >
          {label}
        </Text>
        {note && <Text className="text-xs font-heading-regular text-base-text-medium">{note}</Text>}
      </View>
      {detail && (
        <Text className="text-sm font-heading-regular text-base-text-medium">{detail}</Text>
      )}
      {selected ? (
        <Icon icon={CheckIcon} size={20} className="text-base-primary-default" />
      ) : (
        <View className="w-5" />
      )}
    </Pressable>
  )
}

function SheetTitle({ title }: { title: string }) {
  return (
    <Text accessibilityRole="header" className="text-2xl font-heading-semibold text-base-text-high">
      {title}
    </Text>
  )
}

export interface ProvinceSheetProps {
  ref: React.RefObject<BottomSheetModal | null>
  filters: GetActivityFiltersResponse | undefined
  myProvince: string | null
  /** `null` is ทุกจังหวัด. */
  selected: string | null
  onSelect: (province: string | null) => void
  /** In place of the list while there are no `filters`. */
  fallback: React.ReactNode
}

/** เลือกจังหวัด: every province with how much is on there, and a search. */
export function ProvinceSheet({
  ref,
  filters,
  myProvince,
  selected,
  onSelect,
  fallback,
}: ProvinceSheetProps) {
  const [query, setQuery] = useState('')
  const options = filters ? provinceOptions(filters, myProvince, query) : []
  return (
    <BottomSheetModal
      ref={ref}
      snapPoints={['85%']}
      enableDynamicSizing={false}
      keyboardBehavior="extend"
      // Closed: the next opening starts from the whole list.
      onChange={(index) => {
        if (index < 0) setQuery('')
      }}
    >
      <View className="gap-3 px-4 pb-1">
        <SheetTitle title="เลือกจังหวัด" />
        <View className="flex-row items-center gap-2 rounded-lg bg-base-bg-default px-3">
          <Icon icon={SearchIcon} size={18} className="text-base-text-medium" />
          <SheetTextInput
            value={query}
            onChangeText={setQuery}
            placeholder="ค้นหาจังหวัด"
            placeholderTextColor="#64748B" // base-text-medium
            accessibilityLabel="ค้นหาจังหวัด"
            autoCorrect={false}
            className="min-h-11 flex-1 py-2 text-[15px] font-heading-regular text-base-text-high"
          />
        </View>
      </View>
      <BottomSheetFlatList
        data={options}
        keyExtractor={(option) => option.value ?? ''}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32 }}
        ListEmptyComponent={
          filters ? (
            <Text className="py-6 text-center text-sm font-heading-semibold text-base-text-medium">
              ไม่พบจังหวัด
            </Text>
          ) : (
            <View className="pt-3">{fallback}</View>
          )
        }
        renderItem={({ item }) => (
          <SheetOption
            label={item.name}
            note={item.mine ? 'จังหวัดของคุณ' : undefined}
            detail={item.count === 0 ? 'ยังไม่มี' : `${item.count} กิจกรรม`}
            muted={item.count === 0}
            selected={item.value === selected}
            onPress={() => onSelect(item.value)}
          />
        )}
      />
    </BottomSheetModal>
  )
}

export interface OptionSheetProps<T> {
  ref: React.RefObject<BottomSheetModal | null>
  title: string
  options: { value: T; label: string; detail?: string }[]
  selected: T
  onSelect: (value: T) => void
  /** Under the options, e.g. while the rest of them are loading. */
  footer?: React.ReactNode
}

/** A short list to choose one of: the day and type filters. */
export function OptionSheet<T extends string | null>({
  ref,
  title,
  options,
  selected,
  onSelect,
  footer,
}: OptionSheetProps<T>) {
  return (
    <BottomSheetModal ref={ref} maxDynamicContentSize={500}>
      <BottomSheetScrollView contentContainerClassName="px-4 pb-safe-offset-4">
        <SheetTitle title={title} />
        {options.map((option) => (
          <SheetOption
            key={option.value ?? ''}
            label={option.label}
            detail={option.detail}
            selected={option.value === selected}
            onPress={() => onSelect(option.value)}
          />
        ))}
        {footer}
      </BottomSheetScrollView>
    </BottomSheetModal>
  )
}
