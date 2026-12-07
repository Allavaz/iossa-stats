FROM node:lts-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci

FROM node:lts-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:lts-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

# Next writes at runtime under .next/cache (fetch cache, optimized images) and
# .next/server/{app,pages} (ISR / "use cache" regeneration). Everything else in
# /app stays root-owned, so the app code is still immutable at runtime.
RUN mkdir -p .next/cache .next/server/app .next/server/pages \
    && chown -R node:node .next

USER node
EXPOSE 3000
CMD ["node", "server.js"]
