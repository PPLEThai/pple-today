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
