import { Redirect } from 'expo-router'

import { SavedEventsPage } from '@app/components/activity/saved-events-page'
import { useActivityEnabled } from '@app/libs/activity'

export default function SavedActivitiesPage() {
  return useActivityEnabled() ? <SavedEventsPage /> : <Redirect href="/activity" />
}
