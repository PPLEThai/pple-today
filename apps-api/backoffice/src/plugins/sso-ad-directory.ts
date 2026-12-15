import Elysia from 'elysia'

import { ConfigServicePlugin } from './config'

import { SsoAdDirectory } from '../utils/sso-ad-directory'

export const SsoAdDirectoryPlugin = new Elysia({ name: 'SsoAdDirectory' })
  .use(ConfigServicePlugin)
  .decorate(({ configService }) => ({
    ssoAdDirectory: new SsoAdDirectory({
      ssoUrl: configService.get('OIDC_URL'),
      roleOptionsUrl: configService.get('AD_ROLE_OPTIONS_URL'),
      internalToken: configService.get('SSO_INTERNAL_TOKEN'),
    }),
  }))
