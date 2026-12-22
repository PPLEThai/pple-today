# @pple-today/api-common

## 1.14.1

### Patch Changes

- [#622](https://github.com/PPLEThai/pple-today/pull/622) [`4e180c4`](https://github.com/PPLEThai/pple-today/commit/4e180c42b5e8217e62867a644030621120779e18) Thanks [@PanJ](https://github.com/PanJ)! - Keep Facebook access tokens and OAuth codes out of the server logs, and report expired Facebook tokens and missing page permissions or roles with their own error codes instead of a generic Facebook API error.

## 1.14.0

### Minor Changes

- [#595](https://github.com/PPLEThai/pple-today/pull/595) [`2ecc5de`](https://github.com/PPLEThai/pple-today/commit/2ecc5de02f4b9c65146364fa5d3f3b71f0d19a15) Thanks [@PanJ](https://github.com/PanJ)! - Let the platform connect an ADMIN-source mini-app to a pple-platform Bridge. New `/platform/admin-mini-apps` routes list the ADMIN apps and connect or disconnect one (`POST`/`DELETE /platform/admin-mini-apps/:id/bridge`). Connecting records the Bridge slug on the mini-app (`MiniApp.platformBridgeSlug`) and issues a platform-held, audience-bound, metered notification key; while connected, every Notification Response is delivered through the platform relay under that slug instead of the app's own callback URL. Disconnecting clears the slug and deactivates that key, leaving the app's ADMIN keys, App Users and callback settings untouched.

### Patch Changes

- Updated dependencies [[`2ecc5de`](https://github.com/PPLEThai/pple-today/commit/2ecc5de02f4b9c65146364fa5d3f3b71f0d19a15)]:
  - @pple-today/database@1.14.0

## 1.13.0

### Minor Changes

- [#582](https://github.com/PPLEThai/pple-today/pull/582) [`5178709`](https://github.com/PPLEThai/pple-today/commit/5178709a68829320d865b6291f76a43e426fad59) Thanks [@PanJ](https://github.com/PanJ)! - A mini-app can hold one canonical Link Name, plus replaced names that keep redirecting. The redirect host resolves a Link Name the same way it resolves the slug. `MiniApp.slug` is unchanged, so stored notification links and the platform relay URL stay on the slug.

### Patch Changes

- Updated dependencies [[`5178709`](https://github.com/PPLEThai/pple-today/commit/5178709a68829320d865b6291f76a43e426fad59)]:
  - @pple-today/database@1.13.0

## 1.12.1

### Patch Changes

- [#571](https://github.com/PPLEThai/pple-today/pull/571) [`6994071`](https://github.com/PPLEThai/pple-today/commit/6994071c61091f4c33de03a68ae043ce5463230a) Thanks [@PanJ](https://github.com/PanJ)! - Admin Facebook pages: fix the broken profile image of the user who linked a page, and show that user's name in the page list.

## 1.12.0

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

## 1.11.3

### Patch Changes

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

## 1.11.2

### Patch Changes

- Updated dependencies [[`25d8822`](https://github.com/PPLEThai/pple-today/commit/25d88229e457edc502713df2dcd0ec599147e1cf)]:
  - @pple-today/database@1.10.2

## 1.11.1

### Patch Changes

- Updated dependencies [[`67347d3`](https://github.com/PPLEThai/pple-today/commit/67347d3eb4444324121d6e717b3f71f61abd20ae)]:
  - @pple-today/database@1.10.1

## 1.11.0

### Minor Changes

- [#462](https://github.com/PPLEThai/pple-today/pull/462) [`063a932`](https://github.com/PPLEThai/pple-today/commit/063a9329e0f487a8514dcacdd4569f2a62e96c69) Thanks [@PanJ](https://github.com/PanJ)! - Let an app-bound `NotificationApiKey` name its recipients on `POST /external/notifications`.

  `audience` is now **required** on that route, and is either `{ "kind": "all" }` (today's behaviour) or `{ "kind": "direct", "recipients": [{ "sub": "…" } | { "phone": "…" }] }`. A named list is filtered by the same `App Users ∩ current tier audience` intersection that resolves a broadcast, so naming narrows a send and can never widen one. A body with no `audience` is a refusal — never a broadcast and never a no-op.

  Recipients name exactly one of `sub` or `phone` (neither or both is a 400 `NOTIFICATION_INVALID_RECIPIENTS`), at most 200 per call (over the cap is a 400, never a truncation). Phones are canonicalised to E.164 with Thailand as the default region, and entries resolving to the same person collapse to one delivery. A direct send answers with one result per named recipient, each `delivered` or `not_reachable` — a single collapsed status covering every reason someone cannot be reached, which does not distinguish between them and is resolved through the app's own `MiniAppUser` rows so it cannot become a directory lookup. It reports no `recipientCount`, since a count of distinct people reached would disclose whether two entries named the same person.

  **Breaking for callers of `POST /external/notifications`:** a send with no `audience` is refused from day one. Notification traffic was zero when this shipped (confirmed 2026-08-14), so there is no lenient window and no versioned route. Note the refusal is a **422 `VALIDATION_ERROR`** for a body the schema rejects outright (no `audience`, unknown `kind`, `direct` with no `recipients`), matching how every other route in this API answers a malformed body — and a **400 `NOTIFICATION_INVALID_RECIPIENTS`** for a recipient list the handler refuses. Issue #461 asked for 400 throughout; clients branching on status should be written against this split, or say so and the schema can be loosened to route everything through the 400.

  **The notification quota changes denomination, from calls to deliveries.** A send now debits the reach it _requests_: one unit per named recipient (delivered or not), or the audience size for a broadcast — so a broadcast to 4,000 App Users costs 4,000 where it used to cost one. The budget is checked up front against the whole call, so insufficient quota is a 429 with nothing delivered; an optional `idempotencyKey` makes retrying a timed-out call safe, and reusing one with a different number of recipients is a 409. The number behind `GET /platform/mini-apps/:id/notification-usage` (the Console Usage tile) changes meaning to match, and pple-platform's Resource Limit defaults and approved LimitRequests need restating against the new denomination.

  Every call on this path now writes one audit row recording the app, timestamp, named count, delivered count and match ratio — and no recipient identities — including for unmetered central-team keys, which are recorded but never held to a budget.

### Patch Changes

- Updated dependencies [[`063a932`](https://github.com/PPLEThai/pple-today/commit/063a9329e0f487a8514dcacdd4569f2a62e96c69)]:
  - @pple-today/database@1.10.0

## 1.10.2

### Patch Changes

- [#459](https://github.com/PPLEThai/pple-today/pull/459) [`cbc49d5`](https://github.com/PPLEThai/pple-today/commit/cbc49d57135c6ef5e12b5c6473c390b862918660) Thanks [@PanJ](https://github.com/PanJ)! - Show an MP's AD public role (e.g. สส. นนทบุรี เขต 1) on profiles and recommendation cards, synced from SSO introspect into `User.responsibleArea`. `/profile/recommend` omits onboarding address so shipped clients stop showing `สส. {province}` without an app release.

## 1.10.1

### Patch Changes

- [#451](https://github.com/PPLEThai/pple-today/pull/451) [`2aedc8d`](https://github.com/PPLEThai/pple-today/commit/2aedc8d1756b33dee915abd82d4515ff2d63bbd5) Thanks [@PanJ](https://github.com/PanJ)! - Ask, rather than refuse, when a mini-app link falls outside your บทบาท

  - Opening a published mini app whose role list does not cover your active role used to dead-end on "เกิดข้อผิดพลาดในการยืนยันตัวตน" and a not-found screen. The role list is a _listing_ filter — it decides whose app grid shows the app — and every mini app authorises its own routes anyway, so this is now a question: `กำลังเข้าสู่แอปฯ "{ชื่อแอป}"`, with ยกเลิก and เข้าใช้งาน.
  - A user with more than one eligible role is offered the บทบาท dropdown in the same prompt, preselected on a role the app is actually listed for, and switching happens before the app opens.
  - The token exchange gained `MINI_APP_ROLE_NOT_ELIGIBLE` (403, carrying the app's name and roles) for exactly this case, and an `acknowledgeRoleMismatch` flag the client sets only after the user confirms. It waives the Live role check and nothing else — Draft and Beta apps still admit only their builders and invited testers, an anonymous caller is still turned away, and the mini app's own auth guard is untouched.

## 1.10.0

### Minor Changes

- [#444](https://github.com/PPLEThai/pple-today/pull/444) [`4b18bdd`](https://github.com/PPLEThai/pple-today/commit/4b18bdd22fe78b0fdc3217bac7d9b920ddbf3957) Thanks [@PanJ](https://github.com/PanJ)! - Name the sending app in the notification centre, and offer a way into it. Each list card now carries the app's name as a sub-text above the title — the way the Android tray carries it — because the icon alone identifies an app only to someone who already recognises it; a notification of PPLE Today's own keeps "แจ้งเตือนทั่วไป" there. The app's own artwork is framed as a rounded square in the list rather than a circle, which cropped the corners of an icon drawn to be square; the platform bell and the no-icon app mark stay circular. Timestamps under a week old are now counted rather than dated — "เมื่อสักครู่", "5 นาทีที่แล้ว", "4 วันที่แล้ว" — since a recent notification is one the reader may not have seen yet. On the detail screen, a notification that names no destination of its own now offers "ไปยังแอป {name}" in place of the action button, since the app that sent it is the one place its message can be acted on; one of PPLE Today's own still gets no button. `NotificationSenderApp` gains the app's `slug`, which is what that button routes on — a name cannot be turned back into a mini-app route. See `docs/app-bound-notifications.md`.

## 1.9.0

### Minor Changes

- [#441](https://github.com/PPLEThai/pple-today/pull/441) [`6bdc3e4`](https://github.com/PPLEThai/pple-today/commit/6bdc3e46e4f27f8771080b950217e305fc1ee1e0) Thanks [@PanJ](https://github.com/PanJ)! - Provision per-app notification keys from the backoffice mini-app section (pple-platform #165). Admin key creation now accepts an optional `miniAppId`, and the key list can be filtered by app and returns each key's binding, so a key minted here is bound to its app and its sends are attributed to it. Each mini-app row gains a "Notification keys" action opening a dialog that lists the app's keys (name, active, created) and offers create (bound to this app), rotate, and deactivate — with the plaintext key shown exactly once on create and rotate behind a copy control and a "you won't see this again" warning. Apps whose icon FCM cannot fetch (null or a base64 `data:` URI) are flagged on the row and in the dialog as name-only in push. Legacy unbound keys are unaffected and stay manageable. See `docs/app-bound-notifications.md`.

## 1.8.0

### Minor Changes

- [#437](https://github.com/PPLEThai/pple-today/pull/437) [`bc5cf99`](https://github.com/PPLEThai/pple-today/commit/bc5cf99156c11732d32fb7b935d7828b89fb85e2) Thanks [@PanJ](https://github.com/PanJ)! - Bind each notification to the app that sent it, so the app's name and icon reach both the notification centre and the OS tray (pple-platform #163). `NotificationApiKey.miniAppId` no longer means two things at once: binding is attribution, and whether a key is _confined_ to the audience-bound path is derived from `MiniApp.source` — Builder Apps (`PLATFORM`) still cannot name their own recipients and are still metered, while central-team apps (`ADMIN`) may use either send path and are not metered. `Notification.miniAppId` records the sender as a foreign key, so a rename or new icon re-labels that app's whole history. The push payload is now chosen per token: iOS gains `aps.alert.subtitle` and an `fcm_options.image` app icon with no app release, and Android attributed sends to tokens that registered `supportsAppBranding` go data-only, behind the `ANDROID_BRANDED_PUSH_DISABLED` kill switch. Token registration gains `platform` and `supportsAppBranding`; the history and detail responses gain an optional `app`. Beta invites stay platform-branded. No backfill — existing rows and tokens keep today's behaviour. See `docs/app-bound-notifications.md`.

### Patch Changes

- Updated dependencies [[`bc5cf99`](https://github.com/PPLEThai/pple-today/commit/bc5cf99156c11732d32fb7b935d7828b89fb85e2)]:
  - @pple-today/database@1.9.0

## 1.7.0

### Minor Changes

- [#435](https://github.com/PPLEThai/pple-today/pull/435) [`1ce490d`](https://github.com/PPLEThai/pple-today/commit/1ce490d8c3d7617cde68f50e7549dc31ad6a8949) Thanks [@PanJ](https://github.com/PanJ)! - Add the today-v2-side dependencies the platform's edge membership door needs (pple-platform #134): register the `/.pple/auth/callback` redirect URI on each Builder App's OIDC client; expose a Beta-invitee membership read (`GET /platform/mini-apps/:id/beta-membership/:userSub`); add an `unlisted` Live visibility state (listed to no one, reachable by link) with the listing/access eligibility split; and list Draft/Beta apps for Collaborators as well as the Owner (`collaboratorSubs`, synced via `PUT /platform/mini-apps/:id/collaborators`). Launch-token delivery is confirmed as server-visible query parameters — zero SDK change. See `docs/platform-web-door-dependencies.md`.

### Patch Changes

- Updated dependencies [[`1ce490d`](https://github.com/PPLEThai/pple-today/commit/1ce490d8c3d7617cde68f50e7549dc31ad6a8949)]:
  - @pple-today/database@1.8.0

## 1.6.1

### Patch Changes

- Updated dependencies [[`57cd7c7`](https://github.com/PPLEThai/pple-today/commit/57cd7c72a8897ae1831d87f446bc6629b37fbfd3)]:
  - @pple-today/database@1.7.0

## 1.6.0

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

- [#420](https://github.com/PPLEThai/pple-today/pull/420) [`2d33915`](https://github.com/PPLEThai/pple-today/commit/2d33915790a69c38c52ebd46c88b3629046ca703) Thanks [@PanJ](https://github.com/PanJ)! - Full-phone identity lookup for Collaborators

  - `POST /platform/users/lookup` resolves a complete mobile number to `{ sub, name }` behind the platform service token, so the Provisioner can ask an Owner to confirm a masked name before granting Collaborator access. Exact match only — incomplete or malformed numbers are reported as not-found and never searched as prefixes.
  - `isThaiMobileE164` is extracted into `@pple-today/api-common` and shared with Beta invite phone validation, so "whole Thai mobile after normalisation" is one check rather than two copies of the same regex.

### Patch Changes

- [#425](https://github.com/PPLEThai/pple-today/pull/425) [`f8efa12`](https://github.com/PPLEThai/pple-today/commit/f8efa127fcb1695f162723f71dc6c8d9fcb5db35) Thanks [@PanJ](https://github.com/PanJ)! - Allow Builder Apps to self-deep-link notifications via optional `linkPath` on the audience-bound send route. Path-only values are joined to the sending app's redirect entry; absolute URLs and cross-app destinations are rejected with `NOTIFICATION_INVALID_LINK_PATH`.

- Updated dependencies [[`54f98b6`](https://github.com/PPLEThai/pple-today/commit/54f98b6c604e450f638b7d991e794f57bf1a353a), [`c9b2a51`](https://github.com/PPLEThai/pple-today/commit/c9b2a51ad180be1a857f40c8ad8290db7d073507), [`e2da97d`](https://github.com/PPLEThai/pple-today/commit/e2da97d3b7f7b5ead26c7734a555fc7ba97359ca)]:
  - @pple-today/database@1.6.0

## 1.5.0

### Minor Changes

- [#412](https://github.com/PPLEThai/pple-today/pull/412) [`9172ee6`](https://github.com/PPLEThai/pple-today/commit/9172ee6c144d7113fd9606bf8b357479b2d68512) Thanks [@PanJ](https://github.com/PanJ)! - Tier-aware mini app listing for Builder Apps

  - `MiniApp` gains `tier` (DRAFT/BETA/LIVE), `source` (ADMIN/PLATFORM), and `ownerSub`. Existing rows default to LIVE/ADMIN with no owner, so they stay visible under the current role rules exactly as before.
  - The mini app listing (`GET /mini-app`) is now tier-aware per requesting user: LIVE keeps its role-based visibility, while DRAFT and BETA apps are visible only to their owner (accepted BETA invitees come later). A Builder sees their own Draft in their normal list and nobody else does.
  - The listing response now includes `tier` so the client can badge non-LIVE apps.

### Patch Changes

- Updated dependencies [[`9172ee6`](https://github.com/PPLEThai/pple-today/commit/9172ee6c144d7113fd9606bf8b357479b2d68512)]:
  - @pple-today/database@1.5.0

## 1.4.1

### Patch Changes

- [#406](https://github.com/PPLEThai/pple-today/pull/406) [`2eb8ced`](https://github.com/PPLEThai/pple-today/commit/2eb8ced8a487df125ec175e0d5f03ef0b35e891c) Thanks [@PanJ](https://github.com/PanJ)! - Zitadel app management and API-driven role options in Today Admin

  - Manage Zitadel OIDC apps from the Mini App page: list, edit (name, redirect URIs, dev mode), and delete via the Zitadel Management API (`GET`/`PATCH`/`DELETE /admin/mini-app/zitadel-app`)
  - Mini app role options now come from `GET /admin/mini-app/roles`: the main AD role labels merged with extra roles fetched from `AD_ROLE_OPTIONS_URL` (defaults to the PPLE SSO extra-roles endpoint) using the admin's bearer token

## 1.4.0

### Minor Changes

- [#404](https://github.com/PPLEThai/pple-today/pull/404) [`fcfdcec`](https://github.com/PPLEThai/pple-today/commit/fcfdcec4f102c8fe8555d6117c50f1caf5c89a3a) Thanks [@PanJ](https://github.com/PanJ)! - Manage mini apps in one place from Today Admin

  - New Mini App management page in the backoffice (`/mini-app`): create/edit/delete mini apps with icon upload (client-side resize to 256px PNG, hosted as public URL instead of base64 in the database)
  - Optionally auto-create the OIDC app in Zitadel via the Management API (with Login V2 base URI), or create a Zitadel app only for standalone webapps (`POST /admin/mini-app/zitadel-app`)
  - New `requiresAuth` flag on mini apps: public (no-auth) mini apps fall back to `DEFAULT_MINI_APP_CLIENT_ID` and open directly in the mobile app without token exchange, so logged-out users can use them
  - Migration script `migrate:mini-app-icons` (dry-run by default) converts existing base64 icons to hosted URLs

### Patch Changes

- Updated dependencies [[`fcfdcec`](https://github.com/PPLEThai/pple-today/commit/fcfdcec4f102c8fe8555d6117c50f1caf5c89a3a)]:
  - @pple-today/database@1.4.0

## 1.3.6

### Patch Changes

- [#387](https://github.com/PPLEThai/pple-today/pull/387) [`3ae4afd`](https://github.com/PPLEThai/pple-today/commit/3ae4afd12312ee50488388ffd2b02ca7f4083166) Thanks [@PanJ](https://github.com/PanJ)! - add more paths support in in-app navigation

- [#387](https://github.com/PPLEThai/pple-today/pull/387) [`b50520b`](https://github.com/PPLEThai/pple-today/commit/b50520b773dc826981a1d85ec629ed01f3a6d1a1) Thanks [@PanJ](https://github.com/PanJ)! - add bypassNotificationCenter parameter

- Updated dependencies [[`3ae4afd`](https://github.com/PPLEThai/pple-today/commit/3ae4afd12312ee50488388ffd2b02ca7f4083166), [`b50520b`](https://github.com/PPLEThai/pple-today/commit/b50520b773dc826981a1d85ec629ed01f3a6d1a1)]:
  - @pple-today/database@1.3.2

## 1.3.5

### Patch Changes

- [#369](https://github.com/PPLEThai/pple-today/pull/369) [`8f8b4d6`](https://github.com/PPLEThai/pple-today/commit/8f8b4d6f5de1b388dd3b6d6bc9a725da4bd88d3b) Thanks [@miello](https://github.com/miello)! - [[PPLE-658] [API] Remove set user id header from application endpoint](https://linear.app/snts/issue/PPLE-658/api-remove-set-user-id-header-from-application-endpoint)
  [[PPLE-657] [API] Remove stack trace from unnecessary logging](https://linear.app/snts/issue/PPLE-657/api-remove-stack-trace-from-unnecessary-logging)

- [#367](https://github.com/PPLEThai/pple-today/pull/367) [`8e02350`](https://github.com/PPLEThai/pple-today/commit/8e023504e087db778097d148266d5a2b2f6a1632) Thanks [@miello](https://github.com/miello)! - [[PPLE-656] [API] Remove request body and response from logging body](https://linear.app/snts/issue/PPLE-656/api-remove-request-body-and-response-from-logging-body)

## 1.3.4

### Patch Changes

- [#360](https://github.com/PPLEThai/pple-today/pull/360) [`c2f124b`](https://github.com/PPLEThai/pple-today/commit/c2f124b5f50ac8cf666144bd6800fd279395df5c) Thanks [@miello](https://github.com/miello)! - [[PPLE-649] [Facebook] Lean webhook handler to use only information from webhook](https://linear.app/snts/issue/PPLE-649/facebook-lean-webhook-handler-to-use-only-information-from-webhook)

## 1.3.3

### Patch Changes

- [#352](https://github.com/PPLEThai/pple-today/pull/352) [`28e00f6`](https://github.com/PPLEThai/pple-today/commit/28e00f62499d2f6d4a955f1a4a31762353220be4) Thanks [@miello](https://github.com/miello)! - [[PPLE-645] [GCP] Always include project id when initialized sdk client](https://linear.app/snts/issue/PPLE-645/gcp-always-include-project-id-when-initialized-sdk-client)

## 1.3.2

### Patch Changes

- [#350](https://github.com/PPLEThai/pple-today/pull/350) [`789ad3b`](https://github.com/PPLEThai/pple-today/commit/789ad3bcbe23cc2e484c361789ae36f988f19a6c) Thanks [@miello](https://github.com/miello)! - [[PPLE-644] [GCP] Utilize ADC if credentials not provided](https://linear.app/snts/issue/PPLE-644/gcp-utilize-adc-if-credentials-not-provided)

## 1.3.1

### Patch Changes

- Updated dependencies [[`6fea193`](https://github.com/PPLEThai/pple-today/commit/6fea193ea9cf1cc6148aed91c7bb44ab6959ce34)]:
  - @pple-today/database@1.3.1

## 1.3.0

### Minor Changes

- [#340](https://github.com/PPLEThai/pple-today/pull/340) [`76c2b0f`](https://github.com/PPLEThai/pple-today/commit/76c2b0f88a67cccb2417fc37096d8f89bf9fff68) Thanks [@miello](https://github.com/miello)! - [[PPLE-630] Filter mini-app visibility according to pre-config roles](https://linear.app/snts/issue/PPLE-630/filter-mini-app-visibility-according-to-pre-config-roles)

### Patch Changes

- Updated dependencies [[`76c2b0f`](https://github.com/PPLEThai/pple-today/commit/76c2b0f88a67cccb2417fc37096d8f89bf9fff68)]:
  - @pple-today/database@1.3.0

## 1.2.0

### Minor Changes

- [#328](https://github.com/PPLEThai/pple-today/pull/328) [`b47b9c2`](https://github.com/PPLEThai/pple-today/commit/b47b9c2cb13966db513b5b2ff9b428020fdb7d2f) Thanks [@miello](https://github.com/miello)! - [[PPLE-604] Cache activity API](https://linear.app/snts/issue/PPLE-604/cache-activity-api)

- [#330](https://github.com/PPLEThai/pple-today/pull/330) [`6fc608b`](https://github.com/PPLEThai/pple-today/commit/6fc608b05bc8cbefd257c705da8d0898d584b8a7) Thanks [@miello](https://github.com/miello)! - [[PPLE-615] Cannot in-app navigate from banner using just id from feed item](https://linear.app/snts/issue/PPLE-615/cannot-in-app-navigate-from-banner-using-just-id-from-feed-item)

### Patch Changes

- [#332](https://github.com/PPLEThai/pple-today/pull/332) [`2e5d849`](https://github.com/PPLEThai/pple-today/commit/2e5d849c05be0fc6983c2755d1c8174ae9931ae1) Thanks [@miello](https://github.com/miello)! - [[PPLE-580] [Election] Create endpoint does not handle case that open voting is behind today or not](https://linear.app/snts/issue/PPLE-580/election-create-endpoint-does-not-handle-case-that-open-voting-is)
  [[PPLE-579] [Election] Could not reload election key if key got rollback](https://linear.app/snts/issue/PPLE-579/election-could-not-reload-election-key-if-key-got-rollback)

- [#327](https://github.com/PPLEThai/pple-today/pull/327) [`4f6cfa6`](https://github.com/PPLEThai/pple-today/commit/4f6cfa698447183d62f1f5ae50de3a1830e41fc8) Thanks [@miello](https://github.com/miello)! - [[PPLE-610] Add fallback background image for topic](https://linear.app/snts/issue/PPLE-610/add-fallback-background-image-for-topic)
  [[PPLE-609] Change Breadcrumb title to English](https://linear.app/snts/issue/PPLE-609/change-breadcrumb-title-to-english)
  [[PPLE-608] Change Navbar menu to Thai](https://linear.app/snts/issue/PPLE-608/change-navbar-menu-to-thai)
  [[PPLE-597] Fix announcement title](https://linear.app/snts/issue/PPLE-597/fix-announcement-title)
- Updated dependencies [[`6fc608b`](https://github.com/PPLEThai/pple-today/commit/6fc608b05bc8cbefd257c705da8d0898d584b8a7), [`e46d0e0`](https://github.com/PPLEThai/pple-today/commit/e46d0e02761a44a52adfde7750a1af664fdb21e7)]:
  - @pple-today/database@1.2.0

## 1.1.0

### Minor Changes

- [#306](https://github.com/PPLEThai/pple-today/pull/306) [`42cfabb`](https://github.com/PPLEThai/pple-today/commit/42cfabb8fb50141aca6ee8bbe2beebd168d21812) Thanks [@miello](https://github.com/miello)! - [[PPLE-469] [Mini App] Implement CRUD for mini app management](https://linear.app/snts/issue/PPLE-469/mini-app-implement-crud-for-mini-app-management)

### Patch Changes

- [#308](https://github.com/PPLEThai/pple-today/pull/308) [`63aeb8d`](https://github.com/PPLEThai/pple-today/commit/63aeb8d070d216afd5c49a8d621c4c6b2542fa22) Thanks [@miello](https://github.com/miello)! - [[PPLE-576] Fix error while deleting FB Page Connection](https://linear.app/snts/issue/PPLE-576/fix-error-while-deleting-fb-page-connection)

- [#302](https://github.com/PPLEThai/pple-today/pull/302) [`2c7289f`](https://github.com/PPLEThai/pple-today/commit/2c7289f9c34d787a27e742d746d8d7b905951689) Thanks [@miello](https://github.com/miello)! - [[PPLE-539] Create Election](https://linear.app/snts/issue/PPLE-539/create-election)
  [[PPLE-505] Edit Election](https://linear.app/snts/issue/PPLE-505/edit-election)

- [#308](https://github.com/PPLEThai/pple-today/pull/308) [`6f173f1`](https://github.com/PPLEThai/pple-today/commit/6f173f1e4f71bc86537d57d76b9925612c472d53) Thanks [@miello](https://github.com/miello)! - [[PPLE-586] [API] Fix wrong schema in inspect facebook access token](https://linear.app/snts/issue/PPLE-586/api-fix-wrong-schema-in-inspect-facebook-access-token)

- Updated dependencies [[`2c7289f`](https://github.com/PPLEThai/pple-today/commit/2c7289f9c34d787a27e742d746d8d7b905951689), [`42cfabb`](https://github.com/PPLEThai/pple-today/commit/42cfabb8fb50141aca6ee8bbe2beebd168d21812), [`00aa3c1`](https://github.com/PPLEThai/pple-today/commit/00aa3c1812d4a31a2e8e60acdc2192d6129c8516)]:
  - @pple-today/database@1.1.0

## 1.0.1

### Patch Changes

- [#286](https://github.com/PPLEThai/pple-today/pull/286) [`c9dcf53`](https://github.com/PPLEThai/pple-today/commit/c9dcf5349ff68fc522c176f7ebdef1332770d5c5) Thanks [@miello](https://github.com/miello)! - [[PPLE-570] [API] Optional GCP credentials for API and Ballot Crypto](https://linear.app/snts/issue/PPLE-570/api-optional-gcp-credentials-for-api-and-ballot-crypto)

## 1.0.0

### Major Changes

- [#284](https://github.com/PPLEThai/pple-today/pull/284) [`e014f92`](https://github.com/PPLEThai/pple-today/commit/e014f92bb07792b8b68d5bd3e3a3763f957ae01d) Thanks [@Anon-136](https://github.com/Anon-136)! - Major Bump

### Patch Changes

- Updated dependencies [[`e014f92`](https://github.com/PPLEThai/pple-today/commit/e014f92bb07792b8b68d5bd3e3a3763f957ae01d)]:
  - @pple-today/database@1.0.0

## 0.6.1

### Patch Changes

- Updated dependencies [[`1efec8b`](https://github.com/PPLEThai/pple-today/commit/1efec8b54002fed4ffc10c5ba331ba49d233fa66), [`e6a3b2a`](https://github.com/PPLEThai/pple-today/commit/e6a3b2a9583d4df407edefac13cdd35ea75253be)]:
  - @pple-today/database@0.5.1

## 0.6.0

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

### Patch Changes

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

- Updated dependencies [[`f362c80`](https://github.com/PPLEThai/pple-today/commit/f362c80e511e3822b986520d9e7ccbbb95da648f), [`41d1507`](https://github.com/PPLEThai/pple-today/commit/41d150789fda8f5cc7425c2ab7f0736078455eed), [`05ec8b0`](https://github.com/PPLEThai/pple-today/commit/05ec8b0450fa45ffac991e19ab9be0079d96a4d4), [`df54e72`](https://github.com/PPLEThai/pple-today/commit/df54e729160fbe906f04d13464d631f4127afbc9), [`196e009`](https://github.com/PPLEThai/pple-today/commit/196e0098ac1b238fd54e6168e9f43d44ee830a56), [`25595d5`](https://github.com/PPLEThai/pple-today/commit/25595d590ed436a969b5ef2a6fb280f01bbf95ac), [`786b65e`](https://github.com/PPLEThai/pple-today/commit/786b65efe16624726614170a98f3f4726a775d30), [`f15f14d`](https://github.com/PPLEThai/pple-today/commit/f15f14d7a8b945d8b0fda78930a3ac9fd4da7fcb)]:
  - @pple-today/database@0.5.0

## 0.5.1

### Patch Changes

- [#228](https://github.com/PPLEThai/pple-today/pull/228) [`379b22d`](https://github.com/PPLEThai/pple-today/commit/379b22d1d1ce57828773a1a3de43a9bac0eec883) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-501] list election](chayaponarpayatam2004/pple-501-list-election)

- Updated dependencies [[`4bea3f2`](https://github.com/PPLEThai/pple-today/commit/4bea3f28d0a2279fea443413f1d722f5be1f21c9), [`379b22d`](https://github.com/PPLEThai/pple-today/commit/379b22d1d1ce57828773a1a3de43a9bac0eec883)]:
  - @pple-today/database@0.4.1

## 0.5.0

### Minor Changes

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

- [#209](https://github.com/PPLEThai/pple-today/pull/209) [`c8c8f19`](https://github.com/PPLEThai/pple-today/commit/c8c8f192d2653f2d21a8dfb4e6ba8550143be5bd) Thanks [@ChanatpakornS](https://github.com/ChanatpakornS)! - [[PPLE-224] Poll Card UI](https://linear.app/snts/issue/PPLE-224/poll-card-ui)

  [[PPLE-225] Poll Page UI](https://linear.app/snts/issue/PPLE-225/poll-card-detail-page-ui)

- [#217](https://github.com/PPLEThai/pple-today/pull/217) [`0dd48c1`](https://github.com/PPLEThai/pple-today/commit/0dd48c1750ab905d6131085713b9d8db8149d5a8) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-322] [API] Overall Result Management Endpoint](https://linear.app/snts/issue/PPLE-322/api-overall-result-management-endpoint)

- [#167](https://github.com/PPLEThai/pple-today/pull/167) [`92bab92`](https://github.com/PPLEThai/pple-today/commit/92bab92ad41fde1000e9248cfb4f34492f9f2c2d) Thanks [@rootEnginear](https://github.com/rootEnginear)! - [PPLE-342] Feed Announcement CMS Page

- Updated dependencies [[`3657247`](https://github.com/PPLEThai/pple-today/commit/36572473e5983e723e7cbeca8c7481e9975a7307), [`9b39a50`](https://github.com/PPLEThai/pple-today/commit/9b39a50267b12250e4a0e4a814fae7d4a79c78ee), [`25c486c`](https://github.com/PPLEThai/pple-today/commit/25c486c8128f55fd2c1926412dc3575ffeb60023), [`9c39a59`](https://github.com/PPLEThai/pple-today/commit/9c39a596a6da2a72bfa7d0301dcc9274b2528489), [`56d3b68`](https://github.com/PPLEThai/pple-today/commit/56d3b68dfa6a0cd732ad001c4ab6408fa18bd494), [`75c2bb2`](https://github.com/PPLEThai/pple-today/commit/75c2bb2ac5417c294b7a2d891afe004c40efe660), [`92bab92`](https://github.com/PPLEThai/pple-today/commit/92bab92ad41fde1000e9248cfb4f34492f9f2c2d)]:
  - @pple-today/database@0.4.0

## 0.4.0

### Minor Changes

- [#169](https://github.com/PPLEThai/pple-today/pull/169) [`25c65f4`](https://github.com/PPLEThai/pple-today/commit/25c65f4eb141504ec941a4e425164ded77fa5dbd) Thanks [@rootEnginear](https://github.com/rootEnginear)! - [PPLE-340] [CMS/FE] Feed/Topic Page

### Patch Changes

- Updated dependencies [[`957ea15`](https://github.com/PPLEThai/pple-today/commit/957ea158c1e21c0fdbe96499c2de38d690c00a7a), [`25c65f4`](https://github.com/PPLEThai/pple-today/commit/25c65f4eb141504ec941a4e425164ded77fa5dbd)]:
  - @pple-today/database@0.3.1

## 0.3.1

### Patch Changes

- [#186](https://github.com/PPLEThai/pple-today/pull/186) [`c1832f9`](https://github.com/PPLEThai/pple-today/commit/c1832f9bc9a97765c8771144f7111bed3f27d730) Thanks [@miello](https://github.com/miello)! - [[PPLE-450] [API] Remove file permission from transaction](https://linear.app/snts/issue/PPLE-450/api-remove-file-permission-from-transaction)

## 0.3.0

### Minor Changes

- [#164](https://github.com/PPLEThai/pple-today/pull/164) [`3577cdd`](https://github.com/PPLEThai/pple-today/commit/3577cdd4a12285e69e82b44a5f0269f645da70bf) Thanks [@miello](https://github.com/miello)! - [[PPLE-420] [API] Add hashtag to search module too](https://linear.app/snts/issue/PPLE-420/api-add-hashtag-to-search-module-too)

- [#162](https://github.com/PPLEThai/pple-today/pull/162) [`d32d324`](https://github.com/PPLEThai/pple-today/commit/d32d324e2592174922635bb6e67f5cca32f8eeff) Thanks [@miello](https://github.com/miello)! - [[PPLE-408] [API] CMS api revamp](https://linear.app/snts/issue/PPLE-408/api-cms-api-revamp)

- [#160](https://github.com/PPLEThai/pple-today/pull/160) [`8ca4c1e`](https://github.com/PPLEThai/pple-today/commit/8ca4c1eea46e1e7faf3c27dba0e49825f2fbabf6) Thanks [@miello](https://github.com/miello)! - [[PPLE-374] [API] Filter announcement from feed item](https://linear.app/snts/issue/PPLE-374/api-filter-announcement-from-feed-item)
  [[PPLE-88] Research about global and personalized recommendation system](https://linear.app/snts/issue/PPLE-88/research-about-global-and-personalized-recommendation-system)

### Patch Changes

- [#158](https://github.com/PPLEThai/pple-today/pull/158) [`dc3e388`](https://github.com/PPLEThai/pple-today/commit/dc3e388bbc439dceeadd6e042155ad198687047f) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-403] [API] Setup counting service](https://linear.app/snts/issue/PPLE-403/api-setup-counting-service)

- [#131](https://github.com/PPLEThai/pple-today/pull/131) [`2f0eb4c`](https://github.com/PPLEThai/pple-today/commit/2f0eb4c64cf03b225bd9e088d08338d0e52a7d86) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-319] [API] election candidate management endpoint](https://linear.app/snts/issue/PPLE-319/api-election-candidate-management-endpoint)

- [#163](https://github.com/PPLEThai/pple-today/pull/163) [`b4cb326`](https://github.com/PPLEThai/pple-today/commit/b4cb326c36c4a0d59f9c1ca146a83fbba486f505) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-208] Election Card UI](https://linear.app/snts/issue/PPLE-208/election-card-ui)

- [#153](https://github.com/PPLEThai/pple-today/pull/153) [`638460d`](https://github.com/PPLEThai/pple-today/commit/638460dd1680ef218a2fe7af6721d60b360f2872) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-318] [API] Election Eligible Users Management Endpoint](https://linear.app/snts/issue/PPLE-318/api-election-eligible-users-management-endpoint)

- [#135](https://github.com/PPLEThai/pple-today/pull/135) [`0589541`](https://github.com/PPLEThai/pple-today/commit/058954124c58938b8563d9976234c768eead75a7) Thanks [@miello](https://github.com/miello)! - [[PPLE-385] [API] Fix wrong logic when handle file transaction](https://linear.app/snts/issue/PPLE-385/api-fix-wrong-logic-when-handle-file-transaction)

- Updated dependencies [[`3c33f55`](https://github.com/PPLEThai/pple-today/commit/3c33f550aec0cd09d2d1c73b312c36ac8fa9b275), [`804435c`](https://github.com/PPLEThai/pple-today/commit/804435cafa4a5a521345ec766ec8d2f10ebb0a0e), [`6427bad`](https://github.com/PPLEThai/pple-today/commit/6427bade1f139634a8ed325ef75b497259370d85), [`4e5ac39`](https://github.com/PPLEThai/pple-today/commit/4e5ac39e21570bee8c91615e89113fce4fc31ea3), [`b4cb326`](https://github.com/PPLEThai/pple-today/commit/b4cb326c36c4a0d59f9c1ca146a83fbba486f505), [`638460d`](https://github.com/PPLEThai/pple-today/commit/638460dd1680ef218a2fe7af6721d60b360f2872), [`4318b42`](https://github.com/PPLEThai/pple-today/commit/4318b4215646deed626776800d9add6f13cc1a2e), [`d32d324`](https://github.com/PPLEThai/pple-today/commit/d32d324e2592174922635bb6e67f5cca32f8eeff), [`8ca4c1e`](https://github.com/PPLEThai/pple-today/commit/8ca4c1eea46e1e7faf3c27dba0e49825f2fbabf6)]:
  - @pple-today/database@0.3.0

## 0.2.0

### Minor Changes

- [#112](https://github.com/PPLEThai/pple-today/pull/112) [`1e03abe`](https://github.com/PPLEThai/pple-today/commit/1e03abef4e52e1fb4304eecfc72590bc4d34a730) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-336] [MODEL] modify election database model](https://linear.app/snts/issue/PPLE-366/model-modify-election-database-model)

- [#119](https://github.com/PPLEThai/pple-today/pull/119) [`5258fc4`](https://github.com/PPLEThai/pple-today/commit/5258fc479a79a5b35a970361d541d4ad8f385554) Thanks [@miello](https://github.com/miello)! - [[PPLE-150] [API] Search System](https://linear.app/snts/issue/PPLE-150/api-search-system)

- [#121](https://github.com/PPLEThai/pple-today/pull/121) [`296cad5`](https://github.com/PPLEThai/pple-today/commit/296cad573b886e0f549d7578faa2869c4a25e813) Thanks [@miello](https://github.com/miello)! - [[PPLE-378] [SSO] Integrate with member system](https://linear.app/snts/issue/PPLE-378/sso-integrate-with-member-system)

- [#104](https://github.com/PPLEThai/pple-today/pull/104) [`15e37f5`](https://github.com/PPLEThai/pple-today/commit/15e37f528e06db7d5260afbc2079da5efe9f6644) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-310] [API] Submit ballot type endpoint](https://linear.app/snts/issue/PPLE-310/api-submit-ballot-type-endpoint)

- [#124](https://github.com/PPLEThai/pple-today/pull/124) [`29837f5`](https://github.com/PPLEThai/pple-today/commit/29837f51e11f4eeec823c0726d7c3ca52bdb9836) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-316] [API] election dashboard endpoint](https://linear.app/snts/issue/PPLE-316/api-election-dashboard-endpoint)

- [#120](https://github.com/PPLEThai/pple-today/pull/120) [`5f31275`](https://github.com/PPLEThai/pple-today/commit/5f31275304155f323a931565087472432c559851) Thanks [@miello](https://github.com/miello)! - [[PPLE-381] [API] Refactor file path in database schema](https://linear.app/snts/issue/PPLE-381/api-refactor-file-path-in-database-schema)

- [#116](https://github.com/PPLEThai/pple-today/pull/116) [`1666db8`](https://github.com/PPLEThai/pple-today/commit/1666db80569ca89386225fff58b1b4b3c6665516) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-313] [API] create user ballot endpoint](https://linear.app/snts/issue/PPLE-313/api-create-user-ballot-endpoint)

- [#93](https://github.com/PPLEThai/pple-today/pull/93) [`eaff3af`](https://github.com/PPLEThai/pple-today/commit/eaff3af09e08670b7d04af60f365c673cfecc1e2) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-309] [API] Get election details by id](https://linear.app/snts/issue/PPLE-309/api-get-election-details-by-id)

### Patch Changes

- [#95](https://github.com/PPLEThai/pple-today/pull/95) [`8ec7aeb`](https://github.com/PPLEThai/pple-today/commit/8ec7aeb678d9db9b56c15d28ec7330b59bba53a3) Thanks [@miello](https://github.com/miello)! - [[PPLE-357] [API] Lint script problem and profile image caching](https://linear.app/snts/issue/PPLE-357/api-lint-script-problem-and-profile-image-caching)

- [#117](https://github.com/PPLEThai/pple-today/pull/117) [`75513b9`](https://github.com/PPLEThai/pple-today/commit/75513b9c49f8c37b4b469894b873c2a3201d2d8d) Thanks [@ChanatpakornS](https://github.com/ChanatpakornS)! - [[PPLE-298] Announcement in Official Page](https://linear.app/snts/issue/PPLE-298/announcement-in-official-page)

- [#102](https://github.com/PPLEThai/pple-today/pull/102) [`9b20b56`](https://github.com/PPLEThai/pple-today/commit/9b20b561489992cdfd5dd3d7b8c213ea3b2ac352) Thanks [@miello](https://github.com/miello)! - [[PPLE-361] [API] Remove dtos folder from api package](https://linear.app/snts/issue/PPLE-361/api-remove-dtos-folder-from-api-package)

- [#96](https://github.com/PPLEThai/pple-today/pull/96) [`ca5323e`](https://github.com/PPLEThai/pple-today/commit/ca5323e773cf34cebb357972cd25a479f1c960a3) Thanks [@miello](https://github.com/miello)! - [[PPLE-358] [API] Allows type-only import from API](https://linear.app/snts/issue/PPLE-358/api-allows-type-only-import-from-api)

- Updated dependencies [[`1e03abe`](https://github.com/PPLEThai/pple-today/commit/1e03abef4e52e1fb4304eecfc72590bc4d34a730), [`296cad5`](https://github.com/PPLEThai/pple-today/commit/296cad573b886e0f549d7578faa2869c4a25e813), [`4717a0f`](https://github.com/PPLEThai/pple-today/commit/4717a0f2f34b63bd8d895ae6e62dbe80160662ce), [`8ec7aeb`](https://github.com/PPLEThai/pple-today/commit/8ec7aeb678d9db9b56c15d28ec7330b59bba53a3), [`c38c291`](https://github.com/PPLEThai/pple-today/commit/c38c2913bb86d6cc0ae1708a80e71419da076766), [`45ece33`](https://github.com/PPLEThai/pple-today/commit/45ece33f9993e07d47cd518d698586b46c74b8a9), [`3ccde79`](https://github.com/PPLEThai/pple-today/commit/3ccde79f9a7503c1ce17e1b051c28b944869c6d9), [`5f31275`](https://github.com/PPLEThai/pple-today/commit/5f31275304155f323a931565087472432c559851), [`1666db8`](https://github.com/PPLEThai/pple-today/commit/1666db80569ca89386225fff58b1b4b3c6665516), [`3de0af3`](https://github.com/PPLEThai/pple-today/commit/3de0af32df304cdd59f74ed3d762a0327f2658fc), [`0eba2a1`](https://github.com/PPLEThai/pple-today/commit/0eba2a10fb4c7e8677490cf8c11f7963a0a8f44c), [`ca5323e`](https://github.com/PPLEThai/pple-today/commit/ca5323e773cf34cebb357972cd25a479f1c960a3), [`8e24aa5`](https://github.com/PPLEThai/pple-today/commit/8e24aa55f9649be42a450cca60af3370113d4b65), [`eaff3af`](https://github.com/PPLEThai/pple-today/commit/eaff3af09e08670b7d04af60f365c673cfecc1e2)]:
  - @pple-today/database@0.2.0

## 0.1.0

### Minor Changes

- [#85](https://github.com/PPLEThai/pple-today/pull/85) [`e0ee9cf`](https://github.com/PPLEThai/pple-today/commit/e0ee9cf9deb103059b6b6dc95d7d355a78247df3) Thanks [@miello](https://github.com/miello)! - [[PPLE-329] Refactor project structure to support multiple api services](https://linear.app/snts/issue/PPLE-329/refactor-project-structure-to-support-multiple-api-services)

### Patch Changes

- [#94](https://github.com/PPLEThai/pple-today/pull/94) [`1ef583f`](https://github.com/PPLEThai/pple-today/commit/1ef583f01f5c27c1a043f0f01534ade6bae56a27) Thanks [@ChanatpakornS](https://github.com/ChanatpakornS)! - [[PPLE-299] Edit profile page](https://linear.app/snts/issue/PPLE-299/edit-profile-page)

- Updated dependencies [[`e0ee9cf`](https://github.com/PPLEThai/pple-today/commit/e0ee9cf9deb103059b6b6dc95d7d355a78247df3)]:
  - @pple-today/database@0.1.0
