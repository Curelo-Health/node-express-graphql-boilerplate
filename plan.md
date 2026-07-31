# Project Plan — Universal Node + Express + GraphQL Boilerplate

> **Purpose of this file.** Single source of truth any AI tool (Cursor, Claude
> Code, Copilot, etc.) reads first before touching this repo. It defines the
> folder-structure contract, the deliverables roadmap, and the lint rules that
> gate every commit. Follow it literally — do not invent alternative layouts.

---

## 0. How AI tools must use this repo

When given a prompt against this codebase, an AI tool MUST:

1. Read `README.md` (structure spec) and this `plan.md` before generating code.
2. Place new code in the exact folder its concern belongs to (§1). Never create
   a new top-level `src/` folder without updating this plan first.
3. Add a resource by touching **one file per relevant folder** + one
   registration line in the nearest `index.js` — see README "Adding a new resource".
4. Keep business logic in exactly one place per resource (§1 rule 2).
5. Run `npm run lint` before proposing the change as done. Zero lint errors is
   the definition of "done" (§4).

---

## 1. Folder-structure contract (the rule AI tools follow)

Canonical tree and per-folder rules live in `README.md` → "Structure" and
"Conventions for the team". Summary of the invariants:

| Folder | Owns | Never does |
|--------|------|------------|
| `config/` | env parsing, Prisma singleton | business logic |
| `controllers/` | REST request handling (thin) | business logic |
| `routes/` | Express routers + mount index | logic, response shaping |
| `services/` | business logic for REST-backed resources | direct `@prisma/client` import |
| `models/` | data access (thin Prisma wrappers) | HTTP, GraphQL concerns |
| `middlewares/` | auth, error handling | resource logic |
| `utils/` | logger, `ApiError`, `ApiResponse` | resource logic |
| `graphql/<res>/` | SDL, resolvers, service (or re-export) | REST concerns |

Invariants:
- Business logic in **one** place. REST-backed resource → `services/<res>.service.js`
  is truth; `graphql/<res>/<res>.service.js` re-exports it. GraphQL-only → the
  graphql service owns logic, calls `models/` directly.
- Models are the only files that touch the DB client.
- REST and GraphQL are peers, not nested.
- Errors flow through `ApiError` + central `errorHandler`; wrap async controllers
  with `express-async-handler`.

> **Known gap to fix:** `README.md` documents a `models/` folder, but `src/models/`
> does not exist yet. Task A below reconciles this.

---

## 2. Deliverables roadmap

### Task A — Reconcile structure with the spec ✅ DONE
- ~~Create `src/models/` with `user.model.js` + `product.model.js`~~ Created —
  thin Prisma wrappers (`findAll`/`findById`/`create`) around `config/prisma.js`.
- Services already imported `../models/...`; the files were the only missing piece.
- **Verified:** only `config/prisma.js` constructs `PrismaClient`; `models/` +
  `server.js` (`$connect`/`$disconnect`) use the singleton. Invariant holds.

### Task B — Publish as an npm package + push to GitHub  ⏳ CLI built, publish pending
**Done:**
- `git init` complete; scaffold CLI `bin/create.js` built + verified end-to-end
  (copies template, excludes `bin/`+`plan.md`+`node_modules`+`.env`, rewrites
  `package.json` name/version, strips `bin`/`files`, runs `git init`, prints steps).
- `package.json` has `bin`, `files` allowlist, `keywords`, `license` (MIT), `engines`.

**Done (this session):**
- First commit `bcca863` created; branch renamed `master` → `main` (matches CI trigger).
- npm name `node-express-graphql-boilerplate` confirmed **FREE** (registry 404). Kept unscoped.
- `author` added. `repository.url` set to a `<your-user-or-org>` placeholder (UNCOMMITTED).

**Remaining (needs your creds — no `gh` CLI, npm not logged in here):**
1. Edit `package.json` `repository.url` to the real GitHub URL, then
   `git add package.json && git commit -m "chore: add author + repository metadata"`.
2. Create the GitHub repo, then `git remote add origin <url>` + `git push -u origin main`
   (CI runs on push).
3. `npm login` then `npm publish` (`--access public` only if you scope the name).
   - **Decision (locked): Scaffold CLI.** Add a `bin/` entry (e.g.
     `create-node-express-graphql`) that copies this template tree into a target
     dir, runs `git init`, and prints next steps. Register via `"bin"` in
     package.json so `npx <package-name> my-app` scaffolds a project.
3. Create GitHub repo, `git remote add origin`, push `main`.
4. `npm publish` (add `.npmignore` or `files` allowlist so only the template
   ships — exclude `node_modules`, `.env`, `coverage`).
- **Done when:** `npx <package-name>` (or template "Use this template") produces
  a working skeleton.

### Task C — Technical documentation for the structure rules
- Expand README/adds `docs/ARCHITECTURE.md`: per-layer responsibilities, data
  flow (request → route → controller → service → model → Prisma), and the
  "adding a resource" recipe for both REST+GraphQL and GraphQL-only.
- Include a decision tree: "where does my code go?"
- **Done when:** a new dev can add an `order` resource using only the docs.

### Task D — ESLint rules as a pre-push / pre-deploy gate ✅ DONE
- `.husky/pre-push` runs `npm run lint -- --max-warnings=0` (fast, no DB).
- `.github/workflows/ci.yml` runs `npm ci` → lint (`--max-warnings=0`) → `npm test`
  on push to `main` + every PR.
- `test` script now `--passWithNoTests` so the gate is green until real tests land.
- **Verified:** local `npm run lint -- --max-warnings=0 && npm test` exits 0.

### Task E — Style/hygiene ESLint rules ✅ DONE
- `.eslintrc.js` added (see §4) — spacing + PROD-guard rules.
- First run caught 4 real issues; fixed 3 in code, scoped 1 rule (§ below).
- **Verified:** `npm run lint` exits clean; `--fix` auto-cleans spacing.

---

## 3. ESLint — PROD-failure guard rules (Task D)

Rules chosen to catch runtime-breaking bugs before deployment:

| Rule | Catches |
|------|---------|
| `no-undef` | ReferenceError at runtime |
| `no-unused-vars` | dead code, wrong imports |
| `no-console` (warn, allow `warn`/`error`) | debug logs leaking to PROD |
| `no-process-exit` | stray `process.exit()` killing the server |
| `no-await-in-loop` (warn) | slow sequential DB calls |
| `require-atomic-updates` | race conditions on async assignment |
| `no-return-await` | swallowed rejections |
| `handle-callback-err` | unhandled errors |
| `no-throw-literal` | non-Error throws bypassing `ApiError` |
| `consistent-return` | functions returning undefined by accident |
| `import/no-unresolved` (via `eslint-plugin-import`) | bad require paths that only fail at boot |

Gate wiring:
- `lint` script already exists. Add `husky` + `.husky/pre-push` → `npm run lint && npm test`.
- CI job (GitHub Actions `.github/workflows/ci.yml`): `npm ci && npm run lint && npm test`.

## 4. ESLint — style/hygiene rules (Task E)

**Config format: `.eslintrc.js` (classic), NOT flat config.** Reason: installed
eslint is v8.57 and the `lint` script uses `--ext .js` — flat config in v8 needs
an env flag and ignores `--ext`, which would silently break the gate. Live config
is `.eslintrc.js` (see repo). Rule groups: PROD-guards (§3) + spacing/hygiene
(`no-multi-spaces`, `no-trailing-spaces`, `no-multiple-empty-lines`,
`object-curly-spacing`, `key-spacing`, `comma-spacing`, `eol-last`, `indent`,
`quotes`, `semi`).

Overrides:
- `src/server.js`: `no-process-exit` off — entry point legitimately exits on
  startup failure / shutdown.
- test files: `env: { jest: true }`.

First lint run findings + resolutions (kept for reference):
| File | Rule | Resolution |
|------|------|-----------|
| `middlewares/auth.middleware.js` | `consistent-return` | added `return next()` in try/catch (real fix) |
| `middlewares/errorHandler.js` | `no-unused-vars` | renamed `next` → `_next` (Express needs 4-arg arity) |
| `server.js` | `no-process-exit` | rule scoped off for entry point (valid use) |

- CI + pre-push use `--max-warnings=0` so warnings also block deploy.
- `npm run lint -- --fix` auto-cleans spacing violations.

> Optional add: `eslint-plugin-import` for `import/no-unresolved` (catches bad
> require paths that only fail at boot). Left out to avoid an extra dep; add if
> the team wants boot-path safety in the lint gate.

---

## 5. Execution order

1. Task A (structure) → 2. Task E (lint config) → 3. Task D (gates) →
4. Task C (docs) → 5. Task B (package + GitHub push).

Rationale: fix structure first, lint clean, wire the gate, document, then ship.
