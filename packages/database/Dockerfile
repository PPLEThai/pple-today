# One-shot production migration image: runs `prisma migrate deploy` and exits.
# publish-prod.yaml builds it and runs it as a Kubernetes Job (today-v2-migrate)
# before bumping today-v2-api in gitops. The Job mounts the database URL at
# /app/packages/database/.env, which prisma.config.ts loads with dotenv.
FROM oven/bun:1.4.1-alpine AS builder
WORKDIR /app
RUN bun add -g turbo@2.5.2
COPY . .
RUN turbo prune --scope=@pple-today/database --docker

# Node runs the Prisma CLI, as in migrate-database.yaml; bun only installs.
FROM node:22.15.0-alpine AS runner
WORKDIR /app
RUN apk add --no-cache openssl
COPY --from=builder /usr/local/bin/bun /usr/local/bin/bun

COPY --from=builder /app/out/json/ .
COPY --from=builder /app/out/bun.lock ./bun.lock
# `turbo prune` does not copy patches/, but the root manifest's patchedDependencies
# still references it and bun validates every patch file up front.
COPY --from=builder /app/patches ./patches
# Hoisted linker, as locally, so the CLI is at /app/node_modules/.bin/prisma.
COPY --from=builder /app/bunfig.toml ./bunfig.toml
RUN bun install --frozen-lockfile

COPY --from=builder /app/out/full/ .

ENV CHECKPOINT_DISABLE=1
USER node
WORKDIR /app/packages/database
CMD ["/app/node_modules/.bin/prisma", "migrate", "deploy"]
