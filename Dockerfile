# Stage 1: Build Tailwind CSS
FROM oven/bun:1-alpine AS builder

WORKDIR /app

COPY package.json bun.lock* ./
RUN bun install --frozen-lockfile

COPY tailwind.config.js ./
COPY src/ ./src/

RUN bun run build

# Stage 2: Serve with nginx
FROM nginx:alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf

COPY src/ /usr/share/nginx/html/
COPY --from=builder /app/public/css/styles.css /usr/share/nginx/html/css/styles.css

EXPOSE 80
