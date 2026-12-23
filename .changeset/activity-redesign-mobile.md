---
'@client/mobile': minor
---

Redesign กิจกรรม around PPLE Act: a new กิจกรรม tab (กิจกรรมที่คุณดูแล, กิจกรรมของฉัน, to-dos and กิจกรรมเปิดรับ above ประกาศ and แบบสอบถาม), all events with search and filters, saved and registered events, a native event page and ticket (kept on the phone for doors with bad signal), PPLE Act inside the app for registering and managing, the ticket in อิเวนต์ตอนนี้ on หน้าแรก on the event day, and a กิจกรรมของฉัน card on the ฉัน tab. It all stays behind the switch: until `/activities/status` answers `enabled: true`, the app looks as it does today, so the move needs no release. It adds native modules (calendar and screen brightness), so it ships in a new store build.
