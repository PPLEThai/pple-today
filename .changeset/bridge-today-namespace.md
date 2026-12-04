---
'@api/backoffice': patch
---

Declare PPLE Today's Bridge entries under the `today` Namespace: `today/global-feed` and `today/visible-mini-apps`. The platform now calls them at `/.pple/registry/global-feed/items` and `/.pple/registry/visible-mini-apps`; the old `today-global-feed` and `today-visible-mini-apps` paths are gone.
