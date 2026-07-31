# Architecture & Structure Rules

Companion to `README.md` (the tree) and `plan.md` (the roadmap). This file is the
deep reference for **where code goes and why**. AI tools and new devs: read this
before adding a resource.

## Layered request flow

### REST-backed resource (e.g. `user`)

```
HTTP request
  → routes/user.routes.js        (URL → handler mapping, attach middleware)
    → middlewares/auth.middleware (guard; throws ApiError on failure)
    → controllers/user.controller (thin: parse req, call service, shape response)
      → services/user.service     (BUSINESS LOGIC — the single source of truth)
        → models/user.model       (only layer that touches Prisma)
          → config/prisma         (shared PrismaClient singleton)
            → PostgreSQL
  ← ApiResponse (success)  |  ApiError → middlewares/errorHandler (failure)
```

### GraphQL-only resource (e.g. `product`)

```
GraphQL operation
  → graphql/index.js               (merged schema, graphql-yoga)
    → graphql/product/product.schema.js   (SDL typeDefs)
    → graphql/product/product.graphql.js  (resolvers — thin)
      → graphql/product/product.service.js (BUSINESS LOGIC — owns it, no REST twin)
        → models/product.model
          → config/prisma → PostgreSQL
```

### GraphQL over a REST-backed resource

`graphql/user/user.service.js` **re-exports** `services/user.service.js`. The
resolver calls it, so REST and GraphQL share one logic path — never duplicated.

## Layer responsibilities (the contract)

| Layer | MUST | MUST NOT |
|-------|------|----------|
| `routes/` | map URL→handler, attach middleware, register in `routes/index.js` | contain logic or shape responses |
| `controllers/` | read `req`, call a service, return via `ApiResponse` | contain business logic, touch models/Prisma |
| `services/` | hold all business logic for REST-backed resources | import `@prisma/client`; know about HTTP/GraphQL |
| `graphql/<r>/*.graphql.js` | resolvers, thin — call a service | contain business logic |
| `graphql/<r>/*.service.js` | own logic (GraphQL-only) **or** re-export REST service | duplicate logic that a REST service already owns |
| `models/` | wrap Prisma; the ONLY DB-touching layer | HTTP/GraphQL concerns, business rules |
| `middlewares/` | auth guards, central error handling | resource-specific logic |
| `utils/` | logger, `ApiError`, `ApiResponse` | resource logic |
| `config/` | env parsing, Prisma singleton | anything resource-specific |

## "Where does my code go?" decision tree

```
Adding behavior?
├─ Talks to the database?            → models/<resource>.model.js
├─ A business rule / orchestration?
│   ├─ resource has REST controller? → services/<resource>.service.js  (GraphQL re-exports it)
│   └─ GraphQL-only resource?        → graphql/<resource>/<resource>.service.js
├─ Maps an HTTP route?               → routes/ + controllers/
├─ Maps a GraphQL field?            → graphql/<resource>/*.schema.js + *.graphql.js
├─ Cross-cutting (auth, errors)?     → middlewares/
└─ Reusable helper (log, error)?    → utils/
```

Rule of thumb: **a resolver or controller that contains an `if` about business
rules is in the wrong layer.** Move it down to the service.

## Adding a resource — checklists

### REST + GraphQL (example: `order`)
1. `prisma/schema.prisma`: add `model Order { ... }`, run `npm run prisma:migrate`.
2. `models/order.model.js` — thin Prisma wrapper.
3. `services/order.service.js` — business logic (single source of truth).
4. `controllers/order.controller.js` + `routes/order.routes.js` → register in `routes/index.js`.
5. `graphql/order/order.schema.js` + `order.graphql.js` + `order.service.js`
   (re-exports `services/order.service.js`) → register in `graphql/index.js`.
6. `npm run lint` must pass.

### GraphQL-only (example: `product`)
1. Prisma model → `models/<r>.model.js`.
2. `graphql/<r>/<r>.schema.js` (typeDefs).
3. `graphql/<r>/<r>.service.js` — owns logic, calls `models/` directly.
4. `graphql/<r>/<r>.graphql.js` — resolvers, call the service.
5. Register in `graphql/index.js`. `npm run lint` must pass.

## Error handling

- Throw `new ApiError(statusCode, message)` anywhere; never throw string literals
  (lint rule `no-throw-literal` blocks it).
- Wrap async controllers with `express-async-handler` so rejected promises reach
  `errorHandler` — do not hand-write try/catch in every controller.
- `errorConverter` normalizes unknown errors to `ApiError`; `errorHandler` sends
  the response and hides stack/details in production.

## Invariants enforced by lint (see `.eslintrc.js`, `plan.md` §3–4)

- Only `models/` + `config/prisma.js` touch the Prisma client.
- No `process.exit()` outside `src/server.js`.
- All-or-nothing returns (`consistent-return`), no literal throws, no unused vars.
- No unnecessary spacing / inconsistent formatting.
