# @api/backoffice

## 1.33.0

### Minor Changes

- [#626](https://github.com/PPLEThai/pple-today/pull/626) [`6b008db`](https://github.com/PPLEThai/pple-today/commit/6b008dbbf67d5996dbe5004e5ffda1ddabd19ac0) Thanks [@PanJ](https://github.com/PanJ)! - `PPLE_ACTIVITY_PREVIEW_ROLES` (`platform:admin`) shows the PPLE Act screens to people who hold one of those AD roles or extra roles while PPLE Act still answers `production: false`. Everyone else keeps today's screens, and the app needs no release.

## 1.32.0

### Minor Changes

- [#624](https://github.com/PPLEThai/pple-today/pull/624) [`fa2b916`](https://github.com/PPLEThai/pple-today/commit/fa2b916129a4cec0e18316dbe8a8257e16a61fc3) Thanks [@PanJ](https://github.com/PanJ)! - Serve `/activities/*` from PPLE Act through the pple-platform: browsing and filtering coming events, the event page, the signed-in person's registrations and tickets, saved events and journey. It needs `PPLE_BRIDGE_KEY`; without it `/activities/status` answers `enabled: false` and the other routes 503. `enabled` turns on when PPLE Act answers `production: true`, or with `PPLE_ACTIVITY_PREVIEW=true` on a test environment.

## 1.31.1

### Patch Changes

- [#622](https://github.com/PPLEThai/pple-today/pull/622) [`4e180c4`](https://github.com/PPLEThai/pple-today/commit/4e180c42b5e8217e62867a644030621120779e18) Thanks [@PanJ](https://github.com/PanJ)! - Keep Facebook access tokens and OAuth codes out of the server logs, and report expired Facebook tokens and missing page permissions or roles with their own error codes instead of a generic Facebook API error.

- Updated dependencies [[`4e180c4`](https://github.com/PPLEThai/pple-today/commit/4e180c42b5e8217e62867a644030621120779e18)]:
  - @pple-today/api-common@1.14.1

## 1.31.0

### Minor Changes

- [#615](https://github.com/PPLEThai/pple-today/pull/615) [`9f09f99`](https://github.com/PPLEThai/pple-today/commit/9f09f99b7b3d4ec9a630815406e4a3f4ecad23ea) Thanks [@PanJ](https://github.com/PanJ)! - Admin notifications now target roles from PPLE SSO's AD module instead of the Zitadel roles mirrored in `UserRole`. `GET /admin/notifications/roles` lists the AD main and extra roles with their Thai labels (shared with the mini-app role picker), and a ROLE send or audience count looks up the approved holders through SSO `/api/internal/recipients` and reaches their PPLE Today accounts by phone number. The portal shows role labels in the picker and in sent-notification history. Adds the `ผู้ช่วย ส.ส.` (`mp_assistant`) main-role label.

## 1.30.4

### Patch Changes

- [#613](https://github.com/PPLEThai/pple-today/pull/613) [`793b939`](https://github.com/PPLEThai/pple-today/commit/793b939cd5631d4d39613c13571fcefcb304469a) Thanks [@PanJ](https://github.com/PanJ)! - Drop the unused `pages_read_user_content` Facebook permission from mobile login and backend page-token verification so page managers can connect pages when the Meta app only grants `pages_show_list`, `pages_read_engagement`, and `pages_manage_metadata`.

## 1.30.3

### Patch Changes

- [#605](https://github.com/PPLEThai/pple-today/pull/605) [`133e9c8`](https://github.com/PPLEThai/pple-today/commit/133e9c850e223e26409a45be8516fc8557265259) Thanks [@PanJ](https://github.com/PanJ)! - Answer 200 to every signed Facebook webhook delivery and skip unsupported feed changes one by one instead of rejecting the whole delivery with 501. Every supported change in a batched delivery is now handled, not only the first.

## 1.30.2

### Patch Changes

- [#601](https://github.com/PPLEThai/pple-today/pull/601) [`bd215b6`](https://github.com/PPLEThai/pple-today/commit/bd215b65272ed37317ad4435528d28f3382977f4) Thanks [@PanJ](https://github.com/PanJ)! - Optimize top PostgreSQL slow queries across feed, recommendation functions, and address lookups: add missing indexes on `PostAttachment(postId)`, `FeedItemScore(userId, score DESC, feedItemId DESC)`, `FeedItemScore(expiresAt)`, and `MiniAppRole(miniAppId)`; prune expired `FeedItemScore` cache rows in the migration and opportunistically on regeneration; pre-aggregate co-follower CTEs in `get_candidate_topic_by_follower` and `get_candidate_user_by_follower`; split logged-in feed hydration and pre-resolve candidate IDs in topic/following feeds; and cache static Thai address lookups in memory.

- Updated dependencies [[`bd215b6`](https://github.com/PPLEThai/pple-today/commit/bd215b65272ed37317ad4435528d28f3382977f4)]:
  - @pple-today/database@1.14.1

## 1.30.1

### Patch Changes

- [#599](https://github.com/PPLEThai/pple-today/pull/599) [`34a5c96`](https://github.com/PPLEThai/pple-today/commit/34a5c9605e263a8b3fa5d3ae660585442402a2b1) Thanks [@PanJ](https://github.com/PanJ)! - Declare PPLE Today's Bridge entries under the `today` Namespace: `today/global-feed` and `today/visible-mini-apps`. The platform now calls them at `/.pple/registry/global-feed/items` and `/.pple/registry/visible-mini-apps`; the old `today-global-feed` and `today-visible-mini-apps` paths are gone.

## 1.30.0

### Minor Changes

- [#597](https://github.com/PPLEThai/pple-today/pull/597) [`d54fcb0`](https://github.com/PPLEThai/pple-today/commit/d54fcb05c1ce1b7c79fa8af466fdf31f402bc6ac) Thanks [@PanJ](https://github.com/PanJ)! - Serve PPLE Today's side of its pple-platform Bridge (ADR-0063) at `/.pple/*`. Every request must carry the platform's `v2` signature made with `PPLE_BRIDGE_SIGNING_SECRET` (unset: everything is `401`). It answers the deploy probe, serves the declaration, and provides two Registry entries: the Public Dataset `today-global-feed` (published posts and polls of the last 90 days, as an anonymous viewer sees them, swept hourly by id) and the Private Service `today-visible-mini-apps` (the mini-apps the signed-in person sees in PPLE Today, worked out from the platform's Identity: the effective person's roles and the actor's Draft/Beta access).

## 1.29.0

### Minor Changes

- [#595](https://github.com/PPLEThai/pple-today/pull/595) [`2ecc5de`](https://github.com/PPLEThai/pple-today/commit/2ecc5de02f4b9c65146364fa5d3f3b71f0d19a15) Thanks [@PanJ](https://github.com/PanJ)! - Let the platform connect an ADMIN-source mini-app to a pple-platform Bridge. New `/platform/admin-mini-apps` routes list the ADMIN apps and connect or disconnect one (`POST`/`DELETE /platform/admin-mini-apps/:id/bridge`). Connecting records the Bridge slug on the mini-app (`MiniApp.platformBridgeSlug`) and issues a platform-held, audience-bound, metered notification key; while connected, every Notification Response is delivered through the platform relay under that slug instead of the app's own callback URL. Disconnecting clears the slug and deactivates that key, leaving the app's ADMIN keys, App Users and callback settings untouched.

### Patch Changes

- Updated dependencies [[`2ecc5de`](https://github.com/PPLEThai/pple-today/commit/2ecc5de02f4b9c65146364fa5d3f3b71f0d19a15)]:
  - @pple-today/database@1.14.0
  - @pple-today/api-common@1.14.0

## 1.28.1

### Patch Changes

- [#589](https://github.com/PPLEThai/pple-today/pull/589) [`80ba1af`](https://github.com/PPLEThai/pple-today/commit/80ba1af707dcfe419e2da64a0ae9140cdc770fbe) Thanks [@PanJ](https://github.com/PanJ)! - Keep today-v2-api from running out of database connections in a sign-in burst: restore the `UserNotificationToken(userId)` index, cache valid notification API keys for 30 s, and skip repeat App User registrations from the platform.

- Updated dependencies [[`80ba1af`](https://github.com/PPLEThai/pple-today/commit/80ba1af707dcfe419e2da64a0ae9140cdc770fbe)]:
  - @pple-today/database@1.13.1

## 1.28.0

### Minor Changes

- [#582](https://github.com/PPLEThai/pple-today/pull/582) [`5178709`](https://github.com/PPLEThai/pple-today/commit/5178709a68829320d865b6291f76a43e426fad59) Thanks [@PanJ](https://github.com/PanJ)! - A mini-app can hold one canonical Link Name, plus replaced names that keep redirecting. The redirect host resolves a Link Name the same way it resolves the slug. `MiniApp.slug` is unchanged, so stored notification links and the platform relay URL stay on the slug.

- [#583](https://github.com/PPLEThai/pple-today/pull/583) [`f097661`](https://github.com/PPLEThai/pple-today/commit/f09766137ca6d48a08d5df88f52c1ffd8187443c) Thanks [@PanJ](https://github.com/PanJ)! - Today Links emitted after a mini-app is granted a Link Name use that name. Stored links stay on the slug, which still opens the app.

### Patch Changes

- Updated dependencies [[`5178709`](https://github.com/PPLEThai/pple-today/commit/5178709a68829320d865b6291f76a43e426fad59)]:
  - @pple-today/database@1.13.0
  - @pple-today/api-common@1.13.0

## 1.27.3

### Patch Changes

- [#571](https://github.com/PPLEThai/pple-today/pull/571) [`6994071`](https://github.com/PPLEThai/pple-today/commit/6994071c61091f4c33de03a68ae043ce5463230a) Thanks [@PanJ](https://github.com/PanJ)! - Admin Facebook pages: fix the broken profile image of the user who linked a page, and show that user's name in the page list.

- Updated dependencies [[`6994071`](https://github.com/PPLEThai/pple-today/commit/6994071c61091f4c33de03a68ae043ce5463230a)]:
  - @pple-today/api-common@1.12.1

## 1.27.2

### Patch Changes

- [#567](https://github.com/PPLEThai/pple-today/pull/567) [`f931dd7`](https://github.com/PPLEThai/pple-today/commit/f931dd76c0af2c9dd7d4403a3e064cf59e3d0a2e) Thanks [@PanJ](https://github.com/PanJ)! - Connecting a Facebook page now explains itself, recovers from failures, and catches missing permissions before admin approval:

  - Tapping เพิ่มเพจที่ดูแล first opens a dialog that explains the feature and what to pick in Facebook's dialog.
  - If Facebook rejects the token, the app drops it and offers เชื่อมต่อใหม่. Network errors offer ลองใหม่ and keep the token.
  - The page list has a ยกเลิกการเชื่อมต่อ button that, after a confirmation, revokes the app's Facebook permissions, so the user can start over with another account, other pages or other permissions.
  - Linking a page now checks that the page token holds every required permission for that page, and that the user's role on the page can subscribe to it. Missing permissions lead to reconnecting; a role that is too low disables that page. Before, these gaps only showed up as errors when an admin approved the page.
  - If approval still fails on Facebook permissions or an expired token, the backoffice alert now says the page manager must remove and reconnect the page.
  - A rejected or pending page can always be removed and connected again: removing it no longer calls Facebook unless the page is subscribed, so a dead page token can't block it.
  - A rejected page on the profile now shows "สามารถลบเพจแล้วเชื่อมต่อใหม่ได้" under it.

## 1.27.1

### Patch Changes

- [#563](https://github.com/PPLEThai/pple-today/pull/563) [`78b85ff`](https://github.com/PPLEThai/pple-today/commit/78b85ffc2ed9c4f00d76ba3e7b53f49a915ab928) Thanks [@PanJ](https://github.com/PanJ)! - Authenticated requests stay fast when the SSO slows down. Token introspection is reused for 20 seconds per token and shared between concurrent requests, SSO calls give up after 3 seconds instead of waiting indefinitely, `/auth/me` only rewrites a user's roles when they changed, and the database pool size and wait time are set explicitly (`DATABASE_POOL_MAX`, `DATABASE_POOL_CONNECTION_TIMEOUT_MS`).

## 1.27.0

### Minor Changes

- [#559](https://github.com/PPLEThai/pple-today/pull/559) [`4775bb3`](https://github.com/PPLEThai/pple-today/commit/4775bb33b7e0051b9add74251214d09d2d8699a8) Thanks [@PanJ](https://github.com/PanJ)! - The แอปฯ tab is tidier. Apps that aren't published yet move out of the main grid into two collapsed sections, "แอปทดลองใช้" and "แอปฉบับร่าง". Apps without an icon show a coloured letter, so they no longer look the same. When a role has more than 8 apps, the tab adds search and a "ใช้ล่าสุด" row. The mini-app list API returns each app's `tagline` and, for Draft and Beta apps, the caller's `relation` (`BUILDER` or `TESTER`). The admin portal asks for a short description of each app, and an app's first promotion to Live is recorded for the upcoming "new apps" section. Run the database migration before deploying the API.

## 1.26.1

### Patch Changes

- [#557](https://github.com/PPLEThai/pple-today/pull/557) [`5cae232`](https://github.com/PPLEThai/pple-today/commit/5cae2327d505b258528a6675e6f1912d39b22412) Thanks [@PanJ](https://github.com/PanJ)! - Test sends (ทดสอบส่งหาฉัน) no longer appear in other admins' แจ้งเตือน history, and their details and answers can't be opened by other admins. The admin who sent a test sees it, labelled ทดสอบ (เห็นเฉพาะคุณ 1 ชั่วโมง), for one hour after sending, and after that it leaves their history too.

## 1.26.0

### Minor Changes

- [#555](https://github.com/PPLEThai/pple-today/pull/555) [`f75e9de`](https://github.com/PPLEThai/pple-today/commit/f75e9de7b29e72e1bf80018226a26eedf3d1997e) Thanks [@PanJ](https://github.com/PanJ)! - The แจ้งเตือน form has a ทดสอบส่งหาฉัน button above ส่งการแจ้งเตือน. It sends the notification exactly as filled in (content, image, link and reply form) to the admin's own PPLE Today account, never by SMS, and the recipients don't need to be filled in first. The result says whether it reached the admin's phone or only their in-app notifications, and links to the test, which the history lists as ทดสอบ (ส่งหาผู้ส่ง). Buttons with an icon on the แจ้งเตือน pages now have space between the icon and the label.

## 1.25.0

### Minor Changes

- [#552](https://github.com/PPLEThai/pple-today/pull/552) [`92fde4f`](https://github.com/PPLEThai/pple-today/commit/92fde4f07002747cbf594ba95db3e37962e7dd79) Thanks [@PanJ](https://github.com/PanJ)! - Admins can send notifications from the new แจ้งเตือน section, below Mini App. A notification can go to everyone, to some roles, to some provinces or districts, to one phone number, or to a list of numbers. It can carry an image, a link (a page in the app, a mini app, or an external URL), an option to skip the notification centre, and an SMS fallback for phone numbers. It can also carry a reply form with fields, buttons, an expiry, tray buttons and an iOS Live Activity. These notifications are always sent as PPLE Today. Answers to the form are kept in the portal: the notification's page lists them with who answered, counts the answers for each button, exports them to CSV, and can close the form early.

### Patch Changes

- Updated dependencies [[`92fde4f`](https://github.com/PPLEThai/pple-today/commit/92fde4f07002747cbf594ba95db3e37962e7dd79)]:
  - @pple-today/database@1.12.0

## 1.24.1

### Patch Changes

- [#543](https://github.com/PPLEThai/pple-today/pull/543) [`237230e`](https://github.com/PPLEThai/pple-today/commit/237230e9d62d6ba8ba548d2176375722556743d0) Thanks [@PanJ](https://github.com/PanJ)! - Fix rejecting a pending Facebook page failing with "(#15) This method must be called with an app access_token", and show Facebook errors in the backoffice when approving or rejecting a page fails

## 1.24.0

### Minor Changes

- [#534](https://github.com/PPLEThai/pple-today/pull/534) [`878dab2`](https://github.com/PPLEThai/pple-today/commit/878dab2ac95b727b66ce2129dca419168086114d) Thanks [@PanJ](https://github.com/PanJ)! - Add `POST /facebook/connect-attempts`, which stores a diagnostic trace of each "connect a Facebook page" attempt from the mobile app for 90 days, and admin routes to list, summarise and view those attempts

## 1.23.0

### Minor Changes

- [#524](https://github.com/PPLEThai/pple-today/pull/524) [`3d16e71`](https://github.com/PPLEThai/pple-today/commit/3d16e719750003b814b77e4c9dc2d8b369d548a3) Thanks [@PanJ](https://github.com/PanJ)! - An unlisted mini app opened by its link (a notification button, a deep link) now opens the same way as a listed one. Adds `GET /mini-app/:slug`, which describes an app the caller may not see listed — any Live app, or a Draft/Beta app for its builders and accepted testers — so the mobile app knows whether it needs a session. A public (`requiresAuth: false`) unlisted app now opens directly, signed out included, instead of failing the sign-in exchange with an error toast; a signed-in user's exchange no longer hands it a token either.

## 1.22.0

### Minor Changes

- [#521](https://github.com/PPLEThai/pple-today/pull/521) [`cf78125`](https://github.com/PPLEThai/pple-today/commit/cf781258c27a1bac4a78c20891b94b3e73917401) Thanks [@PanJ](https://github.com/PanJ)! - Interactive notifications can opt in to an iOS Live Activity (`interaction.liveActivity`, ≤ 8 h, buttons only): on iPhones with iOS 17.2+ and Live Activities allowed, the question arrives on the Lock Screen and Dynamic Island with its buttons visible, answered after Face ID without opening the app. Activities end on every device when the question is answered, closed or expires. Adds `POST /notifications/:id/live-activity`, the registration fields `liveActivityStartToken`/`liveActivitiesEnabled`, and the `LIVE_ACTIVITY_DISABLED` kill switch.

## 1.21.0

### Minor Changes

- [#519](https://github.com/PPLEThai/pple-today/pull/519) [`e590dd0`](https://github.com/PPLEThai/pple-today/commit/e590dd0a05fcd27d5c8a7d120c46b886765cfc2e) Thanks [@PanJ](https://github.com/PanJ)! - Interactive notifications (#515): app-bound sends can carry an `interaction` (fields + actions). Recipients answer once, in the app or from the OS tray; answers are recorded, then delivered to the sending app's callback (signed for ADMIN apps, via the platform relay for PLATFORM apps) with retries. Adds the answer and close endpoints, the callback sweep route, admin-portal callback settings, and the in-app form. Behind `INTERACTIVE_NOTIFICATIONS_ENABLED`.

## 1.20.0

### Minor Changes

- [#513](https://github.com/PPLEThai/pple-today/pull/513) [`1e5026f`](https://github.com/PPLEThai/pple-today/commit/1e5026f8eb106080f7a896b9ebe1cc921e10a00b) Thanks [@PanJ](https://github.com/PanJ)! - The PPLE Platform can now register an App User who opened a Builder App outside PPLE Today, such as from a browser link, so the app's Notification Key can reach them. Registering the same person again changes nothing.

## 1.19.0

### Minor Changes

- [#510](https://github.com/PPLEThai/pple-today/pull/510) [`1ce5ee0`](https://github.com/PPLEThai/pple-today/commit/1ce5ee04eb71c74d8ead7bbc6f858378ab589d57) Thanks [@PanJ](https://github.com/PanJ)! - An admin can set the list order of a PPLE Platform app that is Live and not unlisted, from a new button on its otherwise read-only row in the backoffice.

### Patch Changes

- [#509](https://github.com/PPLEThai/pple-today/pull/509) [`28dc3a4`](https://github.com/PPLEThai/pple-today/commit/28dc3a49412ca0aed4c66b88de612073fee7a807) Thanks [@PanJ](https://github.com/PanJ)! - Renaming a Builder App on the PPLE Platform now renames its Zitadel app too, and a retired app drops off every PPLE Today list within 30 seconds instead of up to 10 minutes. The backoffice no longer lists retired apps.

## 1.18.5

### Patch Changes

- [#507](https://github.com/PPLEThai/pple-today/pull/507) [`de0f19b`](https://github.com/PPLEThai/pple-today/commit/de0f19bcab403890a952bd0e3e08dabb18d53dbe) Thanks [@PanJ](https://github.com/PanJ)! - Let `POST /external/notifications/send` take a path-only mini-app link. `content.link.destination` may be `/approval/123`; the slug comes from `x-notification-app-key` and the stored link is the full redirect URL. A path with no app key is a 400. A full URL is unchanged.

## 1.18.4

### Patch Changes

- [#505](https://github.com/PPLEThai/pple-today/pull/505) [`79ff90b`](https://github.com/PPLEThai/pple-today/commit/79ff90b61264431fcaa59846a90910491f86e855) Thanks [@PanJ](https://github.com/PanJ)! - Let `POST /external/notifications/send` address people by PPLE ID `sub`, and show the app named by a second key.

  The bearer token stays an admin key, so the send is unmetered and not limited to people who have opened the app. `x-notification-app-key` is the app's own notification key and only decides which app's name and icon the notification wears. `audience.type: "SUB"` looks accounts up by id. Accounts with no push token are texted on their own number when `smsFallbackText` is set; a sub that matches no account is reported under `sub.failed` and is not texted.

## 1.18.3

### Patch Changes

- [#494](https://github.com/PPLEThai/pple-today/pull/494) [`034bd3f`](https://github.com/PPLEThai/pple-today/commit/034bd3f8bcf38f721e1b1351950f9a7755b0b81e) Thanks [@PanJ](https://github.com/PanJ)! - Add a mini-app session exchange keyed by client id and page URL for the session bridge

  - New `POST /auth/mini-app/client/:clientId?pageUrl=…` resolves the mini app registered under that client id at the page's origin, applies the same access rules and App User registration as opening by slug, and returns its session. An app that does not require authentication resolves with `session: null`.
  - `POST /auth/mini-app/:slug` also returns `slug`, `clientId`, `baseUrl` and `session` alongside `url`, which still carries the tokens for older SDKs.

## 1.18.2

### Patch Changes

- [#489](https://github.com/PPLEThai/pple-today/pull/489) [`a8187c9`](https://github.com/PPLEThai/pple-today/commit/a8187c91e8ff91f20d1229b9201e8b63cf901ff9) Thanks [@PanJ](https://github.com/PanJ)! - Fix publishing in-app navigation banners and reject in-app banners missing their target ID

## 1.18.1

### Patch Changes

- [#485](https://github.com/PPLEThai/pple-today/pull/485) [`325f239`](https://github.com/PPLEThai/pple-today/commit/325f239584e0ae7e3a225366e1ad352b2f1245c9) Thanks [@PanJ](https://github.com/PanJ)! - Delete a mini-app's users, invites and roles together with the app so deletion no longer fails on restricted foreign keys

## 1.18.0

### Minor Changes

- [#483](https://github.com/PPLEThai/pple-today/pull/483) [`2617f6b`](https://github.com/PPLEThai/pple-today/commit/2617f6be6c7bf1dc67a6500496bcb097103b4383) Thanks [@PanJ](https://github.com/PanJ)! - Add `POST /external/notifications/app-install/count`, the bulk form of `GET /external/notifications/app-install`.

  A broadcast preview needs to say "N will get the push, M will get the SMS fallback" for tens of thousands of numbers before it sends, and one request per number is too slow. This takes up to 10000 numbers and answers `{ total, withAccount, withPushToken, invalid }`: distinct well-formed numbers, how many a PPLE Today account holds, how many of those have a live push token (the rule `/send` uses to choose push over SMS fallback), and how many entries were not a complete Thai mobile number.

  It answers counts only — never which numbers matched — so it cannot be used as a directory lookup, and it is gated like the single-number endpoint: an API token, with keys bound to a Builder App refused. The counts are two `COUNT` queries per chunk of 5000 numbers rather than a query per number.

## 1.17.0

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

### Patch Changes

- Updated dependencies [[`0e2b629`](https://github.com/PPLEThai/pple-today/commit/0e2b629ab66adbe7cc04adf973acc09c701b06a5)]:
  - @pple-today/database@1.11.0
  - @pple-today/api-common@1.12.0

## 1.16.5

### Patch Changes

- [#479](https://github.com/PPLEThai/pple-today/pull/479) [`50110b4`](https://github.com/PPLEThai/pple-today/commit/50110b4128322975469e94b9c66465a386b88c9a) Thanks [@PanJ](https://github.com/PanJ)! - Drop node from the API Docker images entirely.

  The images previously ran on `node:22-alpine` with bun installed on top, because
  turbo and tsx both needed a node runtime. Bun runs TypeScript directly, so the
  build scripts call `bun ./build.ts` instead of `tsx build.ts`, and turbo's
  launcher works under bun as-is. Every stage now starts from
  `oven/bun:1.4.1-alpine` and `tsx` is no longer a dependency of either service.

  The runner stays on a clean bun image rather than the shared build base, so
  turbo and jq stay out of the shipped layer.

- [#479](https://github.com/PPLEThai/pple-today/pull/479) [`db5bb10`](https://github.com/PPLEThai/pple-today/commit/db5bb10fccef7ca0349f1b42f2bbc1dc5f3e7c06) Thanks [@PanJ](https://github.com/PanJ)! - Serve the APIs from Elysia's native Bun adapter instead of `@elysiajs/node`.

  Both services constructed Elysia with `adapter: node()`, which routed every
  request through `@hono/node-server` even once the images ran on bun. Dropping
  the adapter lets Elysia use `Bun.serve` directly; esbuild now resolves elysia's
  `bun` export condition so the native build is what gets bundled.

  The node adapter populated `path` on the logger context and the Bun adapter does
  not, which broke every `autoLogging.ignore` rule. `@pple-today/api-common` now
  exports `getLogContextPath`, which reads `path` when present and falls back to
  parsing `request.url`, and the ignore rules go through it.

  Requires the images to run on bun.

- Updated dependencies [[`db5bb10`](https://github.com/PPLEThai/pple-today/commit/db5bb10fccef7ca0349f1b42f2bbc1dc5f3e7c06)]:
  - @pple-today/api-common@1.11.3

## 1.16.4

### Patch Changes

- [#476](https://github.com/PPLEThai/pple-today/pull/476) [`8cbea16`](https://github.com/PPLEThai/pple-today/commit/8cbea16e73d7b86fd95898f8a7faec26605402ed) Thanks [@PanJ](https://github.com/PanJ)! - Run the API images on bun instead of node.

  Both services were still executed by node after the bun migration; only the
  package manager had changed. Their Docker runner stages now start from
  oven/bun:1.4.1-alpine and use `bun index.js`. The builder and installer stages
  stay on node, since turbo and tsx run there.

  No application code changes — the same esbuild bundle is executed by a different
  runtime. Dropping node, npm and turbo from the final image takes it from 350MB
  to 94.6MB.

## 1.16.3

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

- Updated dependencies [[`7ad7b64`](https://github.com/PPLEThai/pple-today/commit/7ad7b645c956419323206d48c3f87e13f83d2cb3)]:
  - @pple-today/database@1.10.3

## 1.16.2

### Patch Changes

- [#472](https://github.com/PPLEThai/pple-today/pull/472) [`a20aaa4`](https://github.com/PPLEThai/pple-today/commit/a20aaa4b0e9fd1d49aa819bc35fa739a5222f233) Thanks [@PanJ](https://github.com/PanJ)! - Fix `GET /feed/me` returning 500 on every feed-score regeneration: `pg_advisory_xact_lock()` returns the Postgres `void` type, which Prisma's `$queryRaw` cannot deserialize. The advisory lock is now taken with `$executeRaw`, which executes the statement without parsing result rows.

- Updated dependencies [[`25d8822`](https://github.com/PPLEThai/pple-today/commit/25d88229e457edc502713df2dcd0ec599147e1cf)]:
  - @pple-today/database@1.10.2
  - @pple-today/api-common@1.11.2

## 1.16.1

### Patch Changes

- [#467](https://github.com/PPLEThai/pple-today/pull/467) [`1ecf4ff`](https://github.com/PPLEThai/pple-today/commit/1ecf4ffb625f6d44ba83d897a8fb5e7724ac0f06) Thanks [@PanJ](https://github.com/PanJ)! - Move Facebook page access and CMS admin access onto SSO AD roles.

  `GET /facebook/config` now answers `canConnectPage` by running the same precondition the `/facebook` routes enforce, so the section a user sees and the routes they may call can no longer disagree — and changing who may connect a page (including the `pple-ad:ppleToday:allowFB` override) is a backend deploy rather than an app release. The app caches the answer for an hour and re-asks when the user switches บทบาท.

  The CMS guard now requires the AD role `pple-ad:ppleToday:admin` instead of the Zitadel role `today-cms:admin`, so admin access follows the active role like every other authorisation decision. **Grant `ppleToday:admin` in SSO AD to everyone who needs the CMS before deploying** — the Zitadel role no longer admits.

- [#469](https://github.com/PPLEThai/pple-today/pull/469) [`67347d3`](https://github.com/PPLEThai/pple-today/commit/67347d3eb4444324121d6e717b3f71f61abd20ae) Thanks [@PanJ](https://github.com/PanJ)! - Fix feed variety and user-suggestion relevance.

  The feed no longer collapses onto one prolific author or the same viral posts. The follower signal was pointing at the requesting user instead of the accounts they follow (regressed in the `followedId` → `followingId` rename) — following someone now actually boosts their posts, and your own posts are excluded. Engagement (reactions/comments) is counted once instead of up to three times and log-dampened so popularity amplifies personal relevance instead of replacing it; each author's items after their best are discounted (×0.6 per rank) so a single author cannot fill the feed; decay softens to a 3-day half-life with ±15% exploration noise per 10-minute score refresh.

  User suggestions (`GET /profile/recommend`) now rank official accounts by real signals — per-source-normalized affinity, +2.0 when the account's `responsibleArea` matches the user's province, activity in the user's followed topics over the last 30 days, and a small follower prior — instead of the previous `0 + RANDOM()` lottery, and the ranking now survives the Prisma lookup instead of being scrambled. Eligibility expands from MP/HQ to all official roles: `pple-ad:mp`, `pple-ad:hq`, `pple-ad:local`, `pple-ad:province`, `pple-ad:tto`.

  Performance: `FeedItem` gains `publishedAt` and `authorId` indexes, the per-user score cache shrinks from 1000 to 300 rows (3× less write churn), and score regeneration takes a per-user advisory lock so concurrent first-page requests no longer duplicate the heavy query or collide on the primary key.

  **Deploy note:** run `prisma migrate deploy` (recreates the three `get_candidate_feed_item_by_*` functions and adds the two indexes; plain `CREATE INDEX` briefly locks `FeedItem`, so prefer a quiet window). Users pick up the new ranking within 10 minutes as their score cache expires.

- Updated dependencies [[`67347d3`](https://github.com/PPLEThai/pple-today/commit/67347d3eb4444324121d6e717b3f71f61abd20ae)]:
  - @pple-today/database@1.10.1
  - @pple-today/api-common@1.11.1

## 1.16.0

### Minor Changes

- [#462](https://github.com/PPLEThai/pple-today/pull/462) [`063a932`](https://github.com/PPLEThai/pple-today/commit/063a9329e0f487a8514dcacdd4569f2a62e96c69) Thanks [@PanJ](https://github.com/PanJ)! - Let an app-bound `NotificationApiKey` name its recipients on `POST /external/notifications`.

  `audience` is now **required** on that route, and is either `{ "kind": "all" }` (today's behaviour) or `{ "kind": "direct", "recipients": [{ "sub": "…" } | { "phone": "…" }] }`. A named list is filtered by the same `App Users ∩ current tier audience` intersection that resolves a broadcast, so naming narrows a send and can never widen one. A body with no `audience` is a refusal — never a broadcast and never a no-op.

  Recipients name exactly one of `sub` or `phone` (neither or both is a 400 `NOTIFICATION_INVALID_RECIPIENTS`), at most 200 per call (over the cap is a 400, never a truncation). Phones are canonicalised to E.164 with Thailand as the default region, and entries resolving to the same person collapse to one delivery. A direct send answers with one result per named recipient, each `delivered` or `not_reachable` — a single collapsed status covering every reason someone cannot be reached, which does not distinguish between them and is resolved through the app's own `MiniAppUser` rows so it cannot become a directory lookup. It reports no `recipientCount`, since a count of distinct people reached would disclose whether two entries named the same person.

  **Breaking for callers of `POST /external/notifications`:** a send with no `audience` is refused from day one. Notification traffic was zero when this shipped (confirmed 2026-08-14), so there is no lenient window and no versioned route. Note the refusal is a **422 `VALIDATION_ERROR`** for a body the schema rejects outright (no `audience`, unknown `kind`, `direct` with no `recipients`), matching how every other route in this API answers a malformed body — and a **400 `NOTIFICATION_INVALID_RECIPIENTS`** for a recipient list the handler refuses. Issue #461 asked for 400 throughout; clients branching on status should be written against this split, or say so and the schema can be loosened to route everything through the 400.

  **The notification quota changes denomination, from calls to deliveries.** A send now debits the reach it _requests_: one unit per named recipient (delivered or not), or the audience size for a broadcast — so a broadcast to 4,000 App Users costs 4,000 where it used to cost one. The budget is checked up front against the whole call, so insufficient quota is a 429 with nothing delivered; an optional `idempotencyKey` makes retrying a timed-out call safe, and reusing one with a different number of recipients is a 409. The number behind `GET /platform/mini-apps/:id/notification-usage` (the Console Usage tile) changes meaning to match, and pple-platform's Resource Limit defaults and approved LimitRequests need restating against the new denomination.

  Every call on this path now writes one audit row recording the app, timestamp, named count, delivered count and match ratio — and no recipient identities — including for unmetered central-team keys, which are recorded but never held to a budget.

### Patch Changes

- Updated dependencies [[`063a932`](https://github.com/PPLEThai/pple-today/commit/063a9329e0f487a8514dcacdd4569f2a62e96c69)]:
  - @pple-today/api-common@1.11.0
  - @pple-today/database@1.10.0

## 1.15.1

### Patch Changes

- [#459](https://github.com/PPLEThai/pple-today/pull/459) [`cbc49d5`](https://github.com/PPLEThai/pple-today/commit/cbc49d57135c6ef5e12b5c6473c390b862918660) Thanks [@PanJ](https://github.com/PanJ)! - Show an MP's AD public role (e.g. สส. นนทบุรี เขต 1) on profiles and recommendation cards, synced from SSO introspect into `User.responsibleArea`. `/profile/recommend` omits onboarding address so shipped clients stop showing `สส. {province}` without an app release.

- Updated dependencies [[`cbc49d5`](https://github.com/PPLEThai/pple-today/commit/cbc49d57135c6ef5e12b5c6473c390b862918660)]:
  - @pple-today/api-common@1.10.2

## 1.15.0

### Minor Changes

- [#457](https://github.com/PPLEThai/pple-today/pull/457) [`530a6c7`](https://github.com/PPLEThai/pple-today/commit/530a6c7cd974197aaee359539022fa5b379228de) Thanks [@PanJ](https://github.com/PanJ)! - Add `GET /external/notifications/app-install`, which answers whether PPLE Today reaches the phone behind a number, so a caller can tell someone who is missing notifications what to do about it.

  Two flags, because they are two different facts. `isAppInstalled` says a PPLE Today account holds the number — which a PPLE ID alone does not imply, since registration happens on the pple-sso web site. `hasPushToken` says the native app is installed and reachable, and is the one that answers "will this person see a notification?": only the mobile app registers a token, it is false when notification permission was refused, and it self-corrects on uninstall because tokens FCM rejects are already dropped on the next send.

  Gated like the raw-targeting send path — naming a phone number stays a central-team capability, so keys bound to a Builder App are rejected. Unknown and malformed numbers both answer false rather than erroring, so the endpoint cannot double as a way to probe which numbers exist or are well-formed.

## 1.14.5

### Patch Changes

- [#455](https://github.com/PPLEThai/pple-today/pull/455) [`a3945e4`](https://github.com/PPLEThai/pple-today/commit/a3945e487bb5a57999981f14fc545894411be162) Thanks [@PanJ](https://github.com/PanJ)! - Keep the session when a notification deep-links into a mini app

  - The token exchange wrote the deep-link path over `clientUrl`'s pathname instead of joining under it, so an app registered on a sub-path lost that prefix: a notification addressing `kaitom-mp` at `attendances` opened `/attendances` rather than `/mp/attendances`, outside the app's own module. The browser door had always joined correctly, so the same link worked in a browser and failed in the app; both now share one `miniAppUrlWithPath`. Root-hosted apps are unaffected.
  - The mobile client resolved the same path the same way when opening a mini app that needs no authentication, so public apps on a sub-path lost their prefix too. Both callers now share one join.
  - The SDK read `window.location` twice: once in the constructor, once when the async `init()` finally ran. A client-side router that rewrote the URL in between — a catch-all redirect firing from a child effect, say — left the second read with no `access_token`, so the SDK concluded it was not running inside PPLE Today and redirected to the login page, discarding a session the app had already been handed. The launch URL is now captured once at construction; routing cannot revoke it.

## 1.14.4

### Patch Changes

- [#451](https://github.com/PPLEThai/pple-today/pull/451) [`2aedc8d`](https://github.com/PPLEThai/pple-today/commit/2aedc8d1756b33dee915abd82d4515ff2d63bbd5) Thanks [@PanJ](https://github.com/PanJ)! - Ask, rather than refuse, when a mini-app link falls outside your บทบาท

  - Opening a published mini app whose role list does not cover your active role used to dead-end on "เกิดข้อผิดพลาดในการยืนยันตัวตน" and a not-found screen. The role list is a _listing_ filter — it decides whose app grid shows the app — and every mini app authorises its own routes anyway, so this is now a question: `กำลังเข้าสู่แอปฯ "{ชื่อแอป}"`, with ยกเลิก and เข้าใช้งาน.
  - A user with more than one eligible role is offered the บทบาท dropdown in the same prompt, preselected on a role the app is actually listed for, and switching happens before the app opens.
  - The token exchange gained `MINI_APP_ROLE_NOT_ELIGIBLE` (403, carrying the app's name and roles) for exactly this case, and an `acknowledgeRoleMismatch` flag the client sets only after the user confirms. It waives the Live role check and nothing else — Draft and Beta apps still admit only their builders and invited testers, an anonymous caller is still turned away, and the mini app's own auth guard is untouched.

- Updated dependencies [[`2aedc8d`](https://github.com/PPLEThai/pple-today/commit/2aedc8d1756b33dee915abd82d4515ff2d63bbd5)]:
  - @pple-today/api-common@1.10.1

## 1.14.3

### Patch Changes

- [#449](https://github.com/PPLEThai/pple-today/pull/449) [`dcb2d51`](https://github.com/PPLEThai/pple-today/commit/dcb2d51f31065a1ce9f094aaba1af2d268deb274) Thanks [@PanJ](https://github.com/PanJ)! - Badge the app icon from the push, so the count is right while the app is closed

  - Every push now carries the recipient's unread total: `aps.badge` on iOS, `android.notification.notification_count` on Android, and `badge` in the data payload on both. APNs and Play services apply the first two without waking the app, which is what makes the home-screen badge correct between launches — until now it was only written by `AppIconBadgeSync`, and so only while the app was open.
  - The count is per-recipient rather than per-send: the same broadcast leaves one member on 1 and another on 12. It is read after the `UserNotification` rows are written, so it matches what the notification centre will show when opened, and read on a best-effort basis — a failure logs and omits the badge rather than failing the send.
  - The attributed Android payload is data-only and has no `notification` block for `notification_count` to live in, so `presentBrandedPush` sets the badge itself from `badge` in the data.
  - A foregrounded client now takes the count from the push instead of incrementing its own `+1`, so a device that missed a push — or a second device on the same account — stops drifting into a private total.

## 1.14.2

### Patch Changes

- [#447](https://github.com/PPLEThai/pple-today/pull/447) [`305550b`](https://github.com/PPLEThai/pple-today/commit/305550bf4bee5a52beda11737039e333dfe46c99) Thanks [@PanJ](https://github.com/PanJ)! - Report a notification quota only for the apps held to one

  - `GET /platform/mini-apps/:id/notification-usage` now returns an optional `dailyQuota` alongside `sent`, and omits it for an unmetered app (one bound to a central-team `ADMIN` app) — the same way `POST /external/notifications` already drops its quota fields for one. The Console Usage tile can no longer show a cap that no 429 backs.
  - A central-team app's raw-targeting sends still write their `NotificationApiKeyUsageLog` row, so the audit trail — shared with legacy unbound keys — is unchanged. Those sends are counted; they are simply counted against nothing.
  - Metering is now one predicate, `isMeteredKey`, used by both the send path's quota claim and the usage the platform reads, so what is enforced and what is reported cannot drift apart. Behaviour for `PLATFORM`-bound keys is unchanged.

## 1.14.1

### Patch Changes

- [#444](https://github.com/PPLEThai/pple-today/pull/444) [`4b18bdd`](https://github.com/PPLEThai/pple-today/commit/4b18bdd22fe78b0fdc3217bac7d9b920ddbf3957) Thanks [@PanJ](https://github.com/PanJ)! - Name the sending app in the notification centre, and offer a way into it. Each list card now carries the app's name as a sub-text above the title — the way the Android tray carries it — because the icon alone identifies an app only to someone who already recognises it; a notification of PPLE Today's own keeps "แจ้งเตือนทั่วไป" there. The app's own artwork is framed as a rounded square in the list rather than a circle, which cropped the corners of an icon drawn to be square; the platform bell and the no-icon app mark stay circular. Timestamps under a week old are now counted rather than dated — "เมื่อสักครู่", "5 นาทีที่แล้ว", "4 วันที่แล้ว" — since a recent notification is one the reader may not have seen yet. On the detail screen, a notification that names no destination of its own now offers "ไปยังแอป {name}" in place of the action button, since the app that sent it is the one place its message can be acted on; one of PPLE Today's own still gets no button. `NotificationSenderApp` gains the app's `slug`, which is what that button routes on — a name cannot be turned back into a mini-app route. See `docs/app-bound-notifications.md`.

- Updated dependencies [[`4b18bdd`](https://github.com/PPLEThai/pple-today/commit/4b18bdd22fe78b0fdc3217bac7d9b920ddbf3957)]:
  - @pple-today/api-common@1.10.0

## 1.14.0

### Minor Changes

- [#441](https://github.com/PPLEThai/pple-today/pull/441) [`6bdc3e4`](https://github.com/PPLEThai/pple-today/commit/6bdc3e46e4f27f8771080b950217e305fc1ee1e0) Thanks [@PanJ](https://github.com/PanJ)! - Provision per-app notification keys from the backoffice mini-app section (pple-platform #165). Admin key creation now accepts an optional `miniAppId`, and the key list can be filtered by app and returns each key's binding, so a key minted here is bound to its app and its sends are attributed to it. Each mini-app row gains a "Notification keys" action opening a dialog that lists the app's keys (name, active, created) and offers create (bound to this app), rotate, and deactivate — with the plaintext key shown exactly once on create and rotate behind a copy control and a "you won't see this again" warning. Apps whose icon FCM cannot fetch (null or a base64 `data:` URI) are flagged on the row and in the dialog as name-only in push. Legacy unbound keys are unaffected and stay manageable. See `docs/app-bound-notifications.md`.

### Patch Changes

- [#439](https://github.com/PPLEThai/pple-today/pull/439) [`25e05f2`](https://github.com/PPLEThai/pple-today/commit/25e05f22264c8406860959fa03eeb8519b0b28b4) Thanks [@PanJ](https://github.com/PanJ)! - Show which app a notification came from, in the OS notification and on every in-app surface (pple-platform #164, the client half of #163). Android attributed pushes are now displayed by the client from the data-only payload — an `expo-notifications` patch carries a per-notification large icon (the app's icon) through to `setLargeIcon`, and the app's name becomes the notification's sub-text; the background message handler is registered from a new `index.js` entry, because a data-only message starts the app headless and no route module is ever evaluated. Token registration now sends `platform` and `supportsAppBranding`. In-app, the notification centre list and detail screen and the foreground toast all show the sending app's icon, the detail screen its name in place of "แจ้งเตือนทั่วไป", and unread state moves from the icon circle's background to a dot beside the timestamp. A notification with no sending app keeps today's bell and label everywhere. iOS needed no client change: the existing Notification Service Extension already renders the branding the server sends. On the server, an attributed send now repeats the app's name and icon in `data` on every payload shape, not just the data-only one, so the foreground toast can brand itself on both platforms. See `docs/app-bound-notifications.md`.

- Updated dependencies [[`6bdc3e4`](https://github.com/PPLEThai/pple-today/commit/6bdc3e46e4f27f8771080b950217e305fc1ee1e0)]:
  - @pple-today/api-common@1.9.0

## 1.13.0

### Minor Changes

- [#437](https://github.com/PPLEThai/pple-today/pull/437) [`bc5cf99`](https://github.com/PPLEThai/pple-today/commit/bc5cf99156c11732d32fb7b935d7828b89fb85e2) Thanks [@PanJ](https://github.com/PanJ)! - Bind each notification to the app that sent it, so the app's name and icon reach both the notification centre and the OS tray (pple-platform #163). `NotificationApiKey.miniAppId` no longer means two things at once: binding is attribution, and whether a key is _confined_ to the audience-bound path is derived from `MiniApp.source` — Builder Apps (`PLATFORM`) still cannot name their own recipients and are still metered, while central-team apps (`ADMIN`) may use either send path and are not metered. `Notification.miniAppId` records the sender as a foreign key, so a rename or new icon re-labels that app's whole history. The push payload is now chosen per token: iOS gains `aps.alert.subtitle` and an `fcm_options.image` app icon with no app release, and Android attributed sends to tokens that registered `supportsAppBranding` go data-only, behind the `ANDROID_BRANDED_PUSH_DISABLED` kill switch. Token registration gains `platform` and `supportsAppBranding`; the history and detail responses gain an optional `app`. Beta invites stay platform-branded. No backfill — existing rows and tokens keep today's behaviour. See `docs/app-bound-notifications.md`.

### Patch Changes

- Updated dependencies [[`bc5cf99`](https://github.com/PPLEThai/pple-today/commit/bc5cf99156c11732d32fb7b935d7828b89fb85e2)]:
  - @pple-today/database@1.9.0
  - @pple-today/api-common@1.8.0

## 1.12.0

### Minor Changes

- [#435](https://github.com/PPLEThai/pple-today/pull/435) [`1ce490d`](https://github.com/PPLEThai/pple-today/commit/1ce490d8c3d7617cde68f50e7549dc31ad6a8949) Thanks [@PanJ](https://github.com/PanJ)! - Add the today-v2-side dependencies the platform's edge membership door needs (pple-platform #134): register the `/.pple/auth/callback` redirect URI on each Builder App's OIDC client; expose a Beta-invitee membership read (`GET /platform/mini-apps/:id/beta-membership/:userSub`); add an `unlisted` Live visibility state (listed to no one, reachable by link) with the listing/access eligibility split; and list Draft/Beta apps for Collaborators as well as the Owner (`collaboratorSubs`, synced via `PUT /platform/mini-apps/:id/collaborators`). Launch-token delivery is confirmed as server-visible query parameters — zero SDK change. See `docs/platform-web-door-dependencies.md`.

### Patch Changes

- Updated dependencies [[`1ce490d`](https://github.com/PPLEThai/pple-today/commit/1ce490d8c3d7617cde68f50e7549dc31ad6a8949)]:
  - @pple-today/database@1.8.0
  - @pple-today/api-common@1.7.0

## 1.11.0

### Minor Changes

- [#428](https://github.com/PPLEThai/pple-today/pull/428) [`57cd7c7`](https://github.com/PPLEThai/pple-today/commit/57cd7c72a8897ae1831d87f446bc6629b37fbfd3) Thanks [@PanJ](https://github.com/PanJ)! - Surface the Beta invite accept/decline inbox from the notification centre instead of a dead-end message.

  - The invite notification now carries a `MINI_APP_INVITE` in-app link — not a navigation entity, but a marker. A new `NotificationInAppType.MINI_APP_INVITE` value backs it.
  - Opening the invite in the notification centre renders the same `คำเชิญทดลองใช้แอป` inbox shown on the แอป tab, inline; a push tap lands on the แอป tab where that inbox lives. Older clients fall back to a `ดูคำเชิญ` action button.
  - Name the inviting Builder in both the notification and the invite card (resolved from the app's owner), falling back to the passive phrasing when the owner can't be resolved. `/mini-app/invites` gains an optional `inviterName`.

### Patch Changes

- Updated dependencies [[`57cd7c7`](https://github.com/PPLEThai/pple-today/commit/57cd7c72a8897ae1831d87f446bc6629b37fbfd3)]:
  - @pple-today/database@1.7.0
  - @pple-today/api-common@1.6.1

## 1.10.0

### Minor Changes

- [#426](https://github.com/PPLEThai/pple-today/pull/426) [`7b2634b`](https://github.com/PPLEThai/pple-today/commit/7b2634b498b18f10303e9b285e3b01c2c0beb6fa) Thanks [@PanJ](https://github.com/PanJ)! - Expose today's notification send count for the platform Console Usage tile

  - New `GET /platform/mini-apps/:id/notification-usage` returns `{ sent }` — how many audience-bound notifications the app's active key has sent in the current Asia/Bangkok quota day.
  - Uses the same `NotificationApiKeyUsageLog` window as the send path's claim, so the Console tile and a 429 cannot disagree on what "today" means.
  - Gated by the existing platform service token. An app with no active key returns `NOTIFICATION_API_KEY_NOT_FOUND` (unavailable on the platform side); zero sends today returns `{ sent: 0 }`.

## 1.9.0

### Minor Changes

- [#421](https://github.com/PPLEThai/pple-today/pull/421) [`d4ca97d`](https://github.com/PPLEThai/pple-today/commit/d4ca97d7fedda067ce9a00ca8ae8612158a247f4) Thanks [@PanJ](https://github.com/PanJ)! - Read-only admin view of platform-managed mini apps

  - The `MiniApp` DTO gains `source` (ADMIN/PLATFORM), `ownerSub`, and `createdAt`, exposed to the admin backoffice API alongside the existing fields.
  - The admin mini-app table shows tier, source, owner, and created date for every app, with a "จัดการโดย PPLE Platform" marker on platform-provisioned apps.
  - Platform-sourced apps have no edit/delete controls in the table and are rejected by the admin update/delete endpoints (`MINI_APP_PLATFORM_MANAGED`) — they're owned by the Provisioner, not this admin. Manual admin app management is unchanged for ADMIN-source apps.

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

- [#420](https://github.com/PPLEThai/pple-today/pull/420) [`2d33915`](https://github.com/PPLEThai/pple-today/commit/2d33915790a69c38c52ebd46c88b3629046ca703) Thanks [@PanJ](https://github.com/PanJ)! - Full-phone identity lookup for Collaborators

  - `POST /platform/users/lookup` resolves a complete mobile number to `{ sub, name }` behind the platform service token, so the Provisioner can ask an Owner to confirm a masked name before granting Collaborator access. Exact match only — incomplete or malformed numbers are reported as not-found and never searched as prefixes.
  - `isThaiMobileE164` is extracted into `@pple-today/api-common` and shared with Beta invite phone validation, so "whole Thai mobile after normalisation" is one check rather than two copies of the same regex.

### Patch Changes

- [#425](https://github.com/PPLEThai/pple-today/pull/425) [`f8efa12`](https://github.com/PPLEThai/pple-today/commit/f8efa127fcb1695f162723f71dc6c8d9fcb5db35) Thanks [@PanJ](https://github.com/PanJ)! - Allow Builder Apps to self-deep-link notifications via optional `linkPath` on the audience-bound send route. Path-only values are joined to the sending app's redirect entry; absolute URLs and cross-app destinations are rejected with `NOTIFICATION_INVALID_LINK_PATH`.

- [#423](https://github.com/PPLEThai/pple-today/pull/423) [`394226c`](https://github.com/PPLEThai/pple-today/commit/394226c7925b4661dac1062424cd00d499b9b651) Thanks [@PanJ](https://github.com/PanJ)! - Make the Beta invite seat cap atomic under concurrency

  - Claiming a tester seat now runs in a single DB transaction that locks the app row before counting held invites and upserting, so two concurrent creates at seat 19 cannot both insert.
  - The 20-tester limit stays a service-level constant (`MINI_APP_INVITE_LIMIT`); over-cap still returns `MINI_APP_INVITE_LIMIT_EXCEEDED` naming the limit, and re-opening a declined invite still re-checks the cap.

- [#424](https://github.com/PPLEThai/pple-today/pull/424) [`a89a50d`](https://github.com/PPLEThai/pple-today/commit/a89a50d570f74dccb6b9ed86d7821c242b869be4) Thanks [@PanJ](https://github.com/PanJ)! - Make the notification daily quota atomic under concurrency

  - Claiming a send against a key's daily quota now runs in a single DB transaction that locks the `NotificationApiKey` row before counting usage and writing the log, so two concurrent sends at the last remaining slot cannot both insert.
  - The claim happens before the send; a failed send releases the claim so internal failures still do not consume budget. Empty-audience sends remain metered. 429 payload shape (`dailyQuota`, `remaining`, `resetAt`) is unchanged.

- [#422](https://github.com/PPLEThai/pple-today/pull/422) [`c38503b`](https://github.com/PPLEThai/pple-today/commit/c38503bcb5931339456158b7b45d25b1d8daff31) Thanks [@PanJ](https://github.com/PanJ)! - Tier-gate mini-app token exchange for Draft/Beta apps

  `POST /auth/mini-app/:slug` now applies the same eligibility rules as listing (`isMiniAppVisible`): Draft is owner-only, Beta is owner or ACCEPTED invitee, Live keeps the existing role filter (empty = public). Ineligible callers get `MINI_APP_NOT_FOUND`, so App User registration still runs only after a successful exchange.

- Updated dependencies [[`f8efa12`](https://github.com/PPLEThai/pple-today/commit/f8efa127fcb1695f162723f71dc6c8d9fcb5db35), [`d4ca97d`](https://github.com/PPLEThai/pple-today/commit/d4ca97d7fedda067ce9a00ca8ae8612158a247f4), [`54f98b6`](https://github.com/PPLEThai/pple-today/commit/54f98b6c604e450f638b7d991e794f57bf1a353a), [`c9b2a51`](https://github.com/PPLEThai/pple-today/commit/c9b2a51ad180be1a857f40c8ad8290db7d073507), [`e2da97d`](https://github.com/PPLEThai/pple-today/commit/e2da97d3b7f7b5ead26c7734a555fc7ba97359ca), [`2d33915`](https://github.com/PPLEThai/pple-today/commit/2d33915790a69c38c52ebd46c88b3629046ca703)]:
  - @pple-today/api-common@1.6.0
  - @pple-today/database@1.6.0

## 1.8.0

### Minor Changes

- [#412](https://github.com/PPLEThai/pple-today/pull/412) [`9172ee6`](https://github.com/PPLEThai/pple-today/commit/9172ee6c144d7113fd9606bf8b357479b2d68512) Thanks [@PanJ](https://github.com/PanJ)! - Tier-aware mini app listing for Builder Apps

  - `MiniApp` gains `tier` (DRAFT/BETA/LIVE), `source` (ADMIN/PLATFORM), and `ownerSub`. Existing rows default to LIVE/ADMIN with no owner, so they stay visible under the current role rules exactly as before.
  - The mini app listing (`GET /mini-app`) is now tier-aware per requesting user: LIVE keeps its role-based visibility, while DRAFT and BETA apps are visible only to their owner (accepted BETA invitees come later). A Builder sees their own Draft in their normal list and nobody else does.
  - The listing response now includes `tier` so the client can badge non-LIVE apps.

### Patch Changes

- Updated dependencies [[`9172ee6`](https://github.com/PPLEThai/pple-today/commit/9172ee6c144d7113fd9606bf8b357479b2d68512)]:
  - @pple-today/api-common@1.5.0
  - @pple-today/database@1.5.0

## 1.7.3

### Patch Changes

- [#410](https://github.com/PPLEThai/pple-today/pull/410) [`56b867e`](https://github.com/PPLEThai/pple-today/commit/56b867ebfbfb7dcfcad1d4e005b08c42cd92edda) Thanks [@PanJ](https://github.com/PanJ)! - fix internal token

## 1.7.2

### Patch Changes

- [#408](https://github.com/PPLEThai/pple-today/pull/408) [`30f5e41`](https://github.com/PPLEThai/pple-today/commit/30f5e41c076e42c06a696100340715995b7125e0) Thanks [@PanJ](https://github.com/PanJ)! - change shape of the response extra_roles

## 1.7.1

### Patch Changes

- [#406](https://github.com/PPLEThai/pple-today/pull/406) [`2eb8ced`](https://github.com/PPLEThai/pple-today/commit/2eb8ced8a487df125ec175e0d5f03ef0b35e891c) Thanks [@PanJ](https://github.com/PanJ)! - Zitadel app management and API-driven role options in Today Admin

  - Manage Zitadel OIDC apps from the Mini App page: list, edit (name, redirect URIs, dev mode), and delete via the Zitadel Management API (`GET`/`PATCH`/`DELETE /admin/mini-app/zitadel-app`)
  - Mini app role options now come from `GET /admin/mini-app/roles`: the main AD role labels merged with extra roles fetched from `AD_ROLE_OPTIONS_URL` (defaults to the PPLE SSO extra-roles endpoint) using the admin's bearer token

- Updated dependencies [[`2eb8ced`](https://github.com/PPLEThai/pple-today/commit/2eb8ced8a487df125ec175e0d5f03ef0b35e891c)]:
  - @pple-today/api-common@1.4.1

## 1.7.0

### Minor Changes

- [#404](https://github.com/PPLEThai/pple-today/pull/404) [`fcfdcec`](https://github.com/PPLEThai/pple-today/commit/fcfdcec4f102c8fe8555d6117c50f1caf5c89a3a) Thanks [@PanJ](https://github.com/PanJ)! - Manage mini apps in one place from Today Admin

  - New Mini App management page in the backoffice (`/mini-app`): create/edit/delete mini apps with icon upload (client-side resize to 256px PNG, hosted as public URL instead of base64 in the database)
  - Optionally auto-create the OIDC app in Zitadel via the Management API (with Login V2 base URI), or create a Zitadel app only for standalone webapps (`POST /admin/mini-app/zitadel-app`)
  - New `requiresAuth` flag on mini apps: public (no-auth) mini apps fall back to `DEFAULT_MINI_APP_CLIENT_ID` and open directly in the mobile app without token exchange, so logged-out users can use them
  - Migration script `migrate:mini-app-icons` (dry-run by default) converts existing base64 icons to hosted URLs

### Patch Changes

- Updated dependencies [[`fcfdcec`](https://github.com/PPLEThai/pple-today/commit/fcfdcec4f102c8fe8555d6117c50f1caf5c89a3a)]:
  - @pple-today/api-common@1.4.0
  - @pple-today/database@1.4.0

## 1.6.6

### Patch Changes

- [#402](https://github.com/PPLEThai/pple-today/pull/402) [`bc8bb6c`](https://github.com/PPLEThai/pple-today/commit/bc8bb6c762d264150d67f54d4876174737d3c681) Thanks [@PanJ](https://github.com/PanJ)! - List mini apps no longer errors for unauthenticated users; instead returns only mini apps with no required roles

## 1.6.5

### Patch Changes

- [#400](https://github.com/PPLEThai/pple-today/pull/400) [`dda29d6`](https://github.com/PPLEThai/pple-today/commit/dda29d6cd73a42f3898a1bbccd0c8902453e2343) Thanks [@PanJ](https://github.com/PanJ)! - Add caching to miniapp API

## 1.6.4

### Patch Changes

- [#396](https://github.com/PPLEThai/pple-today/pull/396) [`dcc92f5`](https://github.com/PPLEThai/pple-today/commit/dcc92f5589fa204b55171bc5eaa851b45cb5e512) Thanks [@PanJ](https://github.com/PanJ)! - add url to minipp list API

## 1.6.3

### Patch Changes

- [#392](https://github.com/PPLEThai/pple-today/pull/392) [`8ae7018`](https://github.com/PPLEThai/pple-today/commit/8ae70184ddec37ddd1f4c518ca50839a5a3b10a2) Thanks [@PanJ](https://github.com/PanJ)! - Resolve mini app visibility from the SSO AD active role (main + extra roles) instead of Zitadel roles. The official page now shows a `บทบาท:` active-role dropdown that polls every 10s, switches role via SSO, and refreshes the app list on change. Facebook endpoints are gated by the SSO AD active role as well.

## 1.6.2

### Patch Changes

- [#389](https://github.com/PPLEThai/pple-today/pull/389) [`5447e37`](https://github.com/PPLEThai/pple-today/commit/5447e3785316f6ff80ccdd87a654c480f36b910b) Thanks [@PanJ](https://github.com/PanJ)! - support more mobile number format

## 1.6.1

### Patch Changes

- [#387](https://github.com/PPLEThai/pple-today/pull/387) [`3ae4afd`](https://github.com/PPLEThai/pple-today/commit/3ae4afd12312ee50488388ffd2b02ca7f4083166) Thanks [@PanJ](https://github.com/PanJ)! - add more paths support in in-app navigation

- [#387](https://github.com/PPLEThai/pple-today/pull/387) [`b50520b`](https://github.com/PPLEThai/pple-today/commit/b50520b773dc826981a1d85ec629ed01f3a6d1a1) Thanks [@PanJ](https://github.com/PanJ)! - add bypassNotificationCenter parameter

- Updated dependencies [[`3ae4afd`](https://github.com/PPLEThai/pple-today/commit/3ae4afd12312ee50488388ffd2b02ca7f4083166), [`b50520b`](https://github.com/PPLEThai/pple-today/commit/b50520b773dc826981a1d85ec629ed01f3a6d1a1)]:
  - @pple-today/api-common@1.3.6
  - @pple-today/database@1.3.2

## 1.6.0

### Minor Changes

- [#385](https://github.com/PPLEThai/pple-today/pull/385) [`033cf86`](https://github.com/PPLEThai/pple-today/commit/033cf86e5d7de7a5ab7b08b16759298e3883aad0) Thanks [@PanJ](https://github.com/PanJ)! - Add deeplink capability

### Patch Changes

- [#385](https://github.com/PPLEThai/pple-today/pull/385) [`b2089b1`](https://github.com/PPLEThai/pple-today/commit/b2089b1ee61fdee5826fd188b7b2c1f15e9c633b) Thanks [@PanJ](https://github.com/PanJ)! - add miniapp redirect

## 1.5.3

### Patch Changes

- [#382](https://github.com/PPLEThai/pple-today/pull/382) [`7b837e9`](https://github.com/PPLEThai/pple-today/commit/7b837e9324d0875c1ba5e3b270c63e7825fb0dce) Thanks [@PanJ](https://github.com/PanJ)! - feat: add SMS fallback functionality to notifications

- [#376](https://github.com/PPLEThai/pple-today/pull/376) [`d8c8d8e`](https://github.com/PPLEThai/pple-today/commit/d8c8d8eb41a023f606304d31ed77182cf2f27f97) Thanks [@Parinyadahmi](https://github.com/Parinyadahmi)! - refactor: add condition guards for miniapp endpoint

## 1.5.2

### Patch Changes

- [#373](https://github.com/PPLEThai/pple-today/pull/373) [`943052a`](https://github.com/PPLEThai/pple-today/commit/943052a9e4acacd8267805c241c7329d48b2aa2e) Thanks [@miello](https://github.com/miello)! - Add Firebase Analytics screen tracking and update mini app layout

## 1.5.1

### Patch Changes

- [#369](https://github.com/PPLEThai/pple-today/pull/369) [`8f8b4d6`](https://github.com/PPLEThai/pple-today/commit/8f8b4d6f5de1b388dd3b6d6bc9a725da4bd88d3b) Thanks [@miello](https://github.com/miello)! - [[PPLE-658] [API] Remove set user id header from application endpoint](https://linear.app/snts/issue/PPLE-658/api-remove-set-user-id-header-from-application-endpoint)
  [[PPLE-657] [API] Remove stack trace from unnecessary logging](https://linear.app/snts/issue/PPLE-657/api-remove-stack-trace-from-unnecessary-logging)

- [#367](https://github.com/PPLEThai/pple-today/pull/367) [`8e02350`](https://github.com/PPLEThai/pple-today/commit/8e023504e087db778097d148266d5a2b2f6a1632) Thanks [@miello](https://github.com/miello)! - [[PPLE-656] [API] Remove request body and response from logging body](https://linear.app/snts/issue/PPLE-656/api-remove-request-body-and-response-from-logging-body)

- Updated dependencies [[`8f8b4d6`](https://github.com/PPLEThai/pple-today/commit/8f8b4d6f5de1b388dd3b6d6bc9a725da4bd88d3b), [`8e02350`](https://github.com/PPLEThai/pple-today/commit/8e023504e087db778097d148266d5a2b2f6a1632)]:
  - @pple-today/api-common@1.3.5

## 1.5.0

### Minor Changes

- [#339](https://github.com/PPLEThai/pple-today/pull/339) [`3deb2a9`](https://github.com/PPLEThai/pple-today/commit/3deb2a9312a6757e42096b8e123c9cb1252d51e0) Thanks [@miello](https://github.com/miello)! - [[PPLE-619] New Notification mark](https://linear.app/snts/issue/PPLE-619/new-notification-mark)
  [[PPLE-618] In-app Notification Toast](https://linear.app/snts/issue/PPLE-618/in-app-notification-toast)

### Patch Changes

- [#334](https://github.com/PPLEThai/pple-today/pull/334) [`3810b06`](https://github.com/PPLEThai/pple-today/commit/3810b062cd57cc00bdb805f951467b21ee10dc45) Thanks [@miello](https://github.com/miello)! - [[PPLE-628] Guard Suspended User not to be able to vote in an election](https://linear.app/snts/issue/PPLE-628/guard-suspended-user-not-to-be-able-to-vote-in-an-election)

- [#363](https://github.com/PPLEThai/pple-today/pull/363) [`c44721e`](https://github.com/PPLEThai/pple-today/commit/c44721eb8a16dd83513e59d777343c93e6e83df5) Thanks [@miello](https://github.com/miello)! - [[PPLE-653] [Mobile] React version problem](https://linear.app/snts/issue/PPLE-653/mobile-react-version-problem)

- [#364](https://github.com/PPLEThai/pple-today/pull/364) [`b6f0f25`](https://github.com/PPLEThai/pple-today/commit/b6f0f2569c93108732df623a07d7f6096dbf3ada) Thanks [@miello](https://github.com/miello)! - [[PPLE-654] [Facebook] Optimize webhook to pull only image or post](https://linear.app/snts/issue/PPLE-654/facebook-optimize-webhook-to-pull-only-image-or-post)
  [[PPLE-655] [Feed] Decrease feed rotation time making new feed reaching user more often](https://linear.app/snts/issue/PPLE-655/feed-decrease-feed-rotation-time-making-new-feed-reaching-user-more)

- [#363](https://github.com/PPLEThai/pple-today/pull/363) [`7c57301`](https://github.com/PPLEThai/pple-today/commit/7c573014827322430a43043d7325ff9a7f5cfa5e) Thanks [@miello](https://github.com/miello)! - [[PPLE-652] [Facebook] Ignore logging if facebook webhook got unsupported body](https://linear.app/snts/issue/PPLE-652/facebook-ignore-logging-if-facebook-webhook-got-unsupported-body)

- [#349](https://github.com/PPLEThai/pple-today/pull/349) [`36d5344`](https://github.com/PPLEThai/pple-today/commit/36d534453e4f82fc9fae71eb24456d741e9d5566) Thanks [@miello](https://github.com/miello)! - [[PPLE-636] [App] Mini app styling](https://linear.app/snts/issue/PPLE-636/app-mini-app-styling)
  [[PPLE-633] [App] Mini App card too wide when it only has single card](https://linear.app/snts/issue/PPLE-633/app-mini-app-card-too-wide-when-it-only-has-single-card)

- [#357](https://github.com/PPLEThai/pple-today/pull/357) [`2b40a1f`](https://github.com/PPLEThai/pple-today/commit/2b40a1f11c34bbc9b3dc1a604c4fc088cbf25d5f) Thanks [@miello](https://github.com/miello)! - [[PPLE-641] [Backoffice] Sometimes auth does not working as expected](https://linear.app/snts/issue/PPLE-641/backoffice-sometimes-auth-does-not-working-as-expected)

- [#356](https://github.com/PPLEThai/pple-today/pull/356) [`309272c`](https://github.com/PPLEThai/pple-today/commit/309272cc85286b4b00ee717671d3df392d74d0c6) Thanks [@miello](https://github.com/miello)! - [[PPLE-577] Suspended user can like a post due to optimistic?](https://linear.app/snts/issue/PPLE-577/suspended-user-can-like-a-post-due-to-optimistic)

- [#338](https://github.com/PPLEThai/pple-today/pull/338) [`10578bf`](https://github.com/PPLEThai/pple-today/commit/10578bf4a2b925f44e5051714468a8c6d8a70e72) Thanks [@miello](https://github.com/miello)! - [[PPLE-625] Cancel status not display in Today App](https://linear.app/snts/issue/PPLE-625/cancel-status-not-display-in-today-app)
  [[PPLE-616] Add Announcement Empty state](https://linear.app/snts/issue/PPLE-616/add-announcement-empty-state)

- [#362](https://github.com/PPLEThai/pple-today/pull/362) [`98518a9`](https://github.com/PPLEThai/pple-today/commit/98518a9333e97693fb79fae1f2e4c0eb305f9455) Thanks [@miello](https://github.com/miello)! - [[PPLE-650] [API] Add root CA trust for facebook webhook](https://linear.app/snts/issue/PPLE-650/api-add-root-ca-trust-for-facebook-webhook)

- [#360](https://github.com/PPLEThai/pple-today/pull/360) [`c2f124b`](https://github.com/PPLEThai/pple-today/commit/c2f124b5f50ac8cf666144bd6800fd279395df5c) Thanks [@miello](https://github.com/miello)! - [[PPLE-649] [Facebook] Lean webhook handler to use only information from webhook](https://linear.app/snts/issue/PPLE-649/facebook-lean-webhook-handler-to-use-only-information-from-webhook)

- Updated dependencies [[`c2f124b`](https://github.com/PPLEThai/pple-today/commit/c2f124b5f50ac8cf666144bd6800fd279395df5c)]:
  - @pple-today/api-common@1.3.4

## 1.4.6

### Patch Changes

- [#354](https://github.com/PPLEThai/pple-today/pull/354) [`f6b0f07`](https://github.com/PPLEThai/pple-today/commit/f6b0f0779df2e0c0e8bcfbf6c4015427124be4a6) Thanks [@miello](https://github.com/miello)! - [[PPLE-647] [API] Wrong official user retrieval](https://linear.app/snts/issue/PPLE-647/api-wrong-official-user-retrieval)

## 1.4.5

### Patch Changes

- Updated dependencies [[`28e00f6`](https://github.com/PPLEThai/pple-today/commit/28e00f62499d2f6d4a955f1a4a31762353220be4)]:
  - @pple-today/api-common@1.3.3

## 1.4.4

### Patch Changes

- [#350](https://github.com/PPLEThai/pple-today/pull/350) [`789ad3b`](https://github.com/PPLEThai/pple-today/commit/789ad3bcbe23cc2e484c361789ae36f988f19a6c) Thanks [@miello](https://github.com/miello)! - [[PPLE-644] [GCP] Utilize ADC if credentials not provided](https://linear.app/snts/issue/PPLE-644/gcp-utilize-adc-if-credentials-not-provided)

- Updated dependencies [[`789ad3b`](https://github.com/PPLEThai/pple-today/commit/789ad3bcbe23cc2e484c361789ae36f988f19a6c)]:
  - @pple-today/api-common@1.3.2

## 1.4.3

### Patch Changes

- [#347](https://github.com/PPLEThai/pple-today/pull/347) [`9b885db`](https://github.com/PPLEThai/pple-today/commit/9b885db918fa5e5cddf40175acb56c5f4f2adbf6) Thanks [@miello](https://github.com/miello)! - [[PPLE-640] [Backoffice] Set mini app to banner causes null in database](https://linear.app/snts/issue/PPLE-640/backoffice-set-mini-app-to-banner-causes-null-in-database)

## 1.4.2

### Patch Changes

- [#345](https://github.com/PPLEThai/pple-today/pull/345) [`6fea193`](https://github.com/PPLEThai/pple-today/commit/6fea193ea9cf1cc6148aed91c7bb44ab6959ce34) Thanks [@miello](https://github.com/miello)! - [[PPLE-639] [Mini App] Making one mini app can stay more than one banner](https://linear.app/snts/issue/PPLE-639/mini-app-making-one-mini-app-can-stay-more-than-one-banner)
  [[PPLE-638] [Recommendation] Outdated function in backend](https://linear.app/snts/issue/PPLE-638/recommendation-outdated-function-in-backend)
  [[PPLE-637] [App] Cannot navigate to miniapp from banner](https://linear.app/snts/issue/PPLE-637/app-cannot-navigate-to-miniapp-from-banner)
- Updated dependencies [[`6fea193`](https://github.com/PPLEThai/pple-today/commit/6fea193ea9cf1cc6148aed91c7bb44ab6959ce34)]:
  - @pple-today/database@1.3.1
  - @pple-today/api-common@1.3.1

## 1.4.1

### Patch Changes

- [#343](https://github.com/PPLEThai/pple-today/pull/343) [`56d95bc`](https://github.com/PPLEThai/pple-today/commit/56d95bc37f4520ca8ee494ebeab4491edc127868) Thanks [@miello](https://github.com/miello)! - [[PPLE-634] [Mini App] Fix cannot navigate when using wildcard](https://linear.app/snts/issue/PPLE-634/mini-app-fix-cannot-navigate-when-using-wildcard)

## 1.4.0

### Minor Changes

- [#340](https://github.com/PPLEThai/pple-today/pull/340) [`76c2b0f`](https://github.com/PPLEThai/pple-today/commit/76c2b0f88a67cccb2417fc37096d8f89bf9fff68) Thanks [@miello](https://github.com/miello)! - [[PPLE-630] Filter mini-app visibility according to pre-config roles](https://linear.app/snts/issue/PPLE-630/filter-mini-app-visibility-according-to-pre-config-roles)

### Patch Changes

- Updated dependencies [[`76c2b0f`](https://github.com/PPLEThai/pple-today/commit/76c2b0f88a67cccb2417fc37096d8f89bf9fff68)]:
  - @pple-today/api-common@1.3.0
  - @pple-today/database@1.3.0

## 1.3.0

### Minor Changes

- [#328](https://github.com/PPLEThai/pple-today/pull/328) [`b47b9c2`](https://github.com/PPLEThai/pple-today/commit/b47b9c2cb13966db513b5b2ff9b428020fdb7d2f) Thanks [@miello](https://github.com/miello)! - [[PPLE-604] Cache activity API](https://linear.app/snts/issue/PPLE-604/cache-activity-api)

- [#330](https://github.com/PPLEThai/pple-today/pull/330) [`6fc608b`](https://github.com/PPLEThai/pple-today/commit/6fc608b05bc8cbefd257c705da8d0898d584b8a7) Thanks [@miello](https://github.com/miello)! - [[PPLE-615] Cannot in-app navigate from banner using just id from feed item](https://linear.app/snts/issue/PPLE-615/cannot-in-app-navigate-from-banner-using-just-id-from-feed-item)

### Patch Changes

- [#323](https://github.com/PPLEThai/pple-today/pull/323) [`86b7c14`](https://github.com/PPLEThai/pple-today/commit/86b7c1444e70c139396bb0229caecc88b45a1e0b) Thanks [@miello](https://github.com/miello)! - [[PPLE-552] [Notification] Android push notification cannot be clicked to redirect](https://linear.app/snts/issue/PPLE-552/notification-android-push-notification-cannot-be-clicked-to-redirect)

- [#329](https://github.com/PPLEThai/pple-today/pull/329) [`6eb5c4a`](https://github.com/PPLEThai/pple-today/commit/6eb5c4aa87fbe9f46568914fd21a941dc1670979) Thanks [@miello](https://github.com/miello)! - [[PPLE-617] Fix cannot add topic in feed tab](https://linear.app/snts/issue/PPLE-617/fix-cannot-add-topic-in-feed-tab)

- [#332](https://github.com/PPLEThai/pple-today/pull/332) [`2e5d849`](https://github.com/PPLEThai/pple-today/commit/2e5d849c05be0fc6983c2755d1c8174ae9931ae1) Thanks [@miello](https://github.com/miello)! - [[PPLE-580] [Election] Create endpoint does not handle case that open voting is behind today or not](https://linear.app/snts/issue/PPLE-580/election-create-endpoint-does-not-handle-case-that-open-voting-is)
  [[PPLE-579] [Election] Could not reload election key if key got rollback](https://linear.app/snts/issue/PPLE-579/election-could-not-reload-election-key-if-key-got-rollback)

- [#327](https://github.com/PPLEThai/pple-today/pull/327) [`4f6cfa6`](https://github.com/PPLEThai/pple-today/commit/4f6cfa698447183d62f1f5ae50de3a1830e41fc8) Thanks [@miello](https://github.com/miello)! - [[PPLE-610] Add fallback background image for topic](https://linear.app/snts/issue/PPLE-610/add-fallback-background-image-for-topic)
  [[PPLE-609] Change Breadcrumb title to English](https://linear.app/snts/issue/PPLE-609/change-breadcrumb-title-to-english)
  [[PPLE-608] Change Navbar menu to Thai](https://linear.app/snts/issue/PPLE-608/change-navbar-menu-to-thai)
  [[PPLE-597] Fix announcement title](https://linear.app/snts/issue/PPLE-597/fix-announcement-title)

- [#333](https://github.com/PPLEThai/pple-today/pull/333) [`1ce3879`](https://github.com/PPLEThai/pple-today/commit/1ce38798fe5be9259268157dfb93eac9cfed741d) Thanks [@miello](https://github.com/miello)! - [[PPLE-621] [Election] Import eligible user by phone number cannot start with 0](https://linear.app/snts/issue/PPLE-621/election-import-eligible-user-by-phone-number-cannot-start-with-0)

- [#324](https://github.com/PPLEThai/pple-today/pull/324) [`cbe7a83`](https://github.com/PPLEThai/pple-today/commit/cbe7a837c0b9399ec42a0425066ee78bf91aaf1d) Thanks [@miello](https://github.com/miello)! - [[PPLE-614] Cannot upload eligible user](https://linear.app/snts/issue/PPLE-614/cannot-upload-eligible-user)
  [[PPLE-613] Remove .xlsx in upload eligible user's tooltips](https://linear.app/snts/issue/PPLE-613/remove-xlsx-in-upload-eligible-users-tooltips)
  [[PPLE-611] Remove Election mode for Offline election](https://linear.app/snts/issue/PPLE-611/remove-election-mode-for-offline-election)
- Updated dependencies [[`b47b9c2`](https://github.com/PPLEThai/pple-today/commit/b47b9c2cb13966db513b5b2ff9b428020fdb7d2f), [`2e5d849`](https://github.com/PPLEThai/pple-today/commit/2e5d849c05be0fc6983c2755d1c8174ae9931ae1), [`4f6cfa6`](https://github.com/PPLEThai/pple-today/commit/4f6cfa698447183d62f1f5ae50de3a1830e41fc8), [`6fc608b`](https://github.com/PPLEThai/pple-today/commit/6fc608b05bc8cbefd257c705da8d0898d584b8a7), [`e46d0e0`](https://github.com/PPLEThai/pple-today/commit/e46d0e02761a44a52adfde7750a1af664fdb21e7)]:
  - @pple-today/api-common@1.2.0
  - @pple-today/database@1.2.0

## 1.2.0

### Minor Changes

- [#302](https://github.com/PPLEThai/pple-today/pull/302) [`2c7289f`](https://github.com/PPLEThai/pple-today/commit/2c7289f9c34d787a27e742d746d8d7b905951689) Thanks [@miello](https://github.com/miello)! - [[PPLE-539] Create Election](https://linear.app/snts/issue/PPLE-539/create-election)
  [[PPLE-505] Edit Election](https://linear.app/snts/issue/PPLE-505/edit-election)

- [#306](https://github.com/PPLEThai/pple-today/pull/306) [`42cfabb`](https://github.com/PPLEThai/pple-today/commit/42cfabb8fb50141aca6ee8bbe2beebd168d21812) Thanks [@miello](https://github.com/miello)! - [[PPLE-469] [Mini App] Implement CRUD for mini app management](https://linear.app/snts/issue/PPLE-469/mini-app-implement-crud-for-mini-app-management)

- [#304](https://github.com/PPLEThai/pple-today/pull/304) [`5bf3693`](https://github.com/PPLEThai/pple-today/commit/5bf36936c47a353ac7859d2426ae16a2d3bf5671) Thanks [@miello](https://github.com/miello)! - [[PPLE-583] Add robot.txt for backoffice to prevent bot scraping](https://linear.app/snts/issue/PPLE-583/add-robottxt-for-backoffice-to-prevent-bot-scraping)

- [#307](https://github.com/PPLEThai/pple-today/pull/307) [`00aa3c1`](https://github.com/PPLEThai/pple-today/commit/00aa3c1812d4a31a2e8e60acdc2192d6129c8516) Thanks [@miello](https://github.com/miello)! - [[PPLE-437] Implement reaction, comment, follows logging](https://linear.app/snts/issue/PPLE-437/implement-reaction-comment-follows-logging)

### Patch Changes

- [#313](https://github.com/PPLEThai/pple-today/pull/313) [`92b418b`](https://github.com/PPLEThai/pple-today/commit/92b418b58efdfe698f88e4fd8c6955e591df9d76) Thanks [@miello](https://github.com/miello)! - [[PPLE-598] Remove pin icon when activity location is not provided](https://linear.app/snts/issue/PPLE-598/remove-pin-icon-when-activity-location-is-not-provided)
  [[PPLE-592] Wrong User Profile Description in Who to follow](https://linear.app/snts/issue/PPLE-592/wrong-user-profile-description-in-who-to-follow)

- [#308](https://github.com/PPLEThai/pple-today/pull/308) [`63aeb8d`](https://github.com/PPLEThai/pple-today/commit/63aeb8d070d216afd5c49a8d621c4c6b2542fa22) Thanks [@miello](https://github.com/miello)! - [[PPLE-576] Fix error while deleting FB Page Connection](https://linear.app/snts/issue/PPLE-576/fix-error-while-deleting-fb-page-connection)

- [#277](https://github.com/PPLEThai/pple-today/pull/277) [`6f99f6e`](https://github.com/PPLEThai/pple-today/commit/6f99f6eb6771141e9f2b6f40e9889d518687a586) Thanks [@miello](https://github.com/miello)! - [[PPLE-550] Election not found after 7 days or after end period in "My Election"](https://linear.app/snts/issue/PPLE-550/election-not-found-after-7-days-or-after-end-period-in-my-election)

- [#309](https://github.com/PPLEThai/pple-today/pull/309) [`a2309de`](https://github.com/PPLEThai/pple-today/commit/a2309dec94ed0a33f37c6e5f161fa8845633286a) Thanks [@miello](https://github.com/miello)! - [[PPLE-588] [API] Filter user role when send back to mobile](https://linear.app/snts/issue/PPLE-588/api-filter-user-role-when-send-back-to-mobile)

- [#314](https://github.com/PPLEThai/pple-today/pull/314) [`5c2d008`](https://github.com/PPLEThai/pple-today/commit/5c2d008e5165dd36cd76beac6e2caae2666bd577) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-595] Poll and Post Interaction disappear when refresh](https://linear.app/snts/issue/PPLE-595/poll-and-post-interaction-disappear-when-refresh)

- [#303](https://github.com/PPLEThai/pple-today/pull/303) [`432da5a`](https://github.com/PPLEThai/pple-today/commit/432da5a933802914b317da7aa99641670fbf0b80) Thanks [@miello](https://github.com/miello)! - [[PPLE-574] [Facebook] FB page in CMS not change state to orphan](https://linear.app/snts/issue/PPLE-574/facebook-fb-page-in-cms-not-change-state-to-orphan)

- [#312](https://github.com/PPLEThai/pple-today/pull/312) [`99feef2`](https://github.com/PPLEThai/pple-today/commit/99feef2e8a6b59c7312d05b87afc5b8ed841c7ef) Thanks [@miello](https://github.com/miello)! - [[PPLE-594] Comment counts private comment](https://linear.app/snts/issue/PPLE-594/comment-counts-private-comment)

- [#308](https://github.com/PPLEThai/pple-today/pull/308) [`6f173f1`](https://github.com/PPLEThai/pple-today/commit/6f173f1e4f71bc86537d57d76b9925612c472d53) Thanks [@miello](https://github.com/miello)! - [[PPLE-586] [API] Fix wrong schema in inspect facebook access token](https://linear.app/snts/issue/PPLE-586/api-fix-wrong-schema-in-inspect-facebook-access-token)

- [#310](https://github.com/PPLEThai/pple-today/pull/310) [`a59d10b`](https://github.com/PPLEThai/pple-today/commit/a59d10b56f47b4266ca9ede375209149c12e8a86) Thanks [@miello](https://github.com/miello)! - [[PPLE-587] [API] Sync roles between SSO and Today](https://linear.app/snts/issue/PPLE-587/api-sync-roles-between-sso-and-today)

- Updated dependencies [[`63aeb8d`](https://github.com/PPLEThai/pple-today/commit/63aeb8d070d216afd5c49a8d621c4c6b2542fa22), [`2c7289f`](https://github.com/PPLEThai/pple-today/commit/2c7289f9c34d787a27e742d746d8d7b905951689), [`42cfabb`](https://github.com/PPLEThai/pple-today/commit/42cfabb8fb50141aca6ee8bbe2beebd168d21812), [`6f173f1`](https://github.com/PPLEThai/pple-today/commit/6f173f1e4f71bc86537d57d76b9925612c472d53), [`00aa3c1`](https://github.com/PPLEThai/pple-today/commit/00aa3c1812d4a31a2e8e60acdc2192d6129c8516)]:
  - @pple-today/api-common@1.1.0
  - @pple-today/database@1.1.0

## 1.1.3

### Patch Changes

- [#295](https://github.com/PPLEThai/pple-today/pull/295) [`c15dd0b`](https://github.com/PPLEThai/pple-today/commit/c15dd0b1d4dae07d3f7403cd5a19d565e7123b05) Thanks [@miello](https://github.com/miello)! - [[PPLE-578] [CI/CD] Cloudflare deployment not working](https://linear.app/snts/issue/PPLE-578/cicd-cloudflare-deployment-not-working)

## 1.1.2

### Patch Changes

- [#292](https://github.com/PPLEThai/pple-today/pull/292) [`8fceaad`](https://github.com/PPLEThai/pple-today/commit/8fceaadaa820be967b0b7fa020f0f1191bcf0461) Thanks [@Anon-136](https://github.com/Anon-136)! - fix: production pipeline not working

## 1.1.1

### Patch Changes

- [#290](https://github.com/PPLEThai/pple-today/pull/290) [`c044cc0`](https://github.com/PPLEThai/pple-today/commit/c044cc0a1690bf07a1362d3a0a1212a5ea1cea95) Thanks [@miello](https://github.com/miello)! - [[PPLE-573] [API] Non-optional project id should be optional too](https://linear.app/snts/issue/PPLE-573/api-non-optional-project-id-should-be-optional-too)

## 1.1.0

### Minor Changes

- [#288](https://github.com/PPLEThai/pple-today/pull/288) [`a0694a9`](https://github.com/PPLEThai/pple-today/commit/a0694a97593ce11e8d2c8b0640bd89140289c97d) Thanks [@miello](https://github.com/miello)! - [[PPLE-560] FB approval flow](https://linear.app/snts/issue/PPLE-560/fb-approval-flow)

### Patch Changes

- [#286](https://github.com/PPLEThai/pple-today/pull/286) [`c9dcf53`](https://github.com/PPLEThai/pple-today/commit/c9dcf5349ff68fc522c176f7ebdef1332770d5c5) Thanks [@miello](https://github.com/miello)! - [[PPLE-570] [API] Optional GCP credentials for API and Ballot Crypto](https://linear.app/snts/issue/PPLE-570/api-optional-gcp-credentials-for-api-and-ballot-crypto)

- Updated dependencies [[`c9dcf53`](https://github.com/PPLEThai/pple-today/commit/c9dcf5349ff68fc522c176f7ebdef1332770d5c5)]:
  - @pple-today/api-common@1.0.1

## 1.0.0

### Major Changes

- [#284](https://github.com/PPLEThai/pple-today/pull/284) [`e014f92`](https://github.com/PPLEThai/pple-today/commit/e014f92bb07792b8b68d5bd3e3a3763f957ae01d) Thanks [@Anon-136](https://github.com/Anon-136)! - Major Bump

### Patch Changes

- Updated dependencies [[`e014f92`](https://github.com/PPLEThai/pple-today/commit/e014f92bb07792b8b68d5bd3e3a3763f957ae01d)]:
  - @pple-today/api-common@1.0.0
  - @pple-today/database@1.0.0

## 0.9.1

### Patch Changes

- [#270](https://github.com/PPLEThai/pple-today/pull/270) [`c418889`](https://github.com/PPLEThai/pple-today/commit/c4188897f09b0729642e38f13514b167d9d961ac) Thanks [@miello](https://github.com/miello)! - [[PPLE-553] [Notification] When user uninstall or does not use app anymore, it should ignore instead of throwing error](https://linear.app/snts/issue/PPLE-553/notification-when-user-uninstall-or-does-not-use-app-anymore-it-should)
  [[PPLE-551] [Notification] Click push notification should navigate to notification details page](https://linear.app/snts/issue/PPLE-551/notification-click-push-notification-should-navigate-to-notification)

- [#264](https://github.com/PPLEThai/pple-today/pull/264) [`e45262a`](https://github.com/PPLEThai/pple-today/commit/e45262ac2020f9bfe8b3bb6de1bf115947dfed8d) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-480] Notification Center](https://linear.app/snts/issue/PPLE-480/notification-center)
  [[PPLE-481] Notification Detail](https://linear.app/snts/issue/PPLE-481/notification-detail)

- [#267](https://github.com/PPLEThai/pple-today/pull/267) [`e6a3b2a`](https://github.com/PPLEThai/pple-today/commit/e6a3b2a9583d4df407edefac13cdd35ea75253be) Thanks [@miello](https://github.com/miello)! - [[PPLE-549] [API] Could not connect to facebook page due to image duplication](https://linear.app/snts/issue/PPLE-549/api-could-not-connect-to-facebook-page-due-to-image-duplication)

- Updated dependencies [[`1efec8b`](https://github.com/PPLEThai/pple-today/commit/1efec8b54002fed4ffc10c5ba331ba49d233fa66), [`e6a3b2a`](https://github.com/PPLEThai/pple-today/commit/e6a3b2a9583d4df407edefac13cdd35ea75253be)]:
  - @pple-today/database@0.5.1
  - @pple-today/api-common@0.6.1

## 0.9.0

### Minor Changes

- [#240](https://github.com/PPLEThai/pple-today/pull/240) [`b10e5ff`](https://github.com/PPLEThai/pple-today/commit/b10e5fffdb3afd14b41a6aa10692fce9e186e487) Thanks [@miello](https://github.com/miello)! - [[PPLE-518] Navigate to Notification Detail Page instead of the destination](https://linear.app/snts/issue/PPLE-518/navigate-to-notification-detail-page-instead-of-the-destination)
  [[PPLE-517] Call to action button title in API](https://linear.app/snts/issue/PPLE-517/call-to-action-button-title-in-api)

- [#225](https://github.com/PPLEThai/pple-today/pull/225) [`3d3fd3a`](https://github.com/PPLEThai/pple-today/commit/3d3fd3a6c559f95c65355cc8ab32f1603006cd81) Thanks [@miello](https://github.com/miello)! - [[PPLE-510] API Key Management for external user](https://linear.app/snts/issue/PPLE-510/api-key-management-for-external-user)

- [#168](https://github.com/PPLEThai/pple-today/pull/168) [`f362c80`](https://github.com/PPLEThai/pple-today/commit/f362c80e511e3822b986520d9e7ccbbb95da648f) Thanks [@rootEnginear](https://github.com/rootEnginear)! - [[PPLE-343] Feed Banner CMS Page](https://linear.app/snts/issue/PPLE-343/banner)

- [#221](https://github.com/PPLEThai/pple-today/pull/221) [`41d1507`](https://github.com/PPLEThai/pple-today/commit/41d150789fda8f5cc7425c2ab7f0736078455eed) Thanks [@miello](https://github.com/miello)! - [[PPLE-485] Send Notification For External User](https://linear.app/snts/issue/PPLE-485/send-notification-for-external-user)
  [[PPLE-484] List Notification](https://linear.app/snts/issue/PPLE-484/list-notification)
  [[PPLE-483] Read Notification](https://linear.app/snts/issue/PPLE-483/read-notification)

- [#248](https://github.com/PPLEThai/pple-today/pull/248) [`05ec8b0`](https://github.com/PPLEThai/pple-today/commit/05ec8b0450fa45ffac991e19ab9be0079d96a4d4) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-502] Election Detail](chayaponarpayatam2004/pple-502-election-detail)

- [#170](https://github.com/PPLEThai/pple-today/pull/170) [`4872f63`](https://github.com/PPLEThai/pple-today/commit/4872f63c9215397eecea891a441fcf04fd1a282b) Thanks [@rootEnginear](https://github.com/rootEnginear)! - [PPLE-339] Feed Post CMS Page

- [#237](https://github.com/PPLEThai/pple-today/pull/237) [`df54e72`](https://github.com/PPLEThai/pple-today/commit/df54e729160fbe906f04d13464d631f4127afbc9) Thanks [@rootEnginear](https://github.com/rootEnginear)! - [[PPLE-344] Facebook Page Management](https://linear.app/snts/issue/PPLE-344/facebook-page-management)

- [#244](https://github.com/PPLEThai/pple-today/pull/244) [`5943cbe`](https://github.com/PPLEThai/pple-today/commit/5943cbe49aff9f645ff28b4e776951d5955935c7) Thanks [@miello](https://github.com/miello)! - [[PPLE-513] Use Image Server From PPLE](https://linear.app/snts/issue/PPLE-513/use-image-server-from-pple)

### Patch Changes

- [#246](https://github.com/PPLEThai/pple-today/pull/246) [`9627ab7`](https://github.com/PPLEThai/pple-today/commit/9627ab7ac1ed95a5a0391e8e9b62f24bb32742e7) Thanks [@ChanatpakornS](https://github.com/ChanatpakornS)! - [[PPLE-495] Create poll](https://linear.app/snts/issue/PPLE-495/create-poll)

- [#238](https://github.com/PPLEThai/pple-today/pull/238) [`c5a87d2`](https://github.com/PPLEThai/pple-today/commit/c5a87d28ee99aff84801713870077417c771a2fc) Thanks [@ChanatpakornS](https://github.com/ChanatpakornS)! - [[PPLE-496] List Poll](https://linear.app/snts/issue/PPLE-496/list-poll)

- [#255](https://github.com/PPLEThai/pple-today/pull/255) [`196e009`](https://github.com/PPLEThai/pple-today/commit/196e0098ac1b238fd54e6168e9f43d44ee830a56) Thanks [@ChanatpakornS](https://github.com/ChanatpakornS)! - [[PPLE-500] Poll detail page](https://linear.app/snts/issue/PPLE-500/poll-detail-page)

  [[PPLE-530] Poll Detail Section](https://linear.app/snts/issue/PPLE-530/poll-detail-section)

  [[PPLE-499] List Comment](https://linear.app/snts/issue/PPLE-499/list-comment)

  [[PPLE-498] Poll Answer](https://linear.app/snts/issue/PPLE-498/poll-answer)

  [[PPLE-474] [API] Poll Management](https://linear.app/snts/issue/PPLE-474/api-poll-management)

  [[PPLE-346] Poll](https://linear.app/snts/issue/PPLE-346/poll)

- [#233](https://github.com/PPLEThai/pple-today/pull/233) [`25595d5`](https://github.com/PPLEThai/pple-today/commit/25595d590ed436a969b5ef2a6fb280f01bbf95ac) Thanks [@ChanatpakornS](https://github.com/ChanatpakornS)! - [[PPLE-447] My Poll](https://linear.app/snts/issue/PPLE-447/my-poll)

  [[PPLE-448] My Election](https://linear.app/snts/issue/PPLE-448/my-election)

- [#247](https://github.com/PPLEThai/pple-today/pull/247) [`530f436`](https://github.com/PPLEThai/pple-today/commit/530f436f07f364daa2100916e7db5b280d3f2339) Thanks [@ChanatpakornS](https://github.com/ChanatpakornS)! - [[PPLE-497] Edit Poll](https://linear.app/snts/issue/PPLE-497/edit-page)

- [#253](https://github.com/PPLEThai/pple-today/pull/253) [`f15f14d`](https://github.com/PPLEThai/pple-today/commit/f15f14d7a8b945d8b0fda78930a3ac9fd4da7fcb) Thanks [@rootEnginear](https://github.com/rootEnginear)! - [[PPLE-524] Housekeeping](https://linear.app/snts/issue/PPLE-524/housekeeping)

- Updated dependencies [[`b10e5ff`](https://github.com/PPLEThai/pple-today/commit/b10e5fffdb3afd14b41a6aa10692fce9e186e487), [`3d3fd3a`](https://github.com/PPLEThai/pple-today/commit/3d3fd3a6c559f95c65355cc8ab32f1603006cd81), [`f362c80`](https://github.com/PPLEThai/pple-today/commit/f362c80e511e3822b986520d9e7ccbbb95da648f), [`41d1507`](https://github.com/PPLEThai/pple-today/commit/41d150789fda8f5cc7425c2ab7f0736078455eed), [`05ec8b0`](https://github.com/PPLEThai/pple-today/commit/05ec8b0450fa45ffac991e19ab9be0079d96a4d4), [`4872f63`](https://github.com/PPLEThai/pple-today/commit/4872f63c9215397eecea891a441fcf04fd1a282b), [`df54e72`](https://github.com/PPLEThai/pple-today/commit/df54e729160fbe906f04d13464d631f4127afbc9), [`c5a87d2`](https://github.com/PPLEThai/pple-today/commit/c5a87d28ee99aff84801713870077417c771a2fc), [`196e009`](https://github.com/PPLEThai/pple-today/commit/196e0098ac1b238fd54e6168e9f43d44ee830a56), [`25595d5`](https://github.com/PPLEThai/pple-today/commit/25595d590ed436a969b5ef2a6fb280f01bbf95ac), [`786b65e`](https://github.com/PPLEThai/pple-today/commit/786b65efe16624726614170a98f3f4726a775d30), [`530f436`](https://github.com/PPLEThai/pple-today/commit/530f436f07f364daa2100916e7db5b280d3f2339), [`f15f14d`](https://github.com/PPLEThai/pple-today/commit/f15f14d7a8b945d8b0fda78930a3ac9fd4da7fcb)]:
  - @pple-today/api-common@0.6.0
  - @pple-today/database@0.5.0

## 0.8.1

### Patch Changes

- [#230](https://github.com/PPLEThai/pple-today/pull/230) [`4bea3f2`](https://github.com/PPLEThai/pple-today/commit/4bea3f28d0a2279fea443413f1d722f5be1f21c9) Thanks [@miello](https://github.com/miello)! - [[PPLE-520] [API] Remove non-nullable path in topic banner](https://linear.app/snts/issue/PPLE-520/api-remove-non-nullable-path-in-topic-banner)

- [#228](https://github.com/PPLEThai/pple-today/pull/228) [`379b22d`](https://github.com/PPLEThai/pple-today/commit/379b22d1d1ce57828773a1a3de43a9bac0eec883) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-501] list election](chayaponarpayatam2004/pple-501-list-election)

- Updated dependencies [[`4bea3f2`](https://github.com/PPLEThai/pple-today/commit/4bea3f28d0a2279fea443413f1d722f5be1f21c9), [`379b22d`](https://github.com/PPLEThai/pple-today/commit/379b22d1d1ce57828773a1a3de43a9bac0eec883)]:
  - @pple-today/database@0.4.1
  - @pple-today/api-common@0.5.1

## 0.8.0

### Minor Changes

- [#200](https://github.com/PPLEThai/pple-today/pull/200) [`0b69e8a`](https://github.com/PPLEThai/pple-today/commit/0b69e8aae21cc7c57b0bc20a688526be43830d83) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-321] [API] Offline Result Management Endpoint](https://linear.app/snts/issue/PPLE-321/api-offline-result-management-endpoint)

- [#199](https://github.com/PPLEThai/pple-today/pull/199) [`1895cb0`](https://github.com/PPLEThai/pple-today/commit/1895cb0518e064aecf165c2c871ea72d0de57cc9) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-463] [API] publish election](https://linear.app/snts/issue/PPLE-463/api-publish-election)

- [#222](https://github.com/PPLEThai/pple-today/pull/222) [`9b39a50`](https://github.com/PPLEThai/pple-today/commit/9b39a50267b12250e4a0e4a814fae7d4a79c78ee) Thanks [@miello](https://github.com/miello)! - [[PPLE-509] [Mini App] Implement Slug for Mini App](https://linear.app/snts/issue/PPLE-509/mini-app-implement-slug-for-mini-app)

- [#216](https://github.com/PPLEThai/pple-today/pull/216) [`25c486c`](https://github.com/PPLEThai/pple-today/commit/25c486c8128f55fd2c1926412dc3575ffeb60023) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-492] [API] add province, distrinct in election model](https://linear.app/snts/issue/PPLE-492/api-add-province-distrinct-in-election-model)
  [[PPLE-491] [API] change election mode endpoint](https://linear.app/snts/issue/PPLE-491/api-change-election-mode-endpoint)
  [[PPLE-490] [API] reload election keys endpoint](https://linear.app/snts/issue/PPLE-490/api-reload-election-keys-endpoint)
  [[PPLE-489] [API] Can update voters and candidate until open vote](https://linear.app/snts/issue/PPLE-489/api-can-update-voters-and-candidate-until-open-vote)
  [[PPLE-488] [API] Support Draft election](https://linear.app/snts/issue/PPLE-488/api-support-draft-election)

- [#214](https://github.com/PPLEThai/pple-today/pull/214) [`9c39a59`](https://github.com/PPLEThai/pple-today/commit/9c39a596a6da2a72bfa7d0301dcc9274b2528489) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-320] [API] Election Ballot Management Endpoint](https://linear.app/snts/issue/PPLE-320/api-election-ballot-management-endpoint)

- [#217](https://github.com/PPLEThai/pple-today/pull/217) [`0dd48c1`](https://github.com/PPLEThai/pple-today/commit/0dd48c1750ab905d6131085713b9d8db8149d5a8) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-322] [API] Overall Result Management Endpoint](https://linear.app/snts/issue/PPLE-322/api-overall-result-management-endpoint)

- [#198](https://github.com/PPLEThai/pple-today/pull/198) [`56d3b68`](https://github.com/PPLEThai/pple-today/commit/56d3b68dfa6a0cd732ad001c4ab6408fa18bd494) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-462] [API] Create Election Endpoint](https://linear.app/snts/issue/PPLE-462/api-create-election-endpoint)

- [#205](https://github.com/PPLEThai/pple-today/pull/205) [`75c2bb2`](https://github.com/PPLEThai/pple-today/commit/75c2bb2ac5417c294b7a2d891afe004c40efe660) Thanks [@miello](https://github.com/miello)! - [[PPLE-470] [MIni App] Implement token exchange endpoint API](https://linear.app/snts/issue/PPLE-470/mini-app-implement-token-exchange-endpoint-api)
  [[PPLE-468] [Mini App] Implement list mini apps endpoint for mobile application](https://linear.app/snts/issue/PPLE-468/mini-app-implement-list-mini-apps-endpoint-for-mobile-application)
  [[PPLE-467] [Mini App] Add mini app schema for PPLE Today API](https://linear.app/snts/issue/PPLE-467/mini-app-add-mini-app-schema-for-pple-today-api)

- [#220](https://github.com/PPLEThai/pple-today/pull/220) [`63b44e4`](https://github.com/PPLEThai/pple-today/commit/63b44e4f82810cc11155a4fcb32b11234df92385) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-458] Follow Many Topics in feed](https://linear.app/snts/issue/PPLE-458/remove-topic-tabs-in-feed)

### Patch Changes

- [#218](https://github.com/PPLEThai/pple-today/pull/218) [`3657247`](https://github.com/PPLEThai/pple-today/commit/36572473e5983e723e7cbeca8c7481e9975a7307) Thanks [@ChanatpakornS](https://github.com/ChanatpakornS)! - [[PPLE-226] poll card integrate](https://linear.app/snts/issue/PPLE-226/poll-card-integrate)

  [[PPLE-227] Poll Card Detail Page Integrate](https://linear.app/snts/issue/PPLE-227/poll-card-detail-page-integrate)

  [[PPLE-455] Poll Feed in Activity Tab](https://linear.app/snts/issue/PPLE-455/poll-feed-in-activity-tab)

  [[PPLE-508] Archived Poll should not be sent in Feed API](https://linear.app/snts/issue/PPLE-508/bug-archived-poll-should-not-be-sent-in-feed-api)

- [#224](https://github.com/PPLEThai/pple-today/pull/224) [`424ac0a`](https://github.com/PPLEThai/pple-today/commit/424ac0a9dc397240db6d412d6eb44ce6cbd23fcd) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-507] [API] log user event](https://linear.app/snts/issue/PPLE-507/api-log-user-event)

- [#209](https://github.com/PPLEThai/pple-today/pull/209) [`c8c8f19`](https://github.com/PPLEThai/pple-today/commit/c8c8f192d2653f2d21a8dfb4e6ba8550143be5bd) Thanks [@ChanatpakornS](https://github.com/ChanatpakornS)! - [[PPLE-224] Poll Card UI](https://linear.app/snts/issue/PPLE-224/poll-card-ui)

  [[PPLE-225] Poll Page UI](https://linear.app/snts/issue/PPLE-225/poll-card-detail-page-ui)

- [#161](https://github.com/PPLEThai/pple-today/pull/161) [`fd8e09f`](https://github.com/PPLEThai/pple-today/commit/fd8e09fc36f95a4752828a830c2b45ae00f0dd05) Thanks [@miello](https://github.com/miello)! - [[PPLE-392] [API] Only creator accounts can be searched](https://linear.app/snts/issue/PPLE-392/api-only-creator-accounts-can-be-searched)

- [#167](https://github.com/PPLEThai/pple-today/pull/167) [`92bab92`](https://github.com/PPLEThai/pple-today/commit/92bab92ad41fde1000e9248cfb4f34492f9f2c2d) Thanks [@rootEnginear](https://github.com/rootEnginear)! - [PPLE-342] Feed Announcement CMS Page

- Updated dependencies [[`3657247`](https://github.com/PPLEThai/pple-today/commit/36572473e5983e723e7cbeca8c7481e9975a7307), [`9b39a50`](https://github.com/PPLEThai/pple-today/commit/9b39a50267b12250e4a0e4a814fae7d4a79c78ee), [`25c486c`](https://github.com/PPLEThai/pple-today/commit/25c486c8128f55fd2c1926412dc3575ffeb60023), [`c8c8f19`](https://github.com/PPLEThai/pple-today/commit/c8c8f192d2653f2d21a8dfb4e6ba8550143be5bd), [`9c39a59`](https://github.com/PPLEThai/pple-today/commit/9c39a596a6da2a72bfa7d0301dcc9274b2528489), [`0dd48c1`](https://github.com/PPLEThai/pple-today/commit/0dd48c1750ab905d6131085713b9d8db8149d5a8), [`56d3b68`](https://github.com/PPLEThai/pple-today/commit/56d3b68dfa6a0cd732ad001c4ab6408fa18bd494), [`75c2bb2`](https://github.com/PPLEThai/pple-today/commit/75c2bb2ac5417c294b7a2d891afe004c40efe660), [`92bab92`](https://github.com/PPLEThai/pple-today/commit/92bab92ad41fde1000e9248cfb4f34492f9f2c2d)]:
  - @pple-today/database@0.4.0
  - @pple-today/api-common@0.5.0

## 0.7.0

### Minor Changes

- [#169](https://github.com/PPLEThai/pple-today/pull/169) [`25c65f4`](https://github.com/PPLEThai/pple-today/commit/25c65f4eb141504ec941a4e425164ded77fa5dbd) Thanks [@rootEnginear](https://github.com/rootEnginear)! - [PPLE-340] [CMS/FE] Feed/Topic Page

### Patch Changes

- [#181](https://github.com/PPLEThai/pple-today/pull/181) [`48e911b`](https://github.com/PPLEThai/pple-today/commit/48e911b6ee8fcc639eb1ccb0538ce9d44f837bc9) Thanks [@ChanatpakornS](https://github.com/ChanatpakornS)! - [[PPLE-305] Search Page](https://linear.app/snts/issue/PPLE-305/search-page)

- Updated dependencies [[`957ea15`](https://github.com/PPLEThai/pple-today/commit/957ea158c1e21c0fdbe96499c2de38d690c00a7a), [`25c65f4`](https://github.com/PPLEThai/pple-today/commit/25c65f4eb141504ec941a4e425164ded77fa5dbd)]:
  - @pple-today/database@0.3.1
  - @pple-today/api-common@0.4.0

## 0.6.1

### Patch Changes

- Updated dependencies [[`c1832f9`](https://github.com/PPLEThai/pple-today/commit/c1832f9bc9a97765c8771144f7111bed3f27d730)]:
  - @pple-today/api-common@0.3.1

## 0.6.0

### Minor Changes

- [#164](https://github.com/PPLEThai/pple-today/pull/164) [`3577cdd`](https://github.com/PPLEThai/pple-today/commit/3577cdd4a12285e69e82b44a5f0269f645da70bf) Thanks [@miello](https://github.com/miello)! - [[PPLE-420] [API] Add hashtag to search module too](https://linear.app/snts/issue/PPLE-420/api-add-hashtag-to-search-module-too)

- [#152](https://github.com/PPLEThai/pple-today/pull/152) [`6427bad`](https://github.com/PPLEThai/pple-today/commit/6427bade1f139634a8ed325ef75b497259370d85) Thanks [@miello](https://github.com/miello)! - [[PPLE-394] [API] CMS Auth](https://linear.app/snts/issue/PPLE-394/api-cms-auth)

- [#131](https://github.com/PPLEThai/pple-today/pull/131) [`2f0eb4c`](https://github.com/PPLEThai/pple-today/commit/2f0eb4c64cf03b225bd9e088d08338d0e52a7d86) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-319] [API] election candidate management endpoint](https://linear.app/snts/issue/PPLE-319/api-election-candidate-management-endpoint)

- [#155](https://github.com/PPLEThai/pple-today/pull/155) [`6bc1485`](https://github.com/PPLEThai/pple-today/commit/6bc1485393488c3e84dd4b689b8cbe1ac32bd785) Thanks [@rootEnginear](https://github.com/rootEnginear)! - [PPLE-341] [CMS/FE] Feed/Hashtag Page
  [PPLE-395] [CMS/FE] Integrate Admin Auth

- [#153](https://github.com/PPLEThai/pple-today/pull/153) [`638460d`](https://github.com/PPLEThai/pple-today/commit/638460dd1680ef218a2fe7af6721d60b360f2872) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-318] [API] Election Eligible Users Management Endpoint](https://linear.app/snts/issue/PPLE-318/api-election-eligible-users-management-endpoint)

- [#162](https://github.com/PPLEThai/pple-today/pull/162) [`d32d324`](https://github.com/PPLEThai/pple-today/commit/d32d324e2592174922635bb6e67f5cca32f8eeff) Thanks [@miello](https://github.com/miello)! - [[PPLE-408] [API] CMS api revamp](https://linear.app/snts/issue/PPLE-408/api-cms-api-revamp)

- [#160](https://github.com/PPLEThai/pple-today/pull/160) [`8ca4c1e`](https://github.com/PPLEThai/pple-today/commit/8ca4c1eea46e1e7faf3c27dba0e49825f2fbabf6) Thanks [@miello](https://github.com/miello)! - [[PPLE-374] [API] Filter announcement from feed item](https://linear.app/snts/issue/PPLE-374/api-filter-announcement-from-feed-item)
  [[PPLE-88] Research about global and personalized recommendation system](https://linear.app/snts/issue/PPLE-88/research-about-global-and-personalized-recommendation-system)

### Patch Changes

- [#158](https://github.com/PPLEThai/pple-today/pull/158) [`dc3e388`](https://github.com/PPLEThai/pple-today/commit/dc3e388bbc439dceeadd6e042155ad198687047f) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-403] [API] Setup counting service](https://linear.app/snts/issue/PPLE-403/api-setup-counting-service)

- [#156](https://github.com/PPLEThai/pple-today/pull/156) [`3c33f55`](https://github.com/PPLEThai/pple-today/commit/3c33f550aec0cd09d2d1c73b312c36ac8fa9b275) Thanks [@miello](https://github.com/miello)! - [[PPLE-404] [API] Rollback register logic and add official user to default following](https://linear.app/snts/issue/PPLE-404/api-rollback-register-logic-and-add-official-user-to-default-following)

- [#177](https://github.com/PPLEThai/pple-today/pull/177) [`cb162c6`](https://github.com/PPLEThai/pple-today/commit/cb162c66e287a7bb5d548fdac1bee2fc8aa689e7) Thanks [@miello](https://github.com/miello)! - [[PPLE-439] [API] Search module type error](https://linear.app/snts/issue/PPLE-439/api-search-module-type-error)

- [#157](https://github.com/PPLEThai/pple-today/pull/157) [`b91d520`](https://github.com/PPLEThai/pple-today/commit/b91d5201f275daf627ca150f1c5b1a2d04edf0ad) Thanks [@miello](https://github.com/miello)! - [[PPLE-405] [API] Remove official constraint when get feed item details page](https://linear.app/snts/issue/PPLE-405/api-remove-official-constraint-when-get-feed-item-details-page)

- [#159](https://github.com/PPLEThai/pple-today/pull/159) [`76b3539`](https://github.com/PPLEThai/pple-today/commit/76b3539bf9ed49e355347eb7edcf0a9ca68f8cce) Thanks [@miello](https://github.com/miello)! - [[PPLE-407] [API] Swagger reuse body problem](https://linear.app/snts/issue/PPLE-407/api-swagger-reuse-body-problem)

- [#163](https://github.com/PPLEThai/pple-today/pull/163) [`b4cb326`](https://github.com/PPLEThai/pple-today/commit/b4cb326c36c4a0d59f9c1ca146a83fbba486f505) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-208] Election Card UI](https://linear.app/snts/issue/PPLE-208/election-card-ui)

- [#176](https://github.com/PPLEThai/pple-today/pull/176) [`4d3083c`](https://github.com/PPLEThai/pple-today/commit/4d3083c51e6e58a061966ac860f3b7b21ac16e04) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-431] [API] Election Result Score](https://linear.app/snts/issue/PPLE-431/api-election-result-score)

- [#171](https://github.com/PPLEThai/pple-today/pull/171) [`4318b42`](https://github.com/PPLEThai/pple-today/commit/4318b4215646deed626776800d9add6f13cc1a2e) Thanks [@miello](https://github.com/miello)! - [[PPLE-428] [API] Fix filtering published entry that does not working](https://linear.app/snts/issue/PPLE-428/api-fix-filtering-published-entry-that-does-not-working)

- [#135](https://github.com/PPLEThai/pple-today/pull/135) [`0589541`](https://github.com/PPLEThai/pple-today/commit/058954124c58938b8563d9976234c768eead75a7) Thanks [@miello](https://github.com/miello)! - [[PPLE-385] [API] Fix wrong logic when handle file transaction](https://linear.app/snts/issue/PPLE-385/api-fix-wrong-logic-when-handle-file-transaction)

- [#174](https://github.com/PPLEThai/pple-today/pull/174) [`08a950a`](https://github.com/PPLEThai/pple-today/commit/08a950ab76652461268a138db9b28de225e35937) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-410] Get User's Location for Voting](https://linear.app/snts/issue/PPLE-410/get-users-location-for-voting)

- Updated dependencies [[`3577cdd`](https://github.com/PPLEThai/pple-today/commit/3577cdd4a12285e69e82b44a5f0269f645da70bf), [`dc3e388`](https://github.com/PPLEThai/pple-today/commit/dc3e388bbc439dceeadd6e042155ad198687047f), [`3c33f55`](https://github.com/PPLEThai/pple-today/commit/3c33f550aec0cd09d2d1c73b312c36ac8fa9b275), [`804435c`](https://github.com/PPLEThai/pple-today/commit/804435cafa4a5a521345ec766ec8d2f10ebb0a0e), [`6427bad`](https://github.com/PPLEThai/pple-today/commit/6427bade1f139634a8ed325ef75b497259370d85), [`2f0eb4c`](https://github.com/PPLEThai/pple-today/commit/2f0eb4c64cf03b225bd9e088d08338d0e52a7d86), [`4e5ac39`](https://github.com/PPLEThai/pple-today/commit/4e5ac39e21570bee8c91615e89113fce4fc31ea3), [`b4cb326`](https://github.com/PPLEThai/pple-today/commit/b4cb326c36c4a0d59f9c1ca146a83fbba486f505), [`638460d`](https://github.com/PPLEThai/pple-today/commit/638460dd1680ef218a2fe7af6721d60b360f2872), [`4318b42`](https://github.com/PPLEThai/pple-today/commit/4318b4215646deed626776800d9add6f13cc1a2e), [`d32d324`](https://github.com/PPLEThai/pple-today/commit/d32d324e2592174922635bb6e67f5cca32f8eeff), [`0589541`](https://github.com/PPLEThai/pple-today/commit/058954124c58938b8563d9976234c768eead75a7), [`8ca4c1e`](https://github.com/PPLEThai/pple-today/commit/8ca4c1eea46e1e7faf3c27dba0e49825f2fbabf6)]:
  - @pple-today/api-common@0.3.0
  - @pple-today/database@0.3.0

## 0.5.1

### Patch Changes

- [#148](https://github.com/PPLEThai/pple-today/pull/148) [`b57f296`](https://github.com/PPLEThai/pple-today/commit/b57f296c44e51b8abc50c167f24bdb3bff5c8088) Thanks [@miello](https://github.com/miello)! - [[PPLE-391] [API] Fix register that should update role and id](https://linear.app/snts/issue/PPLE-391/api-fix-register-that-should-update-role-and-id)

## 0.5.0

### Minor Changes

- [#125](https://github.com/PPLEThai/pple-today/pull/125) [`aae7154`](https://github.com/PPLEThai/pple-today/commit/aae7154acd1c315e50ea780cb295ea395ffceb01) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-317] [API] Election Overall Information Management Endpoint](https://linear.app/snts/issue/PPLE-317/api-election-overall-information-management-endpoint)

- [#112](https://github.com/PPLEThai/pple-today/pull/112) [`1e03abe`](https://github.com/PPLEThai/pple-today/commit/1e03abef4e52e1fb4304eecfc72590bc4d34a730) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-336] [MODEL] modify election database model](https://linear.app/snts/issue/PPLE-366/model-modify-election-database-model)

- [#119](https://github.com/PPLEThai/pple-today/pull/119) [`5258fc4`](https://github.com/PPLEThai/pple-today/commit/5258fc479a79a5b35a970361d541d4ad8f385554) Thanks [@miello](https://github.com/miello)! - [[PPLE-150] [API] Search System](https://linear.app/snts/issue/PPLE-150/api-search-system)

- [#109](https://github.com/PPLEThai/pple-today/pull/109) [`6f86a7e`](https://github.com/PPLEThai/pple-today/commit/6f86a7e5b4f8d959cf5880e6a9d0f1f3c56a3213) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-250] Hashtag Detail UI](https://linear.app/snts/issue/PPLE-250/hashtag-detail-ui)
  [[PPLE-251] Hashtag Detail Integrate](https://linear.app/snts/issue/PPLE-251/hashtag-detail-integrate)

- [#121](https://github.com/PPLEThai/pple-today/pull/121) [`296cad5`](https://github.com/PPLEThai/pple-today/commit/296cad573b886e0f549d7578faa2869c4a25e813) Thanks [@miello](https://github.com/miello)! - [[PPLE-378] [SSO] Integrate with member system](https://linear.app/snts/issue/PPLE-378/sso-integrate-with-member-system)

- [#90](https://github.com/PPLEThai/pple-today/pull/90) [`4717a0f`](https://github.com/PPLEThai/pple-today/commit/4717a0f2f34b63bd8d895ae6e62dbe80160662ce) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-308] [API] list elections for user](https://linear.app/snts/issue/PPLE-308/api-list-elections-for-user)

- [#107](https://github.com/PPLEThai/pple-today/pull/107) [`fdda383`](https://github.com/PPLEThai/pple-today/commit/fdda383786043c721a28098593855c6f309f1b3f) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-314] [API] withdraw user ballot endpoint](https://linear.app/snts/issue/PPLE-314/api-withdraw-user-ballot-endpoint)

- [#104](https://github.com/PPLEThai/pple-today/pull/104) [`15e37f5`](https://github.com/PPLEThai/pple-today/commit/15e37f528e06db7d5260afbc2079da5efe9f6644) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-310] [API] Submit ballot type endpoint](https://linear.app/snts/issue/PPLE-310/api-submit-ballot-type-endpoint)

- [#124](https://github.com/PPLEThai/pple-today/pull/124) [`29837f5`](https://github.com/PPLEThai/pple-today/commit/29837f51e11f4eeec823c0726d7c3ca52bdb9836) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-316] [API] election dashboard endpoint](https://linear.app/snts/issue/PPLE-316/api-election-dashboard-endpoint)

- [#120](https://github.com/PPLEThai/pple-today/pull/120) [`5f31275`](https://github.com/PPLEThai/pple-today/commit/5f31275304155f323a931565087472432c559851) Thanks [@miello](https://github.com/miello)! - [[PPLE-381] [API] Refactor file path in database schema](https://linear.app/snts/issue/PPLE-381/api-refactor-file-path-in-database-schema)

- [#116](https://github.com/PPLEThai/pple-today/pull/116) [`1666db8`](https://github.com/PPLEThai/pple-today/commit/1666db80569ca89386225fff58b1b4b3c6665516) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-313] [API] create user ballot endpoint](https://linear.app/snts/issue/PPLE-313/api-create-user-ballot-endpoint)

- [#139](https://github.com/PPLEThai/pple-today/pull/139) [`3de0af3`](https://github.com/PPLEThai/pple-today/commit/3de0af32df304cdd59f74ed3d762a0327f2658fc) Thanks [@miello](https://github.com/miello)! - [[PPLE-259] [API] Topic suggestion endpoint](https://linear.app/snts/issue/PPLE-259/api-topic-suggestion-endpoint)
  [[PPLE-156] [API] Profile user recommendation](https://linear.app/snts/issue/PPLE-156/api-profile-user-recommendation)

- [#123](https://github.com/PPLEThai/pple-today/pull/123) [`8df4e1e`](https://github.com/PPLEThai/pple-today/commit/8df4e1e17847d8023dec7827f8042314bf279ae9) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-222] Feed Filter with Topics](https://linear.app/snts/issue/PPLE-222/feed-filter-with-topics)

- [#93](https://github.com/PPLEThai/pple-today/pull/93) [`eaff3af`](https://github.com/PPLEThai/pple-today/commit/eaff3af09e08670b7d04af60f365c673cfecc1e2) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-309] [API] Get election details by id](https://linear.app/snts/issue/PPLE-309/api-get-election-details-by-id)

### Patch Changes

- [#95](https://github.com/PPLEThai/pple-today/pull/95) [`8ec7aeb`](https://github.com/PPLEThai/pple-today/commit/8ec7aeb678d9db9b56c15d28ec7330b59bba53a3) Thanks [@miello](https://github.com/miello)! - [[PPLE-357] [API] Lint script problem and profile image caching](https://linear.app/snts/issue/PPLE-357/api-lint-script-problem-and-profile-image-caching)

- [#136](https://github.com/PPLEThai/pple-today/pull/136) [`cda8683`](https://github.com/PPLEThai/pple-today/commit/cda86830b2f9bba377b51406937dc7d5c19da50c) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-383] Topic Detail Page](https://linear.app/snts/issue/PPLE-383/topic-detail-page)

- [#105](https://github.com/PPLEThai/pple-today/pull/105) [`f628877`](https://github.com/PPLEThai/pple-today/commit/f62887776147b67ff799bf60b06aec6464f987ca) Thanks [@ChanatpakornS](https://github.com/ChanatpakornS)! - [[PPLE-302] followed content UI integrate](https://linear.app/snts/issue/PPLE-302/followed-content-ui-and-integrate)

- [#103](https://github.com/PPLEThai/pple-today/pull/103) [`65f8bf0`](https://github.com/PPLEThai/pple-today/commit/65f8bf07d27689b00661f8eba1c421c06a11105c) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-215] Announcement Detail Page](https://linear.app/snts/issue/PPLE-215/announcement-detail-page)

- [#117](https://github.com/PPLEThai/pple-today/pull/117) [`75513b9`](https://github.com/PPLEThai/pple-today/commit/75513b9c49f8c37b4b469894b873c2a3201d2d8d) Thanks [@ChanatpakornS](https://github.com/ChanatpakornS)! - [[PPLE-298] Announcement in Official Page](https://linear.app/snts/issue/PPLE-298/announcement-in-official-page)

- [#102](https://github.com/PPLEThai/pple-today/pull/102) [`9b20b56`](https://github.com/PPLEThai/pple-today/commit/9b20b561489992cdfd5dd3d7b8c213ea3b2ac352) Thanks [@miello](https://github.com/miello)! - [[PPLE-361] [API] Remove dtos folder from api package](https://linear.app/snts/issue/PPLE-361/api-remove-dtos-folder-from-api-package)

- [#97](https://github.com/PPLEThai/pple-today/pull/97) [`0eba2a1`](https://github.com/PPLEThai/pple-today/commit/0eba2a10fb4c7e8677490cf8c11f7963a0a8f44c) Thanks [@miello](https://github.com/miello)! - [[PPLE-359] [API] Missing migration file](https://linear.app/snts/issue/PPLE-359/api-missing-migration-file)

- [#140](https://github.com/PPLEThai/pple-today/pull/140) [`63d3100`](https://github.com/PPLEThai/pple-today/commit/63d31001c929e6f0a471077411593b5527fa1163) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-229] Follow Suggestion Integrate](https://linear.app/snts/issue/PPLE-229/follow-suggestion-integrate)
  [[PPLE-231] Follow Suggestion List Integrate](https://linear.app/snts/issue/PPLE-231/follow-suggestion-list-integrate)
  [[PPLE-236] Topic Suggestion List Page Integrate](https://linear.app/snts/issue/PPLE-236/topic-suggestion-list-page-integrate)
  [[PPLE-233] Topic Suggestion Integrate](https://linear.app/snts/issue/PPLE-233/topic-suggestion-integrate)

- [#96](https://github.com/PPLEThai/pple-today/pull/96) [`ca5323e`](https://github.com/PPLEThai/pple-today/commit/ca5323e773cf34cebb357972cd25a479f1c960a3) Thanks [@miello](https://github.com/miello)! - [[PPLE-358] [API] Allows type-only import from API](https://linear.app/snts/issue/PPLE-358/api-allows-type-only-import-from-api)

- [#110](https://github.com/PPLEThai/pple-today/pull/110) [`856f614`](https://github.com/PPLEThai/pple-today/commit/856f614e924a8596fb634f0bd3c9c573d4155fd0) Thanks [@ChanatpakornS](https://github.com/ChanatpakornS)! - [[PPLE-303] followed people UI integrate](https://linear.app/snts/issue/PPLE-303/followed-people-ui-and-integrate)

- Updated dependencies [[`1e03abe`](https://github.com/PPLEThai/pple-today/commit/1e03abef4e52e1fb4304eecfc72590bc4d34a730), [`5258fc4`](https://github.com/PPLEThai/pple-today/commit/5258fc479a79a5b35a970361d541d4ad8f385554), [`296cad5`](https://github.com/PPLEThai/pple-today/commit/296cad573b886e0f549d7578faa2869c4a25e813), [`4717a0f`](https://github.com/PPLEThai/pple-today/commit/4717a0f2f34b63bd8d895ae6e62dbe80160662ce), [`8ec7aeb`](https://github.com/PPLEThai/pple-today/commit/8ec7aeb678d9db9b56c15d28ec7330b59bba53a3), [`c38c291`](https://github.com/PPLEThai/pple-today/commit/c38c2913bb86d6cc0ae1708a80e71419da076766), [`15e37f5`](https://github.com/PPLEThai/pple-today/commit/15e37f528e06db7d5260afbc2079da5efe9f6644), [`29837f5`](https://github.com/PPLEThai/pple-today/commit/29837f51e11f4eeec823c0726d7c3ca52bdb9836), [`45ece33`](https://github.com/PPLEThai/pple-today/commit/45ece33f9993e07d47cd518d698586b46c74b8a9), [`3ccde79`](https://github.com/PPLEThai/pple-today/commit/3ccde79f9a7503c1ce17e1b051c28b944869c6d9), [`5f31275`](https://github.com/PPLEThai/pple-today/commit/5f31275304155f323a931565087472432c559851), [`1666db8`](https://github.com/PPLEThai/pple-today/commit/1666db80569ca89386225fff58b1b4b3c6665516), [`75513b9`](https://github.com/PPLEThai/pple-today/commit/75513b9c49f8c37b4b469894b873c2a3201d2d8d), [`3de0af3`](https://github.com/PPLEThai/pple-today/commit/3de0af32df304cdd59f74ed3d762a0327f2658fc), [`9b20b56`](https://github.com/PPLEThai/pple-today/commit/9b20b561489992cdfd5dd3d7b8c213ea3b2ac352), [`0eba2a1`](https://github.com/PPLEThai/pple-today/commit/0eba2a10fb4c7e8677490cf8c11f7963a0a8f44c), [`ca5323e`](https://github.com/PPLEThai/pple-today/commit/ca5323e773cf34cebb357972cd25a479f1c960a3), [`8e24aa5`](https://github.com/PPLEThai/pple-today/commit/8e24aa55f9649be42a450cca60af3370113d4b65), [`eaff3af`](https://github.com/PPLEThai/pple-today/commit/eaff3af09e08670b7d04af60f365c673cfecc1e2)]:
  - @pple-today/api-common@0.2.0
  - @pple-today/database@0.2.0

## 0.4.0

### Minor Changes

- [#82](https://github.com/PPLEThai/pple-today/pull/82) [`a386520`](https://github.com/PPLEThai/pple-today/commit/a386520d7dd12690c0d1249fcec236dbc4cd97d6) Thanks [@miello](https://github.com/miello)! - [[PPLE-326] [API] Get linked page available status endpoint](https://linear.app/snts/issue/PPLE-326/api-get-linked-page-available-status-endpoint)

- [#85](https://github.com/PPLEThai/pple-today/pull/85) [`e0ee9cf`](https://github.com/PPLEThai/pple-today/commit/e0ee9cf9deb103059b6b6dc95d7d355a78247df3) Thanks [@miello](https://github.com/miello)! - [[PPLE-329] Refactor project structure to support multiple api services](https://linear.app/snts/issue/PPLE-329/refactor-project-structure-to-support-multiple-api-services)

- [#67](https://github.com/PPLEThai/pple-today/pull/67) [`106e560`](https://github.com/PPLEThai/pple-today/commit/106e5609aa565de051c7988cba11c3a9a12f36bc) Thanks [@miello](https://github.com/miello)! - [[PPLE-275] [API] Improve metadata in webhook](https://linear.app/snts/issue/PPLE-275/api-improve-metadata-in-webhook)

- [#87](https://github.com/PPLEThai/pple-today/pull/87) [`3b4890f`](https://github.com/PPLEThai/pple-today/commit/3b4890f322767a0af4cc0f78b76579deb831f50e) Thanks [@miello](https://github.com/miello)! - [[PPLE-335] All User Feed Items in User Detail Page API](https://linear.app/snts/issue/PPLE-335/all-user-feed-items-in-user-detail-page-api)

- [#69](https://github.com/PPLEThai/pple-today/pull/69) [`6fadf31`](https://github.com/PPLEThai/pple-today/commit/6fadf315752ec9149b5546b4c53d34c8dfa58635) Thanks [@miello](https://github.com/miello)! - [[PPLE-277] [API] Improve redundancy logic in webhook and token retrieval logic](https://linear.app/snts/issue/PPLE-277/api-improve-redundancy-logic-in-webhook-and-token-retrieval-logic)

- [#86](https://github.com/PPLEThai/pple-today/pull/86) [`4817d99`](https://github.com/PPLEThai/pple-today/commit/4817d9978051cf75e585ce0fe6cbcbf8bef87b81) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-328] Redesign Election models](https://linear.app/snts/issue/PPLE-328/redesign-election-models)

- [#74](https://github.com/PPLEThai/pple-today/pull/74) [`6fd3398`](https://github.com/PPLEThai/pple-today/commit/6fd339813cbf5443cee23ece3823dec0234775c0) Thanks [@miello](https://github.com/miello)! - [[PPLE-292] [API] Integrate PPLE roles to local roles](https://linear.app/snts/issue/PPLE-292/api-integrate-pple-roles-to-local-roles)

### Patch Changes

- [#92](https://github.com/PPLEThai/pple-today/pull/92) [`78a4b95`](https://github.com/PPLEThai/pple-today/commit/78a4b9537fd8dd42bb6a7253860062c6cceecd05) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-220] Post Detail Page Integrate](https://linear.app/snts/issue/PPLE-220/post-detail-page-integrate)

- [#80](https://github.com/PPLEThai/pple-today/pull/80) [`c73bd3d`](https://github.com/PPLEThai/pple-today/commit/c73bd3d9f16ebf020d92245e35256836136b799d) Thanks [@miello](https://github.com/miello)! - [[PPLE-325] [API] Facebook linked page not working](https://linear.app/snts/issue/PPLE-325/api-facebook-linked-page-not-working)

- [#79](https://github.com/PPLEThai/pple-today/pull/79) [`ecf85b0`](https://github.com/PPLEThai/pple-today/commit/ecf85b099ba5fd54298bf4602e27d55646c224bb) Thanks [@miello](https://github.com/miello)! - [[PPLE-293] [API] Change address query strategy](https://linear.app/snts/issue/PPLE-293/api-change-address-query-strategy)

- [#78](https://github.com/PPLEThai/pple-today/pull/78) [`8f9a3ea`](https://github.com/PPLEThai/pple-today/commit/8f9a3ea9be106bc4816f84bab4fbbccf5b38855c) Thanks [@miello](https://github.com/miello)! - [[PPLE-295] [API] Fail to get banner](https://linear.app/snts/issue/PPLE-295/api-fail-to-get-banner)

- [#94](https://github.com/PPLEThai/pple-today/pull/94) [`1ef583f`](https://github.com/PPLEThai/pple-today/commit/1ef583f01f5c27c1a043f0f01534ade6bae56a27) Thanks [@ChanatpakornS](https://github.com/ChanatpakornS)! - [[PPLE-299] Edit profile page](https://linear.app/snts/issue/PPLE-299/edit-profile-page)

- Updated dependencies [[`e0ee9cf`](https://github.com/PPLEThai/pple-today/commit/e0ee9cf9deb103059b6b6dc95d7d355a78247df3), [`1ef583f`](https://github.com/PPLEThai/pple-today/commit/1ef583f01f5c27c1a043f0f01534ade6bae56a27)]:
  - @pple-today/api-common@0.1.0
  - @pple-today/database@0.1.0

## 0.3.0

### Minor Changes

- [#62](https://github.com/PPLEThai/pple-today/pull/62) [`be2e09e`](https://github.com/PPLEThai/pple-today/commit/be2e09e433c00a44cf3af7e6ff46e56f2c0b73bb) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE - 254] [API] Get address filtering](https://linear.app/snts/issue/PPLE-254/api-get-address-filtering)

- [#64](https://github.com/PPLEThai/pple-today/pull/64) [`595b0cc`](https://github.com/PPLEThai/pple-today/commit/595b0cca7309cd435942fd990cc28161fb1d571b) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-260] [API] Topics](https://linear.app/snts/issue/PPLE-260/api-topics)

- [#47](https://github.com/PPLEThai/pple-today/pull/47) [`0287e05`](https://github.com/PPLEThai/pple-today/commit/0287e05b80a0852b02f3ccfafa053a0d2b4691b9) Thanks [@miello](https://github.com/miello)! - [PPLE-201] Feed Recommendation

- [#59](https://github.com/PPLEThai/pple-today/pull/59) [`276fab6`](https://github.com/PPLEThai/pple-today/commit/276fab60bad09b0cfc436d97757f53427a4304aa) Thanks [@miello](https://github.com/miello)! - [[PPLE-177] [API] FB Webhook endpoint and subscription](https://linear.app/snts/issue/PPLE-177/api-fb-webhook-endpoint-and-subscription)

- [#63](https://github.com/PPLEThai/pple-today/pull/63) [`249fdcc`](https://github.com/PPLEThai/pple-today/commit/249fdcc240b76a333568b8eab770658333b80b47) Thanks [@miello](https://github.com/miello)! - [[PPLE-270] Recent Activity in PPLE Today application endpoint](https://linear.app/snts/issue/PPLE-270/recent-activity-in-pple-today-application-endpoint)

- [#61](https://github.com/PPLEThai/pple-today/pull/61) [`a6d0d71`](https://github.com/PPLEThai/pple-today/commit/a6d0d7138821d613911af5f76bb8fc591903dc7a) Thanks [@miello](https://github.com/miello)! - [[PPLE-269] [API] File transaction and rollback mechanism](https://linear.app/snts/issue/PPLE-269/api-file-transaction-and-rollback-mechanism)

### Patch Changes

- [#66](https://github.com/PPLEThai/pple-today/pull/66) [`afcfad9`](https://github.com/PPLEThai/pple-today/commit/afcfad927006e99831c2d55f09be84e824b0b659) Thanks [@miello](https://github.com/miello)! - [[PPLE-273] [API] Fix upsert feed item reaction](https://linear.app/snts/issue/PPLE-273/api-fix-upsert-feed-item-reaction)

- [#65](https://github.com/PPLEThai/pple-today/pull/65) [`30e3c62`](https://github.com/PPLEThai/pple-today/commit/30e3c62ae4e662c850eab10f0c65f9ba85a63c49) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-218] Post Card Integrate](https://linear.app/snts/issue/PPLE-218/post-card-integrate)

- [#72](https://github.com/PPLEThai/pple-today/pull/72) [`0880af9`](https://github.com/PPLEThai/pple-today/commit/0880af9c90bbcb13e40139182911e419202fb566) Thanks [@miello](https://github.com/miello)! - [[PPLE-290] [API] Prisma not working in staging environment](https://linear.app/snts/issue/PPLE-290/api-prisma-not-working-in-staging-environment)

- [#70](https://github.com/PPLEThai/pple-today/pull/70) [`16f19f0`](https://github.com/PPLEThai/pple-today/commit/16f19f0e9197e31fc77cfae54729c5c5e62c2fa0) Thanks [@miello](https://github.com/miello)! - [[PPLE-288] [API] Feed Bug when no user authorize](https://linear.app/snts/issue/PPLE-288/api-feed-bug-when-no-user-authorize)

## 0.2.0

### Minor Changes

- [#23](https://github.com/PPLEThai/pple-today/pull/23) [`6aa1350`](https://github.com/PPLEThai/pple-today/commit/6aa1350e143c8a17635d646cc528a06d9dafcd59) Thanks [@miello](https://github.com/miello)! - [PPLE-174] Implement CI/CD workflow for PPLE Today backoffice and API

- [#31](https://github.com/PPLEThai/pple-today/pull/31) [`269443f`](https://github.com/PPLEThai/pple-today/commit/269443f61c3fe05d48688a0d8e4f5c6d93b57923) Thanks [@rootEnginear](https://github.com/rootEnginear)! - [PPLE-170] Announcement Backend API

- [#17](https://github.com/PPLEThai/pple-today/pull/17) [`c49568e`](https://github.com/PPLEThai/pple-today/commit/c49568e5973180b5fa12d15500228865fdc1688c) Thanks [@miello](https://github.com/miello)! - [PPLE-157] Implement get profile endpoint
  [PPLE-158] Implement update current profile endpoint
  [PPLE-159] Implement onboarding endpoint
  [PPLE-160] Implement follow / unfollow user endpoint

- [#37](https://github.com/PPLEThai/pple-today/pull/37) [`a8c8b75`](https://github.com/PPLEThai/pple-today/commit/a8c8b75354ea9e944ce27b6e713966451ea634c7) Thanks [@rootEnginear](https://github.com/rootEnginear)! - [PPLE-202] Topic Management API

- [#46](https://github.com/PPLEThai/pple-today/pull/46) [`3d892a2`](https://github.com/PPLEThai/pple-today/commit/3d892a23c7ecd87c5d92c5eabd3cf6d3dbbded53) Thanks [@miello](https://github.com/miello)! - [PPLE-242] [API] Banner Management API
  [PPLE-154] Banner System API

- [#30](https://github.com/PPLEThai/pple-today/pull/30) [`6bf92e7`](https://github.com/PPLEThai/pple-today/commit/6bf92e7b01cfd0f3263fb40aa74a0ecef0f33396) Thanks [@rootEnginear](https://github.com/rootEnginear)! - [PPLE-171] Poll Management API

- [#28](https://github.com/PPLEThai/pple-today/pull/28) [`2f36ecb`](https://github.com/PPLEThai/pple-today/commit/2f36ecbfb1b04b3c345da13e482134991f356763) Thanks [@miello](https://github.com/miello)! - [PPLE-179] Implement GCP storage file upload
  [PPLE-178] FB link page endpoint

- [#43](https://github.com/PPLEThai/pple-today/pull/43) [`b99f985`](https://github.com/PPLEThai/pple-today/commit/b99f985c63bc031ddd07f90f7c5ff43f68ec4580) Thanks [@miello](https://github.com/miello)! - [PPLE-243] [API] File Management

- [#22](https://github.com/PPLEThai/pple-today/pull/22) [`fa2ea43`](https://github.com/PPLEThai/pple-today/commit/fa2ea43e765f43002a6074cb63c4b65e2e64928b) Thanks [@miello](https://github.com/miello)! - [PPLE-172] Redesign feed structure in database

- [#19](https://github.com/PPLEThai/pple-today/pull/19) [`1f189ab`](https://github.com/PPLEThai/pple-today/commit/1f189abd417c91208bc646570f4b3d4d3b4971d2) Thanks [@rootEnginear](https://github.com/rootEnginear)! - - [PPLE-161] About Us API

  - Lock Node/PNPM versioning
  - Log user session

- [#24](https://github.com/PPLEThai/pple-today/pull/24) [`92787b6`](https://github.com/PPLEThai/pple-today/commit/92787b6438433953812f53ad8c5ef3d497eb37fc) Thanks [@rootEnginear](https://github.com/rootEnginear)! - [PPLE-175] API Leans feeds structure to minimal form

- [#29](https://github.com/PPLEThai/pple-today/pull/29) [`265d553`](https://github.com/PPLEThai/pple-today/commit/265d553da95d5e3ae321cc30bc75b633344f8afa) Thanks [@miello](https://github.com/miello)! - [PPLE-182] Get announcement by id endpoint
  [PPLE-181] Get list of announcements

- [#33](https://github.com/PPLEThai/pple-today/pull/33) [`d04bcdb`](https://github.com/PPLEThai/pple-today/commit/d04bcdb87a52938f74c28b2fcf0a16f303c93a7a) Thanks [@miello](https://github.com/miello)! - [PPLE-146] Poll System

- [#32](https://github.com/PPLEThai/pple-today/pull/32) [`c633940`](https://github.com/PPLEThai/pple-today/commit/c6339400459c4363f8b48bec1cd3200e01c4e699) Thanks [@miello](https://github.com/miello)! - [PPLE-197] Logging and Error stack trace

- [#36](https://github.com/PPLEThai/pple-today/pull/36) [`3e57602`](https://github.com/PPLEThai/pple-today/commit/3e57602a80f13e91b70836f2c18657da81814a13) Thanks [@rootEnginear](https://github.com/rootEnginear)! - [PPLE-203] Hashtag Management API

- [#42](https://github.com/PPLEThai/pple-today/pull/42) [`2e12763`](https://github.com/PPLEThai/pple-today/commit/2e127633e55035dccdd0b180542b2c16e9640dba) Thanks [@miello](https://github.com/miello)! - [PPLE-200] Feed Interaction

- [#21](https://github.com/PPLEThai/pple-today/pull/21) [`3785323`](https://github.com/PPLEThai/pple-today/commit/378532394f5201053c1ab4e23eb178a9b9f0de0c) Thanks [@miello](https://github.com/miello)! - [PPLE-169] Restructure backend convention to use class

### Patch Changes

- [#35](https://github.com/PPLEThai/pple-today/pull/35) [`c1db24b`](https://github.com/PPLEThai/pple-today/commit/c1db24be93cd2b3f59728268380d919b9fa276d0) Thanks [@miello](https://github.com/miello)! - [PPLE-204] Refactor plugin structure and default error stack trace

- [#55](https://github.com/PPLEThai/pple-today/pull/55) [`5b45391`](https://github.com/PPLEThai/pple-today/commit/5b45391ed4ff646d2916fd6aea67a0656df37ccf) Thanks [@miello](https://github.com/miello)! - [[PPLE-266] [API] Refactor error system](https://linear.app/snts/issue/PPLE-266/api-refactor-error-system)

- [#48](https://github.com/PPLEThai/pple-today/pull/48) [`e8d0888`](https://github.com/PPLEThai/pple-today/commit/e8d0888dba94db69ec798c1468e8ecfe22bae87c) Thanks [@miello](https://github.com/miello)! - [PPLE-246] [API] Auth me information

- [#25](https://github.com/PPLEThai/pple-today/pull/25) [`e5bc340`](https://github.com/PPLEThai/pple-today/commit/e5bc340d4e5f7226c36919c9dbce1bbd55b5cc72) Thanks [@miello](https://github.com/miello)! - [PPLE-174] Implement CI/CD workflow for PPLE Today backoffice and API

## 0.1.0

### Minor Changes

- [#8](https://github.com/PPLEThai/pple-today/pull/8) [`0d3f190`](https://github.com/PPLEThai/pple-today/commit/0d3f19045686cc4fa855c418705a2984fa0c07df) Thanks [@miello](https://github.com/miello)! - [PPLE-118] Setup PPLE Today Admin Backend

- [#11](https://github.com/PPLEThai/pple-today/pull/11) [`44b784f`](https://github.com/PPLEThai/pple-today/commit/44b784f573c741b294a03654851b572345fe9c99) Thanks [@miello](https://github.com/miello)! - [PPLE-121] Setup PPLE Today API client for mobile and backoffice frontend

- [#15](https://github.com/PPLEThai/pple-today/pull/15) [`5ce66ae`](https://github.com/PPLEThai/pple-today/commit/5ce66ae0c00f13964e08f2c07882129b985e70e9) Thanks [@miello](https://github.com/miello)! - [PPLE-127] Implement basic auth system for pple today
