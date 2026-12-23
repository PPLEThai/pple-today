import React from 'react'
import Animated from 'react-native-reanimated'

import { ActivityHome } from '@app/components/activity/activity-home'
import { LegacyActivityPage } from '@app/components/activity/legacy/activity-page'
import { usePageHeaderInset } from '@app/components/page-header'
import { useActivityEnabled } from '@app/libs/activity'

import { useBottomTabOnPress } from '../_layout'

export default function ActivityPage() {
  const enabled = useActivityEnabled()
  const headerInset = usePageHeaderInset()
  const listRef = React.useRef<Animated.FlatList<any>>(null)
  // Registered here, so it stays this tab's own when the switch flips.
  useBottomTabOnPress(() => {
    listRef.current?.scrollToOffset({ offset: -headerInset, animated: true })
  })
  return enabled ? <ActivityHome listRef={listRef} /> : <LegacyActivityPage listRef={listRef} />
}
