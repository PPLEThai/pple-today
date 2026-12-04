/**
 * Checks the pple-platform's `v2` signature on a `/.pple/*` request to this
 * External System's Bridge Address (pple-platform ADR-0063,
 * `docs/integration/bridge.md`, "The `v2` signature").
 *
 * The signature covers the method, the path from `/.pple/` on with its query,
 * every `x-pple-*` header but the two signatures, and a SHA-256 of the body. A
 * timestamp more than five minutes from now is refused, so a captured request
 * cannot be replayed. Kept free of Elysia and config imports so it is unit
 * tested on its own. Plain Web Crypto: `verify` compares in constant time.
 */
export async function verifyPlatformRequest(input: {
  /** The Bridge's signing secret. Unset means every request is refused. */
  secret: string | undefined
  method: string
  /** From `/.pple/` on, with `?` and the query, exactly as received (not decoded). */
  path: string
  headers: Headers
  /** The body exactly as received, before any parsing. Empty for none. */
  body: Uint8Array
  toleranceSeconds?: number
  /** Unix seconds. Tests only. */
  now?: number
}): Promise<boolean> {
  const { secret, method, path, headers, body, toleranceSeconds = 300 } = input
  const now = input.now ?? Math.floor(Date.now() / 1000)
  const timestamp = headers.get('x-pple-webhook-timestamp')
  const callId = headers.get('x-pple-webhook-id')
  const given = /^v2=([0-9a-f]{64})$/.exec(headers.get('x-pple-signature-v2') ?? '')?.[1]
  if (!secret || !given || !callId || !timestamp || !/^\d+$/.test(timestamp)) return false
  if (Math.abs(now - Number(timestamp)) > toleranceSeconds) return false

  const encoder = new TextEncoder()
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', body))
  const signedHeaders: [string, string][] = []
  headers.forEach((value, name) => {
    const lower = name.toLowerCase()
    if (!lower.startsWith('x-pple-')) return
    if (lower === 'x-pple-webhook-signature' || lower === 'x-pple-signature-v2') return
    signedHeaders.push([lower, value])
  })
  signedHeaders.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
  const message = [
    'v2',
    method.toUpperCase(),
    path,
    timestamp,
    callId,
    ...signedHeaders.map(([name, value]) => `${name}:${value}`),
    toHex(digest),
  ].join('\n')

  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['verify']
  )
  const mac = Uint8Array.from(given.match(/../g)!, (pair) => parseInt(pair, 16))
  return crypto.subtle.verify('HMAC', key, mac, encoder.encode(message))
}

/** The path the signature covers: from `/.pple/` on, with the query, undecoded. */
export function signedPathOf(url: string): string | null {
  const parsed = new URL(url)
  const index = parsed.pathname.indexOf('/.pple/')
  if (index === -1) return null
  return parsed.pathname.slice(index) + parsed.search
}

/** Signs as the platform does. Tests only. */
export async function signPlatformRequest(input: {
  secret: string
  method: string
  path: string
  headers: Record<string, string>
  body: Uint8Array
}): Promise<string> {
  const encoder = new TextEncoder()
  const lower = Object.entries(input.headers).map(([k, v]) => [k.toLowerCase(), v] as const)
  const get = (name: string) => lower.find(([k]) => k === name)?.[1] ?? ''
  const signed = lower
    .filter(
      ([k]) =>
        k.startsWith('x-pple-') && k !== 'x-pple-webhook-signature' && k !== 'x-pple-signature-v2'
    )
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', input.body))
  const message = [
    'v2',
    input.method.toUpperCase(),
    input.path,
    get('x-pple-webhook-timestamp'),
    get('x-pple-webhook-id'),
    ...signed.map(([k, v]) => `${k}:${v}`),
    toHex(digest),
  ].join('\n')
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(input.secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(message)))
  return `v2=${toHex(mac)}`
}

const toHex = (bytes: Uint8Array) =>
  Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
