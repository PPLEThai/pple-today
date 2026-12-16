import { z } from 'zod/v4'

// An env var left blank in `.env` arrives as '' rather than undefined. For an
// optional setting, blank means "not set" — not a value that fails `.min(1)`
// and takes the whole app down at launch.
const optionalString = z.preprocess(
  (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
  z.string().trim().min(1).optional()
)

const environmentSchema = z.object({
  EXPO_PUBLIC_APP_ENVIRONMENT: z
    .enum(['local', 'development', 'staging', 'production'])
    .default('local'),
  EXPO_PUBLIC_OIDC_BASE_URL: z.url(),
  EXPO_PUBLIC_OIDC_CLIENT_ID: z.string().min(1),
  EXPO_PUBLIC_BACKEND_BASE_URL: z.url(),
  EXPO_PUBLIC_ALLOWED_MINI_APP_ORIGIN_REDIRECT: z.url(),
  // Slug of the mini app whose token is used to switch the SSO AD active role.
  EXPO_PUBLIC_PPLE_ID_MINI_APP_SLUG: z.string().min(1).default('pple-id'),
  // The party member system (ระบบสมาชิกพรรค) mini app. Setting the slug turns on
  // the buttons of the profile tab's สถานะสมาชิกพรรค section (register, renew,
  // view); unset, the section shows the PPLE ID status only. The paths are
  // relative to the mini app; unset opens its root.
  EXPO_PUBLIC_MEMBER_MINI_APP_SLUG: optionalString,
  EXPO_PUBLIC_MEMBER_MINI_APP_REGISTER_PATH: optionalString,
  EXPO_PUBLIC_MEMBER_MINI_APP_RENEW_PATH: optionalString,
  EXPO_PUBLIC_MEMBER_MINI_APP_PROFILE_PATH: optionalString,
})
// Might safeParse and log error instead
export const environment = environmentSchema.parse({
  EXPO_PUBLIC_APP_ENVIRONMENT: process.env.EXPO_PUBLIC_APP_ENVIRONMENT,
  EXPO_PUBLIC_OIDC_BASE_URL: process.env.EXPO_PUBLIC_OIDC_BASE_URL,
  EXPO_PUBLIC_OIDC_CLIENT_ID: process.env.EXPO_PUBLIC_OIDC_CLIENT_ID,
  EXPO_PUBLIC_BACKEND_BASE_URL: process.env.EXPO_PUBLIC_BACKEND_BASE_URL,
  EXPO_PUBLIC_ALLOWED_MINI_APP_ORIGIN_REDIRECT:
    process.env.EXPO_PUBLIC_ALLOWED_MINI_APP_ORIGIN_REDIRECT,
  EXPO_PUBLIC_PPLE_ID_MINI_APP_SLUG: process.env.EXPO_PUBLIC_PPLE_ID_MINI_APP_SLUG,
  // Each EXPO_PUBLIC_ var is read by its full name: Expo inlines them at build
  // time and only recognises a literal `process.env.NAME`.
  EXPO_PUBLIC_MEMBER_MINI_APP_SLUG: process.env.EXPO_PUBLIC_MEMBER_MINI_APP_SLUG,
  EXPO_PUBLIC_MEMBER_MINI_APP_REGISTER_PATH: process.env.EXPO_PUBLIC_MEMBER_MINI_APP_REGISTER_PATH,
  EXPO_PUBLIC_MEMBER_MINI_APP_RENEW_PATH: process.env.EXPO_PUBLIC_MEMBER_MINI_APP_RENEW_PATH,
  EXPO_PUBLIC_MEMBER_MINI_APP_PROFILE_PATH: process.env.EXPO_PUBLIC_MEMBER_MINI_APP_PROFILE_PATH,
})
