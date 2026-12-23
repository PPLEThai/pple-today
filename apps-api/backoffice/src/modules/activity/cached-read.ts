import { ok, Result } from 'neverthrow'

const FRESH_MS = 5 * 60_000
/** How old a copy may be and still stand in when a refresh fails. */
const MAX_STALE_MS = 6 * 60 * 60_000
/** After a failed refresh, so that requests do not all wait out a platform that is down. */
const RETRY_MS = 30_000

/**
 * A per-pod copy of an answer that is the same for everyone (a public Dataset).
 * Never for an answer about a person.
 */
export class CachedRead<T, E> {
  private copy: { value: T; readAt: number } | null = null
  private failure: { result: Result<T, E>; at: number } | null = null
  private inFlight: Promise<Result<T, E>> | null = null

  constructor(
    private readonly read: () => Promise<Result<T, E>>,
    private readonly now: () => number
  ) {}

  async get(): Promise<Result<T, E>> {
    const age = this.copy ? this.now() - this.copy.readAt : Infinity
    if (this.copy && age < FRESH_MS) return ok(this.copy.value)
    if (this.failure && this.now() - this.failure.at < RETRY_MS)
      return this.copy && age < MAX_STALE_MS ? ok(this.copy.value) : this.failure.result

    // Concurrent requests share one read.
    this.inFlight ??= this.refresh().finally(() => {
      this.inFlight = null
    })
    return this.inFlight
  }

  private async refresh(): Promise<Result<T, E>> {
    const result = await this.read()
    if (result.isOk()) {
      this.copy = { value: result.value, readAt: this.now() }
      this.failure = null
      return result
    }

    this.failure = { result, at: this.now() }
    if (this.copy && this.now() - this.copy.readAt < MAX_STALE_MS) return ok(this.copy.value)
    return result
  }
}
