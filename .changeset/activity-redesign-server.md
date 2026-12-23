---
'@api/backoffice': minor
---

Serve `/activities/*` from PPLE Act through the pple-platform: browsing and filtering coming events, the event page, the signed-in person's registrations and tickets, saved events and journey. It needs `PPLE_BRIDGE_KEY`; without it `/activities/status` answers `enabled: false` and the other routes 503. `enabled` turns on when PPLE Act answers `production: true`, or with `PPLE_ACTIVITY_PREVIEW=true` on a test environment.
