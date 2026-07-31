# node-express-graphql-boilerplate

Scaffold a production-ready **Node.js + Express + GraphQL + Prisma** project with
a battle-tested folder structure — one command, no unnecessary files.

## Quick setup script

Prefer one interactive command over typing each step by hand? Run
[`create-project.sh`](./create-project.sh) from this repo:

```bash
curl -O https://raw.githubusercontent.com/ganeshray-curelo/node-express-graphql-boilerplate/main/create-project.sh
chmod +x create-project.sh
./create-project.sh
```

It asks for a project name and a `DATABASE_URL`, then runs the `degit`,
`.env` setup, `npm install`, and (optionally) `prisma migrate dev` steps for
you.

## What gets copied

Only the contents of the bundled `template/` directory land in your project.
The scaffolder's own files (this README, the `bin/` CLI, the repo roadmap) are
**never** copied. Full structure + conventions: see `template/README.md` in this
repo, or the generated `README.md` inside your new project.

## Alternatives

Prefer no npm at all? This repo also works with:

```bash
# copy the repo tree without git history
npx degit ganeshray-curelo/node-express-graphql-boilerplate/template my-app
```

or click **"Use this template"** on GitHub.

## License

MIT © Ganesh Ray
