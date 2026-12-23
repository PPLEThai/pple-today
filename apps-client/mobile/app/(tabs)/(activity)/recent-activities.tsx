import { useLocalSearchParams } from 'expo-router'

import { AllEventsPage } from '@app/components/activity/all-events-page'
import { LegacyRecentActivityPage } from '@app/components/activity/legacy/recent-activity-page'
import { useActivityEnabled } from '@app/libs/activity'
import { searchFromParams } from '@app/utils/activity-screens'

export default function RecentActivityPage() {
  const enabled = useActivityEnabled()
  const params = useLocalSearchParams()
  if (!enabled) return <LegacyRecentActivityPage />
  const search = searchFromParams(params)
  return (
    // A link with other filters starts the page again with them.
    <AllEventsPage
      key={JSON.stringify(search)}
      initialSearch={search}
      autoFocus={params.search === 'true'}
    />
  )
}
