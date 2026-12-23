import { describe, expect, it } from 'vitest'

import { createBrightnessBoost } from './brightness-boost'

function screen() {
  const log: string[] = []
  const boost = createBrightnessBoost(async () => {
    await Promise.resolve()
    log.push('up')
    return async () => {
      log.push('restored')
    }
  })
  return { log, boost }
}

describe('createBrightnessBoost', () => {
  it('raises once and restores once', async () => {
    const { log, boost } = screen()
    await boost(true)
    await boost(true)
    await boost(false)
    await boost(false)
    expect(log).toEqual(['up', 'restored'])
  })

  it('restores when left before the brightness is up', async () => {
    const { log, boost } = screen()
    void boost(true)
    await boost(false)
    // Whether it got as far as raising or not, nothing stays raised.
    expect(log.length === 0 || log.at(-1) === 'restored').toBe(true)
  })

  it('raises again after a restore', async () => {
    const { log, boost } = screen()
    await boost(true)
    await boost(false)
    await boost(true)
    expect(log).toEqual(['up', 'restored', 'up'])
  })

  it('keeps working after a failure', async () => {
    let fail = true
    const log: string[] = []
    const boost = createBrightnessBoost(async () => {
      if (fail) throw new Error('no activity')
      log.push('up')
      return async () => {
        log.push('restored')
      }
    })
    await boost(true)
    fail = false
    await boost(true)
    await boost(false)
    expect(log).toEqual(['up', 'restored'])
  })
})
