import { MyEventsPage } from '@app/components/activity/my-events-page'
import { useActivityEnabled } from '@app/libs/activity'

export default function MyActivitiesPage() {
  return useActivityEnabled() ? <MyEventsPage /> : null
}
