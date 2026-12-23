import { describe, expect, test } from 'vitest'

import { TicketCardState } from './activity'
import { homeTicket, openableWebUrl } from './activity-home'

const registration = {} as Extract<TicketCardState, { kind: 'today' }>['registration']

describe('homeTicket', () => {
  test('shows the card on the event day, checked in or not', () => {
    const today: TicketCardState = { kind: 'today', registration, openVotes: 1, delegated: false }
    const checkedIn: TicketCardState = { kind: 'checkedIn', registration, delegated: false }
    expect(homeTicket(today)).toBe(today)
    expect(homeTicket(checkedIn)).toBe(checkedIn)
  })

  test('shows it while acting for someone else too', () => {
    const card: TicketCardState = { kind: 'today', registration, openVotes: 0, delegated: true }
    expect(homeTicket(card)).toBe(card)
  })

  test('shows nothing otherwise', () => {
    expect(homeTicket({ kind: 'upcoming', registration, delegated: false })).toBeNull()
    expect(homeTicket({ kind: 'waitlisted', registration, delegated: false })).toBeNull()
    expect(homeTicket({ kind: 'none', delegated: false })).toBeNull()
    expect(homeTicket({ kind: 'signedOut' })).toBeNull()
    // Loading, switched off, or the request failed with nothing kept on the phone.
    expect(homeTicket(null)).toBeNull()
  })
})

describe('openableWebUrl', () => {
  test('keeps http and https addresses', () => {
    expect(openableWebUrl('https://maps.app.goo.gl/abc')).toBe('https://maps.app.goo.gl/abc')
    expect(openableWebUrl('HTTP://maps.google.com')).toBe('HTTP://maps.google.com')
  })

  test('refuses anything else', () => {
    expect(openableWebUrl(null)).toBeNull()
    expect(openableWebUrl('')).toBeNull()
    expect(openableWebUrl('tel:0200000000')).toBeNull()
    expect(openableWebUrl('javascript:alert(1)')).toBeNull()
    expect(openableWebUrl('intent://maps#Intent;end')).toBeNull()
    expect(openableWebUrl('maps.google.com')).toBeNull()
  })
})
