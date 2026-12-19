---
'@pplethai/pple-today-miniapp-sdk': minor
'@client/mobile': minor
---

Support 1-hour passkey-backed `pple:secure_login` flows in PPLE Today (#619): `MiniAppWebView` intercepts PPLE ID `/oauth/v2/authorize` requests with `pple:secure_login` and opens them in the OS auth browser (`ASWebAuthenticationSession` / Chrome Custom Tabs) via `pple-today://mini-app-auth-callback`, and `@pplethai/pple-today-miniapp-sdk` adds `secureLogin?: boolean` and `profile.secure_auth`.
