# SysDash container image (multi-stage build)
# Build: docker build --build-arg GIT_SHA=$(git rev-parse --short HEAD) -t sysdash .
# Run:   docker run --rm -p 3000:3000 --env-file .env.local sysdash
# Check: curl http://localhost:3000/api/health

# 1) deps: install dependencies exactly as in package-lock.json
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# 2) build: compile the Next.js app in standalone mode
FROM node:22-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ARG GIT_SHA=dev
ENV GIT_SHA=$GIT_SHA
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# 3) runtime: only the standalone server, no source code, no dev dependencies
FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static

# do not run as root
USER node
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/api/health || exit 1

CMD ["node", "server.js"]
