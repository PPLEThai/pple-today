import { MutationObserver, QueryClient } from '@tanstack/react-query'
import { describe, expect, it, vi } from 'vitest'

import type {
  ActivityEvent,
  GetActivityEventResponse,
  GetMyActivitiesResponse,
} from '@api/backoffice/app'

import {
  activityKeys,
  applySavedToMine,
  saveActivityCallbacks,
  SaveActivityVariables,
} from './activity-cache'

const event = (id: number, startDate = '2026-11-15') => ({ id, startDate }) as ActivityEvent

const mine = (saved: ActivityEvent[]) => ({ saved }) as GetMyActivitiesResponse

/** A client with `/me` and event 1 cached, and saves whose answers are held back. */
function setUp(saved: ActivityEvent[] = []) {
  const queryClient = new QueryClient()
  queryClient.setQueryData(activityKeys.mine('me'), mine(saved))
  queryClient.setQueryData(activityKeys.event(1, 'me'), {
    saved: saved.some((e) => e.id === 1),
  } as GetActivityEventResponse)

  const answers: { resolve: () => void; reject: () => void }[] = []
  const tap = (variables: SaveActivityVariables) => {
    const observer = new MutationObserver(queryClient, {
      mutationKey: activityKeys.save,
      scope: { id: 'activity-save' },
      mutationFn: (_: SaveActivityVariables) =>
        new Promise<void>((resolve, reject) => {
          answers.push({ resolve, reject: () => reject(new Error('no')) })
        }),
      ...saveActivityCallbacks(queryClient, 'me'),
    })
    return observer.mutate(variables).catch(() => {})
  }

  const state = () => ({
    list: queryClient
      .getQueryData<GetMyActivitiesResponse>(activityKeys.mine('me'))!
      .saved.map((e) => e.id),
    page: queryClient.getQueryData<GetActivityEventResponse>(activityKeys.event(1, 'me'))!.saved,
  })

  /** Waits for the request of the `index`th tap to be sent. */
  const sent = async (index: number) => {
    await vi.waitFor(() => expect(answers.length).toBeGreaterThan(index))
    return answers[index]
  }

  return { queryClient, tap, state, sent }
}

describe('applySavedToMine', () => {
  it('adds in date order, once, and removes', () => {
    const later = event(2, '2026-12-01')
    const added = applySavedToMine(mine([later]), event(1), true)
    expect(added.saved.map((e) => e.id)).toEqual([1, 2])
    expect(applySavedToMine(added, event(1), true).saved).toHaveLength(2)
    expect(applySavedToMine(added, event(1), false).saved).toEqual([later])
  })
})

describe('the heart', () => {
  it('shows at once on the list and the event page, and stays', async () => {
    const { tap, state, sent } = setUp()
    const done = tap({ event: event(1), saved: true })
    const answer = await sent(0)
    expect(state()).toEqual({ list: [1], page: true })
    answer.resolve()
    await done
    expect(state()).toEqual({ list: [1], page: true })
  })

  it('goes back when the server says no, leaving other events alone', async () => {
    const { tap, state, sent } = setUp()
    const first = tap({ event: event(1), saved: true })
    const second = tap({ event: event(2, '2026-12-01'), saved: true })
    ;(await sent(0)).reject()
    ;(await sent(1)).resolve()
    await Promise.all([first, second])
    expect(state()).toEqual({ list: [2], page: false })
  })

  it('ends on what the server holds after two quick taps both fail', async () => {
    const { tap, state, sent } = setUp()
    const on = tap({ event: event(1), saved: true })
    await sent(0)
    const off = tap({ event: event(1), saved: false })
    ;(await sent(0)).reject()
    ;(await sent(1)).reject()
    await Promise.all([on, off])
    expect(state()).toEqual({ list: [], page: false })
  })

  it('keeps the first tap when only the second fails', async () => {
    const { tap, state, sent } = setUp()
    const on = tap({ event: event(1), saved: true })
    await sent(0)
    const off = tap({ event: event(1), saved: false })
    ;(await sent(0)).resolve()
    ;(await sent(1)).reject()
    await Promise.all([on, off])
    expect(state()).toEqual({ list: [1], page: true })
  })
})
