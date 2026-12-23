import { View } from 'react-native'

import { Button } from '@pple-today/ui/button'
import { cn } from '@pple-today/ui/lib/utils'
import { Text } from '@pple-today/ui/text'

export interface LoadErrorProps {
  onRetry: () => void
  /** A retry is running. */
  retrying?: boolean
  message?: string
  className?: string
}

/** What a section says when `/activities/*` fails; the rest of the screen stays. */
export function LoadError({
  onRetry,
  retrying = false,
  message = 'โหลดกิจกรรมไม่สำเร็จ',
  className,
}: LoadErrorProps) {
  return (
    <View
      className={cn(
        'flex flex-col items-center gap-2.5 rounded-2xl border border-base-outline-default bg-base-bg-white px-4 py-6',
        className
      )}
    >
      <Text
        accessibilityRole="alert"
        className="text-center text-sm font-heading-semibold text-base-text-medium"
      >
        {message}
      </Text>
      <Button
        variant="outline-primary"
        className="h-auto min-h-11"
        disabled={retrying}
        onPress={onRetry}
      >
        <Text>ลองใหม่</Text>
      </Button>
    </View>
  )
}
