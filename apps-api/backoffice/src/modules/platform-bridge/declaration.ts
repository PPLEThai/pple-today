import { GLOBAL_FEED_WINDOW_DAYS } from './global-feed'

/**
 * What PPLE Today provides on the pple-platform as a Bridge (ADR-0063), served
 * at `GET /.pple/declaration`. The platform reads it only when the Bridge's
 * Owner or a Collaborator runs `pple bridge refresh`, and applies it whole or
 * not at all. Every entry is sent every time: one left out is withdrawn.
 *
 * Every entry sits under the `today` Namespace. An entry's `name` here is its
 * folder path under the Namespace, which is also the path the platform calls
 * (`/.pple/registry/<name>/…`); Consumers use the full name (`today/<name>`).
 */
export const NAMESPACE = 'today'
export const GLOBAL_FEED_ENTRY = 'global-feed'
export const VISIBLE_MINI_APPS_ENTRY = 'visible-mini-apps'
export const GLOBAL_FEED_FULL_NAME = `${NAMESPACE}/${GLOBAL_FEED_ENTRY}`
export const VISIBLE_MINI_APPS_FULL_NAME = `${NAMESPACE}/${VISIBLE_MINI_APPS_ENTRY}`

const globalFeedEntryMd = `---
title: ฟีดรวม PPLE Today
kind: dataset
namespace: ${NAMESPACE}
description: โพสต์และโพลที่เผยแพร่ในฟีดรวมของ PPLE Today ย้อนหลัง ${GLOBAL_FEED_WINDOW_DAYS} วัน เหมือนที่ผู้ไม่ได้เข้าสู่ระบบเห็น
visibility: public
level: public
objectTypes:
  items:
    shape: collection
    cadence: 1h
    id: id
    index: [type, authorId, publishedAt]
    schema:
      type: object
      properties:
        id: { type: string }
        type: { type: string, enum: [POST, POLL] }
        publishedAt: { type: string, format: date-time }
        authorId: { type: string }
        authorName: { type: string }
        authorProfileImage: { type: [string, "null"], format: uri }
        commentCount: { type: integer, minimum: 0 }
        upVotes: { type: integer, minimum: 0 }
        downVotes: { type: integer, minimum: 0 }
        content: { type: [string, "null"], description: ข้อความของโพสต์ null เมื่อเป็นโพล }
        hashTags:
          type: array
          items:
            type: object
            properties:
              id: { type: string }
              name: { type: string }
            required: [id, name]
        attachments:
          type: array
          items:
            type: object
            properties:
              type: { type: string, enum: [IMAGE, VIDEO] }
              url: { type: string, format: uri }
              thumbnailUrl: { type: [string, "null"], format: uri }
              width: { type: [integer, "null"] }
              height: { type: [integer, "null"] }
            required: [type, url, thumbnailUrl, width, height]
        poll:
          type: [object, "null"]
          properties:
            title: { type: string }
            type: { type: string, enum: [SINGLE_CHOICE, MULTIPLE_CHOICE] }
            endAt: { type: string, format: date-time }
            totalVotes: { type: integer, minimum: 0 }
            options:
              type: array
              items:
                type: object
                properties:
                  id: { type: string }
                  title: { type: string }
                  votes: { type: integer, minimum: 0 }
                required: [id, title, votes]
          required: [title, type, endAt, totalVotes, options]
      required: [id, type, publishedAt, authorId, authorName, authorProfileImage, commentCount, upVotes, downVotes, content, hashTags, attachments, poll]
---
# PPLE Today global feed

The posts and polls of PPLE Today's global feed: what the app's feed shows a
person who is not signed in. Announcements are not in it. It reaches back
${GLOBAL_FEED_WINDOW_DAYS} days from each Sweep and is swept every hour, so a
post appears, changes or disappears (unpublished, deleted, or older than the
window) within about an hour.

Nothing in it is about the reader: there is no "my reaction" and no "my vote".
Counts (\`commentCount\`, \`upVotes\`, \`downVotes\`, poll \`votes\`) are as of the
Sweep.

## Object Type \`items\`

One object per feed item, by its PPLE Today feed item \`id\`.

| Field | What it is |
| --- | --- |
| \`type\` | \`POST\` or \`POLL\`. |
| \`publishedAt\` | When it was published, ISO 8601 UTC. Sort on it for a feed, newest first. |
| \`authorId\`, \`authorName\`, \`authorProfileImage\` | Who posted it, as the feed shows them. |
| \`content\` | A post's text. \`null\` for a poll. |
| \`hashTags\` | A post's published hashtags. Empty for a poll. |
| \`attachments\` | A post's images and videos, in order. \`url\` and \`thumbnailUrl\` are public PPLE Today file URLs. |
| \`poll\` | A poll's title, \`SINGLE_CHOICE\` or \`MULTIPLE_CHOICE\`, closing time, and options with their votes. \`null\` for a post. |

Filter on \`type\` or \`authorId\`; sort on \`publishedAt\`.

## Example

\`\`\`ts
const page = await readDataset(env, "${GLOBAL_FEED_FULL_NAME}", "items", {
  filter: { type: "POST" },
  sort: "-publishedAt",
  limit: 20,
});
\`\`\`
`

const globalFeedItemsMock = [
  {
    id: 'cmfeedpost000000000000001',
    type: 'POST',
    publishedAt: '2026-11-30T03:00:00.000Z',
    authorId: 'author-1',
    authorName: 'พรรคประชาชน',
    authorProfileImage: 'https://today-v2-api.peoplesparty.or.th/files/public/profile/author-1.png',
    commentCount: 12,
    upVotes: 340,
    downVotes: 2,
    content: 'ลงพื้นที่รับฟังปัญหาน้ำท่วมกับพี่น้องที่เชียงใหม่ #น้ำท่วม',
    hashTags: [{ id: 'hashtag-1', name: '#น้ำท่วม' }],
    attachments: [
      {
        type: 'IMAGE',
        url: 'https://today-v2-api.peoplesparty.or.th/files/public/post/1.jpg',
        thumbnailUrl: null,
        width: 1080,
        height: 1080,
      },
    ],
    poll: null,
  },
  {
    id: 'cmfeedpoll000000000000002',
    type: 'POLL',
    publishedAt: '2026-11-29T10:30:00.000Z',
    authorId: 'author-1',
    authorName: 'พรรคประชาชน',
    authorProfileImage: null,
    commentCount: 4,
    upVotes: 58,
    downVotes: 0,
    content: null,
    hashTags: [],
    attachments: [],
    poll: {
      title: 'นโยบายใดที่คุณอยากให้ผลักดันก่อน',
      type: 'SINGLE_CHOICE',
      endAt: '2026-12-15T17:00:00.000Z',
      totalVotes: 1520,
      options: [
        { id: 'option-1', title: 'ขนส่งสาธารณะ', votes: 830 },
        { id: 'option-2', title: 'การศึกษา', votes: 690 },
      ],
    },
  },
]

const visibleMiniAppsEntryMd = `---
title: มินิแอปที่ผู้ใช้เห็นใน PPLE Today
kind: service
namespace: ${NAMESPACE}
description: รายการมินิแอปที่ผู้ใช้ที่เข้าสู่ระบบอยู่เห็นในหน้ามินิแอปของ PPLE Today ตามบทบาทของผู้ใช้
visibility: private
userToken: required
---
# PPLE Today visible mini-apps

The mini-apps the signed-in person sees in PPLE Today's mini-app list, in the
app's order: Live apps open to everyone, Live apps their active role or extra
roles admit, and the Draft or Beta apps they build or test. Unlisted apps are
not in it. It is the same answer PPLE Today gives the person in the app, worked
out from their Identity at the moment of the call.

Roles come from the **effective** person, so under Delegation the list is the
one the supervisor's role would show. Draft and Beta apps follow the **actor**,
the person at the screen.

## Route

\`GET /\` — the entry root. No query, no body.

### 200

\`\`\`json
{
  "miniApps": [
    {
      "slug": "pple-erp",
      "name": "ERP",
      "iconUrl": "https://…/icon.png",
      "tagline": "เบิกจ่ายและอนุมัติเอกสารของพรรค",
      "url": "https://erp.ppleth.ai",
      "requiresAuth": true,
      "tier": "LIVE",
      "order": 1,
      "todayLinkName": "erp"
    }
  ]
}
\`\`\`

| Field | What it is |
| --- | --- |
| \`slug\` | The mini-app's id in PPLE Today. |
| \`name\`, \`iconUrl\`, \`tagline\` | As PPLE Today shows them. \`iconUrl\` and \`tagline\` may be \`null\`. |
| \`url\` | The mini-app's own address. |
| \`requiresAuth\` | Whether it opens with a PPLE ID session. |
| \`tier\` | \`LIVE\`, \`BETA\` or \`DRAFT\`. |
| \`relation\` | Only on a Draft or Beta app: \`BUILDER\` or \`TESTER\`. |
| \`order\` | Ascending is the app's order. |
| \`todayLinkName\` | Build a Today Link with it: \`https://miniapp.peoplesparty.or.th/<todayLinkName>\`. |

Ignore fields you do not know.

### Errors

These carry no \`x-pple-error\` header: they are this Service's own.

| Status | Body | When |
| --- | --- | --- |
| \`405\` | \`{ "error": "method_not_allowed" }\` | A method other than \`GET\`. |
| \`404\` | \`{ "error": "not_found" }\` | A path other than the root. |
| \`500\` | \`{ "error": "internal_error" }\` | PPLE Today could not read its mini-apps. Try again. |

## Example

\`\`\`ts
const res = await callService(env, "${VISIBLE_MINI_APPS_FULL_NAME}", "", { method: "GET" }, { userToken });
const { miniApps } = await res.json();
\`\`\`
`

const visibleMiniAppsMock = [
  {
    method: 'GET',
    path: '/',
    persona: ['hq-staff', 'province-coordinator', 'platform-admin', 'delegate'],
    status: 200,
    body: {
      miniApps: [
        {
          slug: 'pple-erp',
          name: 'ERP',
          iconUrl: null,
          tagline: 'เบิกจ่ายและอนุมัติเอกสารของพรรค',
          url: 'https://erp.ppleth.ai',
          requiresAuth: true,
          tier: 'LIVE',
          order: 1,
          todayLinkName: 'erp',
        },
        {
          slug: 'donation',
          name: 'บริจาค',
          iconUrl: null,
          tagline: 'บริจาคให้พรรคประชาชน',
          url: 'https://donate.ppleth.ai',
          requiresAuth: false,
          tier: 'LIVE',
          order: 2,
          todayLinkName: 'donate',
        },
      ],
    },
  },
  {
    method: 'GET',
    path: '/',
    status: 200,
    body: {
      miniApps: [
        {
          slug: 'donation',
          name: 'บริจาค',
          iconUrl: null,
          tagline: 'บริจาคให้พรรคประชาชน',
          url: 'https://donate.ppleth.ai',
          requiresAuth: false,
          tier: 'LIVE',
          order: 2,
          todayLinkName: 'donate',
        },
      ],
    },
  },
]

export const bridgeDeclaration = {
  registry: [
    {
      name: GLOBAL_FEED_ENTRY,
      entryMd: globalFeedEntryMd,
      mocks: [{ path: 'items.json', text: JSON.stringify(globalFeedItemsMock, null, 2) }],
    },
    {
      name: VISIBLE_MINI_APPS_ENTRY,
      entryMd: visibleMiniAppsEntryMd,
      mocks: [{ path: 'responses.json', text: JSON.stringify(visibleMiniAppsMock, null, 2) }],
    },
  ],
}
