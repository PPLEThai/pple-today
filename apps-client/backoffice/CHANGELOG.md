# @client/backoffice

## 1.13.0

### Minor Changes

- [#615](https://github.com/PPLEThai/pple-today/pull/615) [`9f09f99`](https://github.com/PPLEThai/pple-today/commit/9f09f99b7b3d4ec9a630815406e4a3f4ecad23ea) Thanks [@PanJ](https://github.com/PanJ)! - Admin notifications now target roles from PPLE SSO's AD module instead of the Zitadel roles mirrored in `UserRole`. `GET /admin/notifications/roles` lists the AD main and extra roles with their Thai labels (shared with the mini-app role picker), and a ROLE send or audience count looks up the approved holders through SSO `/api/internal/recipients` and reaches their PPLE Today accounts by phone number. The portal shows role labels in the picker and in sent-notification history. Adds the `ผู้ช่วย ส.ส.` (`mp_assistant`) main-role label.

## 1.12.2

### Patch Changes

- [#571](https://github.com/PPLEThai/pple-today/pull/571) [`6994071`](https://github.com/PPLEThai/pple-today/commit/6994071c61091f4c33de03a68ae043ce5463230a) Thanks [@PanJ](https://github.com/PanJ)! - Admin Facebook pages: fix the broken profile image of the user who linked a page, and show that user's name in the page list.

## 1.12.1

### Patch Changes

- [#567](https://github.com/PPLEThai/pple-today/pull/567) [`f931dd7`](https://github.com/PPLEThai/pple-today/commit/f931dd76c0af2c9dd7d4403a3e064cf59e3d0a2e) Thanks [@PanJ](https://github.com/PanJ)! - Connecting a Facebook page now explains itself, recovers from failures, and catches missing permissions before admin approval:

  - Tapping เพิ่มเพจที่ดูแล first opens a dialog that explains the feature and what to pick in Facebook's dialog.
  - If Facebook rejects the token, the app drops it and offers เชื่อมต่อใหม่. Network errors offer ลองใหม่ and keep the token.
  - The page list has a ยกเลิกการเชื่อมต่อ button that, after a confirmation, revokes the app's Facebook permissions, so the user can start over with another account, other pages or other permissions.
  - Linking a page now checks that the page token holds every required permission for that page, and that the user's role on the page can subscribe to it. Missing permissions lead to reconnecting; a role that is too low disables that page. Before, these gaps only showed up as errors when an admin approved the page.
  - If approval still fails on Facebook permissions or an expired token, the backoffice alert now says the page manager must remove and reconnect the page.
  - A rejected or pending page can always be removed and connected again: removing it no longer calls Facebook unless the page is subscribed, so a dead page token can't block it.
  - A rejected page on the profile now shows "สามารถลบเพจแล้วเชื่อมต่อใหม่ได้" under it.

## 1.12.0

### Minor Changes

- [#559](https://github.com/PPLEThai/pple-today/pull/559) [`4775bb3`](https://github.com/PPLEThai/pple-today/commit/4775bb33b7e0051b9add74251214d09d2d8699a8) Thanks [@PanJ](https://github.com/PanJ)! - The แอปฯ tab is tidier. Apps that aren't published yet move out of the main grid into two collapsed sections, "แอปทดลองใช้" and "แอปฉบับร่าง". Apps without an icon show a coloured letter, so they no longer look the same. When a role has more than 8 apps, the tab adds search and a "ใช้ล่าสุด" row. The mini-app list API returns each app's `tagline` and, for Draft and Beta apps, the caller's `relation` (`BUILDER` or `TESTER`). The admin portal asks for a short description of each app, and an app's first promotion to Live is recorded for the upcoming "new apps" section. Run the database migration before deploying the API.

## 1.11.1

### Patch Changes

- [#557](https://github.com/PPLEThai/pple-today/pull/557) [`5cae232`](https://github.com/PPLEThai/pple-today/commit/5cae2327d505b258528a6675e6f1912d39b22412) Thanks [@PanJ](https://github.com/PanJ)! - Test sends (ทดสอบส่งหาฉัน) no longer appear in other admins' แจ้งเตือน history, and their details and answers can't be opened by other admins. The admin who sent a test sees it, labelled ทดสอบ (เห็นเฉพาะคุณ 1 ชั่วโมง), for one hour after sending, and after that it leaves their history too.

## 1.11.0

### Minor Changes

- [#555](https://github.com/PPLEThai/pple-today/pull/555) [`f75e9de`](https://github.com/PPLEThai/pple-today/commit/f75e9de7b29e72e1bf80018226a26eedf3d1997e) Thanks [@PanJ](https://github.com/PanJ)! - The แจ้งเตือน form has a ทดสอบส่งหาฉัน button above ส่งการแจ้งเตือน. It sends the notification exactly as filled in (content, image, link and reply form) to the admin's own PPLE Today account, never by SMS, and the recipients don't need to be filled in first. The result says whether it reached the admin's phone or only their in-app notifications, and links to the test, which the history lists as ทดสอบ (ส่งหาผู้ส่ง). Buttons with an icon on the แจ้งเตือน pages now have space between the icon and the label.

## 1.10.0

### Minor Changes

- [#552](https://github.com/PPLEThai/pple-today/pull/552) [`92fde4f`](https://github.com/PPLEThai/pple-today/commit/92fde4f07002747cbf594ba95db3e37962e7dd79) Thanks [@PanJ](https://github.com/PanJ)! - Admins can send notifications from the new แจ้งเตือน section, below Mini App. A notification can go to everyone, to some roles, to some provinces or districts, to one phone number, or to a list of numbers. It can carry an image, a link (a page in the app, a mini app, or an external URL), an option to skip the notification centre, and an SMS fallback for phone numbers. It can also carry a reply form with fields, buttons, an expiry, tray buttons and an iOS Live Activity. These notifications are always sent as PPLE Today. Answers to the form are kept in the portal: the notification's page lists them with who answered, counts the answers for each button, exports them to CSV, and can close the form early.

## 1.9.3

### Patch Changes

- [#543](https://github.com/PPLEThai/pple-today/pull/543) [`237230e`](https://github.com/PPLEThai/pple-today/commit/237230e9d62d6ba8ba548d2176375722556743d0) Thanks [@PanJ](https://github.com/PanJ)! - Fix rejecting a pending Facebook page failing with "(#15) This method must be called with an app access_token", and show Facebook errors in the backoffice when approving or rejecting a page fails

## 1.9.2

### Patch Changes

- [#538](https://github.com/PPLEThai/pple-today/pull/538) [`d7caadb`](https://github.com/PPLEThai/pple-today/commit/d7caadb9274f3fdf079d22ec8af4fae46e4b5c77) Thanks [@PanJ](https://github.com/PanJ)! - The login page no longer crashes when the API cannot be reached (for example on a network that blocks it); it shows a connection error instead

## 1.9.1

### Patch Changes

- [#536](https://github.com/PPLEThai/pple-today/pull/536) [`8030b0f`](https://github.com/PPLEThai/pple-today/commit/8030b0f00e714abb4252f801dc73255734007155) Thanks [@PanJ](https://github.com/PanJ)! - Group the Facebook page admin pages in the sidebar, and highlight only the current one: the page list no longer lights up with the connect history

## 1.9.0

### Minor Changes

- [#534](https://github.com/PPLEThai/pple-today/pull/534) [`f7feff0`](https://github.com/PPLEThai/pple-today/commit/f7feff0896ff2d558ba709d15c39d56e18a08009) Thanks [@PanJ](https://github.com/PanJ)! - Add a Facebook page connect history: outcome totals and common failure causes, every attempt searchable by reference code, name or phone, each attempt's step timeline, and a user's attempts on their page

## 1.8.0

### Minor Changes

- [#519](https://github.com/PPLEThai/pple-today/pull/519) [`e590dd0`](https://github.com/PPLEThai/pple-today/commit/e590dd0a05fcd27d5c8a7d120c46b886765cfc2e) Thanks [@PanJ](https://github.com/PanJ)! - Interactive notifications (#515): app-bound sends can carry an `interaction` (fields + actions). Recipients answer once, in the app or from the OS tray; answers are recorded, then delivered to the sending app's callback (signed for ADMIN apps, via the platform relay for PLATFORM apps) with retries. Adds the answer and close endpoints, the callback sweep route, admin-portal callback settings, and the in-app form. Behind `INTERACTIVE_NOTIFICATIONS_ENABLED`.

## 1.7.0

### Minor Changes

- [#510](https://github.com/PPLEThai/pple-today/pull/510) [`1ce5ee0`](https://github.com/PPLEThai/pple-today/commit/1ce5ee04eb71c74d8ead7bbc6f858378ab589d57) Thanks [@PanJ](https://github.com/PanJ)! - An admin can set the list order of a PPLE Platform app that is Live and not unlisted, from a new button on its otherwise read-only row in the backoffice.

## 1.6.0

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

## 1.5.1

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
  - @pple-today/web-ui@1.0.3

## 1.5.0

### Minor Changes

- [#441](https://github.com/PPLEThai/pple-today/pull/441) [`6bdc3e4`](https://github.com/PPLEThai/pple-today/commit/6bdc3e46e4f27f8771080b950217e305fc1ee1e0) Thanks [@PanJ](https://github.com/PanJ)! - Provision per-app notification keys from the backoffice mini-app section (pple-platform #165). Admin key creation now accepts an optional `miniAppId`, and the key list can be filtered by app and returns each key's binding, so a key minted here is bound to its app and its sends are attributed to it. Each mini-app row gains a "Notification keys" action opening a dialog that lists the app's keys (name, active, created) and offers create (bound to this app), rotate, and deactivate — with the plaintext key shown exactly once on create and rotate behind a copy control and a "you won't see this again" warning. Apps whose icon FCM cannot fetch (null or a base64 `data:` URI) are flagged on the row and in the dialog as name-only in push. Legacy unbound keys are unaffected and stay manageable. See `docs/app-bound-notifications.md`.

## 1.4.0

### Minor Changes

- [#421](https://github.com/PPLEThai/pple-today/pull/421) [`d4ca97d`](https://github.com/PPLEThai/pple-today/commit/d4ca97d7fedda067ce9a00ca8ae8612158a247f4) Thanks [@PanJ](https://github.com/PanJ)! - Read-only admin view of platform-managed mini apps

  - The `MiniApp` DTO gains `source` (ADMIN/PLATFORM), `ownerSub`, and `createdAt`, exposed to the admin backoffice API alongside the existing fields.
  - The admin mini-app table shows tier, source, owner, and created date for every app, with a "จัดการโดย PPLE Platform" marker on platform-provisioned apps.
  - Platform-sourced apps have no edit/delete controls in the table and are rejected by the admin update/delete endpoints (`MINI_APP_PLATFORM_MANAGED`) — they're owned by the Provisioner, not this admin. Manual admin app management is unchanged for ADMIN-source apps.

## 1.3.1

### Patch Changes

- [#406](https://github.com/PPLEThai/pple-today/pull/406) [`2eb8ced`](https://github.com/PPLEThai/pple-today/commit/2eb8ced8a487df125ec175e0d5f03ef0b35e891c) Thanks [@PanJ](https://github.com/PanJ)! - Zitadel app management and API-driven role options in Today Admin

  - Manage Zitadel OIDC apps from the Mini App page: list, edit (name, redirect URIs, dev mode), and delete via the Zitadel Management API (`GET`/`PATCH`/`DELETE /admin/mini-app/zitadel-app`)
  - Mini app role options now come from `GET /admin/mini-app/roles`: the main AD role labels merged with extra roles fetched from `AD_ROLE_OPTIONS_URL` (defaults to the PPLE SSO extra-roles endpoint) using the admin's bearer token

## 1.3.0

### Minor Changes

- [#404](https://github.com/PPLEThai/pple-today/pull/404) [`fcfdcec`](https://github.com/PPLEThai/pple-today/commit/fcfdcec4f102c8fe8555d6117c50f1caf5c89a3a) Thanks [@PanJ](https://github.com/PanJ)! - Manage mini apps in one place from Today Admin

  - New Mini App management page in the backoffice (`/mini-app`): create/edit/delete mini apps with icon upload (client-side resize to 256px PNG, hosted as public URL instead of base64 in the database)
  - Optionally auto-create the OIDC app in Zitadel via the Management API (with Login V2 base URI), or create a Zitadel app only for standalone webapps (`POST /admin/mini-app/zitadel-app`)
  - New `requiresAuth` flag on mini apps: public (no-auth) mini apps fall back to `DEFAULT_MINI_APP_CLIENT_ID` and open directly in the mobile app without token exchange, so logged-out users can use them
  - Migration script `migrate:mini-app-icons` (dry-run by default) converts existing base64 icons to hosted URLs

## 1.2.2

### Patch Changes

- [#387](https://github.com/PPLEThai/pple-today/pull/387) [`3ae4afd`](https://github.com/PPLEThai/pple-today/commit/3ae4afd12312ee50488388ffd2b02ca7f4083166) Thanks [@PanJ](https://github.com/PanJ)! - add more paths support in in-app navigation

- [#387](https://github.com/PPLEThai/pple-today/pull/387) [`b50520b`](https://github.com/PPLEThai/pple-today/commit/b50520b773dc826981a1d85ec629ed01f3a6d1a1) Thanks [@PanJ](https://github.com/PanJ)! - add bypassNotificationCenter parameter

## 1.2.1

### Patch Changes

- [#337](https://github.com/PPLEThai/pple-today/pull/337) [`6b8fb5b`](https://github.com/PPLEThai/pple-today/commit/6b8fb5b7badbfbfc485872cbddb2b1c330054a6b) Thanks [@miello](https://github.com/miello)! - [[PPLE-624] Handle no candidate number](https://linear.app/snts/issue/PPLE-624/handle-no-candidate-number)
  [[PPLE-612] Cannot Navigate to Election Detail page through button](https://linear.app/snts/issue/PPLE-612/cannot-navigate-to-election-detail-page-through-button)
  [[PPLE-607] Sync following topic to feed tab](https://linear.app/snts/issue/PPLE-607/sync-following-topic-to-feed-tab)
  [[PPLE-606] Followed topic does not appear as following in my content](https://linear.app/snts/issue/PPLE-606/followed-topic-does-not-appear-as-following-in-my-content)
  [[PPLE-605] Change เห็นด้วย to สนับสนุน](https://linear.app/snts/issue/PPLE-605/change-เห็นด้วย-to-สนับสนุน)
  [[PPLE-601] Use solid instead of outline](https://linear.app/snts/issue/PPLE-601/use-solid-instead-of-outline)

- [#363](https://github.com/PPLEThai/pple-today/pull/363) [`c44721e`](https://github.com/PPLEThai/pple-today/commit/c44721eb8a16dd83513e59d777343c93e6e83df5) Thanks [@miello](https://github.com/miello)! - [[PPLE-653] [Mobile] React version problem](https://linear.app/snts/issue/PPLE-653/mobile-react-version-problem)

- [#361](https://github.com/PPLEThai/pple-today/pull/361) [`b4fccd1`](https://github.com/PPLEThai/pple-today/commit/b4fccd14645315d9026f6568e1440648ee189476) Thanks [@miello](https://github.com/miello)! - chore: bump react and react-dom to resolve CVE-2026-23864

- [#363](https://github.com/PPLEThai/pple-today/pull/363) [`7c57301`](https://github.com/PPLEThai/pple-today/commit/7c573014827322430a43043d7325ff9a7f5cfa5e) Thanks [@miello](https://github.com/miello)! - [[PPLE-652] [Facebook] Ignore logging if facebook webhook got unsupported body](https://linear.app/snts/issue/PPLE-652/facebook-ignore-logging-if-facebook-webhook-got-unsupported-body)

- [#357](https://github.com/PPLEThai/pple-today/pull/357) [`2b40a1f`](https://github.com/PPLEThai/pple-today/commit/2b40a1f11c34bbc9b3dc1a604c4fc088cbf25d5f) Thanks [@miello](https://github.com/miello)! - [[PPLE-641] [Backoffice] Sometimes auth does not working as expected](https://linear.app/snts/issue/PPLE-641/backoffice-sometimes-auth-does-not-working-as-expected)

- Updated dependencies [[`c44721e`](https://github.com/PPLEThai/pple-today/commit/c44721eb8a16dd83513e59d777343c93e6e83df5)]:
  - @pple-today/web-ui@1.0.2

## 1.2.0

### Minor Changes

- [#330](https://github.com/PPLEThai/pple-today/pull/330) [`6fc608b`](https://github.com/PPLEThai/pple-today/commit/6fc608b05bc8cbefd257c705da8d0898d584b8a7) Thanks [@miello](https://github.com/miello)! - [[PPLE-615] Cannot in-app navigate from banner using just id from feed item](https://linear.app/snts/issue/PPLE-615/cannot-in-app-navigate-from-banner-using-just-id-from-feed-item)

### Patch Changes

- [#332](https://github.com/PPLEThai/pple-today/pull/332) [`2e5d849`](https://github.com/PPLEThai/pple-today/commit/2e5d849c05be0fc6983c2755d1c8174ae9931ae1) Thanks [@miello](https://github.com/miello)! - [[PPLE-580] [Election] Create endpoint does not handle case that open voting is behind today or not](https://linear.app/snts/issue/PPLE-580/election-create-endpoint-does-not-handle-case-that-open-voting-is)
  [[PPLE-579] [Election] Could not reload election key if key got rollback](https://linear.app/snts/issue/PPLE-579/election-could-not-reload-election-key-if-key-got-rollback)

- [#327](https://github.com/PPLEThai/pple-today/pull/327) [`4f6cfa6`](https://github.com/PPLEThai/pple-today/commit/4f6cfa698447183d62f1f5ae50de3a1830e41fc8) Thanks [@miello](https://github.com/miello)! - [[PPLE-610] Add fallback background image for topic](https://linear.app/snts/issue/PPLE-610/add-fallback-background-image-for-topic)
  [[PPLE-609] Change Breadcrumb title to English](https://linear.app/snts/issue/PPLE-609/change-breadcrumb-title-to-english)
  [[PPLE-608] Change Navbar menu to Thai](https://linear.app/snts/issue/PPLE-608/change-navbar-menu-to-thai)
  [[PPLE-597] Fix announcement title](https://linear.app/snts/issue/PPLE-597/fix-announcement-title)

- [#331](https://github.com/PPLEThai/pple-today/pull/331) [`8f35263`](https://github.com/PPLEThai/pple-today/commit/8f35263e3970fea0720fa48a22428e509af93c96) Thanks [@miello](https://github.com/miello)! - [[PPLE-563] Fix cannot select combobox list in CMS](https://linear.app/snts/issue/PPLE-563/fix-cannot-select-combobox-list-in-cms)

- [#333](https://github.com/PPLEThai/pple-today/pull/333) [`1ce3879`](https://github.com/PPLEThai/pple-today/commit/1ce38798fe5be9259268157dfb93eac9cfed741d) Thanks [@miello](https://github.com/miello)! - [[PPLE-621] [Election] Import eligible user by phone number cannot start with 0](https://linear.app/snts/issue/PPLE-621/election-import-eligible-user-by-phone-number-cannot-start-with-0)

- [#324](https://github.com/PPLEThai/pple-today/pull/324) [`cbe7a83`](https://github.com/PPLEThai/pple-today/commit/cbe7a837c0b9399ec42a0425066ee78bf91aaf1d) Thanks [@miello](https://github.com/miello)! - [[PPLE-614] Cannot upload eligible user](https://linear.app/snts/issue/PPLE-614/cannot-upload-eligible-user)
  [[PPLE-613] Remove .xlsx in upload eligible user's tooltips](https://linear.app/snts/issue/PPLE-613/remove-xlsx-in-upload-eligible-users-tooltips)
  [[PPLE-611] Remove Election mode for Offline election](https://linear.app/snts/issue/PPLE-611/remove-election-mode-for-offline-election)

## 1.1.0

### Minor Changes

- [#302](https://github.com/PPLEThai/pple-today/pull/302) [`2c7289f`](https://github.com/PPLEThai/pple-today/commit/2c7289f9c34d787a27e742d746d8d7b905951689) Thanks [@miello](https://github.com/miello)! - [[PPLE-539] Create Election](https://linear.app/snts/issue/PPLE-539/create-election)
  [[PPLE-505] Edit Election](https://linear.app/snts/issue/PPLE-505/edit-election)

- [#305](https://github.com/PPLEThai/pple-today/pull/305) [`a3504bd`](https://github.com/PPLEThai/pple-today/commit/a3504bd8a570f20b22260d82499b633e04fa955e) Thanks [@miello](https://github.com/miello)! - [[PPLE-584] [Backoffice] Hide debug page and optional facebook id in production](https://linear.app/snts/issue/PPLE-584/backoffice-hide-debug-page-and-optional-facebook-id-in-production)

- [#304](https://github.com/PPLEThai/pple-today/pull/304) [`5bf3693`](https://github.com/PPLEThai/pple-today/commit/5bf36936c47a353ac7859d2426ae16a2d3bf5671) Thanks [@miello](https://github.com/miello)! - [[PPLE-583] Add robot.txt for backoffice to prevent bot scraping](https://linear.app/snts/issue/PPLE-583/add-robottxt-for-backoffice-to-prevent-bot-scraping)

### Patch Changes

- [#311](https://github.com/PPLEThai/pple-today/pull/311) [`8770a66`](https://github.com/PPLEThai/pple-today/commit/8770a66715cbc41acd0d924264545472a7467dd5) Thanks [@miello](https://github.com/miello)! - [[PPLE-591] Change nav bar manu to Thai](https://linear.app/snts/issue/PPLE-591/change-nav-bar-manu-to-thai)
  [[PPLE-590] Use User Profile and email in CMS](https://linear.app/snts/issue/PPLE-590/use-user-profile-and-email-in-cms)
- Updated dependencies [[`2c7289f`](https://github.com/PPLEThai/pple-today/commit/2c7289f9c34d787a27e742d746d8d7b905951689)]:
  - @pple-today/web-ui@1.0.1

## 1.0.0

### Major Changes

- [#284](https://github.com/PPLEThai/pple-today/pull/284) [`e014f92`](https://github.com/PPLEThai/pple-today/commit/e014f92bb07792b8b68d5bd3e3a3763f957ae01d) Thanks [@Anon-136](https://github.com/Anon-136)! - Major Bump

### Patch Changes

- Updated dependencies [[`e014f92`](https://github.com/PPLEThai/pple-today/commit/e014f92bb07792b8b68d5bd3e3a3763f957ae01d)]:
  - @pple-today/api-client@1.0.0
  - @pple-today/web-ui@1.0.0

## 0.6.2

### Patch Changes

- [#262](https://github.com/PPLEThai/pple-today/pull/262) [`725b7f5`](https://github.com/PPLEThai/pple-today/commit/725b7f590fed2fd8513c75d462d5d269bc2f0420) Thanks [@miello](https://github.com/miello)! - [[PPLE-547] [Backoffice] Cannot access to staging environment due to wrong configuration](https://linear.app/snts/issue/PPLE-547/backoffice-cannot-access-to-staging-environment-due-to-wrong)

## 0.6.1

### Patch Changes

- [#261](https://github.com/PPLEThai/pple-today/pull/261) [`d8c4059`](https://github.com/PPLEThai/pple-today/commit/d8c4059b90ddde14972e9ad0ab91b96069179456) Thanks [@miello](https://github.com/miello)! - [[PPLE-545] [Backoffice] Nginx problem causes broken](https://linear.app/snts/issue/PPLE-545/backoffice-nginx-problem-causes-broken)

## 0.6.0

### Minor Changes

- [#239](https://github.com/PPLEThai/pple-today/pull/239) [`af2abc0`](https://github.com/PPLEThai/pple-today/commit/af2abc0ca16ad2b15e4bbc6d6078d27a80df7c40) Thanks [@Anon-136](https://github.com/Anon-136)! - [BREAKING [PPLE-523] Migrate from react router to tanstack router](https://linear.app/snts/issue/PPLE-523/migrate-to-tanstack-router)

- [#168](https://github.com/PPLEThai/pple-today/pull/168) [`f362c80`](https://github.com/PPLEThai/pple-today/commit/f362c80e511e3822b986520d9e7ccbbb95da648f) Thanks [@rootEnginear](https://github.com/rootEnginear)! - [[PPLE-343] Feed Banner CMS Page](https://linear.app/snts/issue/PPLE-343/banner)

- [#248](https://github.com/PPLEThai/pple-today/pull/248) [`05ec8b0`](https://github.com/PPLEThai/pple-today/commit/05ec8b0450fa45ffac991e19ab9be0079d96a4d4) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-502] Election Detail](chayaponarpayatam2004/pple-502-election-detail)

- [#170](https://github.com/PPLEThai/pple-today/pull/170) [`4872f63`](https://github.com/PPLEThai/pple-today/commit/4872f63c9215397eecea891a441fcf04fd1a282b) Thanks [@rootEnginear](https://github.com/rootEnginear)! - [PPLE-339] Feed Post CMS Page

- [#237](https://github.com/PPLEThai/pple-today/pull/237) [`df54e72`](https://github.com/PPLEThai/pple-today/commit/df54e729160fbe906f04d13464d631f4127afbc9) Thanks [@rootEnginear](https://github.com/rootEnginear)! - [[PPLE-344] Facebook Page Management](https://linear.app/snts/issue/PPLE-344/facebook-page-management)

- [#255](https://github.com/PPLEThai/pple-today/pull/255) [`196e009`](https://github.com/PPLEThai/pple-today/commit/196e0098ac1b238fd54e6168e9f43d44ee830a56) Thanks [@ChanatpakornS](https://github.com/ChanatpakornS)! - [[PPLE-500] Poll detail page](https://linear.app/snts/issue/PPLE-500/poll-detail-page)

  [[PPLE-530] Poll Detail Section](https://linear.app/snts/issue/PPLE-530/poll-detail-section)

  [[PPLE-499] List Comment](https://linear.app/snts/issue/PPLE-499/list-comment)

  [[PPLE-498] Poll Answer](https://linear.app/snts/issue/PPLE-498/poll-answer)

  [[PPLE-474] [API] Poll Management](https://linear.app/snts/issue/PPLE-474/api-poll-management)

  [[PPLE-346] Poll](https://linear.app/snts/issue/PPLE-346/poll)

- [#243](https://github.com/PPLEThai/pple-today/pull/243) [`f043ad3`](https://github.com/PPLEThai/pple-today/commit/f043ad3130ee43fc37f9e8e69fa9f4c74b429472) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-525] CMS Login and redirect](https://linear.app/snts/issue/PPLE-525/cms-login-and-redirect)

### Patch Changes

- [#246](https://github.com/PPLEThai/pple-today/pull/246) [`9627ab7`](https://github.com/PPLEThai/pple-today/commit/9627ab7ac1ed95a5a0391e8e9b62f24bb32742e7) Thanks [@ChanatpakornS](https://github.com/ChanatpakornS)! - [[PPLE-495] Create poll](https://linear.app/snts/issue/PPLE-495/create-poll)

- [#238](https://github.com/PPLEThai/pple-today/pull/238) [`c5a87d2`](https://github.com/PPLEThai/pple-today/commit/c5a87d28ee99aff84801713870077417c771a2fc) Thanks [@ChanatpakornS](https://github.com/ChanatpakornS)! - [[PPLE-496] List Poll](https://linear.app/snts/issue/PPLE-496/list-poll)

- [#249](https://github.com/PPLEThai/pple-today/pull/249) [`744e3c7`](https://github.com/PPLEThai/pple-today/commit/744e3c79edd74b2bf22cd82645acf23954aad2ad) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-529] Fix user not synced between tabs](https://linear.app/snts/issue/PPLE-529/fix-user-not-synced-between-tabs)

- [#257](https://github.com/PPLEThai/pple-today/pull/257) [`df75a8c`](https://github.com/PPLEThai/pple-today/commit/df75a8c477e97287fbc75c8503240f8bac3d9c57) Thanks [@miello](https://github.com/miello)! - [[PPLE-543] [CI/CD] Wrong backoffice docker configuration](https://linear.app/snts/issue/PPLE-543/cicd-wrong-backoffice-docker-configuration)

- [#252](https://github.com/PPLEThai/pple-today/pull/252) [`e59f7e1`](https://github.com/PPLEThai/pple-today/commit/e59f7e122abb93e37578b96e0a314fef69ba4557) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-531] CMS called API infinitely if failed to get auth me](https://linear.app/snts/issue/PPLE-531/cms-called-api-infinitely-if-failed-to-get-auth-me)

- [#247](https://github.com/PPLEThai/pple-today/pull/247) [`530f436`](https://github.com/PPLEThai/pple-today/commit/530f436f07f364daa2100916e7db5b280d3f2339) Thanks [@ChanatpakornS](https://github.com/ChanatpakornS)! - [[PPLE-497] Edit Poll](https://linear.app/snts/issue/PPLE-497/edit-page)

- [#253](https://github.com/PPLEThai/pple-today/pull/253) [`f15f14d`](https://github.com/PPLEThai/pple-today/commit/f15f14d7a8b945d8b0fda78930a3ac9fd4da7fcb) Thanks [@rootEnginear](https://github.com/rootEnginear)! - [[PPLE-524] Housekeeping](https://linear.app/snts/issue/PPLE-524/housekeeping)

- Updated dependencies [[`f362c80`](https://github.com/PPLEThai/pple-today/commit/f362c80e511e3822b986520d9e7ccbbb95da648f), [`9627ab7`](https://github.com/PPLEThai/pple-today/commit/9627ab7ac1ed95a5a0391e8e9b62f24bb32742e7), [`05ec8b0`](https://github.com/PPLEThai/pple-today/commit/05ec8b0450fa45ffac991e19ab9be0079d96a4d4), [`c5a87d2`](https://github.com/PPLEThai/pple-today/commit/c5a87d28ee99aff84801713870077417c771a2fc)]:
  - @pple-today/web-ui@0.3.0

## 0.5.1

### Patch Changes

- [#228](https://github.com/PPLEThai/pple-today/pull/228) [`379b22d`](https://github.com/PPLEThai/pple-today/commit/379b22d1d1ce57828773a1a3de43a9bac0eec883) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-501] list election](chayaponarpayatam2004/pple-501-list-election)

## 0.5.0

### Minor Changes

- [#167](https://github.com/PPLEThai/pple-today/pull/167) [`92bab92`](https://github.com/PPLEThai/pple-today/commit/92bab92ad41fde1000e9248cfb4f34492f9f2c2d) Thanks [@rootEnginear](https://github.com/rootEnginear)! - [PPLE-342] Feed Announcement CMS Page

### Patch Changes

- [#223](https://github.com/PPLEThai/pple-today/pull/223) [`c8cc567`](https://github.com/PPLEThai/pple-today/commit/c8cc5674c7d9cf3caa8edc0ddf180278a4b9c218) Thanks [@Anon-136](https://github.com/Anon-136)! - [BREAKING [PPLE-330] Fix performance issue on RN new arch](https://linear.app/snts/issue/PPLE-330/fix-performance-issue-on-rn-new-arch)

- Updated dependencies [[`c8cc567`](https://github.com/PPLEThai/pple-today/commit/c8cc5674c7d9cf3caa8edc0ddf180278a4b9c218)]:
  - @pple-today/web-ui@0.2.1
  - @pple-today/api-client@0.3.2

## 0.4.0

### Minor Changes

- [#169](https://github.com/PPLEThai/pple-today/pull/169) [`25c65f4`](https://github.com/PPLEThai/pple-today/commit/25c65f4eb141504ec941a4e425164ded77fa5dbd) Thanks [@rootEnginear](https://github.com/rootEnginear)! - [PPLE-340] [CMS/FE] Feed/Topic Page

### Patch Changes

- Updated dependencies [[`25c65f4`](https://github.com/PPLEThai/pple-today/commit/25c65f4eb141504ec941a4e425164ded77fa5dbd)]:
  - @pple-today/web-ui@0.2.0

## 0.3.1

### Patch Changes

- Updated dependencies [[`1053854`](https://github.com/PPLEThai/pple-today/commit/10538541f07642d2b53067b35bf21907245f63e2)]:
  - @pple-today/web-ui@0.1.1

## 0.3.0

### Minor Changes

- [#101](https://github.com/PPLEThai/pple-today/pull/101) [`572e86c`](https://github.com/PPLEThai/pple-today/commit/572e86c9af4a114c9c676ddec46a27d9b3f33662) Thanks [@miello](https://github.com/miello)! - [[PPLE-307] [CMS] Design Components](https://linear.app/snts/issue/PPLE-307/cms-design-components)

- [#155](https://github.com/PPLEThai/pple-today/pull/155) [`6bc1485`](https://github.com/PPLEThai/pple-today/commit/6bc1485393488c3e84dd4b689b8cbe1ac32bd785) Thanks [@rootEnginear](https://github.com/rootEnginear)! - [PPLE-341] [CMS/FE] Feed/Hashtag Page
  [PPLE-395] [CMS/FE] Integrate Admin Auth

- [#162](https://github.com/PPLEThai/pple-today/pull/162) [`d32d324`](https://github.com/PPLEThai/pple-today/commit/d32d324e2592174922635bb6e67f5cca32f8eeff) Thanks [@miello](https://github.com/miello)! - [[PPLE-408] [API] CMS api revamp](https://linear.app/snts/issue/PPLE-408/api-cms-api-revamp)

### Patch Changes

- Updated dependencies [[`572e86c`](https://github.com/PPLEThai/pple-today/commit/572e86c9af4a114c9c676ddec46a27d9b3f33662)]:
  - @pple-today/web-ui@0.1.0

## 0.2.2

### Patch Changes

- [#96](https://github.com/PPLEThai/pple-today/pull/96) [`ca5323e`](https://github.com/PPLEThai/pple-today/commit/ca5323e773cf34cebb357972cd25a479f1c960a3) Thanks [@miello](https://github.com/miello)! - [[PPLE-358] [API] Allows type-only import from API](https://linear.app/snts/issue/PPLE-358/api-allows-type-only-import-from-api)

- Updated dependencies [[`8ec7aeb`](https://github.com/PPLEThai/pple-today/commit/8ec7aeb678d9db9b56c15d28ec7330b59bba53a3), [`a277f86`](https://github.com/PPLEThai/pple-today/commit/a277f86ffefc0d8da80b26b116337864f452b32c), [`63d3100`](https://github.com/PPLEThai/pple-today/commit/63d31001c929e6f0a471077411593b5527fa1163), [`ca5323e`](https://github.com/PPLEThai/pple-today/commit/ca5323e773cf34cebb357972cd25a479f1c960a3)]:
  - @pple-today/api-client@0.3.2

## 0.2.1

### Patch Changes

- Updated dependencies [[`fdfb5ff`](https://github.com/PPLEThai/pple-today/commit/fdfb5ffea6c4bf1e10c18e0698250f7d3f68fefe)]:
  - @pple-today/api-client@0.3.1

## 0.2.0

### Minor Changes

- [#59](https://github.com/PPLEThai/pple-today/pull/59) [`276fab6`](https://github.com/PPLEThai/pple-today/commit/276fab60bad09b0cfc436d97757f53427a4304aa) Thanks [@miello](https://github.com/miello)! - [[PPLE-177] [API] FB Webhook endpoint and subscription](https://linear.app/snts/issue/PPLE-177/api-fb-webhook-endpoint-and-subscription)

- [#61](https://github.com/PPLEThai/pple-today/pull/61) [`a6d0d71`](https://github.com/PPLEThai/pple-today/commit/a6d0d7138821d613911af5f76bb8fc591903dc7a) Thanks [@miello](https://github.com/miello)! - [[PPLE-269] [API] File transaction and rollback mechanism](https://linear.app/snts/issue/PPLE-269/api-file-transaction-and-rollback-mechanism)

### Patch Changes

- [#71](https://github.com/PPLEThai/pple-today/pull/71) [`27e34fd`](https://github.com/PPLEThai/pple-today/commit/27e34fdc4cfa9cea948f4e5196a9b7ea8a583a7f) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-103] User Profile Setting](https://linear.app/snts/issue/PPLE-103/user-profile-setting)

- Updated dependencies [[`27e34fd`](https://github.com/PPLEThai/pple-today/commit/27e34fdc4cfa9cea948f4e5196a9b7ea8a583a7f), [`30e3c62`](https://github.com/PPLEThai/pple-today/commit/30e3c62ae4e662c850eab10f0c65f9ba85a63c49)]:
  - @pple-today/api-client@0.3.0

## 0.1.0

### Minor Changes

- [#23](https://github.com/PPLEThai/pple-today/pull/23) [`6aa1350`](https://github.com/PPLEThai/pple-today/commit/6aa1350e143c8a17635d646cc528a06d9dafcd59) Thanks [@miello](https://github.com/miello)! - [PPLE-174] Implement CI/CD workflow for PPLE Today backoffice and API

- [#28](https://github.com/PPLEThai/pple-today/pull/28) [`2f36ecb`](https://github.com/PPLEThai/pple-today/commit/2f36ecbfb1b04b3c345da13e482134991f356763) Thanks [@miello](https://github.com/miello)! - [PPLE-179] Implement GCP storage file upload
  [PPLE-178] FB link page endpoint

- [#43](https://github.com/PPLEThai/pple-today/pull/43) [`b99f985`](https://github.com/PPLEThai/pple-today/commit/b99f985c63bc031ddd07f90f7c5ff43f68ec4580) Thanks [@miello](https://github.com/miello)! - [PPLE-243] [API] File Management

- [#21](https://github.com/PPLEThai/pple-today/pull/21) [`3785323`](https://github.com/PPLEThai/pple-today/commit/378532394f5201053c1ab4e23eb178a9b9f0de0c) Thanks [@miello](https://github.com/miello)! - [PPLE-169] Restructure backend convention to use class

### Patch Changes

- [#25](https://github.com/PPLEThai/pple-today/pull/25) [`e5bc340`](https://github.com/PPLEThai/pple-today/commit/e5bc340d4e5f7226c36919c9dbce1bbd55b5cc72) Thanks [@miello](https://github.com/miello)! - [PPLE-174] Implement CI/CD workflow for PPLE Today backoffice and API

- Updated dependencies [[`c4b77b4`](https://github.com/PPLEThai/pple-today/commit/c4b77b46708723d0a88a8551f0e1b794eb813c56), [`c1db24b`](https://github.com/PPLEThai/pple-today/commit/c1db24be93cd2b3f59728268380d919b9fa276d0), [`2f36ecb`](https://github.com/PPLEThai/pple-today/commit/2f36ecbfb1b04b3c345da13e482134991f356763), [`5b45391`](https://github.com/PPLEThai/pple-today/commit/5b45391ed4ff646d2916fd6aea67a0656df37ccf)]:
  - @pple-today/api-client@0.2.0
