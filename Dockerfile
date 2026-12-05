FROM node:22-bookworm-slim

WORKDIR /app

RUN corepack enable && corepack prepare pnpm@9.15.0 --activate

COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY packages/shared/package.json ./packages/shared/package.json
COPY apps/realtime/package.json ./apps/realtime/package.json

RUN pnpm install --frozen-lockfile --filter @nohl-dojo/realtime...

COPY packages/shared ./packages/shared
COPY apps/realtime ./apps/realtime

ENV NODE_ENV=production

EXPOSE 8080

CMD ["pnpm", "--filter", "@nohl-dojo/realtime", "start"]
