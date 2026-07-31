# node-express-graphql-boilerplate

Scaffold a production-ready **Node.js + Express + GraphQL + Prisma** project with
a battle-tested folder structure — one command, no unnecessary files.

## Usage

```bash
npx node-express-graphql-boilerplate my-app
cd my-app
cp .env.example .env      # set DATABASE_URL
npm install
npm run prisma:migrate
npm run dev
```

That's it. The generated project ships with:

- Layered structure (`config`/`controllers`/`routes`/`services`/`models`/`middlewares`/`utils`)
  plus a peer `graphql/` layer — business logic lives in exactly one place per resource.
- Prisma data-access layer (only `models/` touch the DB client).
- ESLint config with **PROD-failure guards** + spacing/hygiene rules.
- A husky `pre-push` hook and GitHub Actions CI that run the lint gate.
- Architecture docs (`docs/ARCHITECTURE.md`) and per-resource checklists.

## What gets copied

Only the contents of the bundled `template/` directory land in your project.
The scaffolder's own files (this README, the `bin/` CLI, the repo roadmap) are
**never** copied. Full structure + conventions: see `template/README.md` in this
repo, or the generated `README.md` inside your new project.

## Alternatives

Prefer no npm at all? This repo also works with:

```bash
# copy the repo tree without git history
npx degit ganeshray-curelo/node-express-graphql-boilerplate my-app
```

or click **"Use this template"** on GitHub.

## License

MIT © Ganesh Ray
