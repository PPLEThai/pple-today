import qrcode from 'qrcode-generator'
import { describe, expect, it } from 'vitest'

import { QR_QUIET_ZONE, qrPath } from './qr-code'

/** The dark modules a path fills, as "row,col". */
function filled(path: string) {
  const cells = new Set<string>()
  for (const [, x, y, width] of path.matchAll(/M(\d+) (\d+)h(\d+)v1h-\d+z/g)) {
    for (let i = 0; i < Number(width); i++) cells.add(`${Number(y)},${Number(x) + i}`)
  }
  return cells
}

describe('qrPath', () => {
  const text = 'PPLEACT1:E10000012:T300012'

  it('draws exactly the dark modules, inside the quiet zone', () => {
    const qr = qrcode(0, 'M')
    qr.addData(text, 'Byte')
    qr.make()
    const count = qr.getModuleCount()
    const expected = new Set<string>()
    for (let row = 0; row < count; row++) {
      for (let col = 0; col < count; col++) {
        if (qr.isDark(row, col)) expected.add(`${row + QR_QUIET_ZONE},${col + QR_QUIET_ZONE}`)
      }
    }

    const { path, size } = qrPath(text)

    expect(size).toBe(count + 2 * QR_QUIET_ZONE)
    expect(filled(path)).toEqual(expected)
  })

  it('takes text beyond ASCII', () => {
    expect(qrPath('ตั๋ว').path).not.toBe(qrPath('ตัว').path)
  })
})
