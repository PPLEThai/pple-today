# @pplethai/pple-today-miniapp-sdk

## 0.6.0

### Minor Changes

- [#620](https://github.com/PPLEThai/pple-today/pull/620) [`e21a308`](https://github.com/PPLEThai/pple-today/commit/e21a3080b49dc6b58848cf8879b198e3ae97b3f4) Thanks [@PanJ](https://github.com/PanJ)! - Support 1-hour passkey-backed `pple:secure_login` flows in PPLE Today (#619): `MiniAppWebView` intercepts PPLE ID `/oauth/v2/authorize` requests with `pple:secure_login` and opens them in the OS auth browser (`ASWebAuthenticationSession` / Chrome Custom Tabs) via `pple-today://mini-app-auth-callback`, and `@pplethai/pple-today-miniapp-sdk` adds `secureLogin?: boolean` and `profile.secure_auth`.

## 0.5.0

### Minor Changes

- [#611](https://github.com/PPLEThai/pple-today/pull/611) [`91067f6`](https://github.com/PPLEThai/pple-today/commit/91067f67243297f779de3a197d268f283bbe8758) Thanks [@PanJ](https://github.com/PanJ)! - New `emailLogin` option adds the `pple:email_login` scope to browser sign-in, so PPLE ID also offers sign-in by email (a six-digit code plus a Thai ID card check before the account is created) for people without a Thai mobile number (#610). Like `kycOnSignIn`, it only affects the browser sign-in redirect; PPLE Today signs people in by phone. PPLE Platform sets it from an app's Email Login switch.

## 0.4.0

### Minor Changes

- [#586](https://github.com/PPLEThai/pple-today/pull/586) [`1d0ae82`](https://github.com/PPLEThai/pple-today/commit/1d0ae822e67f682aaf44451673f83cce1dc2a2a1) Thanks [@PanJ](https://github.com/PanJ)! - Mini apps can now open a link in the phone's browser from inside PPLE Today (#585).

  - **`openExternal(url)` in the SDK.** Opens a URL in Safari or Chrome, or in the app that claims the link, such as a meeting app, and resolves `{ status: 'opened' }` or `{ status: 'failed', reason }`. Use it for a third-party service that needs its own login, cookies, camera or microphone; the user switches back to PPLE Today as to any other app. It takes `https:`, `mailto:` and `tel:` URLs, needs no `init()`, and is also `miniApp.openExternal()`.
  - **Where it works.** PPLE Today lists the `openExternal` capability only for pages on `peoplesparty.or.th`, `pplethai.org` and `ppleth.ai` (and subdomains, over `https`), main page only, and opens at most one URL a second. Inside PPLE Today there is no fallback after a failure.
  - **Elsewhere.** In a browser, an older PPLE Today, or a page PPLE Today does not trust, it calls `window.open(url, '_blank', 'noopener')` (or navigates to a `mailto:`/`tel:` URL).
  - **Docs.** BRIDGE.md now describes what PPLE Today's WebView does with `target="_blank"`, `window.open()` and cross-origin links: on iPhone they load inside the mini app, on Android `target="_blank"` opens the browser.

  Uses React Native's `Linking`, so no new native module.

## 0.3.0

### Minor Changes

- [#578](https://github.com/PPLEThai/pple-today/pull/578) [`adce024`](https://github.com/PPLEThai/pple-today/commit/adce02400103c486c9b7c9879d36343cdaa9646c) Thanks [@PanJ](https://github.com/PanJ)! - `getProfile()` and `refreshProfile()` now read `kyc` from PPLE ID's `/api/kyc/status` endpoint, in parallel with userinfo. If that request fails they fall back to userinfo's `kyc` block while PPLE ID still sends it, and never fail because of it.

## 0.2.0

### Minor Changes

- [#574](https://github.com/PPLEThai/pple-today/pull/574) [`0e6043f`](https://github.com/PPLEThai/pple-today/commit/0e6043f5913419d07bde18a566d828f91561258f) Thanks [@PanJ](https://github.com/PanJ)! - Mini apps can now save files to the phone from inside PPLE Today.

  - **Download links.** A mini app's download link now opens the share sheet with the file instead of only showing it. For example, บันทึก QR ลงเครื่อง on the party's Checkout Page gives a payment QR the user can Save Image to Photos, save to Files, or send in LINE. Before, the WebView showed the file and there was no way to save it. On iPhone it takes same-origin, `blob:` and `data:` links; on Android only `blob:` and `data:` links, and the WebView's own download handles the rest.
  - **`saveFile()` in the SDK (both platforms).** `saveFile(blobOrUrl, { fileName, mimeType? })` hands a file the app made or fetched to PPLE Today's share sheet and resolves `presented` once it closes. It covers what a download link cannot: files built in code, files on another origin, and downloads started after an async step. PPLE Today lists `saveFile` in `window.__ppleHost.capabilities`, and the SDK uses it only then; with no flag (a browser, an older PPLE Today) it uses the phone's share sheet, or downloads on a computer. Inside PPLE Today there is no fallback after a failure; `failed` carries a `reason`.
  - **Where it works.** Only pages on `peoplesparty.or.th`, `pplethai.org` and `ppleth.ai` (and subdomains, over `https`) can save in PPLE Today, and only the main page, not an iframe.
  - **Capabilities.** PPLE Today sets `window.__ppleHost = { version, capabilities }` before a page's scripts, listing what that page may use. On Android it can appear a little late, so the SDK reads it with `getHostCapabilities()` and `hasCapability(name, minVersion?)`.
  - **Haptics.** `haptic('success')` (and the other styles) plays a haptic tap, for pages on the trusted domains. It does nothing in a browser.
  - **Ready signal.** A page can keep PPLE Today's loading screen up until its first screen has rendered: add `<meta name="pple-today:ready" content="manual">` and call `ready()`. The host waits at most 8 s after load, so a page that never calls it is not stuck. The loading screen is now an overlay over the WebView, for the first load only (later routes never bring it back), and it also goes on a load error or crash. Holding it is best effort on Android.
  - **Web features.** The WebView now enables camera and microphone for `getUserMedia` (asking each time on iPhone), inline video, and `navigator.geolocation` on Android. On Android the camera still needs the app's `CAMERA` permission, which this build does not declare.

  Adds `expo-sharing`, `expo-file-system` and the Photos add permission text the share sheet's Save Image needs (`NSPhotoLibraryAddUsageDescription`), so it needs a new store build.

## 0.1.9

### Patch Changes

- [#503](https://github.com/PPLEThai/pple-today/pull/503) [`6171d3d`](https://github.com/PPLEThai/pple-today/commit/6171d3dddac47e67566664b83c68f1f2c3dde129) Thanks [@PanJ](https://github.com/PanJ)! - Support PPLE ID identity verification (KYC)

  - `getProfile()` now returns the userinfo `kyc` block (`status`, `verified`, `verifiedAt`, `source`). It is optional, so PPLE ID versions without KYC still work, and a block the SDK cannot read is dropped instead of failing the profile.
  - New `startKyc({ returnTo? })` sends the user to PPLE ID's `/kyc`, inside PPLE Today and in a browser. Session tokens, a spent sign-in response and an old `kyc` result are removed from `return_to` first.
  - New `consumeKycResult()` reads `?kyc=passed|pending_review|cancelled` from the launch URL and removes it from the address bar. It is a UI hint only; read `kyc` from the profile to know whether the user is verified.
  - New `refreshProfile()` fetches userinfo from PPLE ID again, e.g. right after the user comes back from KYC.
  - New `kycOnSignIn` option adds the `pple:kyc` scope to browser sign-in, so PPLE ID runs KYC before sending the user back.
  - `Kyc`, `KycResult` and `UserInfo` types are exported.

## 0.1.8

### Patch Changes

- [#495](https://github.com/PPLEThai/pple-today/pull/495) [`87f1bd5`](https://github.com/PPLEThai/pple-today/commit/87f1bd5398247271065630f90b60b7348591ad95) Thanks [@PanJ](https://github.com/PanJ)! - Remove `code`, `state`, `session_state` and `iss` from the URL once the sign-in code exchange succeeds

## 0.1.7

### Patch Changes

- [#492](https://github.com/PPLEThai/pple-today/pull/492) [`c0aa981`](https://github.com/PPLEThai/pple-today/commit/c0aa9814dd51e96c0a2b1d21088ebc7ef21dd2a5) Thanks [@PanJ](https://github.com/PanJ)! - Fix `isMiniApp()` failing to detect PPLE Today 2.10.0 and later: the User-Agent check only matched single-digit version parts, so the SDK ignored the launch token and fell back to a stale browser session.

- [#494](https://github.com/PPLEThai/pple-today/pull/494) [`034bd3f`](https://github.com/PPLEThai/pple-today/commit/034bd3f8bcf38f721e1b1351950f9a7755b0b81e) Thanks [@PanJ](https://github.com/PanJ)! - Ask PPLE Today for the session instead of relying only on the launch URL

  - The SDK used to get its session solely from `access_token` and `id_token` in the launch URL. A server-side redirect (`/` to `/th/`, apex to `www.`, an auth gate) drops the query string before any JS runs, and navigating from one mini app to another in the same WebView left the second app with no token at all. The SDK now asks the host app over a session bridge (`pple:session-request`, see `BRIDGE.md`), which answers for whichever app is actually on screen.
  - A launch URL token is still used first when it was issued for this app's `oauthClientId` and has not expired, so older hosts keep working unchanged. A token for another app, or an expired one, is skipped and the bridge is asked instead. The host-side answer is only accepted from the host itself, never from an iframe.
  - The session now records when it expires, and `getAccessToken()` asks the host for a fresh one when the current token is expired or within 30 seconds of expiring. Concurrent calls share one request, and if the host cannot refresh, the existing token is returned as before.
  - `isMiniApp()` is also true inside a bridge-capable host when the URL carries no token. The public API is otherwise unchanged.
  - New `switchRole()` lets the user switch บทบาท without leaving the app and resolves with `switched`, `unchanged`, `cancelled` or `unavailable`. Inside PPLE Today it shows the app's native picker and returns with a session minted for the new role; in a browser, or an older PPLE Today, the SDK shows its own picker and switches through PPLE ID directly.

## 0.1.6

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

## 0.1.5

### Patch Changes

- [#455](https://github.com/PPLEThai/pple-today/pull/455) [`a3945e4`](https://github.com/PPLEThai/pple-today/commit/a3945e487bb5a57999981f14fc545894411be162) Thanks [@PanJ](https://github.com/PanJ)! - Keep the session when a notification deep-links into a mini app

  - The token exchange wrote the deep-link path over `clientUrl`'s pathname instead of joining under it, so an app registered on a sub-path lost that prefix: a notification addressing `kaitom-mp` at `attendances` opened `/attendances` rather than `/mp/attendances`, outside the app's own module. The browser door had always joined correctly, so the same link worked in a browser and failed in the app; both now share one `miniAppUrlWithPath`. Root-hosted apps are unaffected.
  - The mobile client resolved the same path the same way when opening a mini app that needs no authentication, so public apps on a sub-path lost their prefix too. Both callers now share one join.
  - The SDK read `window.location` twice: once in the constructor, once when the async `init()` finally ran. A client-side router that rewrote the URL in between — a catch-all redirect firing from a child effect, say — left the second read with no `access_token`, so the SDK concluded it was not running inside PPLE Today and redirected to the login page, discarding a session the app had already been handed. The launch URL is now captured once at construction; routing cannot revoke it.

## 0.1.4

### Patch Changes

- [#381](https://github.com/PPLEThai/pple-today/pull/381) [`4f91c17`](https://github.com/PPLEThai/pple-today/commit/4f91c17223bf46048426b3cbe556eeb78c19e6f2) Thanks [@miello](https://github.com/miello)! - fix: missing models file in output package

## 0.1.3

### Patch Changes

- [#358](https://github.com/PPLEThai/pple-today/pull/358) [`22658ca`](https://github.com/PPLEThai/pple-today/commit/22658ca6a2b96121ae0f6d86cf132cad932b9d8d) Thanks [@miello](https://github.com/miello)! - [[PPLE-648] [Mini App] Optimize package size by removing bundle flag](https://linear.app/snts/issue/PPLE-648/mini-app-optimize-package-size-by-removing-bundle-flag)

## 0.1.2

### Patch Changes

- [#341](https://github.com/PPLEThai/pple-today/pull/341) [`f8a86d5`](https://github.com/PPLEThai/pple-today/commit/f8a86d5ee678b0276fee0da33d878da89f1ed13e) Thanks [@miello](https://github.com/miello)! - [[PPLE-629] Add getProfile in mini-app sdk](https://linear.app/snts/issue/PPLE-629/add-getprofile-in-mini-app-sdk)

## 0.1.1

### Patch Changes

- [#319](https://github.com/PPLEThai/pple-today/pull/319) [`936568f`](https://github.com/PPLEThai/pple-today/commit/936568ff970e33367e7c4a4a07740997f07dbc4a) Thanks [@miello](https://github.com/miello)! - Update mini-app package info
