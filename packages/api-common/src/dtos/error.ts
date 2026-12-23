import { TAnySchema } from '@sinclair/typebox'
import { InvertedStatusMap, t } from 'elysia'

import { NotificationInteraction } from './notification'

export type InternalErrorSchema = {
  status: keyof InvertedStatusMap
  data?: TAnySchema
}
export type InternalErrorSchemas = Record<string, null | InternalErrorSchema>

const COMMON_ERROR_SCHEMA = {
  BAD_REQUEST: {
    status: 400,
  },
  UNAUTHORIZED: {
    status: 401,
  },
  FORBIDDEN: {
    status: 403,
  },
  NOT_FOUND: {
    status: 404,
  },
  VALIDATION_ERROR: {
    status: 422,
  },
  INTERNAL_SERVER_ERROR: {
    status: 500,
  },
  NOT_IMPLEMENTED: {
    status: 501,
  },
} satisfies InternalErrorSchemas

const FILE_ERROR_SCHEMA = {
  FILE_UPLOAD_ERROR: {
    status: 500,
  },
  FILE_DELETE_ERROR: {
    status: 500,
  },
  FILE_CREATE_SIGNED_URL_ERROR: {
    status: 500,
  },
  FILE_MOVE_ERROR: {
    status: 500,
  },
  FILE_UNSUPPORTED_MIME_TYPE: {
    status: 400,
  },
  FILE_CHANGE_PERMISSION_ERROR: {
    status: 500,
  },
  FILE_ROLLBACK_FAILED: {
    status: 500,
  },
} satisfies InternalErrorSchemas

const AUTH_ERROR_SCHEMA = {
  AUTH_USER_NOT_FOUND: {
    status: 401,
  },
  AUTH_USER_ALREADY_EXISTS: {
    status: 409,
  },
} satisfies InternalErrorSchemas

const ANNOUNCEMENT_ERROR_SCHEMA = {
  ANNOUNCEMENT_NOT_FOUND: {
    status: 404,
  },
  ANNOUNCEMENT_INVALID_DRAFT: {
    status: 400,
  },
} satisfies InternalErrorSchemas

export const BANNER_ERROR_SCHEMA = {
  BANNER_NOT_FOUND: {
    status: 404,
  },
  BANNER_INVALID_INPUT: {
    status: 400,
  },
  BANNER_PUBLISHING_LIMIT_REACHED: {
    status: 409,
  },
  BANNER_MOVING_POSITION_INVALID: {
    status: 409,
  },
  BANNER_INVALID_IN_APP_NAVIGATION: {
    status: 400,
  },
} satisfies InternalErrorSchemas

const FEED_ERROR_SCHEMA = {
  FEED_ITEM_NOT_FOUND: {
    status: 404,
  },
  FEED_ITEM_COMMENT_NOT_FOUND: {
    status: 404,
  },
  FEED_ITEM_REACTION_NOT_FOUND: {
    status: 404,
  },
  FEED_ITEM_REACTION_ALREADY_EXISTS: {
    status: 409,
  },
  FEED_ITEM_ALREADY_EXISTED: {
    status: 409,
  },
} satisfies InternalErrorSchemas

const ABOUT_US_ERROR_SCHEMA = {
  ABOUT_US_NOT_FOUND: {
    status: 404,
  },
} satisfies InternalErrorSchemas

const USER_ERROR_SCHEMA = {
  USER_FOLLOWING_TOPIC_NOT_FOUND: {
    status: 422,
  },
  USER_ALREADY_DONE_ONBOARDING: {
    status: 409,
  },
  USER_INVALID_INPUT: {
    status: 400,
  },
  USER_NOT_FOUND: {
    status: 404,
  },
  USER_ALREADY_FOLLOWS: {
    status: 409,
  },
  USER_NOT_FOLLOWS: {
    status: 404,
  },
} satisfies InternalErrorSchemas

const FACEBOOK_ERROR_SCHEMA = {
  FACEBOOK_INVALID_RESPONSE: {
    status: 400,
  },
  FACEBOOK_INVALID_ACCESS_TOKEN: {
    status: 401,
  },
  FACEBOOK_API_ERROR: {
    status: 500,
  },
  FACEBOOK_PAGE_ALREADY_LINKED: {
    status: 409,
  },
  FACEBOOK_LINKED_PAGE_NOT_FOUND: {
    status: 404,
  },
  FACEBOOK_WEBHOOK_VERIFICATION_FAILED: {
    status: 400,
  },
  FACEBOOK_WEBHOOK_INVALID_SIGNATURE: {
    status: 400,
  },
  FACEBOOK_WEBHOOK_NOT_SUPPORTED: {
    status: 501,
  },
  FACEBOOK_PAGE_NOT_FOUND: {
    status: 404,
  },
  FACEBOOK_PAGE_AUTHOR_NOT_FOUND: {
    status: 404,
  },
  FACEBOOK_INSUFFICIENT_PERMISSION: {
    status: 403,
  },
  FACEBOOK_INSUFFICIENT_PAGE_ROLE: {
    status: 403,
  },
} satisfies InternalErrorSchemas

const POLL_ERROR_SCHEMA = {
  POLL_NOT_FOUND: {
    status: 404,
  },
  POLL_ALREADY_VOTED: {
    status: 409,
  },
  POLL_OPTION_NOT_FOUND: {
    status: 404,
  },
  POLL_VOTE_NOT_FOUND: {
    status: 404,
  },
  POLL_ALREADY_ENDED: {
    status: 403,
  },
} satisfies InternalErrorSchemas

const HASHTAG_ERROR_SCHEMA = {
  HASHTAG_NOT_FOUND: {
    status: 404,
  },
  HASHTAG_INVALID_INPUT: {
    status: 400,
  },
} satisfies InternalErrorSchemas

const TOPIC_ERROR_SCHEMA = {
  TOPIC_NOT_FOUND: {
    status: 404,
  },
  TOPIC_INVALID_INPUT: {
    status: 400,
  },
  TOPIC_CANNOT_FOLLOW_SUSPENDED: {
    status: 409,
  },
  TOPIC_ALREADY_FOLLOWED: {
    status: 409,
  },
  TOPIC_NOT_FOLLOWED: {
    status: 409,
  },
} satisfies InternalErrorSchemas

const EVENT_ERROR_SCHEMA = {
  EVENT_FAILED_TO_FETCH: {
    status: 500,
  },
} satisfies InternalErrorSchemas

const ACTIVITY_ERROR_SCHEMA = {
  // The event is not there, or this person cannot open it.
  ACTIVITY_NOT_FOUND: {
    status: 404,
  },
  // Refused while acting for someone else (saving an event, the journey).
  ACTIVITY_DELEGATED: {
    status: 403,
  },
  // PPLE Act or the platform cannot answer, or this server has no Bridge Key.
  ACTIVITY_UNAVAILABLE: {
    status: 503,
  },
} satisfies InternalErrorSchemas

const ELECTION_ERROR_SCHEMA = {
  ELECTION_NOT_FOUND: {
    status: 404,
  },
  ELECTION_REGISTER_TO_INVALID_TYPE: {
    status: 409,
  },
  ELECTION_NOT_IN_REGISTER_PERIOD: {
    status: 409,
  },
  ELECTION_WITHDRAW_TO_INVALID_TYPE: {
    status: 409,
  },
  ELECTION_NOT_IN_VOTE_PERIOD: {
    status: 409,
  },
  ELECTION_IN_VOTE_PERIOD: {
    status: 409,
  },
  ELECTION_VOTE_TO_INVALID_TYPE: {
    status: 409,
  },
  ELECTION_USER_ALREADY_VOTE: {
    status: 409,
  },
  ELECTION_CANDIDATE_NOT_FOUND: {
    status: 404,
  },
  ELECTION_INVALID_ELIGIBLE_VOTER_IDENTIFIER: {
    status: 409,
  },
  ELECTION_ALREADY_PUBLISH: {
    status: 409,
  },
  ELECTION_IS_CANCELLED: {
    status: 409,
  },
  ELECTION_KEY_NOT_IN_PENDING_CREATED_STATUS: {
    status: 409,
  },
  ELECTION_NOT_IN_CLOSED_VOTE_PERIOD: {
    status: 409,
  },
  ELECTION_NOT_ALLOWED_TO_PUBLISH: {
    status: 409,
  },
  ELECTION_NOT_PUBLISHED: {
    status: 409,
  },
  ELECTION_INVALID_TYPE: {
    status: 409,
  },
  ELECTION_DUPLICATE_CANDIDATE: {
    status: 409,
  },
  ELECTION_VOTES_EXCEED_VOTERS: {
    status: 409,
  },
  ELECTION_INVALID_SIGNATURE: {
    status: 401,
  },
  ELECTION_KEY_NOT_READY: {
    status: 409,
  },
  ELECTION_ONLINE_RESULT_NOT_READY: {
    status: 409,
  },
  ELECTION_ALREADY_ANNOUCE_RESULT: {
    status: 409,
  },
} satisfies InternalErrorSchemas

export const ELECTION_KEY_ERROR_SCHEMA = {
  ELECTION_KEY_ALREADY_EXIST: {
    status: 409,
  },
  ELECTION_KEY_NOT_FOUND: {
    status: 404,
  },
  KEY_NOT_ENABLED: {
    status: 409,
  },
} satisfies InternalErrorSchemas

const POST_ERROR_SCHEMA = {
  POST_NOT_FOUND: {
    status: 404,
  },
  POST_ALREADY_DELETED: {
    status: 409,
  },
} satisfies InternalErrorSchemas

const MINI_APP_ERROR_SCHEMA = {
  MINI_APP_NOT_FOUND: {
    status: 404,
  },
  // The caller opened a published (LIVE) app whose role list does not include
  // their active role. Distinct from NOT_FOUND on purpose: the app exists and is
  // reachable, the role list is a *listing* filter, and each mini app guards its
  // own routes — so the client offers to switch role or to enter anyway rather
  // than dead-ending. Carries what that prompt needs to name the app.
  MINI_APP_ROLE_NOT_ELIGIBLE: {
    status: 403,
    data: t.Object({
      appName: t.String({ description: 'Name of the mini app being opened' }),
      requiredRoles: t.Array(
        t.String({ description: 'A `pple-ad:`-prefixed role listed for the app' }),
        { description: 'Roles the app is listed for' }
      ),
    }),
  },
  MINI_APP_INVALID_INPUT: {
    status: 400,
  },
  MINI_APP_SLUG_ALREADY_EXISTS: {
    status: 409,
  },
  // A Link Name collided with a mini-app slug or another held Link Name, or a
  // new slug collided with a held Link Name. Distinct from a slug/slug clash.
  MINI_APP_LINK_NAME_TAKEN: {
    status: 409,
  },
  MINI_APP_CLIENT_ID_REQUIRED: {
    status: 400,
  },
  MINI_APP_INVITE_NOT_FOUND: {
    status: 404,
  },
  MINI_APP_INVITE_INVALID_PHONE_NUMBER: {
    status: 400,
  },
  MINI_APP_INVITE_ALREADY_EXISTS: {
    status: 409,
  },
  MINI_APP_INVITE_LIMIT_EXCEEDED: {
    status: 409,
  },
  MINI_APP_INVITE_ALREADY_RESPONDED: {
    status: 409,
  },
  MINI_APP_PLATFORM_MANAGED: {
    status: 409,
  },
  MINI_APP_ORDER_NOT_LISTED: {
    status: 409,
  },
  // The notification callback URL failed validation: not https, or it points
  // (literally or by DNS) at a private, loopback or link-local address.
  MINI_APP_CALLBACK_URL_INVALID: {
    status: 400,
  },
  // Rotate / test asked of an app that has no callback URL (and so no secret).
  MINI_APP_CALLBACK_NOT_CONFIGURED: {
    status: 409,
  },
  // Connect to a platform Bridge was asked of an app that is not ADMIN-source
  // (a Builder App is already the platform's own).
  MINI_APP_NOT_ADMIN_SOURCE: {
    status: 409,
  },
  // Connect was asked of an app that already has a Bridge: one mini-app, one Bridge.
  MINI_APP_ALREADY_CONNECTED: {
    status: 409,
  },
  // Connect named a Bridge slug another mini-app is already connected to.
  MINI_APP_BRIDGE_SLUG_TAKEN: {
    status: 409,
  },
} satisfies InternalErrorSchemas

const ZITADEL_ERROR_SCHEMA = {
  ZITADEL_NOT_CONFIGURED: {
    status: 500,
  },
  ZITADEL_APP_CREATE_FAILED: {
    status: 502,
  },
  ZITADEL_APP_NOT_FOUND: {
    status: 404,
  },
  ZITADEL_REQUEST_FAILED: {
    status: 502,
  },
} satisfies InternalErrorSchemas

export const NOTIFICATION_KEY_ERROR_SCHEMA = {
  NOTIFICATION_API_KEY_NOT_FOUND: {
    status: 404,
  },
  NOTIFICATION_SENT_FAILED: {
    status: 500,
  },
  NOTIFICATION_INVALID_REGISTRATION_TOKEN: {
    status: 400,
  },
  NOTIFICATION_INVALID_IN_APP_NAVIGATION: {
    status: 400,
  },
  NOTIFICATION_INVALID_BYPASS: {
    status: 400,
  },
  // An app-bound send supplied a linkPath that is not a safe path-only self-link
  // (scheme/host/`..`/other-app tricks). Apps may deep-link into themselves only.
  NOTIFICATION_INVALID_LINK_PATH: {
    status: 400,
  },
  // An app-bound key tried to target recipients itself. Bound keys send content
  // only; the platform resolves who receives it.
  NOTIFICATION_KEY_APP_BOUND: {
    status: 403,
  },
  // A legacy central-team key used the audience-bound endpoint. It has no mini
  // app to resolve an audience from, so there is nobody to send to.
  NOTIFICATION_KEY_NOT_APP_BOUND: {
    status: 403,
  },
  // The admin portal tried to rotate, edit or delete a key the platform
  // provisioned for a Builder App. Admins may add their own keys to any app,
  // including a Builder's, but the Builder's own key is the provisioner's to
  // manage — rotating it here would break an integration nobody here operates.
  NOTIFICATION_API_KEY_PLATFORM_MANAGED: {
    status: 409,
  },
  // A `direct` send named a recipient list that cannot be honoured: empty, over
  // the per-call cap, or an entry that names neither or both of `sub`/`phone`.
  // Always a refusal — never a silent truncation, and never a fallback to the
  // whole audience, since a dropped field must not widen a message meant for
  // one person into a broadcast.
  NOTIFICATION_INVALID_RECIPIENTS: {
    status: 400,
  },
  // An idempotency key was reused with a recipient list of a different length,
  // so the stored per-recipient outcomes cannot be replayed against it. A
  // client bug rather than a retry, and answering with the old result would
  // misreport who was reached.
  NOTIFICATION_IDEMPOTENCY_KEY_CONFLICT: {
    status: 409,
  },
  // Interactive notifications (docs/interactive-notifications.md).
  //
  // Send-time refusals. All 400, and nothing is sent.
  // A rule on `interaction` is broken; the message names the first failing path.
  NOTIFICATION_INVALID_INTERACTION: {
    status: 400,
  },
  // The sending app has no callback target (an ADMIN app with no callback URL, or
  // an unbound legacy key with no app at all).
  NOTIFICATION_INTERACTION_NO_CALLBACK: {
    status: 400,
  },
  // `bypassNotificationCenter: true` together with `interaction`. Refused rather
  // than overridden, because the form lives on the detail screen.
  NOTIFICATION_INTERACTION_BYPASS_NOT_ALLOWED: {
    status: 400,
  },
  // `interaction` was sent while INTERACTIVE_NOTIFICATIONS_ENABLED is off. Refused
  // so it is never silently dropped.
  INTERACTIVE_NOTIFICATIONS_DISABLED: {
    status: 400,
  },
  // Answering. The body names the failing field.
  NOTIFICATION_RESPONSE_INVALID: {
    status: 400,
  },
  // Bad signature, expired token, or a token for a different notification.
  NOTIFICATION_RESPONSE_TOKEN_INVALID: {
    status: 401,
  },
  // The notification doesn't exist, the caller isn't a recipient, or it has no
  // interaction. All three answer the same.
  NOTIFICATION_NOT_FOUND: {
    status: 404,
  },
  // The recipient already answered. Carries the existing answer.
  NOTIFICATION_ALREADY_RESPONDED: {
    status: 409,
    data: t.Object({ interaction: NotificationInteraction }),
  },
  // Expired, closed, or the sending app has been retired.
  NOTIFICATION_INTERACTION_CLOSED: {
    status: 410,
  },
  NOTIFICATION_QUOTA_EXCEEDED: {
    status: 429,
    // Carries the budget itself, so a Builder App can back off intelligently
    // rather than guess when it may send again.
    data: t.Object({
      dailyQuota: t.Integer({ description: 'Sends allowed per day for this key' }),
      remaining: t.Integer({ description: 'Sends still available in the current window' }),
      resetAt: t.String({
        format: 'date-time',
        description: 'When the quota window rolls over (Asia/Bangkok midnight)',
      }),
    }),
  },
} satisfies InternalErrorSchemas

export const OPTION_ERROR_SCHEMA = {
  OPTION_NOT_FOUND: {
    status: 404,
  },
  OPTION_INVALID_INPUT: {
    status: 400,
  },
} satisfies InternalErrorSchemas

export const InternalErrorCodeSchemas = {
  ...AUTH_ERROR_SCHEMA,
  ...COMMON_ERROR_SCHEMA,
  ...ABOUT_US_ERROR_SCHEMA,
  ...EVENT_ERROR_SCHEMA,
  ...ACTIVITY_ERROR_SCHEMA,
  ...USER_ERROR_SCHEMA,
  ...FILE_ERROR_SCHEMA,
  ...FACEBOOK_ERROR_SCHEMA,
  ...FEED_ERROR_SCHEMA,
  ...ANNOUNCEMENT_ERROR_SCHEMA,
  ...POLL_ERROR_SCHEMA,
  ...BANNER_ERROR_SCHEMA,
  ...HASHTAG_ERROR_SCHEMA,
  ...TOPIC_ERROR_SCHEMA,
  ...ELECTION_ERROR_SCHEMA,
  ...MINI_APP_ERROR_SCHEMA,
  ...ZITADEL_ERROR_SCHEMA,
  ...ELECTION_KEY_ERROR_SCHEMA,
  ...POST_ERROR_SCHEMA,
  ...NOTIFICATION_KEY_ERROR_SCHEMA,
  ...OPTION_ERROR_SCHEMA,
} as const
export type InternalErrorCodeSchemas = typeof InternalErrorCodeSchemas

type InternalErrorCodeEnum = {
  [K in keyof typeof InternalErrorCodeSchemas]: K
}
export const InternalErrorCode = Object.fromEntries(
  Object.keys(InternalErrorCodeSchemas).map((key) => [key, key])
) as InternalErrorCodeEnum
export type InternalErrorCode = keyof typeof InternalErrorCode
