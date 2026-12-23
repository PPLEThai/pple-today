import { createLucideIcon } from 'lucide-react-native'

// Drawn on Lucide's 24 grid with its heart. Its own `heart-handshake` and
// `heart-crack` have details too small to read at the 20pt used here.
const HEART =
  'M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z'
const HANDSHAKE =
  'M12 5 9.04 7.96a2.17 2.17 0 0 0 0 3.08c.82.82 2.13.85 3 .07l2.07-1.9a2.82 2.82 0 0 1 3.79 0l2.96 2.66'
const CRACK = 'M12 5 8.8 10.2l6.2 2.3L12 21'

function outlined(name: string, line: string) {
  return createLucideIcon(name, [
    ['path', { d: HEART, key: 'heart' }],
    ['path', { d: line, key: 'line' }],
  ])
}

/** The heart in the icon's own colour, with the line in white on it. */
function filled(name: string, line: string) {
  return createLucideIcon(name, [
    ['path', { d: HEART, fill: 'currentColor', key: 'heart' }],
    ['path', { d: line, stroke: 'white', strokeWidth: '1.75', key: 'line' }],
  ])
}

/** สนับสนุน: a handshake in a heart. */
export const SupportIcon = outlined('Support', HANDSHAKE)
export const SupportFilledIcon = filled('SupportFilled', HANDSHAKE)

/** ไม่สนับสนุน: a heart cracked from top to bottom. */
export const OpposeIcon = outlined('Oppose', CRACK)
export const OpposeFilledIcon = filled('OpposeFilled', CRACK)
