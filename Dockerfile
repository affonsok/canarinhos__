FROM node:20-alpine AS base
RUN apk add --no-cache libc6-compat openssl

# 1. Dependências e Prisma Client (camada cacheada)
FROM base AS deps
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY prisma/schema.prisma ./prisma/schema.prisma
ENV DATABASE_URL="file:/app/prisma/dev.db"
RUN npx prisma generate

# 2. Build (sem copiar public/materials para não inflar a camada de build)
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY package.json next.config.mjs tsconfig.json tailwind.config.ts postcss.config.cjs .eslintrc.json ./
COPY prisma ./prisma
COPY src ./src
COPY public/icons ./public/icons
COPY public/images ./public/images
COPY public/manifest.json public/sw.js ./public/

ENV NEXT_TELEMETRY_DISABLED=1
ENV DATABASE_URL="file:/app/prisma/dev.db"
ENV NODE_OPTIONS="--max-old-space-size=1536"
RUN npm run build

# 3. Execução em Produção
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Camadas pesadas em cache separado (sem chown recursivo em dezenas de milhares de arquivos)
COPY --from=deps /app/node_modules ./node_modules
COPY public/materials ./public/materials
COPY public/icons ./public/icons
COPY public/images ./public/images
COPY public/manifest.json public/sw.js ./public/

# Arquivos da aplicação que mudam com frequência
COPY --chown=nextjs:nodejs package.json ./package.json
COPY --chown=nextjs:nodejs --from=builder /app/.next ./.next
COPY --chown=nextjs:nodejs prisma ./prisma
COPY --chown=nextjs:nodejs prisma ./prisma-src
COPY --chown=nextjs:nodejs scripts ./scripts
COPY --chown=nextjs:nodejs docker-entrypoint.sh ./docker-entrypoint.sh

RUN sed -i 's/\r$//' /app/docker-entrypoint.sh && \
    chmod +x /app/docker-entrypoint.sh && \
    mkdir -p /app/node_modules/@prisma/engines && \
    chown -R nextjs:nodejs /app/node_modules/@prisma /app/prisma /app/prisma-src

USER nextjs

EXPOSE 3000

ENTRYPOINT ["/app/docker-entrypoint.sh"]
CMD ["npm", "start"]
