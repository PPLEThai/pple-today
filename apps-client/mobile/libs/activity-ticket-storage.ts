/**
 * The person's last registrations, kept on the phone for doors with bad signal.
 *
 * They belong to the signed-in user only, are deleted whenever a session ends or
 * changes (`libs/auth`), and are never stored or read while acting for someone
 * else. Best effort throughout: the screens work without them.
 */

import { useEffect, useState } from 'react'

import AsyncStorage from '@react-native-async-storage/async-storage'
import { z } from 'zod/v4'

import type { ActivityRegistration, GetMyActivitiesResponse } from '@api/backoffice/app'
import { bangkokToday, daysUntilEvent } from '@app/utils/activity'

const STORAGE_KEY = 'activity-tickets'
const VERSION = 1

/** FNV-1a. Only to tell two sessions apart without writing a token to disk. */
function fingerprint(value: string): string {
  let hash = 0x811c9dc5
  for (let i = 0; i < value.length; i++) {
    hash = Math.imul(hash ^ value.charCodeAt(i), 0x01000193)
  }
  return (hash >>> 0).toString(16)
}

function idTokenSubject(idToken: string): string | null {
  try {
    const payload = idToken.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    // Only `sub` is read, so the bytes of any Thai name need no decoding.
    const claims = JSON.parse(atob(payload)) as { sub?: unknown }
    return typeof claims.sub === 'string' && claims.sub ? claims.sub : null
  } catch {
    return null
  }
}

/**
 * Who a session belongs to, readable with no network: the ID token's subject,
 * or a fingerprint of the access token when there is no ID token.
 */
export function ownerOfSession(
  session: { accessToken: string; idToken: string | null } | null | undefined
): string | null {
  if (!session) return null
  const subject = session.idToken ? idTokenSubject(session.idToken) : null
  return subject ? `sub:${subject}` : `token:${fingerprint(session.accessToken)}`
}

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)

// Only what the ticket needs to be drawn; everything else passes through.
const StoredRegistrationSchema = z.looseObject({
  event: z.looseObject({
    id: z.number(),
    title: z.string(),
    startDate: date,
    endDate: date,
  }),
  status: z.enum(['registered', 'waitlisted', 'unable']),
  ticket: z.nullable(z.looseObject({ id: z.number(), qrText: z.string() })),
})

const StoredSchema = z.object({
  version: z.literal(VERSION),
  owner: z.string(),
  registrations: z.array(z.unknown()),
})

export function serializeTickets(
  owner: string,
  { registered, next }: Pick<GetMyActivitiesResponse, 'registered' | 'next'>
): string {
  const registrations =
    next && !registered.some((entry) => entry.event.id === next.event.id)
      ? [next, ...registered]
      : registered
  return JSON.stringify({ version: VERSION, owner, registrations })
}

/**
 * The stored registrations that are still good on `today`, soonest first, with
 * `daysUntil` counted again. `discard` means what is stored is another person's
 * or unreadable and must be deleted.
 */
export function restoreTickets(
  raw: string | null,
  owner: string,
  today: string
): { registrations: ActivityRegistration[]; discard: boolean } {
  if (raw === null) return { registrations: [], discard: false }
  let json: unknown
  try {
    json = JSON.parse(raw)
  } catch {
    return { registrations: [], discard: true }
  }
  const stored = StoredSchema.safeParse(json)
  if (!stored.success || stored.data.owner !== owner) {
    return { registrations: [], discard: true }
  }
  const registrations = stored.data.registrations
    .filter((entry) => StoredRegistrationSchema.safeParse(entry).success)
    .map((entry) => entry as ActivityRegistration)
    .filter((entry) => entry.event.endDate >= today)
    .map((entry) => ({ ...entry, daysUntil: daysUntilEvent(entry.event, today) }))
    .sort((a, b) => a.event.startDate.localeCompare(b.event.startDate))
  return { registrations, discard: false }
}

/** Moves on at every clear, so an answer asked for before it is not written after it. */
let generation = 0

/** Read this before asking for `/activities/me`, and pass it to `saveActivityTickets`. */
export function ticketGeneration(): number {
  return generation
}

export async function clearActivityTickets(): Promise<void> {
  generation++
  try {
    await AsyncStorage.removeItem(STORAGE_KEY)
  } catch {
    // Best effort.
  }
}

export async function saveActivityTickets(
  owner: string,
  mine: Pick<GetMyActivitiesResponse, 'registered' | 'next' | 'delegated'>,
  askedAt: number = generation
): Promise<void> {
  if (askedAt !== generation) return
  // Someone else's tickets are not kept, and the person's own go too: with no
  // network there is no telling who they are now acting as.
  if (mine.delegated) return clearActivityTickets()
  try {
    await AsyncStorage.setItem(STORAGE_KEY, serializeTickets(owner, mine))
  } catch {
    // Best effort.
  }
}

export async function loadActivityTickets(
  owner: string,
  today: string = bangkokToday()
): Promise<ActivityRegistration[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY)
    const { registrations, discard } = restoreTickets(raw, owner, today)
    if (discard) await AsyncStorage.removeItem(STORAGE_KEY)
    return registrations
  } catch {
    return []
  }
}

/**
 * The registrations to draw tickets from: the network's when there are any,
 * else what this phone kept for `owner` (while loading, or offline). Screens use
 * `useActivityTickets` in `./activity`, which supplies both arguments.
 */
export function useTicketRegistrations(
  owner: string | null,
  network: ActivityRegistration[] | undefined,
  today: string
): { registrations: ActivityRegistration[] | undefined; fromPhone: boolean } {
  const [stored, setStored] = useState<{
    owner: string
    registrations: ActivityRegistration[]
  } | null>(null)
  const needsPhone = owner !== null && network === undefined

  useEffect(() => {
    if (!needsPhone || owner === null) return
    let cancelled = false
    loadActivityTickets(owner, today).then((registrations) => {
      if (!cancelled) setStored({ owner, registrations })
    })
    return () => {
      cancelled = true
      // What was read may since have been deleted (a role switch): read again.
      setStored(null)
    }
  }, [needsPhone, owner, today])

  if (network !== undefined) return { registrations: network, fromPhone: false }
  // A stale value from another owner must not leak into this one.
  if (needsPhone && stored?.owner === owner && stored.registrations.length > 0) {
    return { registrations: stored.registrations, fromPhone: true }
  }
  return { registrations: undefined, fromPhone: false }
}
