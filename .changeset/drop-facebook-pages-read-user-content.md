---
'@api/backoffice': patch
'@client/mobile': patch
---

Drop the unused `pages_read_user_content` Facebook permission from mobile login and backend page-token verification so page managers can connect pages when the Meta app only grants `pages_show_list`, `pages_read_engagement`, and `pages_manage_metadata`.
