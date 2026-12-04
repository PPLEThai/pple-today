import Elysia from 'elysia'

import { GlobalFeedDataset } from './global-feed'
import { handleBridgeRequest } from './handler'

import { ConfigServicePlugin } from '../../plugins/config'
import { ElysiaLoggerPlugin } from '../../plugins/log'
import { PrismaServicePlugin } from '../../plugins/prisma'
import { FileServerServicePlugin } from '../files/services'
import { MiniAppServicePlugin } from '../mini-app/services'

/**
 * PPLE Today's side of its pple-platform Bridge (ADR-0063): the platform calls
 * `<Bridge Address>/.pple/*`, signed with the Bridge's signing secret. Kept out
 * of `ApplicationController`, like the callback sweep, so it never appears in
 * the clients' typed route tree. The body is left unparsed: the signature is
 * over its exact bytes.
 */
export const PlatformBridgeController = new Elysia({ name: 'PlatformBridgeController' })
  .use([
    ConfigServicePlugin,
    PrismaServicePlugin,
    FileServerServicePlugin,
    MiniAppServicePlugin,
    ElysiaLoggerPlugin({ name: 'PlatformBridge' }),
  ])
  .decorate(
    ({ configService, prismaService, fileServerService, miniAppService, loggerService }) => {
      const globalFeed = new GlobalFeedDataset(prismaService, fileServerService)
      return {
        platformBridgeDeps: {
          signingSecret: configService.get('PPLE_BRIDGE_SIGNING_SECRET'),
          globalFeedPage: (cursor: string | null) => globalFeed.page(cursor),
          listVisibleMiniApps: (roles: string[], sub: string) =>
            miniAppService.listMiniApps(roles, sub),
          logError: (message: string, error: unknown) =>
            loggerService.error({ message, details: error }),
        },
      }
    }
  )
  .all(
    '/.pple/*',
    ({ request, platformBridgeDeps }) => handleBridgeRequest(request, platformBridgeDeps),
    {
      parse: 'none',
      detail: { hide: true },
    }
  )
