# Node.js + Express + GraphQL — Universal Project Structure

Standard boilerplate for new backend projects. REST and GraphQL-only resources
each own their business logic in exactly one place — never duplicated between
layers.

## Structure

```
prisma/
└── schema.prisma           # DB models — one Prisma model per resource

src/
├── app.js                  # Express app: middleware, REST mount, error handlers
├── server.js               # Entry point: connects DB, starts GraphQL, starts listener, graceful shutdown
│
├── config/                 # Environment config, DB connection setup
│   ├── index.js
│   └── prisma.js            # Shared PrismaClient singleton — server.js calls $connect/$disconnect on it directly
│
├── controllers/            # REST request handlers (thin — call services, shape response)
│   └── user.controller.js
│
├── routes/                 # Express routers, one file per resource + an index that mounts them
│   ├── index.js
│   └── user.routes.js
│
├── services/                # Business logic for resources that ALSO have a REST controller
│   └── user.service.js
│
├── models/                  # Data-access layer — thin wrappers around the Prisma client
│   ├── user.model.js
│   └── product.model.js
│
├── middlewares/              # Express middleware: auth guards, error handling
│   ├── auth.middleware.js
│   └── errorHandler.js
│
├── utils/                    # Cross-cutting helpers: logger, error classes
│   ├── logger.js
│   ├── ApiError.js
│   └── ApiResponse.js
│
└── graphql/                   # Dedicated GraphQL layer, mirrors the REST split
    ├── index.js                # Merges every domain's typeDefs + resolvers, builds
    │                            # a graphql-yoga schema, mounts it on the Express app
    ├── user/                    # One folder per GraphQL domain
    │   ├── user.schema.js        # SDL typeDefs
    │   ├── user.graphql.js        # Resolvers
    │   └── user.service.js        # Re-exports services/user.service.js (REST already owns the logic)
    └── product/                  # Same shape, for a GraphQL-only resource
        ├── product.schema.js
        ├── product.graphql.js
        └── product.service.js     # Owns the logic itself — no REST controller exists for Product
```

## Conventions for the team

1. **One folder per concern, one file per resource.** REST side:
   `user.controller.js`, `user.service.js`, `user.routes.js`, `user.model.js`.
   GraphQL side: a dedicated `graphql/<resource>/` folder holding
   `<resource>.schema.js`, `<resource>.graphql.js`, `<resource>.service.js`.
   Adding a resource means adding one file to each relevant folder plus a
   registration line in the nearest `index.js`.
2. **Business logic lives in exactly one place per resource.**
   - If a resource has a REST controller, `services/<resource>.service.js` is
     the single source of truth, and `graphql/<resource>/<resource>.service.js`
     just re-exports it (see `user`).
   - If a resource is GraphQL-only, `graphql/<resource>/<resource>.service.js`
     owns the logic directly and calls into `models/` itself (see `product`).
   Either way, a resolver or controller never contains business logic itself.
3. **Models only talk to the database.** They wrap the shared Prisma client
   (`config/prisma.js`) — services never `require('@prisma/client')` directly,
   so swapping ORMs later only touches files in `models/`.
4. **REST and GraphQL are peers, not nested.** `graphql/` sits next to
   `routes/`+`controllers/`, not inside them — GraphQL can be added to, or
   removed from, a project without touching the REST layer.
5. **Errors always flow through `ApiError` + the central `errorHandler`.** Wrap
   async controller functions with `express-async-handler` so rejected
   promises reach the error middleware automatically — don't hand-write
   try/catch in every controller.

## Getting started

```bash
cp .env.example .env       # then set DATABASE_URL to your Postgres instance
npm install                 # postinstall runs `prisma generate` automatically
npm run prisma:migrate      # creates tables from prisma/schema.prisma
npm run dev
```

- REST base: `http://localhost:4000/api/v1`
- GraphQL:   `http://localhost:4000/graphql` (GraphiQL IDE enabled via `GRAPHQL_PLAYGROUND=true`)
- Health:    `http://localhost:4000/health`
- Prisma Studio (DB GUI): `npm run prisma:studio`

`schema.prisma` defaults to `provider = "postgresql"` — change the
`datasource` block if the team uses MySQL, SQLite, or another engine Prisma
supports, then re-run `npm run prisma:generate`.

## Adding a new resource

### Available over REST + GraphQL (example: "order")

1. Add a `model Order { ... }` block to `prisma/schema.prisma`, then run
   `npm run prisma:migrate`.
2. `models/order.model.js` — thin Prisma wrapper.
3. `services/order.service.js` — the one place business logic lives.
4. `controllers/order.controller.js` + `routes/order.routes.js` → register in `routes/index.js`.
5. `graphql/order/order.schema.js` + `graphql/order/order.graphql.js` +
   `graphql/order/order.service.js` (re-exports `services/order.service.js`)
   → register the schema and resolvers in `graphql/index.js`.

### GraphQL-only (example: "product", already scaffolded)

1. Add the Prisma model, then `models/<resource>.model.js`.
2. `graphql/<resource>/<resource>.schema.js` — typeDefs.
3. `graphql/<resource>/<resource>.service.js` — owns the business logic, calls `models/` directly.
4. `graphql/<resource>/<resource>.graphql.js` — resolvers, calls the service above.
5. Register the schema and resolvers in `graphql/index.js`.
