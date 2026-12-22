---
'@api/backoffice': patch
'@pple-today/api-common': patch
---

Keep Facebook access tokens and OAuth codes out of the server logs, and report expired Facebook tokens and missing page permissions or roles with their own error codes instead of a generic Facebook API error.
