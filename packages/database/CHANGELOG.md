# @pple-today/database

## 1.14.2

### Patch Changes

- [#608](https://github.com/PPLEThai/pple-today/pull/608) [`81b45c6`](https://github.com/PPLEThai/pple-today/commit/81b45c66abf21eddb8fdb5c5b386bceba2dfa5ac) Thanks [@PanJ](https://github.com/PanJ)! - Add the migration image (`packages/database/Dockerfile`) that `publish-prod.yaml` runs as a GKE Job to `prisma migrate deploy` production before publishing the API.

## 1.14.1

### Patch Changes

- [#601](https://github.com/PPLEThai/pple-today/pull/601) [`bd215b6`](https://github.com/PPLEThai/pple-today/commit/bd215b65272ed37317ad4435528d28f3382977f4) Thanks [@PanJ](https://github.com/PanJ)! - Optimize top PostgreSQL slow queries across feed, recommendation functions, and address lookups: add missing indexes on `PostAttachment(postId)`, `FeedItemScore(userId, score DESC, feedItemId DESC)`, `FeedItemScore(expiresAt)`, and `MiniAppRole(miniAppId)`; prune expired `FeedItemScore` cache rows in the migration and opportunistically on regeneration; pre-aggregate co-follower CTEs in `get_candidate_topic_by_follower` and `get_candidate_user_by_follower`; split logged-in feed hydration and pre-resolve candidate IDs in topic/following feeds; and cache static Thai address lookups in memory.

## 1.14.0

### Minor Changes

- [#595](https://github.com/PPLEThai/pple-today/pull/595) [`2ecc5de`](https://github.com/PPLEThai/pple-today/commit/2ecc5de02f4b9c65146364fa5d3f3b71f0d19a15) Thanks [@PanJ](https://github.com/PanJ)! - Let the platform connect an ADMIN-source mini-app to a pple-platform Bridge. New `/platform/admin-mini-apps` routes list the ADMIN apps and connect or disconnect one (`POST`/`DELETE /platform/admin-mini-apps/:id/bridge`). Connecting records the Bridge slug on the mini-app (`MiniApp.platformBridgeSlug`) and issues a platform-held, audience-bound, metered notification key; while connected, every Notification Response is delivered through the platform relay under that slug instead of the app's own callback URL. Disconnecting clears the slug and deactivates that key, leaving the app's ADMIN keys, App Users and callback settings untouched.

## 1.13.1

### Patch Changes

- [#589](https://github.com/PPLEThai/pple-today/pull/589) [`80ba1af`](https://github.com/PPLEThai/pple-today/commit/80ba1af707dcfe419e2da64a0ae9140cdc770fbe) Thanks [@PanJ](https://github.com/PanJ)! - Keep today-v2-api from running out of database connections in a sign-in burst: restore the `UserNotificationToken(userId)` index, cache valid notification API keys for 30 s, and skip repeat App User registrations from the platform.

## 1.13.0

### Minor Changes

- [#582](https://github.com/PPLEThai/pple-today/pull/582) [`5178709`](https://github.com/PPLEThai/pple-today/commit/5178709a68829320d865b6291f76a43e426fad59) Thanks [@PanJ](https://github.com/PanJ)! - A mini-app can hold one canonical Link Name, plus replaced names that keep redirecting. The redirect host resolves a Link Name the same way it resolves the slug. `MiniApp.slug` is unchanged, so stored notification links and the platform relay URL stay on the slug.

## 1.12.0

### Minor Changes

- [#552](https://github.com/PPLEThai/pple-today/pull/552) [`92fde4f`](https://github.com/PPLEThai/pple-today/commit/92fde4f07002747cbf594ba95db3e37962e7dd79) Thanks [@PanJ](https://github.com/PanJ)! - Admins can send notifications from the new แจ้งเตือน section, below Mini App. A notification can go to everyone, to some roles, to some provinces or districts, to one phone number, or to a list of numbers. It can carry an image, a link (a page in the app, a mini app, or an external URL), an option to skip the notification centre, and an SMS fallback for phone numbers. It can also carry a reply form with fields, buttons, an expiry, tray buttons and an iOS Live Activity. These notifications are always sent as PPLE Today. Answers to the form are kept in the portal: the notification's page lists them with who answered, counts the answers for each button, exports them to CSV, and can close the form early.

## 1.11.0

### Minor Changes

- [#481](https://github.com/PPLEThai/pple-today/pull/481) [`0e2b629`](https://github.com/PPLEThai/pple-today/commit/0e2b629ab66adbe7cc04adf973acc09c701b06a5) Thanks [@PanJ](https://github.com/PanJ)! - Let an admin add a notification key to a Builder App without an audience limit.

  Capability used to be derived from `MiniApp.source`: any key bound to a
  `PLATFORM` app was refused on the raw-targeting path with
  `NOTIFICATION_KEY_APP_BOUND`. That was right while every such key belonged to the
  Builder, but it left the central team unable to notify a Builder App's users with
  an audience the app itself may not express — a phone number, a role, a broadcast
  — while the notification still carried that app's name and icon. Attribution and
  reach could not be had together.

  Capability now lives on the key: `NotificationApiKey.source`
  (`ADMIN` | `PLATFORM`). `miniAppId` answers _attribution_ — whose name and icon
  the notification wears — and `source` answers _capability_ — what the key may ask
  for, and whether it is metered. The column defaults to `ADMIN`, which is what an
  admin-portal create is; the provisioner stamps `PLATFORM` explicitly, and the
  migration backfills it for every key already bound to a Builder App, so no
  existing key changes what it can do.

  The Builder's privacy guarantee is unchanged — a provisioned key still cannot
  name its own recipients — and every quota read and write is now scoped to
  `source = PLATFORM`, so an admin's key on a Builder App is never mistaken for the
  Builder's own spend.

  In the admin portal, a Builder App's row now offers its notification keys: the
  app itself stays read-only, the Builder's provisioned key is listed but not
  manageable (`NOTIFICATION_API_KEY_PLATFORM_MANAGED` refuses it server-side too),
  and the admin can add and manage keys of their own.

## 1.10.3

### Patch Changes

- [#473](https://github.com/PPLEThai/pple-today/pull/473) [`7ad7b64`](https://github.com/PPLEThai/pple-today/commit/7ad7b645c956419323206d48c3f87e13f83d2cb3) Thanks [@PanJ](https://github.com/PanJ)! - Migrate the monorepo from pnpm to bun.

  Dependency declarations were the main source of churn: bun only links what a
  package declares, so several imports that pnpm's hoisting had been supplying
  implicitly are now declared where they are used. Resolved versions were pinned
  to what `pnpm-lock.yaml` held, so 194 of 200 direct dependencies are unchanged.

  Two behavioural fixes ride along. `@api/backoffice` was copying Prisma's
  query-compiler WASM from a hardcoded `node_modules` path that no longer exists
  under bun's workspace linking, which silently dropped it from the build output
  and the published image; it is now resolved through Node module resolution.
  `@api/backoffice` also drops a vestigial `prisma` dependency whose version
  conflicted with `@pple-today/database` and caused Prisma to rewrite that
  package's manifest during codegen.

## 1.10.2

### Patch Changes

- [#470](https://github.com/PPLEThai/pple-today/pull/470) [`25d8822`](https://github.com/PPLEThai/pple-today/commit/25d88229e457edc502713df2dcd0ec599147e1cf) Thanks [@PanJ](https://github.com/PanJ)! - Regenerate TypedSQL artifacts (`prisma generate --sql`) for the reworked feed and user-recommendation queries. `get_candidate_user`'s `user_id` result type narrows from `string | null` to `string`, and `$DbEnums` catches up with enum values added to the schema since the last regeneration (mini-app tiers/invites, notification platforms, expanded in-app navigation types). No runtime behavior change.

## 1.10.1

### Patch Changes

- [#469](https://github.com/PPLEThai/pple-today/pull/469) [`67347d3`](https://github.com/PPLEThai/pple-today/commit/67347d3eb4444324121d6e717b3f71f61abd20ae) Thanks [@PanJ](https://github.com/PanJ)! - Fix feed variety and user-suggestion relevance.

  The feed no longer collapses onto one prolific author or the same viral posts. The follower signal was pointing at the requesting user instead of the accounts they follow (regressed in the `followedId` → `followingId` rename) — following someone now actually boosts their posts, and your own posts are excluded. Engagement (reactions/comments) is counted once instead of up to three times and log-dampened so popularity amplifies personal relevance instead of replacing it; each author's items after their best are discounted (×0.6 per rank) so a single author cannot fill the feed; decay softens to a 3-day half-life with ±15% exploration noise per 10-minute score refresh.

  User suggestions (`GET /profile/recommend`) now rank official accounts by real signals — per-source-normalized affinity, +2.0 when the account's `responsibleArea` matches the user's province, activity in the user's followed topics over the last 30 days, and a small follower prior — instead of the previous `0 + RANDOM()` lottery, and the ranking now survives the Prisma lookup instead of being scrambled. Eligibility expands from MP/HQ to all official roles: `pple-ad:mp`, `pple-ad:hq`, `pple-ad:local`, `pple-ad:province`, `pple-ad:tto`.

  Performance: `FeedItem` gains `publishedAt` and `authorId` indexes, the per-user score cache shrinks from 1000 to 300 rows (3× less write churn), and score regeneration takes a per-user advisory lock so concurrent first-page requests no longer duplicate the heavy query or collide on the primary key.

  **Deploy note:** run `prisma migrate deploy` (recreates the three `get_candidate_feed_item_by_*` functions and adds the two indexes; plain `CREATE INDEX` briefly locks `FeedItem`, so prefer a quiet window). Users pick up the new ranking within 10 minutes as their score cache expires.

## 1.10.0

### Minor Changes

- [#462](https://github.com/PPLEThai/pple-today/pull/462) [`063a932`](https://github.com/PPLEThai/pple-today/commit/063a9329e0f487a8514dcacdd4569f2a62e96c69) Thanks [@PanJ](https://github.com/PanJ)! - Let an app-bound `NotificationApiKey` name its recipients on `POST /external/notifications`.

  `audience` is now **required** on that route, and is either `{ "kind": "all" }` (today's behaviour) or `{ "kind": "direct", "recipients": [{ "sub": "…" } | { "phone": "…" }] }`. A named list is filtered by the same `App Users ∩ current tier audience` intersection that resolves a broadcast, so naming narrows a send and can never widen one. A body with no `audience` is a refusal — never a broadcast and never a no-op.

  Recipients name exactly one of `sub` or `phone` (neither or both is a 400 `NOTIFICATION_INVALID_RECIPIENTS`), at most 200 per call (over the cap is a 400, never a truncation). Phones are canonicalised to E.164 with Thailand as the default region, and entries resolving to the same person collapse to one delivery. A direct send answers with one result per named recipient, each `delivered` or `not_reachable` — a single collapsed status covering every reason someone cannot be reached, which does not distinguish between them and is resolved through the app's own `MiniAppUser` rows so it cannot become a directory lookup. It reports no `recipientCount`, since a count of distinct people reached would disclose whether two entries named the same person.

  **Breaking for callers of `POST /external/notifications`:** a send with no `audience` is refused from day one. Notification traffic was zero when this shipped (confirmed 2026-08-14), so there is no lenient window and no versioned route. Note the refusal is a **422 `VALIDATION_ERROR`** for a body the schema rejects outright (no `audience`, unknown `kind`, `direct` with no `recipients`), matching how every other route in this API answers a malformed body — and a **400 `NOTIFICATION_INVALID_RECIPIENTS`** for a recipient list the handler refuses. Issue #461 asked for 400 throughout; clients branching on status should be written against this split, or say so and the schema can be loosened to route everything through the 400.

  **The notification quota changes denomination, from calls to deliveries.** A send now debits the reach it _requests_: one unit per named recipient (delivered or not), or the audience size for a broadcast — so a broadcast to 4,000 App Users costs 4,000 where it used to cost one. The budget is checked up front against the whole call, so insufficient quota is a 429 with nothing delivered; an optional `idempotencyKey` makes retrying a timed-out call safe, and reusing one with a different number of recipients is a 409. The number behind `GET /platform/mini-apps/:id/notification-usage` (the Console Usage tile) changes meaning to match, and pple-platform's Resource Limit defaults and approved LimitRequests need restating against the new denomination.

  Every call on this path now writes one audit row recording the app, timestamp, named count, delivered count and match ratio — and no recipient identities — including for unmetered central-team keys, which are recorded but never held to a budget.

## 1.9.0

### Minor Changes

- [#437](https://github.com/PPLEThai/pple-today/pull/437) [`bc5cf99`](https://github.com/PPLEThai/pple-today/commit/bc5cf99156c11732d32fb7b935d7828b89fb85e2) Thanks [@PanJ](https://github.com/PanJ)! - Bind each notification to the app that sent it, so the app's name and icon reach both the notification centre and the OS tray (pple-platform #163). `NotificationApiKey.miniAppId` no longer means two things at once: binding is attribution, and whether a key is _confined_ to the audience-bound path is derived from `MiniApp.source` — Builder Apps (`PLATFORM`) still cannot name their own recipients and are still metered, while central-team apps (`ADMIN`) may use either send path and are not metered. `Notification.miniAppId` records the sender as a foreign key, so a rename or new icon re-labels that app's whole history. The push payload is now chosen per token: iOS gains `aps.alert.subtitle` and an `fcm_options.image` app icon with no app release, and Android attributed sends to tokens that registered `supportsAppBranding` go data-only, behind the `ANDROID_BRANDED_PUSH_DISABLED` kill switch. Token registration gains `platform` and `supportsAppBranding`; the history and detail responses gain an optional `app`. Beta invites stay platform-branded. No backfill — existing rows and tokens keep today's behaviour. See `docs/app-bound-notifications.md`.

## 1.8.0

### Minor Changes

- [#435](https://github.com/PPLEThai/pple-today/pull/435) [`1ce490d`](https://github.com/PPLEThai/pple-today/commit/1ce490d8c3d7617cde68f50e7549dc31ad6a8949) Thanks [@PanJ](https://github.com/PanJ)! - Add the today-v2-side dependencies the platform's edge membership door needs (pple-platform #134): register the `/.pple/auth/callback` redirect URI on each Builder App's OIDC client; expose a Beta-invitee membership read (`GET /platform/mini-apps/:id/beta-membership/:userSub`); add an `unlisted` Live visibility state (listed to no one, reachable by link) with the listing/access eligibility split; and list Draft/Beta apps for Collaborators as well as the Owner (`collaboratorSubs`, synced via `PUT /platform/mini-apps/:id/collaborators`). Launch-token delivery is confirmed as server-visible query parameters — zero SDK change. See `docs/platform-web-door-dependencies.md`.

## 1.7.0

### Minor Changes

- [#428](https://github.com/PPLEThai/pple-today/pull/428) [`57cd7c7`](https://github.com/PPLEThai/pple-today/commit/57cd7c72a8897ae1831d87f446bc6629b37fbfd3) Thanks [@PanJ](https://github.com/PanJ)! - Surface the Beta invite accept/decline inbox from the notification centre instead of a dead-end message.

  - The invite notification now carries a `MINI_APP_INVITE` in-app link — not a navigation entity, but a marker. A new `NotificationInAppType.MINI_APP_INVITE` value backs it.
  - Opening the invite in the notification centre renders the same `คำเชิญทดลองใช้แอป` inbox shown on the แอป tab, inline; a push tap lands on the แอป tab where that inbox lives. Older clients fall back to a `ดูคำเชิญ` action button.
  - Name the inviting Builder in both the notification and the invite card (resolved from the app's owner), falling back to the passive phrasing when the owner can't be resolved. `/mini-app/invites` gains an optional `inviterName`.

## 1.6.0

### Minor Changes

- [#417](https://github.com/PPLEThai/pple-today/pull/417) [`54f98b6`](https://github.com/PPLEThai/pple-today/commit/54f98b6c604e450f638b7d991e794f57bf1a353a) Thanks [@PanJ](https://github.com/PanJ)! - Beta invites for Builder Apps

  - New `MiniAppInvite` model: a Builder invites a tester by phone number, and the invitation is delivered through the existing PPLE Today notification pipeline. The number is only a delivery address — accepting binds the invite to the invitee's account (`userId`), and listing eligibility matches on that alone, so changing a phone number never revokes access that was already consented to.
  - `GET /mini-app/invites` plus `POST /mini-app/invites/:miniAppId/accept` and `/decline` let the invitee see and answer their invitations. A Beta app appears in their mini app list only after they accept; pending and declined invitations show nothing.
  - The `/platform` service API gains `GET`/`POST /platform/mini-apps/:id/invites` and `DELETE .../invites/:phoneNumber` for managing an app's testers, behind the existing platform service token. The 20-tester cap is enforced here with an actionable error; removing a tester revokes their access and frees the seat, and a declined invitation does not hold one.
  - BETA-tier listing now resolves to the owner _or_ an accepted invitee. DRAFT and LIVE visibility are unchanged.
  - Invited numbers are validated as Thai mobile numbers after normalisation, so a malformed number is rejected outright rather than stored as an undeliverable row holding one of the app's twenty tester seats.
  - `notified` reflects whether the invitation actually reached a PPLE Today account, not merely that the send call succeeded — the pipeline reports unmatched numbers as `failed` rather than erroring.
  - `sendNotificationToUser` now accepts sends with no notification API key, for platform-internal deliveries that have no key usage to meter. Existing keyed senders are unaffected.

- [#414](https://github.com/PPLEThai/pple-today/pull/414) [`c9b2a51`](https://github.com/PPLEThai/pple-today/commit/c9b2a51ad180be1a857f40c8ad8290db7d073507) Thanks [@PanJ](https://github.com/PanJ)! - App User registration & per-app user count for Builder Apps

  - New `MiniAppUser` model (`(miniAppId, userId)` composite key, `firstOpenedAt`): the registry of who has opened each mini app. It is the consent boundary for audience-bound notifications and the source of the Console's per-app user count.
  - Opening a mini app now registers the caller as that app's App User on the token-exchange path (`POST /auth/mini-app/:slug`), for every tier. Registration is an idempotent upsert, so repeat opens are a no-op and preserve the original `firstOpenedAt`. It is best-effort: a registry write failure is logged, never surfaced, so it can't block a user from opening an app.
  - New service-to-service `/platform` API, gated by a dedicated `PLATFORM_SERVICE_TOKEN` (separate from admin/user auth; rejects all requests when unset). Its first endpoint, `GET /platform/mini-apps/:id/user-count`, returns the per-app App User count for the pple-platform provisioner.

- [#416](https://github.com/PPLEThai/pple-today/pull/416) [`e2da97d`](https://github.com/PPLEThai/pple-today/commit/e2da97d3b7f7b5ead26c7734a555fc7ba97359ca) Thanks [@PanJ](https://github.com/PanJ)! - Platform service API for the Builder App lifecycle

  The `/platform` service-to-service API (gated by `PLATFORM_SERVICE_TOKEN`, separate from admin/user auth) gains the endpoints the pple-platform provisioner uses to drive a Builder App from creation to retirement. today-v2 remains the single writer of Zitadel state — every Zitadel effect flows through `ZitadelService`.

  - `POST /platform/mini-apps` — create a complete app registration in one call: a Zitadel OIDC app, a `DRAFT`/`PLATFORM` mini-app row owned by the Builder (`ownerSub`), and an app-bound notification key. Returns the `clientId` and the notification key (shown once, stored hashed). The app is immediately visible to its owner as a Draft.
  - `PATCH /platform/mini-apps/:id` — update name/icon/url; a URL change re-syncs the Zitadel redirect URIs before persisting.
  - `PUT /platform/mini-apps/:id/tier` — set the effective tier (DRAFT/BETA/LIVE).
  - `PUT /platform/mini-apps/:id/roles` — set the Live-tier visibility roles (reuses `MiniAppRole`; empty = everyone).
  - `DELETE /platform/mini-apps/:id` — retire the app: delete its Zitadel OIDC app, soft-delete the row (`retiredAt`), and deactivate its notification key. Retired apps are hidden from every mini-app list; the row and its App User registry are kept for audit.

  Every mutation invalidates the mini-app list cache so effects surface in PPLE Today promptly.

  Schema: `MiniApp` gains `zitadelAppId` (so retire can delete the OIDC app) and `retiredAt` (soft-retire); `NotificationApiKey` gains a nullable `miniAppId` binding it to an app (null = legacy central-team key, unchanged).

## 1.5.0

### Minor Changes

- [#412](https://github.com/PPLEThai/pple-today/pull/412) [`9172ee6`](https://github.com/PPLEThai/pple-today/commit/9172ee6c144d7113fd9606bf8b357479b2d68512) Thanks [@PanJ](https://github.com/PanJ)! - Tier-aware mini app listing for Builder Apps

  - `MiniApp` gains `tier` (DRAFT/BETA/LIVE), `source` (ADMIN/PLATFORM), and `ownerSub`. Existing rows default to LIVE/ADMIN with no owner, so they stay visible under the current role rules exactly as before.
  - The mini app listing (`GET /mini-app`) is now tier-aware per requesting user: LIVE keeps its role-based visibility, while DRAFT and BETA apps are visible only to their owner (accepted BETA invitees come later). A Builder sees their own Draft in their normal list and nobody else does.
  - The listing response now includes `tier` so the client can badge non-LIVE apps.

## 1.4.0

### Minor Changes

- [#404](https://github.com/PPLEThai/pple-today/pull/404) [`fcfdcec`](https://github.com/PPLEThai/pple-today/commit/fcfdcec4f102c8fe8555d6117c50f1caf5c89a3a) Thanks [@PanJ](https://github.com/PanJ)! - Manage mini apps in one place from Today Admin

  - New Mini App management page in the backoffice (`/mini-app`): create/edit/delete mini apps with icon upload (client-side resize to 256px PNG, hosted as public URL instead of base64 in the database)
  - Optionally auto-create the OIDC app in Zitadel via the Management API (with Login V2 base URI), or create a Zitadel app only for standalone webapps (`POST /admin/mini-app/zitadel-app`)
  - New `requiresAuth` flag on mini apps: public (no-auth) mini apps fall back to `DEFAULT_MINI_APP_CLIENT_ID` and open directly in the mobile app without token exchange, so logged-out users can use them
  - Migration script `migrate:mini-app-icons` (dry-run by default) converts existing base64 icons to hosted URLs

## 1.3.2

### Patch Changes

- [#387](https://github.com/PPLEThai/pple-today/pull/387) [`3ae4afd`](https://github.com/PPLEThai/pple-today/commit/3ae4afd12312ee50488388ffd2b02ca7f4083166) Thanks [@PanJ](https://github.com/PanJ)! - add more paths support in in-app navigation

- [#387](https://github.com/PPLEThai/pple-today/pull/387) [`b50520b`](https://github.com/PPLEThai/pple-today/commit/b50520b773dc826981a1d85ec629ed01f3a6d1a1) Thanks [@PanJ](https://github.com/PanJ)! - add bypassNotificationCenter parameter

## 1.3.1

### Patch Changes

- [#345](https://github.com/PPLEThai/pple-today/pull/345) [`6fea193`](https://github.com/PPLEThai/pple-today/commit/6fea193ea9cf1cc6148aed91c7bb44ab6959ce34) Thanks [@miello](https://github.com/miello)! - [[PPLE-639] [Mini App] Making one mini app can stay more than one banner](https://linear.app/snts/issue/PPLE-639/mini-app-making-one-mini-app-can-stay-more-than-one-banner)
  [[PPLE-638] [Recommendation] Outdated function in backend](https://linear.app/snts/issue/PPLE-638/recommendation-outdated-function-in-backend)
  [[PPLE-637] [App] Cannot navigate to miniapp from banner](https://linear.app/snts/issue/PPLE-637/app-cannot-navigate-to-miniapp-from-banner)

## 1.3.0

### Minor Changes

- [#340](https://github.com/PPLEThai/pple-today/pull/340) [`76c2b0f`](https://github.com/PPLEThai/pple-today/commit/76c2b0f88a67cccb2417fc37096d8f89bf9fff68) Thanks [@miello](https://github.com/miello)! - [[PPLE-630] Filter mini-app visibility according to pre-config roles](https://linear.app/snts/issue/PPLE-630/filter-mini-app-visibility-according-to-pre-config-roles)

## 1.2.0

### Minor Changes

- [#330](https://github.com/PPLEThai/pple-today/pull/330) [`6fc608b`](https://github.com/PPLEThai/pple-today/commit/6fc608b05bc8cbefd257c705da8d0898d584b8a7) Thanks [@miello](https://github.com/miello)! - [[PPLE-615] Cannot in-app navigate from banner using just id from feed item](https://linear.app/snts/issue/PPLE-615/cannot-in-app-navigate-from-banner-using-just-id-from-feed-item)

### Patch Changes

- [#325](https://github.com/PPLEThai/pple-today/pull/325) [`e46d0e0`](https://github.com/PPLEThai/pple-today/commit/e46d0e02761a44a52adfde7750a1af664fdb21e7) Thanks [@miello](https://github.com/miello)! - [[PPLE-603] Only mp and hq can be suggested](https://linear.app/snts/issue/PPLE-603/only-mp-and-hq-can-be-suggested)

## 1.1.0

### Minor Changes

- [#306](https://github.com/PPLEThai/pple-today/pull/306) [`42cfabb`](https://github.com/PPLEThai/pple-today/commit/42cfabb8fb50141aca6ee8bbe2beebd168d21812) Thanks [@miello](https://github.com/miello)! - [[PPLE-469] [Mini App] Implement CRUD for mini app management](https://linear.app/snts/issue/PPLE-469/mini-app-implement-crud-for-mini-app-management)

- [#307](https://github.com/PPLEThai/pple-today/pull/307) [`00aa3c1`](https://github.com/PPLEThai/pple-today/commit/00aa3c1812d4a31a2e8e60acdc2192d6129c8516) Thanks [@miello](https://github.com/miello)! - [[PPLE-437] Implement reaction, comment, follows logging](https://linear.app/snts/issue/PPLE-437/implement-reaction-comment-follows-logging)

### Patch Changes

- [#302](https://github.com/PPLEThai/pple-today/pull/302) [`2c7289f`](https://github.com/PPLEThai/pple-today/commit/2c7289f9c34d787a27e742d746d8d7b905951689) Thanks [@miello](https://github.com/miello)! - [[PPLE-539] Create Election](https://linear.app/snts/issue/PPLE-539/create-election)
  [[PPLE-505] Edit Election](https://linear.app/snts/issue/PPLE-505/edit-election)

## 1.0.0

### Major Changes

- [#284](https://github.com/PPLEThai/pple-today/pull/284) [`e014f92`](https://github.com/PPLEThai/pple-today/commit/e014f92bb07792b8b68d5bd3e3a3763f957ae01d) Thanks [@Anon-136](https://github.com/Anon-136)! - Major Bump

## 0.5.1

### Patch Changes

- [#268](https://github.com/PPLEThai/pple-today/pull/268) [`1efec8b`](https://github.com/PPLEThai/pple-today/commit/1efec8b54002fed4ffc10c5ba331ba49d233fa66) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-538] Hyper Link in Post](https://linear.app/snts/issue/PPLE-538/hyper-link-in-post)

- [#267](https://github.com/PPLEThai/pple-today/pull/267) [`e6a3b2a`](https://github.com/PPLEThai/pple-today/commit/e6a3b2a9583d4df407edefac13cdd35ea75253be) Thanks [@miello](https://github.com/miello)! - [[PPLE-549] [API] Could not connect to facebook page due to image duplication](https://linear.app/snts/issue/PPLE-549/api-could-not-connect-to-facebook-page-due-to-image-duplication)

## 0.5.0

### Minor Changes

- [#168](https://github.com/PPLEThai/pple-today/pull/168) [`f362c80`](https://github.com/PPLEThai/pple-today/commit/f362c80e511e3822b986520d9e7ccbbb95da648f) Thanks [@rootEnginear](https://github.com/rootEnginear)! - [[PPLE-343] Feed Banner CMS Page](https://linear.app/snts/issue/PPLE-343/banner)

- [#221](https://github.com/PPLEThai/pple-today/pull/221) [`41d1507`](https://github.com/PPLEThai/pple-today/commit/41d150789fda8f5cc7425c2ab7f0736078455eed) Thanks [@miello](https://github.com/miello)! - [[PPLE-485] Send Notification For External User](https://linear.app/snts/issue/PPLE-485/send-notification-for-external-user)
  [[PPLE-484] List Notification](https://linear.app/snts/issue/PPLE-484/list-notification)
  [[PPLE-483] Read Notification](https://linear.app/snts/issue/PPLE-483/read-notification)

- [#248](https://github.com/PPLEThai/pple-today/pull/248) [`05ec8b0`](https://github.com/PPLEThai/pple-today/commit/05ec8b0450fa45ffac991e19ab9be0079d96a4d4) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-502] Election Detail](chayaponarpayatam2004/pple-502-election-detail)

- [#237](https://github.com/PPLEThai/pple-today/pull/237) [`df54e72`](https://github.com/PPLEThai/pple-today/commit/df54e729160fbe906f04d13464d631f4127afbc9) Thanks [@rootEnginear](https://github.com/rootEnginear)! - [[PPLE-344] Facebook Page Management](https://linear.app/snts/issue/PPLE-344/facebook-page-management)

### Patch Changes

- [#255](https://github.com/PPLEThai/pple-today/pull/255) [`196e009`](https://github.com/PPLEThai/pple-today/commit/196e0098ac1b238fd54e6168e9f43d44ee830a56) Thanks [@ChanatpakornS](https://github.com/ChanatpakornS)! - [[PPLE-500] Poll detail page](https://linear.app/snts/issue/PPLE-500/poll-detail-page)

  [[PPLE-530] Poll Detail Section](https://linear.app/snts/issue/PPLE-530/poll-detail-section)

  [[PPLE-499] List Comment](https://linear.app/snts/issue/PPLE-499/list-comment)

  [[PPLE-498] Poll Answer](https://linear.app/snts/issue/PPLE-498/poll-answer)

  [[PPLE-474] [API] Poll Management](https://linear.app/snts/issue/PPLE-474/api-poll-management)

  [[PPLE-346] Poll](https://linear.app/snts/issue/PPLE-346/poll)

- [#233](https://github.com/PPLEThai/pple-today/pull/233) [`25595d5`](https://github.com/PPLEThai/pple-today/commit/25595d590ed436a969b5ef2a6fb280f01bbf95ac) Thanks [@ChanatpakornS](https://github.com/ChanatpakornS)! - [[PPLE-447] My Poll](https://linear.app/snts/issue/PPLE-447/my-poll)

  [[PPLE-448] My Election](https://linear.app/snts/issue/PPLE-448/my-election)

- [#245](https://github.com/PPLEThai/pple-today/pull/245) [`786b65e`](https://github.com/PPLEThai/pple-today/commit/786b65efe16624726614170a98f3f4726a775d30) Thanks [@rootEnginear](https://github.com/rootEnginear)! - [[PPLE-528] Fix banner headline default value](https://linear.app/snts/issue/PPLE-528/fix-banner-headline-default-value)

- [#253](https://github.com/PPLEThai/pple-today/pull/253) [`f15f14d`](https://github.com/PPLEThai/pple-today/commit/f15f14d7a8b945d8b0fda78930a3ac9fd4da7fcb) Thanks [@rootEnginear](https://github.com/rootEnginear)! - [[PPLE-524] Housekeeping](https://linear.app/snts/issue/PPLE-524/housekeeping)

## 0.4.1

### Patch Changes

- [#230](https://github.com/PPLEThai/pple-today/pull/230) [`4bea3f2`](https://github.com/PPLEThai/pple-today/commit/4bea3f28d0a2279fea443413f1d722f5be1f21c9) Thanks [@miello](https://github.com/miello)! - [[PPLE-520] [API] Remove non-nullable path in topic banner](https://linear.app/snts/issue/PPLE-520/api-remove-non-nullable-path-in-topic-banner)

- [#228](https://github.com/PPLEThai/pple-today/pull/228) [`379b22d`](https://github.com/PPLEThai/pple-today/commit/379b22d1d1ce57828773a1a3de43a9bac0eec883) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-501] list election](chayaponarpayatam2004/pple-501-list-election)

## 0.4.0

### Minor Changes

- [#222](https://github.com/PPLEThai/pple-today/pull/222) [`9b39a50`](https://github.com/PPLEThai/pple-today/commit/9b39a50267b12250e4a0e4a814fae7d4a79c78ee) Thanks [@miello](https://github.com/miello)! - [[PPLE-509] [Mini App] Implement Slug for Mini App](https://linear.app/snts/issue/PPLE-509/mini-app-implement-slug-for-mini-app)

- [#216](https://github.com/PPLEThai/pple-today/pull/216) [`25c486c`](https://github.com/PPLEThai/pple-today/commit/25c486c8128f55fd2c1926412dc3575ffeb60023) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-492] [API] add province, distrinct in election model](https://linear.app/snts/issue/PPLE-492/api-add-province-distrinct-in-election-model)
  [[PPLE-491] [API] change election mode endpoint](https://linear.app/snts/issue/PPLE-491/api-change-election-mode-endpoint)
  [[PPLE-490] [API] reload election keys endpoint](https://linear.app/snts/issue/PPLE-490/api-reload-election-keys-endpoint)
  [[PPLE-489] [API] Can update voters and candidate until open vote](https://linear.app/snts/issue/PPLE-489/api-can-update-voters-and-candidate-until-open-vote)
  [[PPLE-488] [API] Support Draft election](https://linear.app/snts/issue/PPLE-488/api-support-draft-election)

- [#214](https://github.com/PPLEThai/pple-today/pull/214) [`9c39a59`](https://github.com/PPLEThai/pple-today/commit/9c39a596a6da2a72bfa7d0301dcc9274b2528489) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-320] [API] Election Ballot Management Endpoint](https://linear.app/snts/issue/PPLE-320/api-election-ballot-management-endpoint)

- [#198](https://github.com/PPLEThai/pple-today/pull/198) [`56d3b68`](https://github.com/PPLEThai/pple-today/commit/56d3b68dfa6a0cd732ad001c4ab6408fa18bd494) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-462] [API] Create Election Endpoint](https://linear.app/snts/issue/PPLE-462/api-create-election-endpoint)

- [#205](https://github.com/PPLEThai/pple-today/pull/205) [`75c2bb2`](https://github.com/PPLEThai/pple-today/commit/75c2bb2ac5417c294b7a2d891afe004c40efe660) Thanks [@miello](https://github.com/miello)! - [[PPLE-470] [MIni App] Implement token exchange endpoint API](https://linear.app/snts/issue/PPLE-470/mini-app-implement-token-exchange-endpoint-api)
  [[PPLE-468] [Mini App] Implement list mini apps endpoint for mobile application](https://linear.app/snts/issue/PPLE-468/mini-app-implement-list-mini-apps-endpoint-for-mobile-application)
  [[PPLE-467] [Mini App] Add mini app schema for PPLE Today API](https://linear.app/snts/issue/PPLE-467/mini-app-add-mini-app-schema-for-pple-today-api)

### Patch Changes

- [#218](https://github.com/PPLEThai/pple-today/pull/218) [`3657247`](https://github.com/PPLEThai/pple-today/commit/36572473e5983e723e7cbeca8c7481e9975a7307) Thanks [@ChanatpakornS](https://github.com/ChanatpakornS)! - [[PPLE-226] poll card integrate](https://linear.app/snts/issue/PPLE-226/poll-card-integrate)

  [[PPLE-227] Poll Card Detail Page Integrate](https://linear.app/snts/issue/PPLE-227/poll-card-detail-page-integrate)

  [[PPLE-455] Poll Feed in Activity Tab](https://linear.app/snts/issue/PPLE-455/poll-feed-in-activity-tab)

  [[PPLE-508] Archived Poll should not be sent in Feed API](https://linear.app/snts/issue/PPLE-508/bug-archived-poll-should-not-be-sent-in-feed-api)

- [#167](https://github.com/PPLEThai/pple-today/pull/167) [`92bab92`](https://github.com/PPLEThai/pple-today/commit/92bab92ad41fde1000e9248cfb4f34492f9f2c2d) Thanks [@rootEnginear](https://github.com/rootEnginear)! - [PPLE-342] Feed Announcement CMS Page

## 0.3.1

### Patch Changes

- [#192](https://github.com/PPLEThai/pple-today/pull/192) [`957ea15`](https://github.com/PPLEThai/pple-today/commit/957ea158c1e21c0fdbe96499c2de38d690c00a7a) Thanks [@miello](https://github.com/miello)! - [[PPLE-436] Validate and optimize recommendation algorithm](https://linear.app/snts/issue/PPLE-436/validate-and-optimize-recommendation-algorithm)

- [#169](https://github.com/PPLEThai/pple-today/pull/169) [`25c65f4`](https://github.com/PPLEThai/pple-today/commit/25c65f4eb141504ec941a4e425164ded77fa5dbd) Thanks [@rootEnginear](https://github.com/rootEnginear)! - [PPLE-340] [CMS/FE] Feed/Topic Page

## 0.3.0

### Minor Changes

- [#152](https://github.com/PPLEThai/pple-today/pull/152) [`6427bad`](https://github.com/PPLEThai/pple-today/commit/6427bade1f139634a8ed325ef75b497259370d85) Thanks [@miello](https://github.com/miello)! - [[PPLE-394] [API] CMS Auth](https://linear.app/snts/issue/PPLE-394/api-cms-auth)

- [#132](https://github.com/PPLEThai/pple-today/pull/132) [`4e5ac39`](https://github.com/PPLEThai/pple-today/commit/4e5ac39e21570bee8c91615e89113fce4fc31ea3) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-384] [MODEL] Update Election Model Design](https://linear.app/snts/issue/PPLE-384/model-update-election-model-design)

- [#162](https://github.com/PPLEThai/pple-today/pull/162) [`d32d324`](https://github.com/PPLEThai/pple-today/commit/d32d324e2592174922635bb6e67f5cca32f8eeff) Thanks [@miello](https://github.com/miello)! - [[PPLE-408] [API] CMS api revamp](https://linear.app/snts/issue/PPLE-408/api-cms-api-revamp)

- [#160](https://github.com/PPLEThai/pple-today/pull/160) [`8ca4c1e`](https://github.com/PPLEThai/pple-today/commit/8ca4c1eea46e1e7faf3c27dba0e49825f2fbabf6) Thanks [@miello](https://github.com/miello)! - [[PPLE-374] [API] Filter announcement from feed item](https://linear.app/snts/issue/PPLE-374/api-filter-announcement-from-feed-item)
  [[PPLE-88] Research about global and personalized recommendation system](https://linear.app/snts/issue/PPLE-88/research-about-global-and-personalized-recommendation-system)

### Patch Changes

- [#156](https://github.com/PPLEThai/pple-today/pull/156) [`3c33f55`](https://github.com/PPLEThai/pple-today/commit/3c33f550aec0cd09d2d1c73b312c36ac8fa9b275) Thanks [@miello](https://github.com/miello)! - [[PPLE-404] [API] Rollback register logic and add official user to default following](https://linear.app/snts/issue/PPLE-404/api-rollback-register-logic-and-add-official-user-to-default-following)

- [#173](https://github.com/PPLEThai/pple-today/pull/173) [`804435c`](https://github.com/PPLEThai/pple-today/commit/804435cafa4a5a521345ec766ec8d2f10ebb0a0e) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-211] Election Detail Page UI](https://linear.app/snts/issue/PPLE-211/election-detail-page-ui)
  [[PPLE-212] Election Detail Page Integrate](https://linear.app/snts/issue/PPLE-212/election-detail-page-integrate)

- [#163](https://github.com/PPLEThai/pple-today/pull/163) [`b4cb326`](https://github.com/PPLEThai/pple-today/commit/b4cb326c36c4a0d59f9c1ca146a83fbba486f505) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-208] Election Card UI](https://linear.app/snts/issue/PPLE-208/election-card-ui)

- [#153](https://github.com/PPLEThai/pple-today/pull/153) [`638460d`](https://github.com/PPLEThai/pple-today/commit/638460dd1680ef218a2fe7af6721d60b360f2872) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-318] [API] Election Eligible Users Management Endpoint](https://linear.app/snts/issue/PPLE-318/api-election-eligible-users-management-endpoint)

- [#171](https://github.com/PPLEThai/pple-today/pull/171) [`4318b42`](https://github.com/PPLEThai/pple-today/commit/4318b4215646deed626776800d9add6f13cc1a2e) Thanks [@miello](https://github.com/miello)! - [[PPLE-428] [API] Fix filtering published entry that does not working](https://linear.app/snts/issue/PPLE-428/api-fix-filtering-published-entry-that-does-not-working)

## 0.2.0

### Minor Changes

- [#112](https://github.com/PPLEThai/pple-today/pull/112) [`1e03abe`](https://github.com/PPLEThai/pple-today/commit/1e03abef4e52e1fb4304eecfc72590bc4d34a730) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-336] [MODEL] modify election database model](https://linear.app/snts/issue/PPLE-366/model-modify-election-database-model)

- [#121](https://github.com/PPLEThai/pple-today/pull/121) [`296cad5`](https://github.com/PPLEThai/pple-today/commit/296cad573b886e0f549d7578faa2869c4a25e813) Thanks [@miello](https://github.com/miello)! - [[PPLE-378] [SSO] Integrate with member system](https://linear.app/snts/issue/PPLE-378/sso-integrate-with-member-system)

- [#90](https://github.com/PPLEThai/pple-today/pull/90) [`4717a0f`](https://github.com/PPLEThai/pple-today/commit/4717a0f2f34b63bd8d895ae6e62dbe80160662ce) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-308] [API] list elections for user](https://linear.app/snts/issue/PPLE-308/api-list-elections-for-user)

- [#120](https://github.com/PPLEThai/pple-today/pull/120) [`5f31275`](https://github.com/PPLEThai/pple-today/commit/5f31275304155f323a931565087472432c559851) Thanks [@miello](https://github.com/miello)! - [[PPLE-381] [API] Refactor file path in database schema](https://linear.app/snts/issue/PPLE-381/api-refactor-file-path-in-database-schema)

- [#116](https://github.com/PPLEThai/pple-today/pull/116) [`1666db8`](https://github.com/PPLEThai/pple-today/commit/1666db80569ca89386225fff58b1b4b3c6665516) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-313] [API] create user ballot endpoint](https://linear.app/snts/issue/PPLE-313/api-create-user-ballot-endpoint)

- [#139](https://github.com/PPLEThai/pple-today/pull/139) [`3de0af3`](https://github.com/PPLEThai/pple-today/commit/3de0af32df304cdd59f74ed3d762a0327f2658fc) Thanks [@miello](https://github.com/miello)! - [[PPLE-259] [API] Topic suggestion endpoint](https://linear.app/snts/issue/PPLE-259/api-topic-suggestion-endpoint)
  [[PPLE-156] [API] Profile user recommendation](https://linear.app/snts/issue/PPLE-156/api-profile-user-recommendation)

- [#93](https://github.com/PPLEThai/pple-today/pull/93) [`eaff3af`](https://github.com/PPLEThai/pple-today/commit/eaff3af09e08670b7d04af60f365c673cfecc1e2) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-309] [API] Get election details by id](https://linear.app/snts/issue/PPLE-309/api-get-election-details-by-id)

### Patch Changes

- [#95](https://github.com/PPLEThai/pple-today/pull/95) [`8ec7aeb`](https://github.com/PPLEThai/pple-today/commit/8ec7aeb678d9db9b56c15d28ec7330b59bba53a3) Thanks [@miello](https://github.com/miello)! - [[PPLE-357] [API] Lint script problem and profile image caching](https://linear.app/snts/issue/PPLE-357/api-lint-script-problem-and-profile-image-caching)

- [#106](https://github.com/PPLEThai/pple-today/pull/106) [`c38c291`](https://github.com/PPLEThai/pple-today/commit/c38c2913bb86d6cc0ae1708a80e71419da076766) Thanks [@miello](https://github.com/miello)! - [[PPLE-363] [API] Update database seed file](https://linear.app/snts/issue/PPLE-363/api-update-database-seed-file)

- [#134](https://github.com/PPLEThai/pple-today/pull/134) [`45ece33`](https://github.com/PPLEThai/pple-today/commit/45ece33f9993e07d47cd518d698586b46c74b8a9) Thanks [@ChanatpakornS](https://github.com/ChanatpakornS)! - [[PPLE-382] Followed content with new tags design modal](https://linear.app/snts/issue/PPLE-382/followed-content-with-new-tags-design-modal)

- [#143](https://github.com/PPLEThai/pple-today/pull/143) [`3ccde79`](https://github.com/PPLEThai/pple-today/commit/3ccde79f9a7503c1ce17e1b051c28b944869c6d9) Thanks [@miello](https://github.com/miello)! - [[PPLE-390] [API] Topic and user recommendation still recommends following topic, user](https://linear.app/snts/issue/PPLE-390/api-topic-and-user-recommendation-still-recommends-following-topic)

- [#97](https://github.com/PPLEThai/pple-today/pull/97) [`0eba2a1`](https://github.com/PPLEThai/pple-today/commit/0eba2a10fb4c7e8677490cf8c11f7963a0a8f44c) Thanks [@miello](https://github.com/miello)! - [[PPLE-359] [API] Missing migration file](https://linear.app/snts/issue/PPLE-359/api-missing-migration-file)

- [#96](https://github.com/PPLEThai/pple-today/pull/96) [`ca5323e`](https://github.com/PPLEThai/pple-today/commit/ca5323e773cf34cebb357972cd25a479f1c960a3) Thanks [@miello](https://github.com/miello)! - [[PPLE-358] [API] Allows type-only import from API](https://linear.app/snts/issue/PPLE-358/api-allows-type-only-import-from-api)

- [#137](https://github.com/PPLEThai/pple-today/pull/137) [`8e24aa5`](https://github.com/PPLEThai/pple-today/commit/8e24aa55f9649be42a450cca60af3370113d4b65) Thanks [@miello](https://github.com/miello)! - [[PPLE-386] [API] Topic id not working with seed file](https://linear.app/snts/issue/PPLE-386/api-topic-id-not-working-with-seed-file)

## 0.1.0

### Minor Changes

- [#85](https://github.com/PPLEThai/pple-today/pull/85) [`e0ee9cf`](https://github.com/PPLEThai/pple-today/commit/e0ee9cf9deb103059b6b6dc95d7d355a78247df3) Thanks [@miello](https://github.com/miello)! - [[PPLE-329] Refactor project structure to support multiple api services](https://linear.app/snts/issue/PPLE-329/refactor-project-structure-to-support-multiple-api-services)
