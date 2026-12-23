import qrcode from 'qrcode-generator'

/** The white margin a scanner needs around the code, in modules. */
export const QR_QUIET_ZONE = 4

/** The generator takes one byte per character: hand it UTF-8. */
const utf8Bytes = (text: string) =>
  encodeURIComponent(text).replace(/%([0-9A-F]{2})/g, (_, hex) =>
    String.fromCharCode(Number.parseInt(hex, 16))
  )

/**
 * `text` as a QR code: an SVG path of the dark modules, one unit a module, in a
 * square of `size` units that includes the quiet zone.
 */
export function qrPath(text: string): { path: string; size: number } {
  const qr = qrcode(0, 'M')
  qr.addData(utf8Bytes(text), 'Byte')
  qr.make()

  const count = qr.getModuleCount()
  let path = ''
  for (let row = 0; row < count; row++) {
    // A run of dark modules is one rectangle, so no seam shows between them.
    let start = -1
    for (let col = 0; col <= count; col++) {
      const dark = col < count && qr.isDark(row, col)
      if (dark && start < 0) start = col
      if (!dark && start >= 0) {
        path += `M${start + QR_QUIET_ZONE} ${row + QR_QUIET_ZONE}h${col - start}v1h${start - col}z`
        start = -1
      }
    }
  }
  return { path, size: count + QR_QUIET_ZONE * 2 }
}
