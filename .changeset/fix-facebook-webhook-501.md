---
'@api/backoffice': patch
---

Answer 200 to every signed Facebook webhook delivery and skip unsupported feed changes one by one instead of rejecting the whole delivery with 501. Every supported change in a batched delivery is now handled, not only the first.
