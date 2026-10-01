# Stage 1: Build with Astro (Tailwind is compiled as part of astro build)
FROM oven/bun:1-alpine AS builder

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
