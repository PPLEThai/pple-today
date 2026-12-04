import type { Result } from 'neverthrow'

import { bridgeDeclaration, GLOBAL_FEED_ENTRY, VISIBLE_MINI_APPS_ENTRY } from './declaration'
import type { GlobalFeedObject } from './global-feed'
import { decodePlatformIdentity, visibleRolesOf } from './identity'
import { signedPathOf, verifyPlatformRequest } from './signature'

import type { ListedMiniApp } from '../mini-app/models'

export interface BridgeHandlerDeps {
  /** The Bridge's signing secret (`PPLE_BRIDGE_SIGNING_SECRET`). Unset refuses everything. */
  signingSecret: string | undefined
  globalFeedPage: (
    cursor: string | null
  ) => Promise<Result<{ objects: GlobalFeedObject[]; next: string | null }, unknown>>
  listVisibleMiniApps: (roles: string[], sub: string) => Promise<Result<ListedMiniApp[], unknown>>
  logError: (message: string, error: unknown) => void
}

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  })

/** The longest cursor the platform will send back: a `next` is at most 1 KB. */
const MAX_CURSOR_LENGTH = 1024

/**
 * Everything the pple-platform sends to PPLE Today's Bridge Address lands on
 * `/.pple/*` (pple-platform ADR-0063). Every request, handled or not, must pass
 * the `v2` signature first, or it is answered `401` with nothing about it.
 *
 * - `GET /.pple/deploy-probe` echoes `x-pple-deploy-probe`.
 * - `GET /.pple/declaration` is what PPLE Today provides.
 * - `POST /.pple/registry/global-feed/items` is a Sweep page of `today/global-feed`.
 * - `/.pple/registry/visible-mini-apps` is a Consumer's call of `today/visible-mini-apps`.
 */
export async function handleBridgeRequest(
  request: Request,
  deps: BridgeHandlerDeps
): Promise<Response> {
  const path = signedPathOf(request.url)
  if (path === null) return new Response(null, { status: 404 })

  const body = new Uint8Array(await request.arrayBuffer())
  const verified = await verifyPlatformRequest({
    secret: deps.signingSecret,
    method: request.method,
    path,
    headers: request.headers,
    body,
  })
  if (!verified) return new Response(null, { status: 401 })

  const pathname = path.split('?')[0]
  const method = request.method.toUpperCase()

  if (pathname === '/.pple/deploy-probe' && method === 'GET') {
    return new Response(request.headers.get('x-pple-deploy-probe') ?? '')
  }

  if (pathname === '/.pple/declaration' && method === 'GET') {
    return json(200, bridgeDeclaration)
  }

  const registryPrefix = '/.pple/registry/'
  if (pathname.startsWith(registryPrefix)) {
    const rest = pathname.slice(registryPrefix.length)

    if (rest === `${GLOBAL_FEED_ENTRY}/items`) {
      return sweepGlobalFeed(method, body, deps)
    }

    if (rest === VISIBLE_MINI_APPS_ENTRY || rest.startsWith(`${VISIBLE_MINI_APPS_ENTRY}/`)) {
      const tail = rest.slice(VISIBLE_MINI_APPS_ENTRY.length)
      return visibleMiniApps(request, method, tail, deps)
    }
  }

  return json(404, { error: 'not_found' })
}

async function sweepGlobalFeed(method: string, body: Uint8Array, deps: BridgeHandlerDeps) {
  if (method !== 'POST') return json(405, { error: 'method_not_allowed' })

  let cursor: unknown
  try {
    cursor = (JSON.parse(new TextDecoder().decode(body)) as { cursor?: unknown }).cursor ?? null
  } catch {
    return json(400, { error: 'invalid_body' })
  }
  if (cursor !== null && (typeof cursor !== 'string' || cursor.length > MAX_CURSOR_LENGTH)) {
    return json(400, { error: 'invalid_cursor' })
  }

  const page = await deps.globalFeedPage(cursor)
  if (page.isErr()) {
    deps.logError('Global feed sweep page failed', page.error)
    // A 5xx is retried twice by the platform before it fails the Sweep.
    return json(500, { error: 'internal_error' })
  }

  return json(200, page.value)
}

async function visibleMiniApps(
  request: Request,
  method: string,
  tail: string,
  deps: BridgeHandlerDeps
) {
  if (tail !== '' && tail !== '/') return json(404, { error: 'not_found' })
  if (method !== 'GET') return json(405, { error: 'method_not_allowed' })

  // The entry declares `userToken: required`, so the platform always sends the
  // Identity, and the signature vouches for it.
  const identity = decodePlatformIdentity(request.headers.get('x-pple-identity'))
  if (!identity) {
    deps.logError('Visible mini-apps call without a usable x-pple-identity', null)
    return json(500, { error: 'internal_error' })
  }

  const miniApps = await deps.listVisibleMiniApps(visibleRolesOf(identity), identity.actor.sub)
  if (miniApps.isErr()) {
    deps.logError('Visible mini-apps lookup failed', miniApps.error)
    return json(500, { error: 'internal_error' })
  }

  return json(200, { miniApps: miniApps.value })
}
