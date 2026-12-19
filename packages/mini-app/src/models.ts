import z from 'zod'

export const IdTokenPayloadSchema = z.object({
  iss: z.string(),
  sub: z.string(),
  aud: z.union([z.string(), z.array(z.string())]),
  exp: z.number(),
  iat: z.number(),
  azp: z.string().optional(),
  client_id: z.string().optional(),
  at_hash: z.string().optional(),
  sid: z.string().optional(),
})
export type IdTokenPayload = z.infer<typeof IdTokenPayloadSchema>

/**
 * The KYC Status from PPLE ID's `/api/kyc/status` (formerly the userinfo
 * `kyc` block). It says whether the person has proven their identity, never
 * who they are: the verified name and ID number only
 * reach the app's server through the PPLE Platform.
 */
export const KycSchema = z.object({
  status: z.enum(['none', 'pending_review', 'verified', 'rejected']),
  verified: z.boolean(),
  verifiedAt: z.string().nullable(),
  /** `membership` when party membership already proved the identity. */
  source: z.enum(['membership', 'kyc']).nullable(),
})
export type Kyc = z.infer<typeof KycSchema>

/**
 * Secure-login metadata from PPLE ID's `/oidc/v1/userinfo` when the session was
 * obtained with `pple:secure_login` (or for a client with mandatory secure login).
 */
export const SecureAuthSchema = z.object({
  active: z.boolean(),
  auth_method: z.enum(['passkey', 'passkey_enrolled', 'otp_sms', 'otp_email']),
  auth_time: z.number(),
  expires_at: z.number(),
})
export type SecureAuth = z.infer<typeof SecureAuthSchema>

export const UserInfoSchema = z.object({
  sub: z.string(),
  name: z.string().optional(),
  given_name: z.string().optional(),
  family_name: z.string().optional(),
  updated_at: z.number().optional(),
  phone_number: z.string().optional(),
  phone_number_verified: z.boolean().optional(),
  // Absent from PPLE ID versions without KYC. A block this SDK cannot read (a
  // status added later) is dropped rather than failing the whole profile.
  kyc: KycSchema.optional().catch(undefined),
  // Absent for regular (non-secure-login) sessions. A block this SDK cannot
  // read (an auth method added later) is dropped rather than failing the profile.
  secure_auth: SecureAuthSchema.optional().catch(undefined),
})
export type UserInfo = z.infer<typeof UserInfoSchema>

/** What PPLE ID appends to `return_to` when the user leaves `/kyc`. */
export const KycResultSchema = z.enum(['passed', 'pending_review', 'cancelled'])
export type KycResult = z.infer<typeof KycResultSchema>

export const AccessTokenDetailsSchema = z.object({
  accessToken: z.string(),
  idToken: z.string(),
  tokenType: z.string(),
  expiresIn: z.string(),
})
export type AccessTokenDetails = z.infer<typeof AccessTokenDetailsSchema>

export const BridgeSessionSchema = z.object({
  accessToken: z.string(),
  idToken: z.string(),
  tokenType: z.string(),
  expiresIn: z.number(),
})
export type BridgeSession = z.infer<typeof BridgeSessionSchema>

export const BridgeResponseSchema = z.discriminatedUnion('status', [
  z.object({
    type: z.literal('pple:session-response'),
    requestId: z.string(),
    status: z.literal('ok'),
    session: BridgeSessionSchema,
  }),
  z.object({
    type: z.literal('pple:session-response'),
    requestId: z.string(),
    status: z.literal('denied'),
    reason: z.string(),
  }),
])

export const RoleSwitchResponseSchema = z.discriminatedUnion('status', [
  z.object({
    type: z.literal('pple:role-switch-response'),
    requestId: z.string(),
    status: z.literal('switched'),
    activePersonId: z.number(),
    // Absent for apps that do not require authentication.
    session: BridgeSessionSchema.optional(),
  }),
  z.object({
    type: z.literal('pple:role-switch-response'),
    requestId: z.string(),
    status: z.enum(['unchanged', 'cancelled']),
  }),
  z.object({
    type: z.literal('pple:role-switch-response'),
    requestId: z.string(),
    status: z.literal('denied'),
    reason: z.string(),
  }),
])
export type RoleSwitchResponse = z.infer<typeof RoleSwitchResponseSchema>

// PPLE ID `GET /api/me` — only the fields the web role picker reads.
export const EligiblePersonSchema = z.object({
  id: z.number(),
  role: z.string(),
  role_label: z.string().nullish(),
  supervisor_full_name: z.string().nullish(),
  supervisor_role_label: z.string().nullish(),
})
export type EligiblePerson = z.infer<typeof EligiblePersonSchema>

export const SsoMeResponseSchema = z.object({
  data: z.object({
    active_pple_person_id: z.number().nullish(),
    approved_roles: z.array(EligiblePersonSchema).nullish(),
  }),
})

export const SaveFileDeniedReasonSchema = z.enum([
  'unsupported-type',
  'too-large',
  'busy',
  'insecure-origin',
  'not-allowed',
  'error',
])
export type SaveFileDeniedReason = z.infer<typeof SaveFileDeniedReasonSchema>

export const SaveFileResponseSchema = z.discriminatedUnion('status', [
  // The share sheet was shown and has closed. Whether the user saved, sent
  // or dismissed it, iOS and Android do not say.
  z.object({ type: z.literal('pple:save-file-response'), status: z.literal('presented') }),
  z.object({
    type: z.literal('pple:save-file-response'),
    status: z.literal('denied'),
    reason: SaveFileDeniedReasonSchema,
  }),
])
export type SaveFileResponse = z.infer<typeof SaveFileResponseSchema>

export const OpenExternalDeniedReasonSchema = z.enum([
  'invalid-url',
  'not-allowed',
  'unsupported',
  'busy',
  'error',
])
export type OpenExternalDeniedReason = z.infer<typeof OpenExternalDeniedReasonSchema>

export const OpenExternalResponseSchema = z.discriminatedUnion('status', [
  // The system handed the URL to the browser (or the app that claims it).
  z.object({ type: z.literal('pple:open-external-response'), status: z.literal('opened') }),
  z.object({
    type: z.literal('pple:open-external-response'),
    status: z.literal('denied'),
    // A reason this SDK does not know (a newer host) reads as `error`.
    reason: OpenExternalDeniedReasonSchema.catch('error'),
  }),
])
export type OpenExternalResponse = z.infer<typeof OpenExternalResponseSchema>
