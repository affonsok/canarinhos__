#!/bin/sh
set -e

echo "==> Sincronizando schema e verificando banco de dados SQLite..."
SCHEMA_PATH="/app/prisma-src/schema.prisma"
if [ -d "/app/prisma" ] && [ -w "/app/prisma" ]; then
  cp /app/prisma-src/schema.prisma /app/prisma/schema.prisma
  cp /app/prisma-src/seed.ts /app/prisma/seed.ts
  SCHEMA_PATH="/app/prisma/schema.prisma"
fi

npx prisma db push --skip-generate --schema="$SCHEMA_PATH"

if [ "$AUTO_SEED" = "true" ]; then
  echo "==> Executando seed de repertório e materiais..."
  npx tsx /app/prisma-src/seed.ts || true
  echo "==> Executando seed de usuários e eventos..."
  npx tsx /app/scripts/seed_demo.ts || true
fi

echo "==> Iniciando Canarinhos..."
exec "$@"
