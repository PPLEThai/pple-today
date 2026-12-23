import { useLocalSearchParams } from 'expo-router'

import { MyEventsPage } from '@app/components/activity/my-events-page'
import { useActivityEnabled } from '@app/libs/activity'

export default function MyActivitiesPage() {
  const enabled = useActivityEnabled()
  // The ฉัน tab's row is called ประวัติการเข้าร่วม, and the page keeps that name.
  const { from } = useLocalSearchParams()
  if (!enabled) return null
  return <MyEventsPage title={from === 'profile' ? 'ประวัติการเข้าร่วม' : 'กิจกรรมของฉัน'} />
}
