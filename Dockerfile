# Stage 1: Build with Astro (Tailwind is compiled as part of astro build)
# We use Bun for fast dependency installation but delegate `astro build` to Node.js.
# Bun's JavaScriptCore engine can hit Alpine's stack-size limits during Rollup's deep
# AST traversal of Astro's image endpoint, producing a "Code is nested too deeply" error.
# Node.js (V8) does not have this problem.
FROM oven/bun:1-alpine AS builder

WORKDIR /app

# Install Node.js so we can run the Astro build under Node / V8
RUN apk add --no-cache nodejs

COPY package.json bun.lock* ./
RUN bun install --frozen-lockfile

COPY . .
RUN node ./node_modules/.bin/astro build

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
