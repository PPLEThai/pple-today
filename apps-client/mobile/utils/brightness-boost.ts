/**
 * Turns the screen's brightness up and back down. The steps run one after the
 * other, so leaving a screen before the brightness is up still restores it.
 */
export function createBrightnessBoost(
  /** Turns it up, and answers how to put it back. */
  raise: () => Promise<() => Promise<void>>
): (boosted: boolean) => Promise<void> {
  let wanted = false
  let restore: (() => Promise<void>) | null = null
  let queue = Promise.resolve()

  const apply = async () => {
    if (wanted && !restore) {
      restore = await raise()
    } else if (!wanted && restore) {
      const undo = restore
      restore = null
      await undo()
    }
  }

  return (boosted) => {
    wanted = boosted
    // Best effort: a screen still shows its code at any brightness.
    queue = queue.then(apply).catch(() => {})
    return queue
  }
}
