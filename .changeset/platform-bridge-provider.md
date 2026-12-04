---
'@api/backoffice': minor
---

Serve PPLE Today's side of its pple-platform Bridge (ADR-0063) at `/.pple/*`. Every request must carry the platform's `v2` signature made with `PPLE_BRIDGE_SIGNING_SECRET` (unset: everything is `401`). It answers the deploy probe, serves the declaration, and provides two Registry entries: the Public Dataset `today-global-feed` (published posts and polls of the last 90 days, as an anonymous viewer sees them, swept hourly by id) and the Private Service `today-visible-mini-apps` (the mini-apps the signed-in person sees in PPLE Today, worked out from the platform's Identity: the effective person's roles and the actor's Draft/Beta access).
