---
'@pplethai/pple-today-miniapp-sdk': minor
---

New `emailLogin` option adds the `pple:email_login` scope to browser sign-in, so PPLE ID also offers sign-in by email (a six-digit code plus a Thai ID card check before the account is created) for people without a Thai mobile number (#610). Like `kycOnSignIn`, it only affects the browser sign-in redirect; PPLE Today signs people in by phone. PPLE Platform sets it from an app's Email Login switch.
