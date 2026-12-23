# @client/mobile

## 2.23.3

### Patch Changes

- [#632](https://github.com/PPLEThai/pple-today/pull/632) [`3849e86`](https://github.com/PPLEThai/pple-today/commit/3849e86b9dee9dcbc166e8328aad83dcad2ec3c8) Thanks [@PanJ](https://github.com/PanJ)! - ทุกกิจกรรม has even space above and below its filters, and a day's name and date sit on one line, closer to that day's events

- [#632](https://github.com/PPLEThai/pple-today/pull/632) [`539ff3d`](https://github.com/PPLEThai/pple-today/commit/539ff3dcf3f54dc4beb24e9e494c6283c876d884) Thanks [@PanJ](https://github.com/PanJ)! - The event page's button bar has the same space above its buttons as below them on iOS 26

- [#632](https://github.com/PPLEThai/pple-today/pull/632) [`539ff3d`](https://github.com/PPLEThai/pple-today/commit/539ff3dcf3f54dc4beb24e9e494c6283c876d884) Thanks [@PanJ](https://github.com/PanJ)! - The event page shows the whole description, without อ่านเพิ่มเติม

- [#632](https://github.com/PPLEThai/pple-today/pull/632) [`539ff3d`](https://github.com/PPLEThai/pple-today/commit/539ff3dcf3f54dc4beb24e9e494c6283c876d884) Thanks [@PanJ](https://github.com/PanJ)! - The back and share buttons over an event's poster have dark icons on near-white glass, so they are readable on any picture

- [#632](https://github.com/PPLEThai/pple-today/pull/632) [`539ff3d`](https://github.com/PPLEThai/pple-today/commit/539ff3dcf3f54dc4beb24e9e494c6283c876d884) Thanks [@PanJ](https://github.com/PanJ)! - The event page's date, place, seats and contact rows center their text on the icon

- [#632](https://github.com/PPLEThai/pple-today/pull/632) [`539ff3d`](https://github.com/PPLEThai/pple-today/commit/539ff3dcf3f54dc4beb24e9e494c6283c876d884) Thanks [@PanJ](https://github.com/PanJ)! - Tap an event's poster to see it full screen, with pinch and double-tap zoom, panning and swipe to close

- [#632](https://github.com/PPLEThai/pple-today/pull/632) [`76f8770`](https://github.com/PPLEThai/pple-today/commit/76f8770c6024edc1f1d87266d8197e06ccd3f0c5) Thanks [@PanJ](https://github.com/PanJ)! - New สนับสนุน and ไม่สนับสนุน icons on posts: a simpler handshake in a heart, and a heart cracked from top to bottom

- [#632](https://github.com/PPLEThai/pple-today/pull/632) [`76f8770`](https://github.com/PPLEThai/pple-today/commit/76f8770c6024edc1f1d87266d8197e06ccd3f0c5) Thanks [@PanJ](https://github.com/PanJ)! - Icons that were drawn with thin lines across the app, such as the pencils in โปรไฟล์, are as thick as the rest

## 2.23.2

### Patch Changes

- [#630](https://github.com/PPLEThai/pple-today/pull/630) [`ec1593a`](https://github.com/PPLEThai/pple-today/commit/ec1593a4e35c7245d594b24682cd8d467f025f85) Thanks [@PanJ](https://github.com/PanJ)! - Title the page ประวัติการเข้าร่วม when it is opened from the ฉัน tab, and give ดูกิจกรรมที่คุณดูแลทั้งหมด a down arrow in place of the count

## 2.23.1

### Patch Changes

- [#628](https://github.com/PPLEThai/pple-today/pull/628) [`842462d`](https://github.com/PPLEThai/pple-today/commit/842462d1f637b70b13eb5bfe2dc69c4fa41f703c) Thanks [@PanJ](https://github.com/PanJ)! - ประวัติการเข้าร่วม and กิจกรรมที่บันทึกไว้ open inside the ฉัน tab, so Back returns to ฉัน. หน้าแรก shows the day's ticket under กิจกรรมวันนี้ของคุณ and elections under การเลือกตั้งของคุณ (both were อิเวนต์ตอนนี้), and กิจกรรมเปิดรับ is now กิจกรรมที่เปิดรับ. The ลงทะเบียน and ดูกิจกรรมทั้งหมด buttons have icons, and the latter no longer shows a count.

## 2.23.0

### Minor Changes

- [#624](https://github.com/PPLEThai/pple-today/pull/624) [`a7769bb`](https://github.com/PPLEThai/pple-today/commit/a7769bbb41e7f55c417666692b92d4329ec6c9dd) Thanks [@PanJ](https://github.com/PanJ)! - Redesign กิจกรรม around PPLE Act: a new กิจกรรม tab (กิจกรรมที่คุณดูแล, กิจกรรมของฉัน, to-dos and กิจกรรมเปิดรับ above ประกาศ and แบบสอบถาม), all events with search and filters, saved and registered events, a native event page and ticket (kept on the phone for doors with bad signal), PPLE Act inside the app for registering and managing, the ticket in อิเวนต์ตอนนี้ on หน้าแรก on the event day, and a กิจกรรมของฉัน card on the ฉัน tab. It all stays behind the switch: until `/activities/status` answers `enabled: true`, the app looks as it does today, so the move needs no release. It adds native modules (calendar and screen brightness), so it ships in a new store build.

## 2.22.0

### Minor Changes

- [#620](https://github.com/PPLEThai/pple-today/pull/620) [`e21a308`](https://github.com/PPLEThai/pple-today/commit/e21a3080b49dc6b58848cf8879b198e3ae97b3f4) Thanks [@PanJ](https://github.com/PanJ)! - Support 1-hour passkey-backed `pple:secure_login` flows in PPLE Today (#619): `MiniAppWebView` intercepts PPLE ID `/oauth/v2/authorize` requests with `pple:secure_login` and opens them in the OS auth browser (`ASWebAuthenticationSession` / Chrome Custom Tabs) via `pple-today://mini-app-auth-callback`, and `@pplethai/pple-today-miniapp-sdk` adds `secureLogin?: boolean` and `profile.secure_auth`.

## 2.21.0

### Minor Changes

- [#617](https://github.com/PPLEThai/pple-today/pull/617) [`0c5465c`](https://github.com/PPLEThai/pple-today/commit/0c5465cbd3996fb18719a46babd92a32cbe37507) Thanks [@PanJ](https://github.com/PanJ)! - Show party membership on the profile tab: a สมาชิกรายปี / สมาชิกตลอดชีพ badge from PPLE ID, and a สถานะสมาชิกพรรค section with the member-since date, type and fee due date. When `EXPO_PUBLIC_MEMBER_MINI_APP_SLUG` is set, the section also opens the member system mini app to register, renew the yearly fee, or view membership details.

## 2.20.1

### Patch Changes

- [#613](https://github.com/PPLEThai/pple-today/pull/613) [`793b939`](https://github.com/PPLEThai/pple-today/commit/793b939cd5631d4d39613c13571fcefcb304469a) Thanks [@PanJ](https://github.com/PanJ)! - Drop the unused `pages_read_user_content` Facebook permission from mobile login and backend page-token verification so page managers can connect pages when the Meta app only grants `pages_show_list`, `pages_read_engagement`, and `pages_manage_metadata`.

## 2.20.0

### Minor Changes

- [#592](https://github.com/PPLEThai/pple-today/pull/592) [`c5f90af`](https://github.com/PPLEThai/pple-today/commit/c5f90af83698871e46bdab4b62568f77eeb7bd79) Thanks [@PanJ](https://github.com/PanJ)! - Ask for notification permission, and register the push token, whenever the app comes back to the foreground, not only at launch. Turning notifications on in Settings, or opening the app from PPLE ID's "เปิดการแจ้งเตือน" button, now registers a token without a relaunch. When notifications are off and the OS won't ask again, a dialog points to Settings (at most once a week, or each time the app is opened by `pple-today://`).

## 2.19.0

### Minor Changes

- [#586](https://github.com/PPLEThai/pple-today/pull/586) [`1d0ae82`](https://github.com/PPLEThai/pple-today/commit/1d0ae822e67f682aaf44451673f83cce1dc2a2a1) Thanks [@PanJ](https://github.com/PanJ)! - Mini apps can now open a link in the phone's browser from inside PPLE Today (#585).

  - **`openExternal(url)` in the SDK.** Opens a URL in Safari or Chrome, or in the app that claims the link, such as a meeting app, and resolves `{ status: 'opened' }` or `{ status: 'failed', reason }`. Use it for a third-party service that needs its own login, cookies, camera or microphone; the user switches back to PPLE Today as to any other app. It takes `https:`, `mailto:` and `tel:` URLs, needs no `init()`, and is also `miniApp.openExternal()`.
  - **Where it works.** PPLE Today lists the `openExternal` capability only for pages on `peoplesparty.or.th`, `pplethai.org` and `ppleth.ai` (and subdomains, over `https`), main page only, and opens at most one URL a second. Inside PPLE Today there is no fallback after a failure.
  - **Elsewhere.** In a browser, an older PPLE Today, or a page PPLE Today does not trust, it calls `window.open(url, '_blank', 'noopener')` (or navigates to a `mailto:`/`tel:` URL).
  - **Docs.** BRIDGE.md now describes what PPLE Today's WebView does with `target="_blank"`, `window.open()` and cross-origin links: on iPhone they load inside the mini app, on Android `target="_blank"` opens the browser.

  Uses React Native's `Linking`, so no new native module.

## 2.18.0

### Minor Changes

- [#583](https://github.com/PPLEThai/pple-today/pull/583) [`f097661`](https://github.com/PPLEThai/pple-today/commit/f09766137ca6d48a08d5df88f52c1ffd8187443c) Thanks [@PanJ](https://github.com/PanJ)! - Today Links emitted after a mini-app is granted a Link Name use that name. Stored links stay on the slug, which still opens the app.

## 2.17.1

### Patch Changes

- [#576](https://github.com/PPLEThai/pple-today/pull/576) [`2adec7d`](https://github.com/PPLEThai/pple-today/commit/2adec7d2468d236b3c6a074df8524a15a19b1d68) Thanks [@PanJ](https://github.com/PanJ)! - On iOS 26, a notification or election opened for the first time no longer starts with its content hidden under the header. The notification list and the app icon badge now catch up when the app returns to the foreground and when a notification arrives while it is open, so a stale badge number no longer sticks after the notifications are read.

## 2.17.0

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

### Patch Changes

- [#572](https://github.com/PPLEThai/pple-today/pull/572) [`9282ff9`](https://github.com/PPLEThai/pple-today/commit/9282ff935a129094b05a2282b638052ec8f0a858) Thanks [@PanJ](https://github.com/PanJ)! - On Android, horizontal lists inside a feed (such as แนะนำให้ติดตาม and the topic and banner slides) scroll again instead of swiping to the next feed tab. Upgrades react-native-pager-view from 9.0.7 to 9.0.11, which adds nested horizontal ScrollView support to its Android pager.

- [#570](https://github.com/PPLEThai/pple-today/pull/570) [`c111885`](https://github.com/PPLEThai/pple-today/commit/c11188588a9261ac7fd1846bd9cda0a9dbec9faa) Thanks [@PanJ](https://github.com/PanJ)! - On iOS 26, the tab bar's orange pill takes longer to cross the bar than to move to the next tab, instead of shooting across it in the same time.

## 2.16.3

### Patch Changes

- [#568](https://github.com/PPLEThai/pple-today/pull/568) [`40b1ffe`](https://github.com/PPLEThai/pple-today/commit/40b1ffe8a4d2994f95389a4b6a8424c04c439ec1) Thanks [@PanJ](https://github.com/PanJ)! - The Facebook page connect dialog reads more clearly. The title is now เชื่อมต่อเพจ Facebook, the text uses the body font and is left-aligned, the user's name sits on its own bold line, and every checklist item is a bullet with clearer wording.

## 2.16.2

### Patch Changes

- [#565](https://github.com/PPLEThai/pple-today/pull/565) [`efb7b20`](https://github.com/PPLEThai/pple-today/commit/efb7b201edfa72d09e524ce78ea7e25535713082) Thanks [@PanJ](https://github.com/PanJ)! - The แอปฯ tab fits its layout to the screen width. The app grid adds columns on wider windows (tablets, landscape, split view) instead of stretching three cells across, and the ใช้ล่าสุด shelf shows as many recent apps as fit in its one row — 4 on phones, more on wider screens.

- [#567](https://github.com/PPLEThai/pple-today/pull/567) [`f931dd7`](https://github.com/PPLEThai/pple-today/commit/f931dd76c0af2c9dd7d4403a3e064cf59e3d0a2e) Thanks [@PanJ](https://github.com/PanJ)! - Connecting a Facebook page now explains itself, recovers from failures, and catches missing permissions before admin approval:

  - Tapping เพิ่มเพจที่ดูแล first opens a dialog that explains the feature and what to pick in Facebook's dialog.
  - If Facebook rejects the token, the app drops it and offers เชื่อมต่อใหม่. Network errors offer ลองใหม่ and keep the token.
  - The page list has a ยกเลิกการเชื่อมต่อ button that, after a confirmation, revokes the app's Facebook permissions, so the user can start over with another account, other pages or other permissions.
  - Linking a page now checks that the page token holds every required permission for that page, and that the user's role on the page can subscribe to it. Missing permissions lead to reconnecting; a role that is too low disables that page. Before, these gaps only showed up as errors when an admin approved the page.
  - If approval still fails on Facebook permissions or an expired token, the backoffice alert now says the page manager must remove and reconnect the page.
  - A rejected or pending page can always be removed and connected again: removing it no longer calls Facebook unless the page is subscribed, so a dead page token can't block it.
  - A rejected page on the profile now shows "สามารถลบเพจแล้วเชื่อมต่อใหม่ได้" under it.

## 2.16.1

### Patch Changes

- [#561](https://github.com/PPLEThai/pple-today/pull/561) [`7945bb6`](https://github.com/PPLEThai/pple-today/commit/7945bb6482e99f7bf9f3f34b237ada6ebde499b6) Thanks [@PanJ](https://github.com/PanJ)! - Mini apps opened from the feed or แอปฯ now end above the tab bar, with a border between them, so a page that does not leave room for the bar is no longer covered by iOS 26's floating bar or runs into the bar elsewhere.

- [#561](https://github.com/PPLEThai/pple-today/pull/561) [`7945bb6`](https://github.com/PPLEThai/pple-today/commit/7945bb6482e99f7bf9f3f34b237ada6ebde499b6) Thanks [@PanJ](https://github.com/PanJ)! - Opening อาสาประชาชน from แอปฯ, a notification, a feed link or a deep link now switches to the อาสา tab instead of opening a second copy of it over the current screen.

## 2.16.0

### Minor Changes

- [#559](https://github.com/PPLEThai/pple-today/pull/559) [`4775bb3`](https://github.com/PPLEThai/pple-today/commit/4775bb33b7e0051b9add74251214d09d2d8699a8) Thanks [@PanJ](https://github.com/PanJ)! - The แอปฯ tab is tidier. Apps that aren't published yet move out of the main grid into two collapsed sections, "แอปทดลองใช้" and "แอปฉบับร่าง". Apps without an icon show a coloured letter, so they no longer look the same. When a role has more than 8 apps, the tab adds search and a "ใช้ล่าสุด" row. The mini-app list API returns each app's `tagline` and, for Draft and Beta apps, the caller's `relation` (`BUILDER` or `TESTER`). The admin portal asks for a short description of each app, and an app's first promotion to Live is recorded for the upcoming "new apps" section. Run the database migration before deploying the API.

## 2.15.3

### Patch Changes

- [#551](https://github.com/PPLEThai/pple-today/pull/551) [`85ff210`](https://github.com/PPLEThai/pple-today/commit/85ff2109f89420da9587d39d55b1741daddc90da) Thanks [@PanJ](https://github.com/PanJ)! - On iOS 26, the tab bar shows the selected tab in an orange glass pill (hold and drag to switch tabs), and screen headers show a Liquid Glass bar when the page scrolls under them. The แอปฯ, กิจกรรม and ฉัน tabs show a compact title once their large title scrolls away, and the role picker on แอปฯ moves into the header. A user's profile shows their name in the header once it scrolls away. Alert dialog titles use the app's heading font.

  On Android and older iOS, the tab bar's tabs are evenly spaced and centred again, and the selected tab is underlined.

- [#551](https://github.com/PPLEThai/pple-today/pull/551) [`85ff210`](https://github.com/PPLEThai/pple-today/commit/85ff2109f89420da9587d39d55b1741daddc90da) Thanks [@PanJ](https://github.com/PanJ)! - Native buttons, alerts and pickers stay light when the phone is in dark mode, matching the rest of the app.

- [#551](https://github.com/PPLEThai/pple-today/pull/551) [`85ff210`](https://github.com/PPLEThai/pple-today/commit/85ff2109f89420da9587d39d55b1741daddc90da) Thanks [@PanJ](https://github.com/PanJ)! - On iOS 26, the search screens' back button and search field sit in the Liquid Glass bar, and results scroll under it.

- [#551](https://github.com/PPLEThai/pple-today/pull/551) [`85ff210`](https://github.com/PPLEThai/pple-today/commit/85ff2109f89420da9587d39d55b1741daddc90da) Thanks [@PanJ](https://github.com/PanJ)! - The search page shows its search bar and results again, instead of a blank screen with only the keyboard.

## 2.15.2

### Patch Changes

- [#549](https://github.com/PPLEThai/pple-today/pull/549) [`b7a5eea`](https://github.com/PPLEThai/pple-today/commit/b7a5eeab4affc88a8f8c27d0020edfe863cebdb5) Thanks [@PanJ](https://github.com/PanJ)! - On iOS 26, the post, hashtag, notification detail, election, user profile and followed content screens no longer leave an empty gap under the header, and their content now blurs under the glass header when scrolled.

## 2.15.1

### Patch Changes

- [#548](https://github.com/PPLEThai/pple-today/pull/548) [`3be065d`](https://github.com/PPLEThai/pple-today/commit/3be065dbb42ec40d40bf7c03d387d61c68088cc5) Thanks [@PanJ](https://github.com/PanJ)! - On iOS 26, the post, hashtag, notification detail, election, user profile, followed content and Facebook page screens use the native Liquid Glass header, and their content scrolls under it with the system blur. Android and older iOS keep the current headers.

- [#546](https://github.com/PPLEThai/pple-today/pull/546) [`a227513`](https://github.com/PPLEThai/pple-today/commit/a2275131933e2a568fe1bba9027a7467ecc1e457) Thanks [@PanJ](https://github.com/PanJ)! - On iOS 26, the อาสา tab tells อาสาประชาชน how tall the floating tab bar is (as the CSS variable `--pple-today-inset-bottom`), so the mini app can keep its own bottom menu above the bar instead of under it.

## 2.15.0

### Minor Changes

- [#541](https://github.com/PPLEThai/pple-today/pull/541) [`c3db33b`](https://github.com/PPLEThai/pple-today/commit/c3db33b649b6ff8d66e989aa96e34166a407a38e) Thanks [@PanJ](https://github.com/PanJ)! - On iOS 26, the app uses Liquid Glass: the native tab bar, native headers on the notification, announcement and suggestion pages, and glass back buttons on the other pages. Android and older iOS keep the current design. The notification page subtitle now reads "รวมทุกการแจ้งเตือนของคุณ ไว้ในที่เดียว" on every platform, and React Native's warning and error toasts in development builds are readable again.

## 2.14.3

### Patch Changes

- [#539](https://github.com/PPLEThai/pple-today/pull/539) [`d6ed161`](https://github.com/PPLEThai/pple-today/commit/d6ed161be12984b24683d9d9dd7c92f8ef549361) Thanks [@PanJ](https://github.com/PanJ)! - A Facebook connect trace that cannot be sent (for example on a network that blocks the API) is kept on the device and sent later, so support still sees the attempt

## 2.14.2

### Patch Changes

- [#533](https://github.com/PPLEThai/pple-today/pull/533) [`0c5ad2b`](https://github.com/PPLEThai/pple-today/commit/0c5ad2b5201541fc25b016f7045fad03b5fbb9e8) Thanks [@PanJ](https://github.com/PanJ)! - Connecting a Facebook page is more reliable: returning from the Facebook app no longer lands on the ไม่พบเนื้อหา screen, a failed login no longer leaves the app stuck until it is reinstalled, and a failure now shows a toast with the error instead of silently returning to the profile screen.

- [#534](https://github.com/PPLEThai/pple-today/pull/534) [`07fbdbb`](https://github.com/PPLEThai/pple-today/commit/07fbdbbfc127223939478f45df6d33cb14335d37) Thanks [@PanJ](https://github.com/PanJ)! - Connecting a Facebook page now records what happened on each attempt for support, and a failed attempt, including one where no page came back, shows a reference code (รหัสอ้างอิง)

- [#531](https://github.com/PPLEThai/pple-today/pull/531) [`ff4a013`](https://github.com/PPLEThai/pple-today/commit/ff4a013d9d01f4b0f8b84ce729a3bb2a7049a6be) Thanks [@PanJ](https://github.com/PanJ)! - Feed cards no longer fade in with a stutter when the feed finishes loading

## 2.14.1

### Patch Changes

- [#528](https://github.com/PPLEThai/pple-today/pull/528) [`12a11ee`](https://github.com/PPLEThai/pple-today/commit/12a11ee1d329ea9c10884209bf0bd6de352963fe) Thanks [@PanJ](https://github.com/PanJ)! - On iOS, connecting a Facebook page now signs in through a browser sheet instead of switching to the Facebook app, whose in-app browser asked users to log in even when they were already signed in there.

- [#528](https://github.com/PPLEThai/pple-today/pull/528) [`12ef072`](https://github.com/PPLEThai/pple-today/commit/12ef072db073a48f109e9aa4e0f876a1677af0d9) Thanks [@PanJ](https://github.com/PanJ)! - Tapping เพิ่มเพจที่ดูแล no longer opens the Facebook login every time: if the app already holds a valid Facebook token with the page permissions, it goes straight to the page list.

- [#529](https://github.com/PPLEThai/pple-today/pull/529) [`0c454de`](https://github.com/PPLEThai/pple-today/commit/0c454de9db8274cb752d6e49b519923447e995cd) Thanks [@PanJ](https://github.com/PanJ)! - Load feed images at screen size instead of 3000×3000 px, so they appear with their post without lag

## 2.14.0

### Minor Changes

- [#526](https://github.com/PPLEThai/pple-today/pull/526) [`1672633`](https://github.com/PPLEThai/pple-today/commit/1672633e17f2e377bdc81b73036fb942ce2e0ccb) Thanks [@PanJ](https://github.com/PanJ)! - Upgrade to Expo SDK 58 (React Native 0.88, React 19.3) and React Native Firebase 27, raising the minimum iOS version to 16.4

### Patch Changes

- [#526](https://github.com/PPLEThai/pple-today/pull/526) [`02b56a0`](https://github.com/PPLEThai/pple-today/commit/02b56a03b299dabdfb8ed34f1e07d571611a7a1e) Thanks [@PanJ](https://github.com/PanJ)! - Enable R8 minification and resource shrinking on Android release builds so Play Console's DEX obfuscation check passes

## 2.13.0

### Minor Changes

- [#524](https://github.com/PPLEThai/pple-today/pull/524) [`76fb922`](https://github.com/PPLEThai/pple-today/commit/76fb9228fe88d55b77c50ccc73955e42caab5b13) Thanks [@PanJ](https://github.com/PanJ)! - A signed-out user is asked to sign in when a mini app needs a session, instead of being refused. Opening an app that requires sign-in, or a page asking over the session bridge, shows a เข้าสู่ระบบ prompt; after PPLE ID sign-in the app opens (or the page gets its session) without leaving the screen. Cancelling closes an app being opened, or answers the page's request with `not-signed-in` as before.

- [#524](https://github.com/PPLEThai/pple-today/pull/524) [`76fb922`](https://github.com/PPLEThai/pple-today/commit/76fb9228fe88d55b77c50ccc73955e42caab5b13) Thanks [@PanJ](https://github.com/PanJ)! - The อาสา tab now shows when signed out: opening it asks the user to sign in (and, if they decline, offers a เข้าสู่ระบบ button when they come back to the tab). Signed out, the ฉัน tab is labelled เข้าสู่ระบบ, since that is the screen it opens.

### Patch Changes

- [#524](https://github.com/PPLEThai/pple-today/pull/524) [`f29f4c8`](https://github.com/PPLEThai/pple-today/commit/f29f4c8af4ce054b933f412328894cf75d0ddf34) Thanks [@PanJ](https://github.com/PanJ)! - A notification with a link but no `actionButtonText` no longer shows a blank button on its detail screen: the button falls back to ไปยังแอป (mini app link), ดูรายละเอียด (in-app link) or เปิดลิงก์ (external link).

- [#524](https://github.com/PPLEThai/pple-today/pull/524) [`3d16e71`](https://github.com/PPLEThai/pple-today/commit/3d16e719750003b814b77e4c9dc2d8b369d548a3) Thanks [@PanJ](https://github.com/PanJ)! - An unlisted mini app opened by its link (a notification button, a deep link) now opens the same way as a listed one. Adds `GET /mini-app/:slug`, which describes an app the caller may not see listed — any Live app, or a Draft/Beta app for its builders and accepted testers — so the mobile app knows whether it needs a session. A public (`requiresAuth: false`) unlisted app now opens directly, signed out included, instead of failing the sign-in exchange with an error toast; a signed-in user's exchange no longer hands it a token either.

## 2.12.0

### Minor Changes

- [#521](https://github.com/PPLEThai/pple-today/pull/521) [`cf78125`](https://github.com/PPLEThai/pple-today/commit/cf781258c27a1bac4a78c20891b94b3e73917401) Thanks [@PanJ](https://github.com/PanJ)! - Interactive notifications can opt in to an iOS Live Activity (`interaction.liveActivity`, ≤ 8 h, buttons only): on iPhones with iOS 17.2+ and Live Activities allowed, the question arrives on the Lock Screen and Dynamic Island with its buttons visible, answered after Face ID without opening the app. Activities end on every device when the question is answered, closed or expires. Adds `POST /notifications/:id/live-activity`, the registration fields `liveActivityStartToken`/`liveActivitiesEnabled`, and the `LIVE_ACTIVITY_DISABLED` kill switch.

## 2.11.0

### Minor Changes

- [#519](https://github.com/PPLEThai/pple-today/pull/519) [`e590dd0`](https://github.com/PPLEThai/pple-today/commit/e590dd0a05fcd27d5c8a7d120c46b886765cfc2e) Thanks [@PanJ](https://github.com/PanJ)! - Interactive notifications (#515): app-bound sends can carry an `interaction` (fields + actions). Recipients answer once, in the app or from the OS tray; answers are recorded, then delivered to the sending app's callback (signed for ADMIN apps, via the platform relay for PLATFORM apps) with retries. Adds the answer and close endpoints, the callback sweep route, admin-portal callback settings, and the in-app form. Behind `INTERACTIVE_NOTIFICATIONS_ENABLED`.

### Patch Changes

- [#517](https://github.com/PPLEThai/pple-today/pull/517) [`0b4e083`](https://github.com/PPLEThai/pple-today/commit/0b4e083382f90b21cea4e21412087684cbfdb02a) Thanks [@PanJ](https://github.com/PanJ)! - Separate mandatory and optional app updates: `CHECK_APP_UPDATE` now accepts an optional per-platform `minimumVersion` (below it the update is mandatory), while `version` is the latest version offered as an optional update. `isForceUpdate` is still honoured for older builds.

## 2.10.3

### Patch Changes

- [#501](https://github.com/PPLEThai/pple-today/pull/501) [`825e16b`](https://github.com/PPLEThai/pple-today/commit/825e16b67cec433b38e83d38f1c199002c99467b) Thanks [@PanJ](https://github.com/PanJ)! - On Android, a mini app's `<input type="file" capture>` now asks for camera access the first time instead of doing nothing: granting it opens the camera, denying it opens the file chooser. The page's other file inputs keep working after either answer. Upgrades `react-native-webview` from 13.15.0 to 16.0.2, which carries the fix (react-native-webview#4064).

## 2.10.2

### Patch Changes

- [#497](https://github.com/PPLEThai/pple-today/pull/497) [`421290f`](https://github.com/PPLEThai/pple-today/commit/421290f6f459c4b6337b4d1dc31ad3260f888a23) Thanks [@PanJ](https://github.com/PanJ)! - Open the mini app's บทบาท picker as soon as the page asks for it: an app the WebView has already resolved needs no round trip first, and any other is resolved behind a spinner. After a switch the picker stays up, busy, until the new person's session is minted.

## 2.10.1

### Patch Changes

- [#494](https://github.com/PPLEThai/pple-today/pull/494) [`034bd3f`](https://github.com/PPLEThai/pple-today/commit/034bd3f8bcf38f721e1b1351950f9a7755b0b81e) Thanks [@PanJ](https://github.com/PanJ)! - Mini apps can now ask PPLE Today for a session from inside the app, so signing in survives redirects and works when one mini app links to another. The top bar names the mini app actually on screen.

  Mini apps can also offer a บทบาท switch: PPLE Today shows its own picker, naming the app that asked.

## 2.10.0

### Minor Changes

- [#487](https://github.com/PPLEThai/pple-today/pull/487) [`7270019`](https://github.com/PPLEThai/pple-today/commit/72700195f8c0b61010815eee0a4b37fb25bd7a16) Thanks [@PanJ](https://github.com/PanJ)! - Adds a volunteer (อาสา) tab in place of the search tab, moves search to a button in the feed header, and opens the profile from the header avatar

## 2.9.8

### Patch Changes

- [#485](https://github.com/PPLEThai/pple-today/pull/485) [`bd2644b`](https://github.com/PPLEThai/pple-today/commit/bd2644b78651a7cf70ee25a24d147d1142922f2a) Thanks [@PanJ](https://github.com/PanJ)! - Enable the save button when editing an already-filled address during onboarding

## 2.9.7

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
  - @pple-today/ui@1.2.1

## 2.9.6

### Patch Changes

- [#467](https://github.com/PPLEThai/pple-today/pull/467) [`1ecf4ff`](https://github.com/PPLEThai/pple-today/commit/1ecf4ffb625f6d44ba83d897a8fb5e7724ac0f06) Thanks [@PanJ](https://github.com/PanJ)! - Move Facebook page access and CMS admin access onto SSO AD roles.

  `GET /facebook/config` now answers `canConnectPage` by running the same precondition the `/facebook` routes enforce, so the section a user sees and the routes they may call can no longer disagree — and changing who may connect a page (including the `pple-ad:ppleToday:allowFB` override) is a backend deploy rather than an app release. The app caches the answer for an hour and re-asks when the user switches บทบาท.

  The CMS guard now requires the AD role `pple-ad:ppleToday:admin` instead of the Zitadel role `today-cms:admin`, so admin access follows the active role like every other authorisation decision. **Grant `ppleToday:admin` in SSO AD to everyone who needs the CMS before deploying** — the Zitadel role no longer admits.

## 2.9.5

### Patch Changes

- [#465](https://github.com/PPLEThai/pple-today/pull/465) [`2c048a9`](https://github.com/PPLEThai/pple-today/commit/2c048a9ea06ebee5a9ab35e25ca0635b766edfd0) Thanks [@PanJ](https://github.com/PanJ)! - Switch บทบาท by person, so two delegates no longer collapse into one option

  - SSO now selects the active AD person by `pple_person_id` and lists every approved row on userinfo as `ad.eligiblePersons`. Switching by `role` could not tell two `delegate` rows apart — they collapsed to one option in both บทบาท pickers.
  - Both pickers (the แอป-page control and the open-miniapp prompt) now share a radio dialog keyed on person id. Delegates show `supervisor_full_name · supervisor_role_label` under the role name; the compact แอป-page trigger still shows `role_label` only. Confirm commits the switch; tapping a radio does not.

## 2.9.4

### Patch Changes

- [#459](https://github.com/PPLEThai/pple-today/pull/459) [`cbc49d5`](https://github.com/PPLEThai/pple-today/commit/cbc49d57135c6ef5e12b5c6473c390b862918660) Thanks [@PanJ](https://github.com/PanJ)! - Show an MP's AD public role (e.g. สส. นนทบุรี เขต 1) on profiles and recommendation cards, synced from SSO introspect into `User.responsibleArea`. `/profile/recommend` omits onboarding address so shipped clients stop showing `สส. {province}` without an app release.

## 2.9.3

### Patch Changes

- [#455](https://github.com/PPLEThai/pple-today/pull/455) [`a3945e4`](https://github.com/PPLEThai/pple-today/commit/a3945e487bb5a57999981f14fc545894411be162) Thanks [@PanJ](https://github.com/PanJ)! - Keep the session when a notification deep-links into a mini app

  - The token exchange wrote the deep-link path over `clientUrl`'s pathname instead of joining under it, so an app registered on a sub-path lost that prefix: a notification addressing `kaitom-mp` at `attendances` opened `/attendances` rather than `/mp/attendances`, outside the app's own module. The browser door had always joined correctly, so the same link worked in a browser and failed in the app; both now share one `miniAppUrlWithPath`. Root-hosted apps are unaffected.
  - The mobile client resolved the same path the same way when opening a mini app that needs no authentication, so public apps on a sub-path lost their prefix too. Both callers now share one join.
  - The SDK read `window.location` twice: once in the constructor, once when the async `init()` finally ran. A client-side router that rewrote the URL in between — a catch-all redirect firing from a child effect, say — left the second read with no `access_token`, so the SDK concluded it was not running inside PPLE Today and redirected to the login page, discarding a session the app had already been handed. The launch URL is now captured once at construction; routing cannot revoke it.

- [#453](https://github.com/PPLEThai/pple-today/pull/453) [`89abf01`](https://github.com/PPLEThai/pple-today/commit/89abf017379021ff812bdf37340b31138ab62325) Thanks [@PanJ](https://github.com/PanJ)! - Make the บทบาท choice in the mini-app role prompt tappable on iOS

  - The prompt shown when a mini-app link falls outside your role offered the roles in a `Select`. A `Select` opens through the same portal host the dialog itself renders into, so on iOS its dropdown landed under the dialog layer and no tap could reach it — the choice was unusable on device.
  - The roles are now radio rows inside the dialog: no nested portal, no measure-and-position step, and the whole row is the tap target rather than the dot alone. A long list scrolls instead of pushing ยกเลิก and เข้าใช้งาน off screen.
  - The multi-role copy now reads บทบาทปัจจุบัน, naming the role that does not fit rather than the person's roles in general.

## 2.9.2

### Patch Changes

- [#451](https://github.com/PPLEThai/pple-today/pull/451) [`2aedc8d`](https://github.com/PPLEThai/pple-today/commit/2aedc8d1756b33dee915abd82d4515ff2d63bbd5) Thanks [@PanJ](https://github.com/PanJ)! - Ask, rather than refuse, when a mini-app link falls outside your บทบาท

  - Opening a published mini app whose role list does not cover your active role used to dead-end on "เกิดข้อผิดพลาดในการยืนยันตัวตน" and a not-found screen. The role list is a _listing_ filter — it decides whose app grid shows the app — and every mini app authorises its own routes anyway, so this is now a question: `กำลังเข้าสู่แอปฯ "{ชื่อแอป}"`, with ยกเลิก and เข้าใช้งาน.
  - A user with more than one eligible role is offered the บทบาท dropdown in the same prompt, preselected on a role the app is actually listed for, and switching happens before the app opens.
  - The token exchange gained `MINI_APP_ROLE_NOT_ELIGIBLE` (403, carrying the app's name and roles) for exactly this case, and an `acknowledgeRoleMismatch` flag the client sets only after the user confirms. It waives the Live role check and nothing else — Draft and Beta apps still admit only their builders and invited testers, an anonymous caller is still turned away, and the mini app's own auth guard is untouched.

## 2.9.1

### Patch Changes

- [#449](https://github.com/PPLEThai/pple-today/pull/449) [`dcb2d51`](https://github.com/PPLEThai/pple-today/commit/dcb2d51f31065a1ce9f094aaba1af2d268deb274) Thanks [@PanJ](https://github.com/PanJ)! - Badge the app icon from the push, so the count is right while the app is closed

  - Every push now carries the recipient's unread total: `aps.badge` on iOS, `android.notification.notification_count` on Android, and `badge` in the data payload on both. APNs and Play services apply the first two without waking the app, which is what makes the home-screen badge correct between launches — until now it was only written by `AppIconBadgeSync`, and so only while the app was open.
  - The count is per-recipient rather than per-send: the same broadcast leaves one member on 1 and another on 12. It is read after the `UserNotification` rows are written, so it matches what the notification centre will show when opened, and read on a best-effort basis — a failure logs and omits the badge rather than failing the send.
  - The attributed Android payload is data-only and has no `notification` block for `notification_count` to live in, so `presentBrandedPush` sets the badge itself from `badge` in the data.
  - A foregrounded client now takes the count from the push instead of incrementing its own `+1`, so a device that missed a push — or a second device on the same account — stops drifting into a private total.

## 2.9.0

### Minor Changes

- [#444](https://github.com/PPLEThai/pple-today/pull/444) [`4b18bdd`](https://github.com/PPLEThai/pple-today/commit/4b18bdd22fe78b0fdc3217bac7d9b920ddbf3957) Thanks [@PanJ](https://github.com/PanJ)! - Name the sending app in the notification centre, and offer a way into it. Each list card now carries the app's name as a sub-text above the title — the way the Android tray carries it — because the icon alone identifies an app only to someone who already recognises it; a notification of PPLE Today's own keeps "แจ้งเตือนทั่วไป" there. The app's own artwork is framed as a rounded square in the list rather than a circle, which cropped the corners of an icon drawn to be square; the platform bell and the no-icon app mark stay circular. Timestamps under a week old are now counted rather than dated — "เมื่อสักครู่", "5 นาทีที่แล้ว", "4 วันที่แล้ว" — since a recent notification is one the reader may not have seen yet. On the detail screen, a notification that names no destination of its own now offers "ไปยังแอป {name}" in place of the action button, since the app that sent it is the one place its message can be acted on; one of PPLE Today's own still gets no button. `NotificationSenderApp` gains the app's `slug`, which is what that button routes on — a name cannot be turned back into a mini-app route. See `docs/app-bound-notifications.md`.

### Patch Changes

- [#446](https://github.com/PPLEThai/pple-today/pull/446) [`4ae7c15`](https://github.com/PPLEThai/pple-today/commit/4ae7c15f5bcfadfeabd573e1c9fc5eaab745f30c) Thanks [@PanJ](https://github.com/PanJ)! - Move "ข้อมูลพรรคประชาชน" from the กิจกรรม tab to the ฉัน tab, where it now sits directly above ตั้งค่า. The four cards — บุคลากรของพรรค, เกี่ยวกับพรรคประชาชน, ช่องทางการติดต่อ, เว็บไซต์ทางการ — are unchanged, along with the contact bottom sheet behind the third of them; only their home moved. กิจกรรม was the tab a reader reached for upcoming events and polls, so a block of static party links sat at the bottom of a feed nobody scrolls to the end of, while ฉัน was already the tab for the standing, non-feed things: what you follow, what you have taken part in, and the app's own settings. The section is extracted out of the route file into `components/party-information.tsx` as `PartyInformationSection` so it is no longer tied to the screen that happens to render it. Note that it now shows only to a signed-in reader, since the ฉัน tab renders the login screen otherwise; on กิจกรรม it had been visible to everyone.

## 2.8.1

### Patch Changes

- [#442](https://github.com/PPLEThai/pple-today/pull/442) [`efb3482`](https://github.com/PPLEThai/pple-today/commit/efb3482e2ce75c4b5d9dc68db3f36fb98293fff3) Thanks [@PanJ](https://github.com/PanJ)! - Fix the Android release build failing at `:app:processReleaseMainManifest`. `@react-native-firebase/messaging` declares the `com.google.firebase.messaging.default_notification_channel_id` meta-data with an empty value, which conflicted with the app's own `pple-today-default` value and made the manifest merger abort. The Android config plugin now sets `tools:replace="android:value"` (and ensures the `tools` namespace is present) so the app's value wins, and injects the meta-data idempotently so re-prebuilds can't duplicate it.

## 2.8.0

### Minor Changes

- [#439](https://github.com/PPLEThai/pple-today/pull/439) [`25e05f2`](https://github.com/PPLEThai/pple-today/commit/25e05f22264c8406860959fa03eeb8519b0b28b4) Thanks [@PanJ](https://github.com/PanJ)! - Show which app a notification came from, in the OS notification and on every in-app surface (pple-platform #164, the client half of #163). Android attributed pushes are now displayed by the client from the data-only payload — an `expo-notifications` patch carries a per-notification large icon (the app's icon) through to `setLargeIcon`, and the app's name becomes the notification's sub-text; the background message handler is registered from a new `index.js` entry, because a data-only message starts the app headless and no route module is ever evaluated. Token registration now sends `platform` and `supportsAppBranding`. In-app, the notification centre list and detail screen and the foreground toast all show the sending app's icon, the detail screen its name in place of "แจ้งเตือนทั่วไป", and unread state moves from the icon circle's background to a dot beside the timestamp. A notification with no sending app keeps today's bell and label everywhere. iOS needed no client change: the existing Notification Service Extension already renders the branding the server sends. On the server, an attributed send now repeats the app's name and icon in `data` on every payload shape, not just the data-only one, so the foreground toast can brand itself on both platforms. See `docs/app-bound-notifications.md`.

### Patch Changes

- Updated dependencies [[`25e05f2`](https://github.com/PPLEThai/pple-today/commit/25e05f22264c8406860959fa03eeb8519b0b28b4)]:
  - @pple-today/ui@1.2.0

## 2.7.2

### Patch Changes

- [#433](https://github.com/PPLEThai/pple-today/pull/433) [`745cd43`](https://github.com/PPLEThai/pple-today/commit/745cd43b80959a6557bf331a1466af9f80c6ef3d) Thanks [@PanJ](https://github.com/PanJ)! - Target Android 16 (API level 36) for Google Play compliance by bumping compileSdk/targetSdk/buildTools to 36 in expo-build-properties.

## 2.7.1

### Patch Changes

- [#431](https://github.com/PPLEThai/pple-today/pull/431) [`109adf8`](https://github.com/PPLEThai/pple-today/commit/109adf8b9f33e65ca5d99249cbc9d40695568077) Thanks [@PanJ](https://github.com/PanJ)! - badge test app

## 2.7.0

### Minor Changes

- [#428](https://github.com/PPLEThai/pple-today/pull/428) [`57cd7c7`](https://github.com/PPLEThai/pple-today/commit/57cd7c72a8897ae1831d87f446bc6629b37fbfd3) Thanks [@PanJ](https://github.com/PanJ)! - Surface the Beta invite accept/decline inbox from the notification centre instead of a dead-end message.

  - The invite notification now carries a `MINI_APP_INVITE` in-app link — not a navigation entity, but a marker. A new `NotificationInAppType.MINI_APP_INVITE` value backs it.
  - Opening the invite in the notification centre renders the same `คำเชิญทดลองใช้แอป` inbox shown on the แอป tab, inline; a push tap lands on the แอป tab where that inbox lives. Older clients fall back to a `ดูคำเชิญ` action button.
  - Name the inviting Builder in both the notification and the invite card (resolved from the app's owner), falling back to the passive phrasing when the owner can't be resolved. `/mini-app/invites` gains an optional `inviterName`.

## 2.6.0

### Minor Changes

- [#404](https://github.com/PPLEThai/pple-today/pull/404) [`fcfdcec`](https://github.com/PPLEThai/pple-today/commit/fcfdcec4f102c8fe8555d6117c50f1caf5c89a3a) Thanks [@PanJ](https://github.com/PanJ)! - Manage mini apps in one place from Today Admin

  - New Mini App management page in the backoffice (`/mini-app`): create/edit/delete mini apps with icon upload (client-side resize to 256px PNG, hosted as public URL instead of base64 in the database)
  - Optionally auto-create the OIDC app in Zitadel via the Management API (with Login V2 base URI), or create a Zitadel app only for standalone webapps (`POST /admin/mini-app/zitadel-app`)
  - New `requiresAuth` flag on mini apps: public (no-auth) mini apps fall back to `DEFAULT_MINI_APP_CLIENT_ID` and open directly in the mobile app without token exchange, so logged-out users can use them
  - Migration script `migrate:mini-app-icons` (dry-run by default) converts existing base64 icons to hosted URLs

## 2.5.5

### Patch Changes

- [#400](https://github.com/PPLEThai/pple-today/pull/400) [`1d554e1`](https://github.com/PPLEThai/pple-today/commit/1d554e162ffa1a133a43e62a1e8db0a202095298) Thanks [@PanJ](https://github.com/PanJ)! - Fix notification badge and noti center UI

## 2.5.4

### Patch Changes

- [#398](https://github.com/PPLEThai/pple-today/pull/398) [`a3860a2`](https://github.com/PPLEThai/pple-today/commit/a3860a2a73b6b8ed576d2da02c2b625c38af8afa) Thanks [@PanJ](https://github.com/PanJ)! - revamp mini app page

## 2.5.3

### Patch Changes

- [#394](https://github.com/PPLEThai/pple-today/pull/394) [`7f82c86`](https://github.com/PPLEThai/pple-today/commit/7f82c8622f7d21e152993d0d16b6bf337a321a66) Thanks [@PanJ](https://github.com/PanJ)! - fix margin issue in miniapp

- [#394](https://github.com/PPLEThai/pple-today/pull/394) [`820ff51`](https://github.com/PPLEThai/pple-today/commit/820ff512e19789a5fbeb003d48fd0e8c7239ea9e) Thanks [@PanJ](https://github.com/PanJ)! - fix notification linkify

## 2.5.2

### Patch Changes

- [#392](https://github.com/PPLEThai/pple-today/pull/392) [`8ae7018`](https://github.com/PPLEThai/pple-today/commit/8ae70184ddec37ddd1f4c518ca50839a5a3b10a2) Thanks [@PanJ](https://github.com/PanJ)! - Resolve mini app visibility from the SSO AD active role (main + extra roles) instead of Zitadel roles. The official page now shows a `บทบาท:` active-role dropdown that polls every 10s, switches role via SSO, and refreshes the app list on change. Facebook endpoints are gated by the SSO AD active role as well.

## 2.5.1

### Patch Changes

- [#387](https://github.com/PPLEThai/pple-today/pull/387) [`3ae4afd`](https://github.com/PPLEThai/pple-today/commit/3ae4afd12312ee50488388ffd2b02ca7f4083166) Thanks [@PanJ](https://github.com/PanJ)! - add more paths support in in-app navigation

- [#387](https://github.com/PPLEThai/pple-today/pull/387) [`b50520b`](https://github.com/PPLEThai/pple-today/commit/b50520b773dc826981a1d85ec629ed01f3a6d1a1) Thanks [@PanJ](https://github.com/PanJ)! - add bypassNotificationCenter parameter

## 2.5.0

### Minor Changes

- [#385](https://github.com/PPLEThai/pple-today/pull/385) [`033cf86`](https://github.com/PPLEThai/pple-today/commit/033cf86e5d7de7a5ab7b08b16759298e3883aad0) Thanks [@PanJ](https://github.com/PanJ)! - Add deeplink capability

## 2.4.4

### Patch Changes

- [#379](https://github.com/PPLEThai/pple-today/pull/379) [`06bc71f`](https://github.com/PPLEThai/pple-today/commit/06bc71f8cf52dfbb5fa743efa82f24e9fb396153) Thanks [@miello](https://github.com/miello)! - feat: bump Xcode to newer version to use IOS SDK 26

## 2.4.3

### Patch Changes

- [#377](https://github.com/PPLEThai/pple-today/pull/377) [`6b4f1c8`](https://github.com/PPLEThai/pple-today/commit/6b4f1c81529a73bfc2dfd0d2f82f0bff0490b5e7) Thanks [@miello](https://github.com/miello)! - fix: fastlane error about GoogleUtilities

## 2.4.2

### Patch Changes

- [#373](https://github.com/PPLEThai/pple-today/pull/373) [`943052a`](https://github.com/PPLEThai/pple-today/commit/943052a9e4acacd8267805c241c7329d48b2aa2e) Thanks [@miello](https://github.com/miello)! - Add Firebase Analytics screen tracking and update mini app layout

## 2.4.1

### Patch Changes

- [#365](https://github.com/PPLEThai/pple-today/pull/365) [`5844a59`](https://github.com/PPLEThai/pple-today/commit/5844a59075000db6f16b77a716a524af5fbdd2eb) Thanks [@Anon-136](https://github.com/Anon-136)! - fix: AlbumLayout with flex properties and add Lightbox example

## 2.4.0

### Minor Changes

- [#339](https://github.com/PPLEThai/pple-today/pull/339) [`3deb2a9`](https://github.com/PPLEThai/pple-today/commit/3deb2a9312a6757e42096b8e123c9cb1252d51e0) Thanks [@miello](https://github.com/miello)! - [[PPLE-619] New Notification mark](https://linear.app/snts/issue/PPLE-619/new-notification-mark)
  [[PPLE-618] In-app Notification Toast](https://linear.app/snts/issue/PPLE-618/in-app-notification-toast)

### Patch Changes

- [#337](https://github.com/PPLEThai/pple-today/pull/337) [`6b8fb5b`](https://github.com/PPLEThai/pple-today/commit/6b8fb5b7badbfbfc485872cbddb2b1c330054a6b) Thanks [@miello](https://github.com/miello)! - [[PPLE-624] Handle no candidate number](https://linear.app/snts/issue/PPLE-624/handle-no-candidate-number)
  [[PPLE-612] Cannot Navigate to Election Detail page through button](https://linear.app/snts/issue/PPLE-612/cannot-navigate-to-election-detail-page-through-button)
  [[PPLE-607] Sync following topic to feed tab](https://linear.app/snts/issue/PPLE-607/sync-following-topic-to-feed-tab)
  [[PPLE-606] Followed topic does not appear as following in my content](https://linear.app/snts/issue/PPLE-606/followed-topic-does-not-appear-as-following-in-my-content)
  [[PPLE-605] Change เห็นด้วย to สนับสนุน](https://linear.app/snts/issue/PPLE-605/change-เห็นด้วย-to-สนับสนุน)
  [[PPLE-601] Use solid instead of outline](https://linear.app/snts/issue/PPLE-601/use-solid-instead-of-outline)

- [#363](https://github.com/PPLEThai/pple-today/pull/363) [`c44721e`](https://github.com/PPLEThai/pple-today/commit/c44721eb8a16dd83513e59d777343c93e6e83df5) Thanks [@miello](https://github.com/miello)! - [[PPLE-653] [Mobile] React version problem](https://linear.app/snts/issue/PPLE-653/mobile-react-version-problem)

- [#349](https://github.com/PPLEThai/pple-today/pull/349) [`36d5344`](https://github.com/PPLEThai/pple-today/commit/36d534453e4f82fc9fae71eb24456d741e9d5566) Thanks [@miello](https://github.com/miello)! - [[PPLE-636] [App] Mini app styling](https://linear.app/snts/issue/PPLE-636/app-mini-app-styling)
  [[PPLE-633] [App] Mini App card too wide when it only has single card](https://linear.app/snts/issue/PPLE-633/app-mini-app-card-too-wide-when-it-only-has-single-card)

- [#356](https://github.com/PPLEThai/pple-today/pull/356) [`309272c`](https://github.com/PPLEThai/pple-today/commit/309272cc85286b4b00ee717671d3df392d74d0c6) Thanks [@miello](https://github.com/miello)! - [[PPLE-577] Suspended user can like a post due to optimistic?](https://linear.app/snts/issue/PPLE-577/suspended-user-can-like-a-post-due-to-optimistic)

- [#338](https://github.com/PPLEThai/pple-today/pull/338) [`10578bf`](https://github.com/PPLEThai/pple-today/commit/10578bf4a2b925f44e5051714468a8c6d8a70e72) Thanks [@miello](https://github.com/miello)! - [[PPLE-625] Cancel status not display in Today App](https://linear.app/snts/issue/PPLE-625/cancel-status-not-display-in-today-app)
  [[PPLE-616] Add Announcement Empty state](https://linear.app/snts/issue/PPLE-616/add-announcement-empty-state)
- Updated dependencies [[`3deb2a9`](https://github.com/PPLEThai/pple-today/commit/3deb2a9312a6757e42096b8e123c9cb1252d51e0), [`c44721e`](https://github.com/PPLEThai/pple-today/commit/c44721eb8a16dd83513e59d777343c93e6e83df5)]:
  - @pple-today/ui@1.1.0
  - expo-scroll-forwarder@1.0.1

## 2.3.1

### Patch Changes

- [#345](https://github.com/PPLEThai/pple-today/pull/345) [`6fea193`](https://github.com/PPLEThai/pple-today/commit/6fea193ea9cf1cc6148aed91c7bb44ab6959ce34) Thanks [@miello](https://github.com/miello)! - [[PPLE-639] [Mini App] Making one mini app can stay more than one banner](https://linear.app/snts/issue/PPLE-639/mini-app-making-one-mini-app-can-stay-more-than-one-banner)
  [[PPLE-638] [Recommendation] Outdated function in backend](https://linear.app/snts/issue/PPLE-638/recommendation-outdated-function-in-backend)
  [[PPLE-637] [App] Cannot navigate to miniapp from banner](https://linear.app/snts/issue/PPLE-637/app-cannot-navigate-to-miniapp-from-banner)

## 2.3.0

### Minor Changes

- [#328](https://github.com/PPLEThai/pple-today/pull/328) [`b47b9c2`](https://github.com/PPLEThai/pple-today/commit/b47b9c2cb13966db513b5b2ff9b428020fdb7d2f) Thanks [@miello](https://github.com/miello)! - [[PPLE-604] Cache activity API](https://linear.app/snts/issue/PPLE-604/cache-activity-api)

- [#330](https://github.com/PPLEThai/pple-today/pull/330) [`6fc608b`](https://github.com/PPLEThai/pple-today/commit/6fc608b05bc8cbefd257c705da8d0898d584b8a7) Thanks [@miello](https://github.com/miello)! - [[PPLE-615] Cannot in-app navigate from banner using just id from feed item](https://linear.app/snts/issue/PPLE-615/cannot-in-app-navigate-from-banner-using-just-id-from-feed-item)

### Patch Changes

- [#323](https://github.com/PPLEThai/pple-today/pull/323) [`86b7c14`](https://github.com/PPLEThai/pple-today/commit/86b7c1444e70c139396bb0229caecc88b45a1e0b) Thanks [@miello](https://github.com/miello)! - [[PPLE-552] [Notification] Android push notification cannot be clicked to redirect](https://linear.app/snts/issue/PPLE-552/notification-android-push-notification-cannot-be-clicked-to-redirect)

## 2.2.1

### Patch Changes

- [#316](https://github.com/PPLEThai/pple-today/pull/316) [`9cda67c`](https://github.com/PPLEThai/pple-today/commit/9cda67c00fe7fcf674a644d50f209abf81a7a836) Thanks [@Anon-136](https://github.com/Anon-136)! - update ios build pipeline

## 2.2.0

### Minor Changes

- [#276](https://github.com/PPLEThai/pple-today/pull/276) [`5103fc2`](https://github.com/PPLEThai/pple-today/commit/5103fc255e17ac30c17c10988182ecb9bedcbf95) Thanks [@miello](https://github.com/miello)! - [[PPLE-541] Mini-app hyper link](https://linear.app/snts/issue/PPLE-541/mini-app-hyper-link)

### Patch Changes

- [#313](https://github.com/PPLEThai/pple-today/pull/313) [`92b418b`](https://github.com/PPLEThai/pple-today/commit/92b418b58efdfe698f88e4fd8c6955e591df9d76) Thanks [@miello](https://github.com/miello)! - [[PPLE-598] Remove pin icon when activity location is not provided](https://linear.app/snts/issue/PPLE-598/remove-pin-icon-when-activity-location-is-not-provided)
  [[PPLE-592] Wrong User Profile Description in Who to follow](https://linear.app/snts/issue/PPLE-592/wrong-user-profile-description-in-who-to-follow)

- [#302](https://github.com/PPLEThai/pple-today/pull/302) [`2c7289f`](https://github.com/PPLEThai/pple-today/commit/2c7289f9c34d787a27e742d746d8d7b905951689) Thanks [@miello](https://github.com/miello)! - [[PPLE-539] Create Election](https://linear.app/snts/issue/PPLE-539/create-election)
  [[PPLE-505] Edit Election](https://linear.app/snts/issue/PPLE-505/edit-election)

- [#300](https://github.com/PPLEThai/pple-today/pull/300) [`df55eaa`](https://github.com/PPLEThai/pple-today/commit/df55eaae1dd7649839b89dbbb786163d6cc544a1) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-555] Display "waiting for announcement" in election status "closed"](https://linear.app/snts/issue/PPLE-555/display-waiting-for-announcement-in-election-status-closed)

- [#301](https://github.com/PPLEThai/pple-today/pull/301) [`fbf029c`](https://github.com/PPLEThai/pple-today/commit/fbf029cd7d4b860b7cd76d673641d7126650dc57) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-556] Optimistic Action](https://linear.app/snts/issue/PPLE-556/optimistic-action)

- [#314](https://github.com/PPLEThai/pple-today/pull/314) [`5c2d008`](https://github.com/PPLEThai/pple-today/commit/5c2d008e5165dd36cd76beac6e2caae2666bd577) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-595] Poll and Post Interaction disappear when refresh](https://linear.app/snts/issue/PPLE-595/poll-and-post-interaction-disappear-when-refresh)

- [#297](https://github.com/PPLEThai/pple-today/pull/297) [`b4b0fa0`](https://github.com/PPLEThai/pple-today/commit/b4b0fa04dd2cbc415a9cf2627bb861248bc35029) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-581] Fix android deploy](https://linear.app/snts/issue/PPLE-581/fix-android-deploy)

- [#299](https://github.com/PPLEThai/pple-today/pull/299) [`1010c00`](https://github.com/PPLEThai/pple-today/commit/1010c00f2292dd5d5814366f570f7a3277b0aa2d) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-562] Prevent user follow themselves](https://linear.app/snts/issue/PPLE-562/prevent-user-follow-themselves)

## 2.1.0

### Minor Changes

- [#288](https://github.com/PPLEThai/pple-today/pull/288) [`a0694a9`](https://github.com/PPLEThai/pple-today/commit/a0694a97593ce11e8d2c8b0640bd89140289c97d) Thanks [@miello](https://github.com/miello)! - [[PPLE-560] FB approval flow](https://linear.app/snts/issue/PPLE-560/fb-approval-flow)

- [#275](https://github.com/PPLEThai/pple-today/pull/275) [`c0463a6`](https://github.com/PPLEThai/pple-today/commit/c0463a61f164e4911fea751b676035a83aa0f5c0) Thanks [@miello](https://github.com/miello)! - [[PPLE-540] Mini-app entry point](https://linear.app/snts/issue/PPLE-540/mini-app-entry-point)

## 2.0.0

### Major Changes

- [#284](https://github.com/PPLEThai/pple-today/pull/284) [`e014f92`](https://github.com/PPLEThai/pple-today/commit/e014f92bb07792b8b68d5bd3e3a3763f957ae01d) Thanks [@Anon-136](https://github.com/Anon-136)! - Major Bump

### Patch Changes

- [#280](https://github.com/PPLEThai/pple-today/pull/280) [`f340f70`](https://github.com/PPLEThai/pple-today/commit/f340f7096fe610ee7106f7f1d8dcdf531b8f3a7c) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-566] Update to use App Store Connect API Key](https://linear.app/snts/issue/PPLE-566/update-to-use-app-store-connect-api-key)

- [#278](https://github.com/PPLEThai/pple-today/pull/278) [`3d7c7ca`](https://github.com/PPLEThai/pple-today/commit/3d7c7ca25ac51c5d95819d0308b715dd2ab965e4) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-565] Update Android Service Account](https://linear.app/snts/issue/PPLE-565/update-android-service-account)

- [#273](https://github.com/PPLEThai/pple-today/pull/273) [`2e85afd`](https://github.com/PPLEThai/pple-today/commit/2e85afdd9a3f28f94ce5008438b02ab6f321dd2b) Thanks [@miello](https://github.com/miello)! - [[PPLE-554] Multiple width and height appear in image server query](https://linear.app/snts/issue/PPLE-554/multiple-width-and-height-appear-in-image-server-query)

- Updated dependencies [[`e014f92`](https://github.com/PPLEThai/pple-today/commit/e014f92bb07792b8b68d5bd3e3a3763f957ae01d)]:
  - @pple-today/api-client@1.0.0
  - expo-scroll-forwarder@1.0.0
  - @pple-today/ui@1.0.0

## 1.0.0

### Major Changes

- [#272](https://github.com/PPLEThai/pple-today/pull/272) [`2553844`](https://github.com/PPLEThai/pple-today/commit/2553844e4fb0ee24f5a022b440d7d053b97cb1aa) Thanks [@Anon-136](https://github.com/Anon-136)! - Major Release

### Minor Changes

- [#264](https://github.com/PPLEThai/pple-today/pull/264) [`e45262a`](https://github.com/PPLEThai/pple-today/commit/e45262ac2020f9bfe8b3bb6de1bf115947dfed8d) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-480] Notification Center](https://linear.app/snts/issue/PPLE-480/notification-center)
  [[PPLE-481] Notification Detail](https://linear.app/snts/issue/PPLE-481/notification-detail)

- [#268](https://github.com/PPLEThai/pple-today/pull/268) [`1efec8b`](https://github.com/PPLEThai/pple-today/commit/1efec8b54002fed4ffc10c5ba331ba49d233fa66) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-538] Hyper Link in Post](https://linear.app/snts/issue/PPLE-538/hyper-link-in-post)

### Patch Changes

- [#271](https://github.com/PPLEThai/pple-today/pull/271) [`bce56c5`](https://github.com/PPLEThai/pple-today/commit/bce56c59edc72493953cf66a0871b0046f62d3ea) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-519] Reaction disappear when add the comment](https://linear.app/snts/issue/PPLE-519/reaction-disappear-when-add-the-comment)

- [#265](https://github.com/PPLEThai/pple-today/pull/265) [`f5820ce`](https://github.com/PPLEThai/pple-today/commit/f5820ce9bb8e0671c40c445efd6eebe64a5d605c) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-544] Fix image dpi scale](https://linear.app/snts/issue/PPLE-544/fix-image-dpi-scale)

- [#269](https://github.com/PPLEThai/pple-today/pull/269) [`6097ef1`](https://github.com/PPLEThai/pple-today/commit/6097ef123f1d0d993b65bc8afaa9906392a4968b) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-536] Safe area padding bottom in drawer](https://linear.app/snts/issue/PPLE-536/safe-area-padding-bottom-in-drawer)

## 0.9.1

### Patch Changes

- [#256](https://github.com/PPLEThai/pple-today/pull/256) [`9ca3ad2`](https://github.com/PPLEThai/pple-today/commit/9ca3ad2bf1d26e63d271b01396b886683e0a4684) Thanks [@miello](https://github.com/miello)! - [[PPLE-515] Decode HTML in Activity Page](https://linear.app/snts/issue/PPLE-515/decode-html-in-activity-page)

- [#258](https://github.com/PPLEThai/pple-today/pull/258) [`0b3441c`](https://github.com/PPLEThai/pple-today/commit/0b3441c879c1ff64f977bf700699ae5bf2828fd8) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-535] Scroll stuck in Followed Content](https://linear.app/snts/issue/PPLE-535/scroll-stuck-in-followed-content)

## 0.9.0

### Minor Changes

- [#234](https://github.com/PPLEThai/pple-today/pull/234) [`f999258`](https://github.com/PPLEThai/pple-today/commit/f999258dfc02d568d97b44fd0946bb26db47416b) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-268] Improve Lightbox](https://linear.app/snts/issue/PPLE-268/improve-lightbox)

- [#221](https://github.com/PPLEThai/pple-today/pull/221) [`41d1507`](https://github.com/PPLEThai/pple-today/commit/41d150789fda8f5cc7425c2ab7f0736078455eed) Thanks [@miello](https://github.com/miello)! - [[PPLE-485] Send Notification For External User](https://linear.app/snts/issue/PPLE-485/send-notification-for-external-user)
  [[PPLE-484] List Notification](https://linear.app/snts/issue/PPLE-484/list-notification)
  [[PPLE-483] Read Notification](https://linear.app/snts/issue/PPLE-483/read-notification)

- [#248](https://github.com/PPLEThai/pple-today/pull/248) [`05ec8b0`](https://github.com/PPLEThai/pple-today/commit/05ec8b0450fa45ffac991e19ab9be0079d96a4d4) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-502] Election Detail](chayaponarpayatam2004/pple-502-election-detail)

- [#233](https://github.com/PPLEThai/pple-today/pull/233) [`25595d5`](https://github.com/PPLEThai/pple-today/commit/25595d590ed436a969b5ef2a6fb280f01bbf95ac) Thanks [@ChanatpakornS](https://github.com/ChanatpakornS)! - [[PPLE-447] My Poll](https://linear.app/snts/issue/PPLE-447/my-poll)

  [[PPLE-448] My Election](https://linear.app/snts/issue/PPLE-448/my-election)

- [#244](https://github.com/PPLEThai/pple-today/pull/244) [`5943cbe`](https://github.com/PPLEThai/pple-today/commit/5943cbe49aff9f645ff28b4e776951d5955935c7) Thanks [@miello](https://github.com/miello)! - [[PPLE-513] Use Image Server From PPLE](https://linear.app/snts/issue/PPLE-513/use-image-server-from-pple)

### Patch Changes

- [#254](https://github.com/PPLEThai/pple-today/pull/254) [`a20a236`](https://github.com/PPLEThai/pple-today/commit/a20a2361d12cc829d0a4f322fee897c18b87bcb7) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-526] Display version in profile page](https://linear.app/snts/issue/PPLE-526/display-version-in-profile-page)

## 0.8.1

### Patch Changes

- [#227](https://github.com/PPLEThai/pple-today/pull/227) [`4601c72`](https://github.com/PPLEThai/pple-today/commit/4601c72f404ff08bbc93fd2f7c6a9b664530162d) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-362] Can click Connect Facebook Page again after have clicked](https://linear.app/snts/issue/PPLE-362/can-click-connect-facebook-page-again-after-have-clicked)

- [#235](https://github.com/PPLEThai/pple-today/pull/235) [`8d79b81`](https://github.com/PPLEThai/pple-today/commit/8d79b81a27997381b1a21cee18946d271c7660d7) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-521] Fix Overflow name in feed](https://linear.app/snts/issue/PPLE-521/fix-overflow-name-in-feed)

## 0.8.0

### Minor Changes

- [#223](https://github.com/PPLEThai/pple-today/pull/223) [`c8cc567`](https://github.com/PPLEThai/pple-today/commit/c8cc5674c7d9cf3caa8edc0ddf180278a4b9c218) Thanks [@Anon-136](https://github.com/Anon-136)! - [BREAKING [PPLE-330] Fix performance issue on RN new arch](https://linear.app/snts/issue/PPLE-330/fix-performance-issue-on-rn-new-arch)

- [#212](https://github.com/PPLEThai/pple-today/pull/212) [`ae1183c`](https://github.com/PPLEThai/pple-today/commit/ae1183cc6e61a537e1bc5392bee95a467126ec30) Thanks [@miello](https://github.com/miello)! - [[PPLE-471] [Mini App] Integrate WebView page for mini app](https://linear.app/snts/issue/PPLE-471/mini-app-integrate-webview-page-for-mini-app)

- [#222](https://github.com/PPLEThai/pple-today/pull/222) [`9b39a50`](https://github.com/PPLEThai/pple-today/commit/9b39a50267b12250e4a0e4a814fae7d4a79c78ee) Thanks [@miello](https://github.com/miello)! - [[PPLE-509] [Mini App] Implement Slug for Mini App](https://linear.app/snts/issue/PPLE-509/mini-app-implement-slug-for-mini-app)

- [#213](https://github.com/PPLEThai/pple-today/pull/213) [`1228a4a`](https://github.com/PPLEThai/pple-today/commit/1228a4af3cc71189851bc98b8da214bafcc947eb) Thanks [@miello](https://github.com/miello)! - [[PPLE-472] [Mini App] Implement example app which will represent mini app](https://linear.app/snts/issue/PPLE-472/mini-app-implement-example-app-which-will-represent-mini-app)

- [#209](https://github.com/PPLEThai/pple-today/pull/209) [`c8c8f19`](https://github.com/PPLEThai/pple-today/commit/c8c8f192d2653f2d21a8dfb4e6ba8550143be5bd) Thanks [@ChanatpakornS](https://github.com/ChanatpakornS)! - [[PPLE-224] Poll Card UI](https://linear.app/snts/issue/PPLE-224/poll-card-ui)

  [[PPLE-225] Poll Page UI](https://linear.app/snts/issue/PPLE-225/poll-card-detail-page-ui)

- [#205](https://github.com/PPLEThai/pple-today/pull/205) [`75c2bb2`](https://github.com/PPLEThai/pple-today/commit/75c2bb2ac5417c294b7a2d891afe004c40efe660) Thanks [@miello](https://github.com/miello)! - [[PPLE-470] [MIni App] Implement token exchange endpoint API](https://linear.app/snts/issue/PPLE-470/mini-app-implement-token-exchange-endpoint-api)
  [[PPLE-468] [Mini App] Implement list mini apps endpoint for mobile application](https://linear.app/snts/issue/PPLE-468/mini-app-implement-list-mini-apps-endpoint-for-mobile-application)
  [[PPLE-467] [Mini App] Add mini app schema for PPLE Today API](https://linear.app/snts/issue/PPLE-467/mini-app-add-mini-app-schema-for-pple-today-api)

- [#220](https://github.com/PPLEThai/pple-today/pull/220) [`63b44e4`](https://github.com/PPLEThai/pple-today/commit/63b44e4f82810cc11155a4fcb32b11234df92385) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-458] Follow Many Topics in feed](https://linear.app/snts/issue/PPLE-458/remove-topic-tabs-in-feed)

### Patch Changes

- [#218](https://github.com/PPLEThai/pple-today/pull/218) [`3657247`](https://github.com/PPLEThai/pple-today/commit/36572473e5983e723e7cbeca8c7481e9975a7307) Thanks [@ChanatpakornS](https://github.com/ChanatpakornS)! - [[PPLE-226] poll card integrate](https://linear.app/snts/issue/PPLE-226/poll-card-integrate)

  [[PPLE-227] Poll Card Detail Page Integrate](https://linear.app/snts/issue/PPLE-227/poll-card-detail-page-integrate)

  [[PPLE-455] Poll Feed in Activity Tab](https://linear.app/snts/issue/PPLE-455/poll-feed-in-activity-tab)

  [[PPLE-508] Archived Poll should not be sent in Feed API](https://linear.app/snts/issue/PPLE-508/bug-archived-poll-should-not-be-sent-in-feed-api)

- [#204](https://github.com/PPLEThai/pple-today/pull/204) [`da558ba`](https://github.com/PPLEThai/pple-today/commit/da558ba1ac3c9dad8344e551140802f71175277e) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-440] click home button to scroll to top](https://linear.app/snts/issue/PPLE-440/click-home-button-to-scroll-to-top)

- [#215](https://github.com/PPLEThai/pple-today/pull/215) [`cd91f59`](https://github.com/PPLEThai/pple-today/commit/cd91f595ef788ca3392be458eacce39059c05b75) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-465] Android Signing](https://linear.app/snts/issue/PPLE-465/android-signing)

- [#206](https://github.com/PPLEThai/pple-today/pull/206) [`ee51e01`](https://github.com/PPLEThai/pple-today/commit/ee51e012cdbb3fd0d14ed56df30d3b5c9dccf860) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-352] Lock user to not able to swipe while logging in](https://linear.app/snts/issue/PPLE-352/lock-user-to-not-able-to-swipe-while-logging-in)

- [#207](https://github.com/PPLEThai/pple-today/pull/207) [`3f8ce62`](https://github.com/PPLEThai/pple-today/commit/3f8ce625b16a65a8ed6c18a2c3b0cf074a4fe0b5) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-486] Fix election slides collapse sometimes](https://linear.app/snts/issue/PPLE-486/fix-election-slides-collapse-sometimes)

- [#208](https://github.com/PPLEThai/pple-today/pull/208) [`b280031`](https://github.com/PPLEThai/pple-today/commit/b280031eddc43e5c268a8d9055da0a344607171e) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-429] Fix default background as gray when loading](https://linear.app/snts/issue/PPLE-429/fix-default-background-as-gray-when-loading)

- Updated dependencies [[`74e6306`](https://github.com/PPLEThai/pple-today/commit/74e6306980d5f0ec2c4054afd71132d72989e95c), [`c8cc567`](https://github.com/PPLEThai/pple-today/commit/c8cc5674c7d9cf3caa8edc0ddf180278a4b9c218), [`c8c8f19`](https://github.com/PPLEThai/pple-today/commit/c8c8f192d2653f2d21a8dfb4e6ba8550143be5bd)]:
  - @pple-today/ui@0.3.1
  - expo-scroll-forwarder@0.2.1
  - @pple-today/api-client@0.3.2

## 0.7.1

### Patch Changes

- [#202](https://github.com/PPLEThai/pple-today/pull/202) [`8778b47`](https://github.com/PPLEThai/pple-today/commit/8778b474fc3631f76509de2fc5b4416ccfa25e0a) Thanks [@Anon-136](https://github.com/Anon-136)! - fix: condition of poll feed

## 0.7.0

### Minor Changes

- [#196](https://github.com/PPLEThai/pple-today/pull/196) [`0c76ce6`](https://github.com/PPLEThai/pple-today/commit/0c76ce68da8a62ca0c6866d63d67cbaf20baa313) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-454] Activity List Page](https://linear.app/snts/issue/PPLE-454/activity-list-page)

- [#195](https://github.com/PPLEThai/pple-today/pull/195) [`d6c30e6`](https://github.com/PPLEThai/pple-today/commit/d6c30e6a27f416848f9efab6cf2e7016b724fa8f) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-238] Activity Card](https://linear.app/snts/issue/PPLE-238/activity-card)
  [[PPLE-237] Activity Page](https://linear.app/snts/issue/PPLE-237/activity-page)

- [#201](https://github.com/PPLEThai/pple-today/pull/201) [`afa844d`](https://github.com/PPLEThai/pple-today/commit/afa844d8152b7fb3c19b467c96c41281617d9c2b) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-461] Activity Integrate](https://linear.app/snts/issue/PPLE-461/activity-integrate-with-api)

### Patch Changes

- [#197](https://github.com/PPLEThai/pple-today/pull/197) [`fb0d327`](https://github.com/PPLEThai/pple-today/commit/fb0d327037e80b957779798d669b0da214270b53) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-464] Fix Unique Routing](https://linear.app/snts/issue/PPLE-464/fix-unique-routing)

- [#181](https://github.com/PPLEThai/pple-today/pull/181) [`48e911b`](https://github.com/PPLEThai/pple-today/commit/48e911b6ee8fcc639eb1ccb0538ce9d44f837bc9) Thanks [@ChanatpakornS](https://github.com/ChanatpakornS)! - [[PPLE-305] Search Page](https://linear.app/snts/issue/PPLE-305/search-page)

- [#193](https://github.com/PPLEThai/pple-today/pull/193) [`83dc1f4`](https://github.com/PPLEThai/pple-today/commit/83dc1f4bccb6c492bea792de1303b55f3ac77e62) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-460] Compress image when image upload election](https://linear.app/snts/issue/PPLE-460/compress-image-when-image-upload-election)

## 0.6.2

### Patch Changes

- [#180](https://github.com/PPLEThai/pple-today/pull/180) [`432dc51`](https://github.com/PPLEThai/pple-today/commit/432dc510239696f31873b2825bfe679c3629e4fb) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-438] Fix when comment keyboard is not appear](https://linear.app/snts/issue/PPLE-438/fix-when-comment-keyboard-is-not-appear)
  [[PPLE-398] สส ของคุณชนขอบบน](https://linear.app/snts/issue/PPLE-398/สส-ของคุณชนขอบบน)
  [[PPLE-424] Update Feed styles due to font change](https://linear.app/snts/issue/PPLE-424/update-feed-styles-due-to-font-change)
  [[PPLE-425] Link to user when click on avatar](https://linear.app/snts/issue/PPLE-425/link-to-user-when-click-on-avatar)

- [#189](https://github.com/PPLEThai/pple-today/pull/189) [`26f4a5b`](https://github.com/PPLEThai/pple-today/commit/26f4a5b6917ae7b65b4ff5c64cb78ba3af7f2309) Thanks [@Anon-136](https://github.com/Anon-136)! - fix: playground camera for test

## 0.6.1

### Patch Changes

- [#184](https://github.com/PPLEThai/pple-today/pull/184) [`631bb09`](https://github.com/PPLEThai/pple-today/commit/631bb0935488f53ee7119f4b1c6cb97070386c20) Thanks [@Anon-136](https://github.com/Anon-136)! - fix: add camera permision

## 0.6.0

### Minor Changes

- [#173](https://github.com/PPLEThai/pple-today/pull/173) [`804435c`](https://github.com/PPLEThai/pple-today/commit/804435cafa4a5a521345ec766ec8d2f10ebb0a0e) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-211] Election Detail Page UI](https://linear.app/snts/issue/PPLE-211/election-detail-page-ui)
  [[PPLE-212] Election Detail Page Integrate](https://linear.app/snts/issue/PPLE-212/election-detail-page-integrate)

- [#166](https://github.com/PPLEThai/pple-today/pull/166) [`716ed59`](https://github.com/PPLEThai/pple-today/commit/716ed59316d43e0203e41417f2f8ffafe4866c7c) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-101] Election Card In Feed Integrate](https://linear.app/snts/issue/PPLE-101/election-card-in-feed-integrate)

- [#154](https://github.com/PPLEThai/pple-today/pull/154) [`763a1a0`](https://github.com/PPLEThai/pple-today/commit/763a1a0dddd342cde1a38aab8fe0997650157d2e) Thanks [@ChanatpakornS](https://github.com/ChanatpakornS)! - [[PPLE-333] User detail UI](https://linear.app/snts/issue/PPLE-333/user-detail-page-ui)

  [[PPLE-334] User detail Integration](https://linear.app/snts/issue/PPLE-334/user-detail-integrate)

  [[PPLE-399] 2 Announcement Section](https://linear.app/snts/issue/PPLE-399/2-announcement-section)

- [#163](https://github.com/PPLEThai/pple-today/pull/163) [`b4cb326`](https://github.com/PPLEThai/pple-today/commit/b4cb326c36c4a0d59f9c1ca146a83fbba486f505) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-208] Election Card UI](https://linear.app/snts/issue/PPLE-208/election-card-ui)

- [#179](https://github.com/PPLEThai/pple-today/pull/179) [`142fcc1`](https://github.com/PPLEThai/pple-today/commit/142fcc155f5c23de33816e9b3e80c915da976886) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-412] Vote Page](https://linear.app/snts/issue/PPLE-412/vote-page)
  [[PPLE-413] Vote Page and Submit Integrate](https://linear.app/snts/issue/PPLE-413/vote-submit-integrate)

- [#165](https://github.com/PPLEThai/pple-today/pull/165) [`979986e`](https://github.com/PPLEThai/pple-today/commit/979986e2b65884852c50b249d170e69e6af28106) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-209] Election Card Integrate](https://linear.app/snts/issue/PPLE-209/election-card-integrate)

- [#175](https://github.com/PPLEThai/pple-today/pull/175) [`29233d9`](https://github.com/PPLEThai/pple-today/commit/29233d99508e57738adbf7d10bc5a473e7663f48) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-411] Get User's Image Face for Voting](https://linear.app/snts/issue/PPLE-411/get-users-image-face-for-voting)

- [#174](https://github.com/PPLEThai/pple-today/pull/174) [`08a950a`](https://github.com/PPLEThai/pple-today/commit/08a950ab76652461268a138db9b28de225e35937) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-410] Get User's Location for Voting](https://linear.app/snts/issue/PPLE-410/get-users-location-for-voting)

### Patch Changes

- Updated dependencies [[`572e86c`](https://github.com/PPLEThai/pple-today/commit/572e86c9af4a114c9c676ddec46a27d9b3f33662), [`b4cb326`](https://github.com/PPLEThai/pple-today/commit/b4cb326c36c4a0d59f9c1ca146a83fbba486f505), [`979986e`](https://github.com/PPLEThai/pple-today/commit/979986e2b65884852c50b249d170e69e6af28106), [`08a950a`](https://github.com/PPLEThai/pple-today/commit/08a950ab76652461268a138db9b28de225e35937)]:
  - @pple-today/ui@0.3.0

## 0.5.2

### Patch Changes

- [#149](https://github.com/PPLEThai/pple-today/pull/149) [`6c67072`](https://github.com/PPLEThai/pple-today/commit/6c67072b7e93940058421e56647a0095d2241ecb) Thanks [@Anon-136](https://github.com/Anon-136)! - fix: invalidate every use query get request on refresh

## 0.5.1

### Patch Changes

- [#145](https://github.com/PPLEThai/pple-today/pull/145) [`4482483`](https://github.com/PPLEThai/pple-today/commit/44824836524a212d0eccbf9fa0378a90367d33b1) Thanks [@Anon-136](https://github.com/Anon-136)! - fix: hide announcment when there is no length is 0

- [#147](https://github.com/PPLEThai/pple-today/pull/147) [`2e748ce`](https://github.com/PPLEThai/pple-today/commit/2e748cee135871d9e258bba1d038b88102ce9912) Thanks [@Anon-136](https://github.com/Anon-136)! - fix: fix follow suggestion empty state and follow button state

## 0.5.0

### Minor Changes

- [#109](https://github.com/PPLEThai/pple-today/pull/109) [`6f86a7e`](https://github.com/PPLEThai/pple-today/commit/6f86a7e5b4f8d959cf5880e6a9d0f1f3c56a3213) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-250] Hashtag Detail UI](https://linear.app/snts/issue/PPLE-250/hashtag-detail-ui)
  [[PPLE-251] Hashtag Detail Integrate](https://linear.app/snts/issue/PPLE-251/hashtag-detail-integrate)

- [#126](https://github.com/PPLEThai/pple-today/pull/126) [`9e95435`](https://github.com/PPLEThai/pple-today/commit/9e954352ed570e77a8476e71b79c9d7678493f7a) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-228] Follow Suggestion UI](https://linear.app/snts/issue/PPLE-228/follow-suggestion-ui)

- [#121](https://github.com/PPLEThai/pple-today/pull/121) [`296cad5`](https://github.com/PPLEThai/pple-today/commit/296cad573b886e0f549d7578faa2869c4a25e813) Thanks [@miello](https://github.com/miello)! - [[PPLE-378] [SSO] Integrate with member system](https://linear.app/snts/issue/PPLE-378/sso-integrate-with-member-system)

- [#127](https://github.com/PPLEThai/pple-today/pull/127) [`1eac333`](https://github.com/PPLEThai/pple-today/commit/1eac3335790c1261ac98638e3e9c7ca3e462c129) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-230] Follow Suggestion List UI](https://linear.app/snts/issue/PPLE-230/follow-suggestion-list-ui)

- [#136](https://github.com/PPLEThai/pple-today/pull/136) [`cda8683`](https://github.com/PPLEThai/pple-today/commit/cda86830b2f9bba377b51406937dc7d5c19da50c) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-383] Topic Detail Page](https://linear.app/snts/issue/PPLE-383/topic-detail-page)

- [#120](https://github.com/PPLEThai/pple-today/pull/120) [`5f31275`](https://github.com/PPLEThai/pple-today/commit/5f31275304155f323a931565087472432c559851) Thanks [@miello](https://github.com/miello)! - [[PPLE-381] [API] Refactor file path in database schema](https://linear.app/snts/issue/PPLE-381/api-refactor-file-path-in-database-schema)

- [#105](https://github.com/PPLEThai/pple-today/pull/105) [`f628877`](https://github.com/PPLEThai/pple-today/commit/f62887776147b67ff799bf60b06aec6464f987ca) Thanks [@ChanatpakornS](https://github.com/ChanatpakornS)! - [[PPLE-302] followed content UI integrate](https://linear.app/snts/issue/PPLE-302/followed-content-ui-and-integrate)

- [#103](https://github.com/PPLEThai/pple-today/pull/103) [`65f8bf0`](https://github.com/PPLEThai/pple-today/commit/65f8bf07d27689b00661f8eba1c421c06a11105c) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-215] Announcement Detail Page](https://linear.app/snts/issue/PPLE-215/announcement-detail-page)

- [#100](https://github.com/PPLEThai/pple-today/pull/100) [`b1d6363`](https://github.com/PPLEThai/pple-today/commit/b1d63633825dec8145450eae631d1a4a5e14e3f8) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-216] Announcement List Page](https://linear.app/snts/issue/PPLE-216/announcement-list-page)

- [#116](https://github.com/PPLEThai/pple-today/pull/116) [`1666db8`](https://github.com/PPLEThai/pple-today/commit/1666db80569ca89386225fff58b1b4b3c6665516) Thanks [@TeeGoood](https://github.com/TeeGoood)! - [[PPLE-313] [API] create user ballot endpoint](https://linear.app/snts/issue/PPLE-313/api-create-user-ballot-endpoint)

- [#117](https://github.com/PPLEThai/pple-today/pull/117) [`75513b9`](https://github.com/PPLEThai/pple-today/commit/75513b9c49f8c37b4b469894b873c2a3201d2d8d) Thanks [@ChanatpakornS](https://github.com/ChanatpakornS)! - [[PPLE-298] Announcement in Official Page](https://linear.app/snts/issue/PPLE-298/announcement-in-official-page)

- [#123](https://github.com/PPLEThai/pple-today/pull/123) [`8df4e1e`](https://github.com/PPLEThai/pple-today/commit/8df4e1e17847d8023dec7827f8042314bf279ae9) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-222] Feed Filter with Topics](https://linear.app/snts/issue/PPLE-222/feed-filter-with-topics)

- [#118](https://github.com/PPLEThai/pple-today/pull/118) [`a62edcc`](https://github.com/PPLEThai/pple-today/commit/a62edccc2575944fa67609bebc39fa682e7fb0e8) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-291] Refresh Feed](https://linear.app/snts/issue/PPLE-291/refresh-feed)

- [#114](https://github.com/PPLEThai/pple-today/pull/114) [`c6d9bbf`](https://github.com/PPLEThai/pple-today/commit/c6d9bbf7ae9c454fd6e6671353b41baa31fd034f) Thanks [@ChanatpakornS](https://github.com/ChanatpakornS)! - [[PPLE-206] Official Page Header](https://linear.app/snts/issue/PPLE-206/official-page-header)

- [#140](https://github.com/PPLEThai/pple-today/pull/140) [`63d3100`](https://github.com/PPLEThai/pple-today/commit/63d31001c929e6f0a471077411593b5527fa1163) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-229] Follow Suggestion Integrate](https://linear.app/snts/issue/PPLE-229/follow-suggestion-integrate)
  [[PPLE-231] Follow Suggestion List Integrate](https://linear.app/snts/issue/PPLE-231/follow-suggestion-list-integrate)
  [[PPLE-236] Topic Suggestion List Page Integrate](https://linear.app/snts/issue/PPLE-236/topic-suggestion-list-page-integrate)
  [[PPLE-233] Topic Suggestion Integrate](https://linear.app/snts/issue/PPLE-233/topic-suggestion-integrate)

- [#129](https://github.com/PPLEThai/pple-today/pull/129) [`523fcd3`](https://github.com/PPLEThai/pple-today/commit/523fcd35b3ae343362b27583932000df6f074e51) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-232] Topic Suggestion UI](https://linear.app/snts/issue/PPLE-232/topic-suggestion-ui)

- [#130](https://github.com/PPLEThai/pple-today/pull/130) [`b5287e4`](https://github.com/PPLEThai/pple-today/commit/b5287e47dea360517386f00dfda932d21be1dddc) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-234] Topic Suggestion List Page UI](https://linear.app/snts/issue/PPLE-234/topic-suggestion-list-page-ui)

### Patch Changes

- [#141](https://github.com/PPLEThai/pple-today/pull/141) [`13f4603`](https://github.com/PPLEThai/pple-today/commit/13f4603292f2935242308871e2a81a6f2b5ca839) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-387] Fix hide Add Facebook Page if no access](https://linear.app/snts/issue/PPLE-387/fix-hide-add-facebook-page-if-no-access)

- [#134](https://github.com/PPLEThai/pple-today/pull/134) [`45ece33`](https://github.com/PPLEThai/pple-today/commit/45ece33f9993e07d47cd518d698586b46c74b8a9) Thanks [@ChanatpakornS](https://github.com/ChanatpakornS)! - [[PPLE-382] Followed content with new tags design modal](https://linear.app/snts/issue/PPLE-382/followed-content-with-new-tags-design-modal)

- [#122](https://github.com/PPLEThai/pple-today/pull/122) [`d26e900`](https://github.com/PPLEThai/pple-today/commit/d26e9006b48c170b91affa8274d2022ea558f009) Thanks [@ChanatpakornS](https://github.com/ChanatpakornS)! - [[PPLE-364] Edit address scroll height](https://linear.app/snts/issue/PPLE-364/edit-address-scroll-height)

  [[PPLE-371] Compress Image in ImagePicker](https://linear.app/snts/issue/PPLE-371/improve-compress-image-in-imagepicker)

  [[PPLE-375] Handle long text](https://linear.app/snts/issue/PPLE-375/improve-handle-long-text)

- [#99](https://github.com/PPLEThai/pple-today/pull/99) [`5e5883e`](https://github.com/PPLEThai/pple-today/commit/5e5883edf54a4d2ea062be07d5eeae95f255c63a) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-355] Update comment and connect facebook page](https://linear.app/snts/issue/PPLE-355/update-comment-and-connect-facebook-page)

- [#138](https://github.com/PPLEThai/pple-today/pull/138) [`3705936`](https://github.com/PPLEThai/pple-today/commit/37059365f2ef550e9ec9b34967219ac12066c996) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-372] Change font to system font on IOS](https://linear.app/snts/issue/PPLE-372/change-font-to-system-font-on-ios)
  [[PPLE-368] Fix my point margin in profile setting](https://linear.app/snts/issue/PPLE-368/fix-my-point-margin-in-profile-setting)

- [#113](https://github.com/PPLEThai/pple-today/pull/113) [`a277f86`](https://github.com/PPLEThai/pple-today/commit/a277f86ffefc0d8da80b26b116337864f452b32c) Thanks [@miello](https://github.com/miello)! - [[PPLE-367] [API] Improve DX in fetch client interceptor](https://linear.app/snts/issue/PPLE-367/api-improve-dx-in-fetch-client-interceptor)

- [#133](https://github.com/PPLEThai/pple-today/pull/133) [`85f7c96`](https://github.com/PPLEThai/pple-today/commit/85f7c9664bb29b1ae286af304389137817582656) Thanks [@ChanatpakornS](https://github.com/ChanatpakornS)! - [[PPLE-213] Party Info](https://linear.app/snts/issue/PPLE-213/party-info)

- [#96](https://github.com/PPLEThai/pple-today/pull/96) [`ca5323e`](https://github.com/PPLEThai/pple-today/commit/ca5323e773cf34cebb357972cd25a479f1c960a3) Thanks [@miello](https://github.com/miello)! - [[PPLE-358] [API] Allows type-only import from API](https://linear.app/snts/issue/PPLE-358/api-allows-type-only-import-from-api)

- [#110](https://github.com/PPLEThai/pple-today/pull/110) [`856f614`](https://github.com/PPLEThai/pple-today/commit/856f614e924a8596fb634f0bd3c9c573d4155fd0) Thanks [@ChanatpakornS](https://github.com/ChanatpakornS)! - [[PPLE-303] followed people UI integrate](https://linear.app/snts/issue/PPLE-303/followed-people-ui-and-integrate)

- [#111](https://github.com/PPLEThai/pple-today/pull/111) [`68bf6a4`](https://github.com/PPLEThai/pple-today/commit/68bf6a4292c7159a9213eca71c3594deaf247a09) Thanks [@ChanatpakornS](https://github.com/ChanatpakornS)! - [[PPLE-304] following topic management](https://linear.app/snts/issue/PPLE-304/followed-topic-ui-and-integrate)

- Updated dependencies [[`8ec7aeb`](https://github.com/PPLEThai/pple-today/commit/8ec7aeb678d9db9b56c15d28ec7330b59bba53a3), [`cda8683`](https://github.com/PPLEThai/pple-today/commit/cda86830b2f9bba377b51406937dc7d5c19da50c), [`b1d6363`](https://github.com/PPLEThai/pple-today/commit/b1d63633825dec8145450eae631d1a4a5e14e3f8), [`8df4e1e`](https://github.com/PPLEThai/pple-today/commit/8df4e1e17847d8023dec7827f8042314bf279ae9), [`3705936`](https://github.com/PPLEThai/pple-today/commit/37059365f2ef550e9ec9b34967219ac12066c996), [`a277f86`](https://github.com/PPLEThai/pple-today/commit/a277f86ffefc0d8da80b26b116337864f452b32c), [`63d3100`](https://github.com/PPLEThai/pple-today/commit/63d31001c929e6f0a471077411593b5527fa1163), [`523fcd3`](https://github.com/PPLEThai/pple-today/commit/523fcd35b3ae343362b27583932000df6f074e51), [`ca5323e`](https://github.com/PPLEThai/pple-today/commit/ca5323e773cf34cebb357972cd25a479f1c960a3)]:
  - @pple-today/api-client@0.3.2
  - @pple-today/ui@0.2.2

## 0.4.0

### Minor Changes

- [#92](https://github.com/PPLEThai/pple-today/pull/92) [`78a4b95`](https://github.com/PPLEThai/pple-today/commit/78a4b9537fd8dd42bb6a7253860062c6cceecd05) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-220] Post Detail Page Integrate](https://linear.app/snts/issue/PPLE-220/post-detail-page-integrate)

- [#85](https://github.com/PPLEThai/pple-today/pull/85) [`e0ee9cf`](https://github.com/PPLEThai/pple-today/commit/e0ee9cf9deb103059b6b6dc95d7d355a78247df3) Thanks [@miello](https://github.com/miello)! - [[PPLE-329] Refactor project structure to support multiple api services](https://linear.app/snts/issue/PPLE-329/refactor-project-structure-to-support-multiple-api-services)

- [#81](https://github.com/PPLEThai/pple-today/pull/81) [`6975dfe`](https://github.com/PPLEThai/pple-today/commit/6975dfee6559d3525934ee025749d6730a9e1b55) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-300] Link Facebook Page UI & Integrate](https://linear.app/snts/issue/PPLE-300/link-facebook-page-ui-and-integrate)

- [#88](https://github.com/PPLEThai/pple-today/pull/88) [`fdfb5ff`](https://github.com/PPLEThai/pple-today/commit/fdfb5ffea6c4bf1e10c18e0698250f7d3f68fefe) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-219] Post Detail Page UI](https://linear.app/snts/issue/PPLE-219/post-detail-page-ui)

- [#94](https://github.com/PPLEThai/pple-today/pull/94) [`1ef583f`](https://github.com/PPLEThai/pple-today/commit/1ef583f01f5c27c1a043f0f01534ade6bae56a27) Thanks [@ChanatpakornS](https://github.com/ChanatpakornS)! - [[PPLE-299] Edit profile page](https://linear.app/snts/issue/PPLE-299/edit-profile-page)

### Patch Changes

- [#80](https://github.com/PPLEThai/pple-today/pull/80) [`c73bd3d`](https://github.com/PPLEThai/pple-today/commit/c73bd3d9f16ebf020d92245e35256836136b799d) Thanks [@miello](https://github.com/miello)! - [[PPLE-325] [API] Facebook linked page not working](https://linear.app/snts/issue/PPLE-325/api-facebook-linked-page-not-working)

- [#76](https://github.com/PPLEThai/pple-today/pull/76) [`09c382f`](https://github.com/PPLEThai/pple-today/commit/09c382f54bd412f8ea187cbf7983ac7d8685966d) Thanks [@Anon-136](https://github.com/Anon-136)! - feat: register user

- [#91](https://github.com/PPLEThai/pple-today/pull/91) [`f21d5e7`](https://github.com/PPLEThai/pple-today/commit/f21d5e7e3584efb1971db08494ff6880f3cfd059) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-353] Coming Soon](https://linear.app/snts/issue/PPLE-353/coming-soon)

- [#84](https://github.com/PPLEThai/pple-today/pull/84) [`4018e76`](https://github.com/PPLEThai/pple-today/commit/4018e762a4a1d2c437fb7a2a303ea190e62a08a5) Thanks [@ChanatpakornS](https://github.com/ChanatpakornS)! - [PPLE-278] Integrated Onboarding

- [#78](https://github.com/PPLEThai/pple-today/pull/78) [`8f9a3ea`](https://github.com/PPLEThai/pple-today/commit/8f9a3ea9be106bc4816f84bab4fbbccf5b38855c) Thanks [@miello](https://github.com/miello)! - [[PPLE-295] [API] Fail to get banner](https://linear.app/snts/issue/PPLE-295/api-fail-to-get-banner)

- Updated dependencies [[`6975dfe`](https://github.com/PPLEThai/pple-today/commit/6975dfee6559d3525934ee025749d6730a9e1b55), [`fdfb5ff`](https://github.com/PPLEThai/pple-today/commit/fdfb5ffea6c4bf1e10c18e0698250f7d3f68fefe), [`4018e76`](https://github.com/PPLEThai/pple-today/commit/4018e762a4a1d2c437fb7a2a303ea190e62a08a5)]:
  - @pple-today/ui@0.2.1
  - @pple-today/api-client@0.3.1

## 0.3.0

### Minor Changes

- [#60](https://github.com/PPLEThai/pple-today/pull/60) [`c24f94e`](https://github.com/PPLEThai/pple-today/commit/c24f94ee07064c71a21007e125de4b21a8d1bb6d) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-99] Post Card UI](https://linear.app/snts/issue/PPLE-99/post-card-ui)

- [#71](https://github.com/PPLEThai/pple-today/pull/71) [`27e34fd`](https://github.com/PPLEThai/pple-today/commit/27e34fdc4cfa9cea948f4e5196a9b7ea8a583a7f) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-103] User Profile Setting](https://linear.app/snts/issue/PPLE-103/user-profile-setting)

- [#65](https://github.com/PPLEThai/pple-today/pull/65) [`30e3c62`](https://github.com/PPLEThai/pple-today/commit/30e3c62ae4e662c850eab10f0c65f9ba85a63c49) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-218] Post Card Integrate](https://linear.app/snts/issue/PPLE-218/post-card-integrate)

- [#68](https://github.com/PPLEThai/pple-today/pull/68) [`c8208f7`](https://github.com/PPLEThai/pple-today/commit/c8208f7a1102021faeb786aa982104abc49f134a) Thanks [@ChanatpakornS](https://github.com/ChanatpakornS)! - [[PPLE-252] onboard name and profile image](https://linear.app/snts/issue/PPLE-252/1-onboard-name-and-profile-image)

### Patch Changes

- Updated dependencies [[`c24f94e`](https://github.com/PPLEThai/pple-today/commit/c24f94ee07064c71a21007e125de4b21a8d1bb6d), [`27e34fd`](https://github.com/PPLEThai/pple-today/commit/27e34fdc4cfa9cea948f4e5196a9b7ea8a583a7f), [`30e3c62`](https://github.com/PPLEThai/pple-today/commit/30e3c62ae4e662c850eab10f0c65f9ba85a63c49)]:
  - @pple-today/ui@0.2.0
  - @pple-today/api-client@0.3.0

## 0.2.0

### Minor Changes

- [#27](https://github.com/PPLEThai/pple-today/pull/27) [`f284264`](https://github.com/PPLEThai/pple-today/commit/f2842645e0998c6e7f71d4a8a679e6965b61d9c5) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-180] Feed Structure + Pager View](https://linear.app/snts/issue/PPLE-180/pager)

- [#41](https://github.com/PPLEThai/pple-today/pull/41) [`694f591`](https://github.com/PPLEThai/pple-today/commit/694f59156ac37cd2681469f273a5fcb14e888ed2) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-164] Carousel](https://linear.app/snts/issue/PPLE-164/carousel)

- [#51](https://github.com/PPLEThai/pple-today/pull/51) [`2a2095a`](https://github.com/PPLEThai/pple-today/commit/2a2095a6ca259ea29efc402f7d2a5a6f38fe05f1) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-102] Announcement Slide Integrate](https://linear.app/snts/issue/PPLE-102/announcement-slide-integrate)

- [#49](https://github.com/PPLEThai/pple-today/pull/49) [`b53cb41`](https://github.com/PPLEThai/pple-today/commit/b53cb41e970c77802cf9e45a6b049facd842a23b) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-163] Banner Integrate](https://linear.app/snts/issue/PPLE-163/banner-integrate)
  [[PPLE-165] User Info](https://linear.app/snts/issue/PPLE-165/user-info)
  [[PPLE-221] Main Header](https://linear.app/snts/issue/PPLE-221/main-header)

- [#21](https://github.com/PPLEThai/pple-today/pull/21) [`3785323`](https://github.com/PPLEThai/pple-today/commit/378532394f5201053c1ab4e23eb178a9b9f0de0c) Thanks [@miello](https://github.com/miello)! - [PPLE-169] Restructure backend convention to use class

- [#45](https://github.com/PPLEThai/pple-today/pull/45) [`3fe274f`](https://github.com/PPLEThai/pple-today/commit/3fe274f63a5e112086581e6ef1b09715e57ad1d1) Thanks [@Anon-136](https://github.com/Anon-136)! - [[PPLE-214] Announcement Card](https://linear.app/snts/issue/PPLE-214/announcement-card)

### Patch Changes

- [#50](https://github.com/PPLEThai/pple-today/pull/50) [`73d6ffa`](https://github.com/PPLEThai/pple-today/commit/73d6ffabd4dc159ca1a35e41904965babe10b8ee) Thanks [@miello](https://github.com/miello)! - [[PPLE-247] OIDC redirect not working in android](https://linear.app/snts/issue/PPLE-247/oidc-redirect-not-working-in-android)

- [#26](https://github.com/PPLEThai/pple-today/pull/26) [`582551a`](https://github.com/PPLEThai/pple-today/commit/582551a28c606889dae9f3711d94f1f5df360d71) Thanks [@Anon-136](https://github.com/Anon-136)! - fix: add more env for beta mobile deployment

- [#35](https://github.com/PPLEThai/pple-today/pull/35) [`c1db24b`](https://github.com/PPLEThai/pple-today/commit/c1db24be93cd2b3f59728268380d919b9fa276d0) Thanks [@miello](https://github.com/miello)! - [PPLE-204] Refactor plugin structure and default error stack trace

- [#19](https://github.com/PPLEThai/pple-today/pull/19) [`1f189ab`](https://github.com/PPLEThai/pple-today/commit/1f189abd417c91208bc646570f4b3d4d3b4971d2) Thanks [@rootEnginear](https://github.com/rootEnginear)! - - [PPLE-161] About Us API
  - Lock Node/PNPM versioning
  - Log user session
- Updated dependencies [[`f284264`](https://github.com/PPLEThai/pple-today/commit/f2842645e0998c6e7f71d4a8a679e6965b61d9c5), [`c4b77b4`](https://github.com/PPLEThai/pple-today/commit/c4b77b46708723d0a88a8551f0e1b794eb813c56), [`c1db24b`](https://github.com/PPLEThai/pple-today/commit/c1db24be93cd2b3f59728268380d919b9fa276d0), [`2f36ecb`](https://github.com/PPLEThai/pple-today/commit/2f36ecbfb1b04b3c345da13e482134991f356763), [`5b45391`](https://github.com/PPLEThai/pple-today/commit/5b45391ed4ff646d2916fd6aea67a0656df37ccf), [`694f591`](https://github.com/PPLEThai/pple-today/commit/694f59156ac37cd2681469f273a5fcb14e888ed2), [`3fe274f`](https://github.com/PPLEThai/pple-today/commit/3fe274f63a5e112086581e6ef1b09715e57ad1d1)]:
  - expo-scroll-forwarder@0.2.0
  - @pple-today/api-client@0.2.0
  - @pple-today/ui@0.1.1

## 0.1.1

### Patch Changes

- [`6ba3c08`](https://github.com/PPLEThai/pple-today/commit/6ba3c089b1f73607fef2229c62754975ca4b4a50) Thanks [@Anon-136](https://github.com/Anon-136)! - fix: crash app by adding missing package and update icon

## 0.1.0

### Minor Changes

- [#10](https://github.com/PPLEThai/pple-today/pull/10) [`63b354b`](https://github.com/PPLEThai/pple-today/commit/63b354b3af6a4519b690a904c507e9a20d2805ea) Thanks [@Anon-136](https://github.com/Anon-136)! - PPLE-120 Login with Zitadel Integrate

- [#11](https://github.com/PPLEThai/pple-today/pull/11) [`44b784f`](https://github.com/PPLEThai/pple-today/commit/44b784f573c741b294a03654851b572345fe9c99) Thanks [@miello](https://github.com/miello)! - [PPLE-121] Setup PPLE Today API client for mobile and backoffice frontend

- [#12](https://github.com/PPLEThai/pple-today/pull/12) [`29b2efa`](https://github.com/PPLEThai/pple-today/commit/29b2efa55ee2c899b6e039836f457f18d9a41690) Thanks [@miello](https://github.com/miello)! - [PPLE-119] Setup PPLE Today Frontend

- [#3](https://github.com/PPLEThai/pple-today/pull/3) [`8c57553`](https://github.com/PPLEThai/pple-today/commit/8c575534aa95c140c767b695fe7bd8b81a04bb13) Thanks [@Anon-136](https://github.com/Anon-136)! - [PPLE-63] Android Beta Distribution
  [PPLE-64] iOS Beta TestFlight

- [#15](https://github.com/PPLEThai/pple-today/pull/15) [`5ce66ae`](https://github.com/PPLEThai/pple-today/commit/5ce66ae0c00f13964e08f2c07882129b985e70e9) Thanks [@miello](https://github.com/miello)! - [PPLE-127] Implement basic auth system for pple today

### Patch Changes

- [#6](https://github.com/PPLEThai/pple-today/pull/6) [`afc362e`](https://github.com/PPLEThai/pple-today/commit/afc362ee7ffd97166ee48ef4c95285d940cf1340) Thanks [@Anon-136](https://github.com/Anon-136)! - [PPLE-70] CI for expo prebuild

- [#9](https://github.com/PPLEThai/pple-today/pull/9) [`252caa2`](https://github.com/PPLEThai/pple-today/commit/252caa21c737dc2d11f5b2cfecf08643e7571893) Thanks [@Anon-136](https://github.com/Anon-136)! - [PPLE-37] Input
  [PPLE-26] Button

- [#13](https://github.com/PPLEThai/pple-today/pull/13) [`986c422`](https://github.com/PPLEThai/pple-today/commit/986c42226c161b5379193012bf929c573f1dd95c) Thanks [@Anon-136](https://github.com/Anon-136)! - [PPLE-114] Toggle Group
  [PPLE-125] Select
  [PPLE-44] Toast
  [PPLE-38] Navigation Bar
  [PPLE-43] Tab
  [PPLE-40] Progress
  [PPLE-30] Form
  [PPLE-28] Badge

- [#14](https://github.com/PPLEThai/pple-today/pull/14) [`881144c`](https://github.com/PPLEThai/pple-today/commit/881144cafc7181126ef70e74b0f9febfa7a9fef7) Thanks [@miello](https://github.com/miello)! - [PPLE-126] Improve DX by auto add redirect uri to oidc config

- [#5](https://github.com/PPLEThai/pple-today/pull/5) [`e73c6fb`](https://github.com/PPLEThai/pple-today/commit/e73c6fb79fdae682458906e0db642912c186a03d) Thanks [@Anon-136](https://github.com/Anon-136)! - [PPLE-75] Beta Release with Github Action

- Updated dependencies [[`252caa2`](https://github.com/PPLEThai/pple-today/commit/252caa21c737dc2d11f5b2cfecf08643e7571893), [`44b784f`](https://github.com/PPLEThai/pple-today/commit/44b784f573c741b294a03654851b572345fe9c99), [`986c422`](https://github.com/PPLEThai/pple-today/commit/986c42226c161b5379193012bf929c573f1dd95c)]:
  - @pple-today/ui@0.1.0
  - @pple-today/api-client@0.1.0
