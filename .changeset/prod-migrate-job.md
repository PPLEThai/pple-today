---
'@pple-today/database': patch
---

Add the migration image (`packages/database/Dockerfile`) that `publish-prod.yaml` runs as a GKE Job to `prisma migrate deploy` production before publishing the API.
