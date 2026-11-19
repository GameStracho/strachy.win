# Stage 1: Build
# oven/bun:1 is Debian-based (glibc). This is intentional: the Alpine (musl) variant
# cannot load Rollup's native parser binary (@rollup/rollup-linux-x64-musl), causing it
# to silently fall back to the WASM parser, which then fails with
# "Code is nested too deeply" on Astro's image-optimisation endpoint.
# Debian's glibc lets the native Rollup parser load correctly, avoiding the issue.
FROM oven/bun:1 AS builder

WORKDIR /app

COPY package.json bun.lock* ./
RUN bun install --frozen-lockfile

COPY . .
RUN bun run build

# Stage 2: Run Astro SSR with Bun
FROM oven/bun:1-alpine AS runner

WORKDIR /app

COPY package.json bun.lock ./
RUN bun install --production --frozen-lockfile

COPY --from=builder /app/dist ./dist

ENV HOST=0.0.0.0
ENV PORT=80

EXPOSE 80

CMD ["bun", "./dist/server/entry.mjs"]
