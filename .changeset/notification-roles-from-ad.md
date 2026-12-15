---
'@api/backoffice': minor
'@client/backoffice': minor
---

Admin notifications now target roles from PPLE SSO's AD module instead of the Zitadel roles mirrored in `UserRole`. `GET /admin/notifications/roles` lists the AD main and extra roles with their Thai labels (shared with the mini-app role picker), and a ROLE send or audience count looks up the approved holders through SSO `/api/internal/recipients` and reaches their PPLE Today accounts by phone number. The portal shows role labels in the picker and in sent-notification history. Adds the `ผู้ช่วย ส.ส.` (`mp_assistant`) main-role label.
