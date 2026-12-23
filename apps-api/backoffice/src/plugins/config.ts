import { createConfigServicePlugin } from '@pple-today/api-common/plugins'
import { t } from 'elysia'

export const envSchema = t.Object({
  PORT: t.Number({ default: 5000 }),
  MINIAPP_REDIRECT_PORT: t.Number({
    default: 2002,
    description: 'Port for the mini app redirect server',
  }),
  MINIAPP_REDIRECT_ORIGIN: t.String({
    default: 'https://miniapp.peoplesparty.or.th',
    description:
      'Public HTTPS origin of the mini-app redirect host (no trailing slash). Used to build MINI_APP notification destinations from app-bound linkPath values; must match the mobile client’s EXPO_PUBLIC_ALLOWED_MINI_APP_ORIGIN_REDIRECT.',
    format: 'uri',
  }),
  MINIAPP_IOS_TEAM_ID: t.Optional(
    t.String({
      description: 'Apple Developer Team ID for Universal Links (AASA appID prefix)',
    })
  ),
  MINIAPP_IOS_BUNDLE_ID: t.Optional(
    t.String({
      description: 'iOS bundle identifier (must match PPLE Today app DEVELOPER_APP_IDENTIFIER)',
    })
  ),
  MINIAPP_ANDROID_PACKAGE_NAME: t.Optional(
    t.String({
      description: 'Android application ID for App Links (assetlinks.json)',
    })
  ),
  MINIAPP_ANDROID_SHA256_CERT_FINGERPRINTS: t.Optional(
    t.String({
      description:
        'Comma-separated SHA-256 cert fingerprints for App Links verification (upload + Play signing certs)',
    })
  ),
  DATABASE_URL: t.String(),
  DATABASE_POOL_MAX: t.Number({
    default: 10,
    description:
      'Database connections per API pod. Keep pods x this under the Postgres connection limit, which other services share.',
  }),
  DATABASE_POOL_CONNECTION_TIMEOUT_MS: t.Number({
    default: 5000,
    description:
      'How long a query waits for a free pooled connection before failing, instead of waiting forever.',
  }),
  APP_ENV: t.Union([t.Literal('development'), t.Literal('production')], {
    default: 'production',
  }),

  API_BASE_URL: t.String({
    description: 'Base URL for backoffice API',
  }),

  OIDC_URL: t.String({ description: 'OIDC URL for authentication' }),
  OIDC_KEY_ID: t.String({ description: 'Key ID for OIDC' }),
  OIDC_CLIENT_ID: t.String({ description: 'Client ID for OIDC' }),
  OIDC_PRIVATE_JWT_KEY: t.String({
    description: 'Private JWT key for OIDC',
  }),

  ENABLE_SWAGGER: t
    .Transform(
      t.Union([t.Literal('true'), t.Literal('false')], {
        default: 'false',
      })
    )
    .Decode((value) => value === 'true')
    .Encode((value) => (value ? 'true' : 'false')),
  ZITADEL_API_URL: t.Optional(
    t.String({
      description: 'Base URL of the Zitadel instance for Management API calls',
    })
  ),
  ZITADEL_PAT: t.Optional(
    t.String({
      description: 'Personal access token of the Zitadel machine user used for the Management API',
    })
  ),
  ZITADEL_PROJECT_ID: t.Optional(
    t.String({
      description: 'Zitadel project ID ("PPLE Mini App") where OIDC apps are created',
    })
  ),
  ZITADEL_ORG_ID: t.Optional(
    t.String({
      description: 'Zitadel organization ID (sent as x-zitadel-orgid header)',
    })
  ),
  ZITADEL_LOGIN_V2_BASE_URI: t.String({
    default: 'https://id.peoplesparty.or.th/',
    description: 'Base URI of the new Login UI (Login V2) applied to created OIDC apps',
  }),
  DEFAULT_MINI_APP_CLIENT_ID: t.Optional(
    t.String({
      description: 'Fallback OIDC client ID for mini apps that do not require authentication',
    })
  ),
  AD_ROLE_OPTIONS_URL: t.String({
    default: 'https://id.peoplesparty.or.th/api/internal/config/extra_roles',
    description:
      'URL returning the SSO AD extra-role options ([{label, value}]); called with the internal SSO bearer token (SSO_INTERNAL_TOKEN)',
  }),
  SSO_INTERNAL_TOKEN: t.Optional(
    t.String({
      description:
        'Internal bearer token used to call the SSO internal APIs: AD role options, and the AD role holders a ROLE notification from the admin portal is sent to (`OIDC_URL`/api/internal/recipients)',
    })
  ),

  PLATFORM_SERVICE_TOKEN: t.Optional(
    t.String({
      description:
        'Bearer token the pple-platform provisioner presents to the `/platform` service API. Dedicated to the platform consumer and separate from admin/user auth; when unset, the platform API rejects every request.',
    })
  ),

  DEVELOPMENT_OIDC_URL: t.Optional(
    t.String({
      description: 'Development OIDC URL for testing purposes',
    })
  ),
  DEVELOPMENT_OIDC_CLIENT_ID: t.Optional(
    t.String({
      description: 'Development OIDC Client ID for testing purposes',
    })
  ),

  FACEBOOK_API_URL: t.String({
    default: 'https://graph.facebook.com/v23.0',
    description: 'Base URL for Facebook Graph API',
  }),
  FACEBOOK_APP_ID: t.String({ description: 'Facebook App ID' }),
  FACEBOOK_APP_SECRET: t.String({ description: 'Facebook App Secret' }),
  FACEBOOK_WEBHOOK_VERIFY_TOKEN: t.String({
    description: 'Token used to verify Facebook webhook requests',
  }),

  GCP_PROJECT_ID: t.Optional(
    t.String({
      description: 'Google Cloud Project ID',
    })
  ),
  GCP_CLIENT_EMAIL: t.Optional(
    t.String({
      description: 'Google Cloud Client Email',
    })
  ),
  GCP_PRIVATE_KEY: t.Optional(
    t.String({
      description: 'Google Cloud Private Key',
    })
  ),
  GCP_STORAGE_BUCKET_NAME: t.String({
    description: 'Google Cloud Storage Bucket Name',
  }),

  BALLOT_CRYPTO_DOMAIN: t.String({
    description: 'Domain of ballot crypto service',
  }),
  BALLOT_CRYPTO_TO_BACKOFFICE_KEY: t.String({
    description: 'API key for authenticate ballot crypto',
  }),
  BACKOFFICE_TO_BALLOT_CRYPTO_KEY: t.String({
    description: 'API key for authenticate backoffice',
  }),

  FIREBASE_PROJECT_ID: t.String({
    description: 'Firebase Project Id',
  }),
  FIREBASE_CLIENT_EMAIL: t.String({
    description: 'Firebase Client Email',
  }),
  FIREBASE_PRIVATE_KEY: t.String({
    description: 'Firebase Private Key',
  }),

  ANDROID_BRANDED_PUSH_DISABLED: t
    .Transform(
      t.Union([t.Literal('true'), t.Literal('false')], {
        default: 'false',
        description:
          'Kill switch for Android app-branded pushes. When true, every Android token receives the legacy `notification` payload regardless of the capability it registered — branding degrades to unbranded and delivery is restored without an app release. The mitigation for a data-only push being dropped by OEM background restrictions.',
      })
    )
    .Decode((value) => value === 'true')
    .Encode((value) => (value ? 'true' : 'false')),

  INTERACTIVE_NOTIFICATIONS_ENABLED: t
    .Transform(
      t.Union([t.Literal('true'), t.Literal('false')], {
        default: 'false',
        description:
          'Feature flag for interactive notifications. While false, a send that includes `interaction` is refused with 400 rather than silently dropped.',
      })
    )
    .Decode((value) => value === 'true')
    .Encode((value) => (value ? 'true' : 'false')),
  NOTIFICATION_RESPONSE_TOKEN_SECRET: t.Optional(
    t.String({
      description:
        'HMAC secret for the per-recipient response token carried in interactive pushes (tray actions). Without it, no tray data is sent.',
    })
  ),
  NOTIFICATION_RESPONSE_TOKEN_SECRET_PREVIOUS: t.Optional(
    t.String({
      description:
        'The previous `NOTIFICATION_RESPONSE_TOKEN_SECRET`, kept for one token lifetime (up to 30 days) after a rotation so tokens already in flight still verify. Tokens are always minted with the current secret.',
    })
  ),
  TRAY_INTERACTION_DISABLED: t
    .Transform(
      t.Union([t.Literal('true'), t.Literal('false')], {
        default: 'false',
        description:
          'Kill switch for tray actions on both platforms. When true, interactive pushes carry no tray data and a tap opens the form. Does not affect branding.',
      })
    )
    .Decode((value) => value === 'true')
    .Encode((value) => (value ? 'true' : 'false')),
  LIVE_ACTIVITY_DISABLED: t
    .Transform(
      t.Union([t.Literal('true'), t.Literal('false')], {
        default: 'false',
        description:
          'Kill switch for iOS Live Activities. When true, `liveActivity` sends fall back to the normal push and no Live Activity end pushes are sent.',
      })
    )
    .Decode((value) => value === 'true')
    .Encode((value) => (value ? 'true' : 'false')),
  PLATFORM_CALLBACK_RELAY_URL: t.Optional(
    t.String({
      description:
        'Base URL of the pple-platform relay that delivers notification responses to PLATFORM apps',
    })
  ),
  PLATFORM_CALLBACK_RELAY_TOKEN: t.Optional(
    t.String({
      description: 'Bearer token for the pple-platform notification-response relay',
    })
  ),
  PPLE_BRIDGE_SIGNING_SECRET: t.Optional(
    t.String({
      description:
        "Signing secret of PPLE Today's Bridge on the pple-platform (ADR-0063). Every request to /.pple/* must carry the platform's v2 signature made with it; when unset, every such request is answered 401.",
    })
  ),
  PPLE_BRIDGE_KEY: t.Optional(
    t.String({
      description:
        "PPLE Today's Bridge Key on the pple-platform. Used to call the platform's Services and Datasets (PPLE Act's `act/events` and `act/my-activities`). When unset, every /activities route answers 503 ACTIVITY_UNAVAILABLE.",
    })
  ),
  PPLE_ACTIVITY_PREVIEW: t
    .Transform(
      t.Union([t.Literal('true'), t.Literal('false')], {
        default: 'false',
        description:
          'For test environments only: shows the PPLE Act screens while PPLE Act still answers `production: false` (it holds a copy of the old site’s events until the final move).',
      })
    )
    .Decode((value) => value === 'true')
    .Encode((value) => (value ? 'true' : 'false')),
  PPLE_ACTIVITY_PREVIEW_ROLES: t.Optional(
    t.String({
      description:
        'Comma-separated AD roles or extra roles, without the `pple-ad:` prefix (`platform:admin`), whose holders see the PPLE Act screens while PPLE Act still answers `production: false`. Safe in production. Everyone else is unaffected, but each signed-in `/activities/status` then asks the SSO for the caller’s roles, so unset it once PPLE Act is on.',
    })
  ),
  PPLE_SERVICES_BASE_URL: t.String({
    default: 'https://services.ppleth.ai',
    description: "The pple-platform's services address",
    format: 'uri',
  }),
  NOTIFICATION_CALLBACK_SWEEP_TOKEN: t.Optional(
    t.String({
      description:
        'Bearer token for the internal POST /internal/notification-callbacks/sweep route called by the gitops CronJob. When unset the route rejects every request.',
    })
  ),
  NOTIFICATION_CALLBACK_SECRET_KEY: t.Optional(
    t.String({
      description:
        'Encryption key for the stored per-app notification callback signing secrets (MiniApp.notificationCallbackSecret)',
    })
  ),
  NOTIFICATION_CALLBACK_SECRET_KEY_PREVIOUS: t.Optional(
    t.String({
      description:
        'Previous NOTIFICATION_CALLBACK_SECRET_KEY, kept while rotating the key. Only used to decrypt stored secrets; new ones are always encrypted with the current key.',
    })
  ),

  SMS_SERVICE_BASE_URL: t.Optional(
    t.String({
      description: 'Base URL for SMS service provider',
    })
  ),
  SMS_SERVICE_API_KEY: t.Optional(
    t.String({
      description: 'API key for SMS service provider',
    })
  ),
  SMS_SERVICE_SECRET_KEY: t.Optional(
    t.String({
      description: 'Secret key for SMS service provider',
    })
  ),
  SMS_SERVICE_SENDER_NAME: t.Optional(
    t.String({
      description: 'Sender name displayed in outbound SMS messages',
    })
  ),

  IMAGE_SERVER_BASE_URL: t.String({
    description: 'Base URL for image server',
  }),
  PPLE_ACTIVITY_BASE_URL: t.String({
    description: 'Base URL for PPLE Activity API',
    format: 'uri',
  }),
  PPLE_ACTIVITY_CACHE_TIME: t.Optional(
    t.Number({
      description: 'Cache time for PPLE Activity API responses in seconds',
    })
  ),
})

export const ConfigServicePlugin = createConfigServicePlugin({
  autoLoadEnv: true,
  schema: envSchema,
})
