# Node 20 reached end-of-life in April 2026; 22 is the supported LTS line
FROM node:22-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Install dependencies based on package.json / package-lock.json
COPY package.json package-lock.json* ./
RUN npm ci

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NEXT_TELEMETRY_DISABLED=1

RUN npm run build

# Production image, copy all the files and run next
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public

# Automatically leverage output traces to reduce image size
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=deps --chown=nextjs:nodejs /app/node_modules ./node_modules
# Database tooling: schema migrations run on every start, plus seed / admin / import scripts
COPY --from=builder --chown=nextjs:nodejs /app/scripts ./scripts
COPY --from=builder --chown=nextjs:nodejs /app/migrations ./migrations
COPY --from=builder --chown=nextjs:nodejs /app/lib/default-plans.json ./lib/default-plans.json
# Manual seed / fix scripts (run with: docker exec <container> node fix_missing_tables.js)
COPY --from=builder --chown=nextjs:nodejs /app/seed.js ./seed.js
COPY --from=builder --chown=nextjs:nodejs /app/fix_missing_tables.js ./fix_missing_tables.js
COPY --from=builder --chown=nextjs:nodejs /app/schema_mysql.sql ./schema_mysql.sql

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# On every start:
#   1. apply pending migrations (a lock stops two containers racing; if one fails the container
#      stops instead of serving a half-updated schema)
#   2. seed default plans / AI packages / blog posts and the main admin from SEED_ADMIN_* (never
#      overwrites edited content; a seed problem is logged but does not keep the site down)
#   3. start the app
CMD ["sh", "-c", "node scripts/db-migrate.js && (node scripts/db-seed.js || echo 'Seed failed, starting anyway') && exec node server.js"]
