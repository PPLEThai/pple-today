import { View } from 'react-native'
import Svg, { Path, Rect } from 'react-native-svg'

import { qrPath } from '@app/utils/qr-code'

/**
 * A ticket's QR code, black on white with its quiet zone, as wide as fits in
 * `maxSize`. Screen readers are told what it is, not what it holds.
 */
export function TicketQrCode({ value, maxSize }: { value: string; maxSize: number }) {
  const { path, size: modules } = qrPath(value)
  // A whole number of points a module keeps the edges sharp.
  const size = Math.floor(maxSize / modules) * modules
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel="QR ตั๋วเข้ากิจกรรม สำหรับแสดงที่จุดเช็คอิน"
      accessibilityIgnoresInvertColors
    >
      <Svg width={size} height={size} viewBox={`0 0 ${modules} ${modules}`}>
        <Rect width={modules} height={modules} fill="#FFFFFF" />
        <Path d={path} fill="#000000" />
      </Svg>
    </View>
  )
}
