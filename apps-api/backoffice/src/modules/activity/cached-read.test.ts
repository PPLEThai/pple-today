import { err, ok, Result } from 'neverthrow'
import { describe, expect, test, vi } from 'vitest'

import { CachedRead } from './cached-read'

const MINUTE = 60_000
const HOUR = 60 * MINUTE

const setup = () => {
  const clock = { now: 0 }
  const read = vi.fn<() => Promise<Result<number, string>>>()
  const cached = new CachedRead(read, () => clock.now)
  return { clock, read, cached }
}

describe('CachedRead', () => {
  test('keeps an answer for five minutes', async () => {
    const { clock, read, cached } = setup()
    read.mockResolvedValueOnce(ok(1)).mockResolvedValueOnce(ok(2))

    expect((await cached.get())._unsafeUnwrap()).toBe(1)
    clock.now = 5 * MINUTE - 1
    expect((await cached.get())._unsafeUnwrap()).toBe(1)
    clock.now = 5 * MINUTE
    expect((await cached.get())._unsafeUnwrap()).toBe(2)
    expect(read).toHaveBeenCalledTimes(2)
  })

  test('shares one read between concurrent requests', async () => {
    const { read, cached } = setup()
    read.mockResolvedValue(ok(1))

    const results = await Promise.all([cached.get(), cached.get(), cached.get()])

    expect(results.map((result) => result._unsafeUnwrap())).toEqual([1, 1, 1])
    expect(read).toHaveBeenCalledTimes(1)
  })

  test('serves the last good copy when a refresh fails, without asking every time', async () => {
    const { clock, read, cached } = setup()
    read.mockResolvedValueOnce(ok(1)).mockResolvedValue(err('down'))

    await cached.get()
    clock.now = HOUR
    expect((await cached.get())._unsafeUnwrap()).toBe(1)
    expect((await cached.get())._unsafeUnwrap()).toBe(1)
    expect(read).toHaveBeenCalledTimes(2)

    clock.now = HOUR + 30_000
    expect((await cached.get())._unsafeUnwrap()).toBe(1)
    expect(read).toHaveBeenCalledTimes(3)
  })

  test('gives up on a copy six hours old', async () => {
    const { clock, read, cached } = setup()
    read.mockResolvedValueOnce(ok(1)).mockResolvedValue(err('down'))

    await cached.get()
    clock.now = 6 * HOUR
    expect((await cached.get())._unsafeUnwrapErr()).toBe('down')
  })

  test('has nothing to serve when the first read fails, and tries again after a while', async () => {
    const { clock, read, cached } = setup()
    read.mockResolvedValueOnce(err('down')).mockResolvedValueOnce(ok(1))

    expect((await cached.get())._unsafeUnwrapErr()).toBe('down')
    expect((await cached.get())._unsafeUnwrapErr()).toBe('down')
    expect(read).toHaveBeenCalledTimes(1)

    clock.now = 30_000
    expect((await cached.get())._unsafeUnwrap()).toBe(1)
  })
})
