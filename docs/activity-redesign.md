# กิจกรรม redesign: PPLE Act inside PPLE Today

PPLE Act (ระบบกิจกรรม, Builder App `solid-aqua-bee`, https://act.ppleth.ai) is
the party's event system on the pple-platform. PPLE Today draws browsing, the
event page, tickets and history itself, from Act's data. Registering, editing
answers, voting, check-in and managing an event stay in Act, opened inside the
app as a mini app.

Decided with the product owner: the event page is native, announcements sit
below events on the กิจกรรม tab, and the ticket shows on หน้าแรก on the event
day only.

## The switch

Until the final move, organizers still use the old ACT site and PPLE Act holds
only a copy. PPLE Act therefore says `production: boolean`, `false` until it is
the real source: once for the Dataset, in the singleton `act/events/status`, and
at the top of every answer of `act/my-activities`.

`GET /activities/status` answers `enabled: true` when the Bridge Key is set and
`act/events/status` says `production: true` (or `PPLE_ACTIVITY_PREVIEW=true`, for
test environments, or the caller holds a role in `PPLE_ACTIVITY_PREVIEW_ROLES`,
see below). While it is not true, the app shows today's กิจกรรม tab,
event lists, หน้าแรก and ฉัน tab exactly as they are now, from the old
`/events` routes. Nothing in the app needs a release at the move.

The phone remembers the last answer, so the tab does not flip at launch or
without a network. It starts as off.

### Trying it in production first

`PPLE_ACTIVITY_PREVIEW_ROLES=platform:admin` turns the switch on for people whose
active role carries that role or extra role, and for nobody else. The app sends
the sign-in with `/activities/status`, so the store build needs no change. Close
the app and open it again after signing in. What they do is real, in PPLE Act's
copy. After signing out, the phone keeps the last answer until it asks again (5
minutes, or back from the background). While PPLE Act is off, every signed-in
`/activities/status` asks the SSO for roles, so unset it after the move.

## Data flow

```
mobile ── /activities/* ──> apps-api/backoffice ── Bridge Key ──> services.ppleth.ai
                                                    + the person's token   ├─ act/events         (Dataset, public, hourly)
                                                                           └─ act/my-activities  (Service, userToken: required)
```

- The Bridge Key (`PPLE_BRIDGE_KEY`) stays on the server. The person's PPLE ID
  access token goes along as `x-pple-user-token`.
- The contracts are Act's `registry/events/entry.md` and
  `registry/my-activities/entry.md`; how a Bridge calls them is the platform's
  `docs/integration/bridge.md`.
- What the app sees is `apps-api/backoffice/src/modules/activity/models.ts`.
- The old `/events` routes keep reading the old ACT site for app versions
  already in stores. Do not change them. They go when those versions do.

| Route                              | From                                                                                              |
| ---------------------------------- | ------------------------------------------------------------------------------------------------- |
| `GET /activities/status`           | `production` in the Dataset's singleton `status`                                                  |
| `GET /activities/me`               | `/registered?limit=50`, `/home`, `/saved?limit=50`, and `/team?limit=50` for those who run events |
| `GET /activities/events`           | Dataset `upcoming`, filtered and paged here                                                       |
| `GET /activities/filters`          | Datasets `provinces` and `upcoming`                                                               |
| `GET /activities/events/:id`       | `/events/:id`; signed out, or when that fails, the Dataset                                        |
| `PUT /activities/events/:id/saved` | `/saved/:id`                                                                                      |
| `GET /activities/journey`          | `/journey`                                                                                        |

Rules:

- Only Dataset answers may be cached on the server (they are the same for
  everyone). Answers about a person never are.
- `user_token_invalid` from the platform is `ACTIVITY_UNAVAILABLE`, not
  `UNAUTHORIZED`: the app signs people out on the latter.
- An event's status on the button is decided by the server (`action`), so the
  app only maps it to words.

## Screens (mobile)

| #        | Screen                                                                                                                  | Route                                                                  |
| -------- | ----------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| 1, 2, 10 | กิจกรรม tab: กิจกรรมที่คุณดูแล (organizers only) → กิจกรรมของฉัน → to-dos → กิจกรรมที่เปิดรับ → ประกาศ → แบบสอบถาม      | `/activity`                                                            |
| 3, 4     | All events, by day, with search, province sheet, day and type filters                                                   | `/recent-activities` (kept: notifications link to it)                  |
| –        | Saved events; all registered events. In both the กิจกรรม and ฉัน tabs, so Back returns to the one they were opened from | `/saved-activities`, `/my-activities` (kept: notifications link to it) |
| 5        | Event page                                                                                                              | `/event/[eventId]`                                                     |
| 6        | Act inside the app                                                                                                      | `/act?path=…`                                                          |
| 7        | Ticket                                                                                                                  | `/event/[eventId]/ticket`                                              |
| 8        | หน้าแรก on the event day, under กิจกรรมวันนี้ของคุณ (elections keep อิเวนต์ตอนนี้)                                      | `/`                                                                    |
| 9        | ฉัน tab, กิจกรรมของฉัน card                                                                                             | `/profile`                                                             |

Behaviour:

- The ticket card has these states: upcoming, event day (solid orange, plus a
  row when a vote is open), checked in, waiting list (no QR), acting for someone
  else (say whose ticket it is; no name is available), nothing registered,
  signed out. `unable` registrations show in the list, never as the big card.
- กิจกรรมที่เปิดรับ opens on the person's province when an event there still takes
  names and they are not registered for it, else on ทั่วประเทศ. Three cards.
- Tickets are kept on the phone for doors with bad signal, for the signed-in
  user only, and are deleted at logout. Never offer to share a ticket.
- A delegate cannot save, and has no journey: hide those controls.
- Coming back from Act refetches `/activities/me` and the event.
- When `/activities/*` fails, the section says so and offers ลองใหม่; the
  announcements and polls below still work.
- Thai dates, Buddhist years, `08:00–14:00 น.`. Text can grow with the system
  font size; nothing is clipped at 1.3×.

Act's paths, relative to the mini app: `events/<id>/join` (the compact
form; `register` is the team's page for registering someone else), `events/<id>` (everything), `events/<id>/checkin`, `events/<id>/manage`,
`my`.

## Rolling out

1. Act: deploy the new routes; its Owner lists `act/events` and
   `act/my-activities`; a Platform Admin approves.
2. PPLE Today's Bridge requests use of `act/my-activities`.
3. API: set `PPLE_BRIDGE_KEY` and deploy. With `PPLE_ACTIVITY_PREVIEW=true` on
   a test environment, try everything against the copy.
4. Mobile: a store release (new native modules: calendar, brightness). It
   changes nothing people see yet.
5. Act is Live and open to every role in PPLE Today, so anyone can register.
6. The final move: Act turns `production` on and sweeps `events`
   (`pple registry sweep events`, else up to an hour later), and the app switches
   within minutes.
7. Later: drop the old tab, the old `/events` routes and `PPLE_ACTIVITY_*` once
   the versions that use them are gone.
