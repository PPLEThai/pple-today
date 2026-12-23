import { ElysiaLoggerInstance } from '@pple-today/api-common/plugins'
import { err, ok, Result } from 'neverthrow'

/** PPLE Act's Registry entries (docs/activity-redesign.md). */
export const ACT_EVENTS = 'act/events'
export const ACT_MY_ACTIVITIES = 'act/my-activities'

const TIMEOUT_MS = 10_000

export type PlatformFailure =
  /** Nothing was sent: this server has no Bridge Key. */
  | { kind: 'not_configured' }
  | { kind: 'no_answer'; reason: 'timeout' | 'network' | 'unreadable' }
  /** The platform's own refusal (`x-pple-error`): the Provider was not asked, or did not answer. */
  | { kind: 'refused'; status: number; code: string }
  /** The Provider's own non-2xx answer, which its entry documents. */
  | { kind: 'provider'; status: number; code: string | null }

export interface PlatformCall {
  entry: string
  /** After the entry's name, e.g. `/home`. */
  path: string
  method?: 'GET' | 'PUT'
  query?: Record<string, string>
  body?: unknown
  userToken?: string
}

/**
 * Calls the pple-platform as PPLE Today's Bridge (its `docs/integration/bridge.md`).
 * Logs only the entry, path, status and code: the key, the person's token and
 * what was answered about them stay out.
 */
export class PlatformClient {
  constructor(
    private readonly options: {
      baseUrl: string
      bridgeKey: string | undefined
      fetch?: typeof fetch
      timeoutMs?: number
    },
    private readonly logger: Pick<ElysiaLoggerInstance, 'warn'>
  ) {}

  /** False without a Bridge Key: nothing can be asked. */
  get configured(): boolean {
    return Boolean(this.options.bridgeKey)
  }

  async call(call: PlatformCall): Promise<Result<unknown, PlatformFailure>> {
    const result = await this.send(call)
    if (result.isErr()) {
      const failure = result.error
      this.logger.warn({
        message: 'PPLE platform call failed',
        entry: call.entry,
        path: call.path,
        status: 'status' in failure ? failure.status : null,
        code:
          failure.kind === 'no_answer'
            ? failure.reason
            : failure.kind === 'not_configured'
              ? failure.kind
              : failure.code,
      })
    }
    return result
  }

  private async send(call: PlatformCall): Promise<Result<unknown, PlatformFailure>> {
    const { baseUrl, bridgeKey, timeoutMs = TIMEOUT_MS } = this.options
    if (!bridgeKey) return err({ kind: 'not_configured' })

    const url = new URL(`${baseUrl.replace(/\/+$/, '')}/${call.entry}${call.path}`)
    for (const [name, value] of Object.entries(call.query ?? {})) url.searchParams.set(name, value)

    const headers: Record<string, string> = { authorization: `Bearer ${bridgeKey}` }
    if (call.userToken !== undefined) headers['x-pple-user-token'] = call.userToken
    if (call.body !== undefined) headers['content-type'] = 'application/json'

    let response: Response
    let text: string
    try {
      response = await (this.options.fetch ?? fetch)(url.toString(), {
        method: call.method ?? 'GET',
        headers,
        body: call.body === undefined ? undefined : JSON.stringify(call.body),
        // The platform passes a Provider's 3xx through; never carry the token after it.
        redirect: 'manual',
        signal: AbortSignal.timeout(timeoutMs),
      })
      text = await response.text()
    } catch (error) {
      // The error itself is not kept: it can quote a header.
      const timedOut = error instanceof Error && ['TimeoutError', 'AbortError'].includes(error.name)
      return err({ kind: 'no_answer', reason: timedOut ? 'timeout' : 'network' })
    }

    const refusal = response.headers.get('x-pple-error')
    if (refusal !== null)
      return err({ kind: 'refused', status: response.status, code: toCode(refusal) ?? 'unknown' })

    const body = parseJson(text)
    if (!response.ok) {
      const code = (body as { error?: unknown } | null)?.error
      return err({ kind: 'provider', status: response.status, code: toCode(code) })
    }
    if (body === undefined) return err({ kind: 'no_answer', reason: 'unreadable' })
    return ok(body)
  }
}

/** An error code worth logging: a short word, never free text. */
function toCode(value: unknown): string | null {
  return typeof value === 'string' && /^[a-z0-9_]{1,64}$/i.test(value) ? value : null
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return undefined
  }
}
