import cors from '@elysiajs/cors'
import { swagger } from '@elysiajs/swagger'
import {
  getLogContextPath,
  GlobalExceptionPlugin,
  loggerBuilder,
  RequestIdPlugin,
} from '@pple-today/api-common/plugins'
import Elysia, { AnyElysia } from 'elysia'
import * as R from 'remeda'

import { createMiniAppRedirectApp } from './miniapp-redirect'
import { ApplicationController } from './modules'
import { AdminController } from './modules/admin'
// Internal (CronJob-only) route, kept out of ApplicationApiSchema so clients
// never see it in their typed route tree.
import { NotificationCallbackSweepController } from './modules/notification/callback-sweep'
// pple-platform Bridge (/.pple/*): platform-only, signed, also kept out of the schema.
import { PlatformBridgeController } from './modules/platform-bridge'
import { VersionController } from './modules/version'
import { ConfigServicePlugin } from './plugins/config'

import packageJson from '../package.json'

const configService = ConfigServicePlugin.decorator.configService

let app = new Elysia()
  .use([
    loggerBuilder({
      name: 'Global Logger',
      transport:
        configService.get('APP_ENV') === 'development'
          ? {
              target: 'pino-pretty',
              options: {
                colorize: true,
                translateTime: 'SYS:standard',
              },
            }
          : undefined,
      redact: ['headers.cookie', 'headers.authorization'],
    }).into({
      customProps: (ctx) => {
        const errorResponseBody = 'response' in ctx.error ? ctx.error.response : {}

        return errorResponseBody
      },
      autoLogging: {
        ignore: (ctx) => {
          const path = getLogContextPath(ctx)

          if (ctx.isError) {
            // NOTE: Ignore errors from Facebook webhook when the status code is 501
            const isFacebookNotSupportedError = 'code' in ctx.error && ctx.error.code === 501
            return path.startsWith('/facebook/webhook') && isFacebookNotSupportedError
          }
          if (!ctx.isError && 'response' in ctx.error) return true

          return (
            path.startsWith('/health') ||
            path.startsWith('/swagger') ||
            path.startsWith('/versions')
          )
        },
      },
    }),
    RequestIdPlugin,
    GlobalExceptionPlugin,
    ConfigServicePlugin,
    cors(),
  ])
  .use([
    ApplicationController,
    AdminController,
    VersionController,
    NotificationCallbackSweepController,
    PlatformBridgeController,
  ])

if (process.env.ENABLE_SWAGGER === 'true') {
  const getTagsFromController = (controller: AnyElysia) =>
    R.pipe(
      controller,
      R.prop('router'),
      R.prop('history'),
      R.flatMap((history) => R.pipe(history, R.prop('hooks'), R.prop('detail'), R.prop('tags'))),
      R.unique(),
      R.sort((a, b) => a.localeCompare(b))
    )

  const TAG_GROUPS: any = {
    'x-tagGroups': [
      {
        name: 'Admin',
        tags: getTagsFromController(AdminController),
      },
      {
        name: 'Application',
        tags: getTagsFromController(ApplicationController),
      },
      {
        name: 'System',
        tags: getTagsFromController(VersionController),
      },
    ],
  }

  const swaggerPlugin = swagger({
    documentation: {
      info: {
        title: 'PPLE Today API',
        version: packageJson.version,
      },
      ...TAG_GROUPS,
      components: {
        securitySchemes: {
          accessToken: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
            description: 'Bearer Token',
          },
          _developmentLogin: {
            type: 'oauth2',
            flows: {
              authorizationCode: {
                authorizationUrl: `${configService.get('DEVELOPMENT_OIDC_URL')}/oauth/v2/authorize`,
                tokenUrl: `${configService.get('DEVELOPMENT_OIDC_URL')}/oauth/v2/token`,
                scopes: {
                  openid: 'OpenID scope',
                  profile: 'Profile scope',
                  phone: 'Phone scope',
                },
                'x-scalar-client-id': configService.get('DEVELOPMENT_OIDC_CLIENT_ID'),
                'x-usePkce': 'SHA-256',
                selectedScopes: ['openid', 'profile', 'phone'],
              } as any,
            },
            description: 'Development login for testing purposes',
          },
        },
      },
      security: [{ _developmentLogin: [] }],
    },
  })

  const response = swaggerPlugin.router.history[0].handler as unknown as Response
  const hooks = swaggerPlugin.router.history[0].hooks

  let body: string = ''

  app = app.use(swaggerPlugin).get(
    '/swagger',
    async () => {
      if (!body) body = await response.text()
      return new Response(body, {
        headers: {
          'content-type': 'text/html; charset=utf8',
        },
      })
    },
    hooks
  )
}

const port = configService.get('PORT')
const miniAppRedirectPort = configService.get('MINIAPP_REDIRECT_PORT')

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`)
})

createMiniAppRedirectApp().listen(miniAppRedirectPort, () => {
  console.log(`Mini app redirect server is running on http://localhost:${miniAppRedirectPort}`)
})
