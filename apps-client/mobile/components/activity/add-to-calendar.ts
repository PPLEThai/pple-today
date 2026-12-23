import { Platform } from 'react-native'

import { toast } from '@pple-today/ui/toast'
import { createEventInCalendarAsync } from 'expo-calendar/legacy'

import type { ActivityEvent } from '@api/backoffice/app'
import { calendarEventDetails, canAddToCalendar } from '@app/utils/activity-event'

/** Hide เพิ่มลงปฏิทิน where this is false. */
export const calendarAvailable = canAddToCalendar(Platform.OS, Platform.Version)

/** Opens the system's add-event screen, filled in; no calendar permission. */
export async function addEventToCalendar(event: ActivityEvent) {
  try {
    await createEventInCalendarAsync(calendarEventDetails(event, Platform.OS))
  } catch (error) {
    // The message only: the event's details may hold its address.
    console.error('Error adding to calendar:', (error as Error).message)
    toast.error({ text1: 'เพิ่มลงปฏิทินไม่สำเร็จ' })
  }
}
