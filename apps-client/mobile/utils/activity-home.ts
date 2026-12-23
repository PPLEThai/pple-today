/** The pure rules of the กิจกรรม ticket on หน้าแรก (docs/activity-redesign.md). */

import { isEventDay, TicketCardState } from './activity'

export type HomeTicketState = Extract<TicketCardState, { kind: 'today' | 'checkedIn' }>

/** The ticket หน้าแรก shows: the person's card, on the event day only. */
export function homeTicket(
  card: TicketCardState | { kind: 'signedOut' } | null
): HomeTicketState | null {
  if (!card || card.kind === 'signedOut' || !isEventDay(card)) return null
  return card as HomeTicketState
}

/** `mapUrl` when the system may be asked to open it: http(s) only. */
export function openableMapUrl(mapUrl: string | null): string | null {
  return mapUrl && /^https?:\/\//i.test(mapUrl) ? mapUrl : null
}
