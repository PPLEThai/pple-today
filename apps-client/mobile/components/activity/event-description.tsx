import { useState } from 'react'
import { Pressable, View } from 'react-native'

import { cn } from '@pple-today/ui/lib/utils'
import { Text } from '@pple-today/ui/text'

import { parseTextSegments } from '@app/utils/linkify'

import { openEventLink } from './open-event-link'

/** An organizer's plain text with its links tappable. */
export function EventLinkText({
  children,
  ...props
}: Omit<React.ComponentProps<typeof Text>, 'children'> & { children: string }) {
  return (
    <Text {...props}>
      {parseTextSegments(children).map((segment, index) =>
        segment.type === 'link' ? (
          <Text
            key={index}
            accessibilityRole="link"
            className={cn(props.className, 'text-base-primary-dark underline')}
            onPress={() => void openEventLink(segment.value)}
          >
            {segment.value}
          </Text>
        ) : (
          segment.value
        )
      )}
    </Text>
  )
}

const COLLAPSED_LINES = 8
const TEXT_CLASS_NAME = 'text-sm leading-6 font-body-regular text-base-text-high'

/** The event's description; a long one opens with อ่านเพิ่มเติม. */
export function EventDescription({ text }: { text: string }) {
  const [expanded, setExpanded] = useState(false)
  const [isLong, setIsLong] = useState(false)
  return (
    <View>
      <EventLinkText
        className={TEXT_CLASS_NAME}
        numberOfLines={expanded ? undefined : COLLAPSED_LINES}
      >
        {text}
      </EventLinkText>
      {/* A clamped Text does not say how long it is: measure a whole one, unseen. */}
      <View
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        className="absolute left-0 right-0 top-0 opacity-0"
      >
        <Text
          className={TEXT_CLASS_NAME}
          onTextLayout={(event) => setIsLong(event.nativeEvent.lines.length > COLLAPSED_LINES)}
        >
          {text}
        </Text>
      </View>
      {isLong && (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded }}
          onPress={() => setExpanded((value) => !value)}
          className="min-h-11 justify-center self-start active:opacity-60"
        >
          <Text className="text-sm font-heading-semibold text-base-primary-dark">
            {expanded ? 'แสดงน้อยลง' : 'อ่านเพิ่มเติม'}
          </Text>
        </Pressable>
      )}
    </View>
  )
}
