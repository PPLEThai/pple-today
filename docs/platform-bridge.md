# PPLE Today as a pple-platform Bridge

PPLE Today (today-v2) is an External System on the pple-platform, with a Bridge
of its own (pple-platform ADR-0063). The platform calls the backoffice at
`<Bridge Address>/.pple/*`. The contract is the platform's
`docs/integration/bridge.md` (`pple bridge docs`).

Code: `apps-api/backoffice/src/modules/platform-bridge/`.

The Bridge is **`proud-ruby-toucan`** ("PPLE Today", run by พรรคประชาชน),
Bridge Address `https://today-v2-api.peoplesparty.or.th`, created 2026-12-04.

| Path | What it does |
| --- | --- |
| `GET /.pple/deploy-probe` | Echoes `x-pple-deploy-probe`. |
| `GET /.pple/declaration` | What PPLE Today provides (`declaration.ts`). Read only on `pple bridge refresh`. |
| `POST /.pple/registry/global-feed/items` | One Sweep page of the global feed Dataset. |
| `GET /.pple/registry/visible-mini-apps` | The visible mini-apps Service. |

Every request, handled or not, is answered `401` unless its `v2` signature
checks out against `PPLE_BRIDGE_SIGNING_SECRET`. With the variable unset,
everything under `/.pple/` is `401`.

## What it provides

Both entries sit under the `today` Namespace. The platform calls each at its
path under the Namespace (`/.pple/registry/global-feed/…`), and Consumers use
the full name (`today/global-feed`).

- **`today/global-feed`** (Dataset, Public, level `public`): Object Type
  `items`, one object per published post or poll of the last 90 days, as an
  anonymous viewer of `GET /feed/me` sees them (no announcements, no
  per-viewer reaction or vote). Swept hourly, paged by `id`.
- **`today/visible-mini-apps`** (Service, Private, `userToken: required`):
  `GET /` answers `{ miniApps }`, the same list `GET /mini-app` gives the
  person. Roles are `pple-ad:` + the Identity's `effective.activeRole` and
  `effective.extraRoles`, so Delegation passes through. Draft/Beta access
  follows `actor.sub`. The platform's `extraRoles` can carry a synthetic
  `province_co`, which no PPLE Today mini-app role uses today.

## Operating it

1. A Platform Admin creates the Bridge (done once, 2026-12-04): `pple bridge create --name "PPLE Today" --operator "…" --address https://today-v2-api.peoplesparty.or.th`.
   The Bridge Key and signing secret are shown once.
2. Put the signing secret in the `pple-today-v2-api-env` secret as
   `PPLE_BRIDGE_SIGNING_SECRET` and roll the API.
3. Probe again (`pple bridge set-address <same url> --app proud-ruby-toucan`), then
   `pple bridge refresh --app proud-ruby-toucan` to apply the declaration.
4. Try the Dataset without storing anything: `pple registry sweep today/global-feed --app proud-ruby-toucan`.
5. The Owner files the ListingRequests (`pple request listing <name> --app proud-ruby-toucan`).
   Listing needs the Bridge to be Live.

A change to `declaration.ts` takes effect only at the next refresh, after it is
deployed.
