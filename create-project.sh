#!/usr/bin/env bash
# Scaffolds a new instance of node-express-graphql-boilerplate.
# Usage: ./create-project.sh   (prompts for everything it needs)

set -euo pipefail

REPO="ganeshray-curelo/node-express-graphql-boilerplate/template"
DEFAULT_DB_URL="postgresql://postgres:postgres@localhost:5432/app_db?schema=public"

command -v npx >/dev/null 2>&1 || {
echo "npx not found. Install Node.js (https://nodejs.org) first." >&2
exit 1
}

read -rp "Project name: " PROJECT_NAME
if [ -z "$PROJECT_NAME" ]; then
echo "Project name cannot be empty." >&2
exit 1
fi
if [ -e "$PROJECT_NAME" ]; then
echo "\"$PROJECT_NAME\" already exists here. Pick another name or remove it first." >&2
exit 1
fi

echo
echo "==> Scaffolding \"$PROJECT_NAME\" from $REPO ..."
npx --yes degit "$REPO" "$PROJECT_NAME"

cd "$PROJECT_NAME"

if [ -f .env.example ] && [ ! -f .env ]; then
cp .env.example .env
fi

read -rp "Postgres DATABASE_URL [$DEFAULT_DB_URL]: " DB_URL
DB_URL="${DB_URL:-$DEFAULT_DB_URL}"

if [ -f .env ]; then
if sed --version >/dev/null 2>&1; then
# GNU sed (Linux)
sed -i "s|^DATABASE_URL=.*|DATABASE_URL=\"$DB_URL\"|" .env
else
# BSD sed (macOS)
sed -i '' "s|^DATABASE_URL=.*|DATABASE_URL=\"$DB_URL\"|" .env
fi
echo "==> DATABASE_URL set in .env"
fi

echo
echo "==> Installing dependencies (postinstall also runs 'prisma generate') ..."
npm install

echo
read -rp "Run 'npx prisma migrate dev' now? Needs the database above reachable right now. [y/N]: " RUN_MIGRATE
if [[ "$RUN_MIGRATE" =~ ^[Yy]$ ]]; then
npx prisma migrate dev --name init
else
echo "Skipped — run 'npx prisma migrate dev' yourself once the database is reachable."
fi

echo
echo "==> Done! Next steps:"
echo "    cd $PROJECT_NAME"
echo "    npm run dev"
