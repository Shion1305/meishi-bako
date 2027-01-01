FROM node:24-alpine AS build
WORKDIR /src
ENV NEXT_TELEMETRY_DISABLED=1
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/web/package.json ./apps/web/
RUN pnpm install --frozen-lockfile
COPY apps/web/ ./apps/web/
RUN pnpm --filter @meishi-bako/web build

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000
COPY LICENSE /usr/share/licenses/meishi-bako/LICENSE
COPY --from=build --chown=node:node /src/apps/web/.next/standalone/ ./
COPY --from=build --chown=node:node /src/apps/web/.next/static/ ./apps/web/.next/static/
COPY --from=build --chown=node:node /src/apps/web/public/ ./apps/web/public/
USER node
EXPOSE 3000
CMD ["node", "apps/web/server.js"]
