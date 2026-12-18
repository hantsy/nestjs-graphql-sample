# NestJS GraphQL Blog Sample

![build](https://github.com/hantsy/nestjs-graphql-sample/actions/workflows/build.yml/badge.svg)
![e2e](https://github.com/hantsy/nestjs-graphql-sample/actions/workflows/e2e.yml/badge.svg)
![docs](https://github.com/hantsy/nestjs-graphql-sample/actions/workflows/mkdocs.yml/badge.svg)
[![License: GPLv3](https://img.shields.io/badge/license-GPLv3-blue.svg)](LICENSE)

A full-stack blog application demonstrating **code-first GraphQL with NestJS 12** on
the backend and **Angular 22** on the frontend, organised as an **Nx monorepo** with
npm workspaces.

It is a companion to [nestjs-rest-sample](https://github.com/hantsy/nestjs-sample):
same domain, same MongoDB integration patterns, but the REST layer is replaced with
GraphQL and authentication is intentionally left out to keep the focus on schema
design, resolvers, and code-first SDL generation.

**Live documentation:** <https://hantsy.github.io/nestjs-graphql-sample/>

## Features

- **Code-first GraphQL** — `@nestjs/graphql` decorators generate `src/schema.gql`
  automatically (`autoSchemaFile`), no hand-maintained SDL
- **MongoDB via Mongoose** — schema-first documents through `@nestjs/mongoose`
- **Resolvers for queries, mutations and nested relations** — posts with their
  comments resolved in one round trip
- **Custom GraphQL scalar** — a `Date` scalar in `common/scalars/date.scalar.ts`
- **Apollo Server 5** behind Express 5, with introspection enabled
- **Interactive playground** — open `http://localhost:3000/graphql` in a browser
  (GraphiQL is served)
- **Angular 22 client** — standalone components, signals, `@if`/`@for` control flow,
  Apollo Angular, Angular Material with a custom "Indigo Studio" theme and
  dark/light mode
- **Nx monorepo** — cached, affected-aware task graph shared by both apps
- **Vitest everywhere** — unit tests for both apps, supertest E2E against a real
  MongoDB
- **Containerised** — multi-stage Dockerfiles for each app

## Table of contents

- [Tech stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Getting started](#getting-started)
- [Project structure](#project-structure)
- [Available scripts](#available-scripts)
- [Configuration](#configuration)
- [GraphQL API](#graphql-api)
- [Testing](#testing)
- [Nx Cloud](#nx-cloud)
- [Docker](#docker)
- [CI and CD](#ci-and-cd)
- [Contributing](#contributing)
- [License](#license)

## Tech stack

| Layer              | Technology                                       |
| ------------------ | ------------------------------------------------ |
| Monorepo           | Nx 24 with npm workspaces                        |
| Backend framework  | NestJS 12                                        |
| API protocol       | GraphQL (code-first)                             |
| Database           | MongoDB via `@nestjs/mongoose`                   |
| GraphQL server     | Apollo Server 5                                  |
| Frontend framework | Angular 22                                       |
| UI library         | Angular Material (custom "Indigo Studio" theme)  |
| GraphQL client     | Apollo Angular                                   |
| State management   | Angular Signals                                  |
| Styling            | Sass with CSS custom properties, dark/light mode |
| Testing            | Vitest 5 (both apps) + supertest E2E             |
| Linting            | oxlint + Prettier                                |
| Documentation      | MkDocs Material                                  |

## Prerequisites

- **Node.js 24** — the version pinned in CI and both Dockerfiles
- **npm 12** — declared as the workspace `packageManager`
- **Docker** — for MongoDB and the E2E suite

## Getting started

This is an Nx monorepo using npm workspaces, so dependencies are installed **once at
the repository root** — not per app.

```bash
# 1. Install all dependencies for both apps
npm install

# 2. Start MongoDB (mapped to localhost:27017)
docker compose up -d mongodb

# 3. Start the GraphQL API on http://localhost:3000/graphql
npx nx serve server

# 4. In a second terminal, start the Angular app on http://localhost:4200
npx nx serve client
```

Want some data to look at? The server seeds sample posts on boot when
`SEED_DATABASE=true` is set:

```bash
SEED_DATABASE=true npx nx serve server
```

Then open <http://localhost:3000/graphql> and run:

```graphql
{
  posts(take: 5) {
    id
    title
    comments {
      content
    }
  }
}
```

## Project structure

```
nestjs-graphql-sample/
├── apps/
│   ├── server/                  # NestJS 12 GraphQL API
│   │   ├── src/
│   │   │   ├── post/            # Resolver, service, schema, DTOs
│   │   │   ├── common/          # Date scalar, GraphQL exception filter
│   │   │   ├── config/          # Joi env validation, MongoDB config
│   │   │   ├── app.module.ts    # GraphQLModule (Apollo driver)
│   │   │   └── main.ts          # Bootstrap: helmet, CORS, compression
│   │   ├── test/                # E2E suite (Vitest config in repo)
│   │   ├── vitest.config.mts
│   │   ├── Dockerfile
│   │   └── project.json
│   └── client/                  # Angular 22 frontend
│       ├── src/app/
│       │   ├── home/            # Home page
│       │   ├── posts/           # Post components
│       │   └── *.ts             # Config, routes, theme service
│       ├── Dockerfile
│       └── project.json
├── libs/                        # Shared libraries (currently unused)
├── docs/                        # MkDocs source, incl. dated blog posts
├── .github/workflows/           # build, e2e, mkdocs, dependabot auto-merge
├── nx.json                      # Nx workspace config (incl. Nx Cloud id)
├── mkdocs.yml                   # Documentation site config
├── docker-compose.yml           # MongoDB 8
├── tsconfig.base.json           # Shared TypeScript config
└── package.json                 # Root manifest (npm workspaces)
```

## Available scripts

From the repository root:

| Command                  | Purpose                               |
| ------------------------ | ------------------------------------- |
| `npm start`              | Serve the client                      |
| `npm run dev`            | Serve every project                   |
| `npm run dev:server`     | Serve only the GraphQL API            |
| `npm run dev:client`     | Serve only the Angular app            |
| `npm run build`          | Build all projects                    |
| `npm run build:server`   | Production build (NestJS)             |
| `npm run build:client`   | Production build (Angular)            |
| `npm test`               | Run all unit tests                    |
| `npm run test:server`    | Vitest unit tests for the API         |
| `npm run test:client`    | Vitest unit tests for the Angular app |
| `npm run lint`           | oxlint across all projects            |
| `npm run format`         | Prettier over the server sources      |
| `npm run affected:build` | Build only projects changed vs base   |
| `npm run affected:test`  | Test only projects changed vs base    |
| `npm run graph`          | Open the Nx project graph             |

Both apps are addressed by their short Nx project names, `server` and `client`:

```bash
npx nx build server
npx nx test client
npx nx run server:test:e2e
```

## Configuration

Environment variables are validated at startup by Joi
(`apps/server/src/config/validation.ts`).

| Variable        | Default                    | Purpose                                      |
| --------------- | -------------------------- | -------------------------------------------- |
| `NODE_ENV`      | `development`              | `development` \| `production` \| `test`      |
| `PORT`          | `3000`                     | HTTP port for the API                        |
| `MONGODB_URI`   | `mongodb://localhost/blog` | MongoDB connection string                    |
| `SEED_DATABASE` | _(unset)_                  | Set to `true` to insert sample posts on boot |

Note the default database is literally named `blog`, which is easy to collide with
other local projects. The E2E suite overrides it with a dedicated database — see
[Testing](#testing).

## GraphQL API

Code-first schema generated into `apps/server/src/schema.gql` at build time.
Introspection is enabled.

### Queries

| Query       | Arguments                 | Returns    |
| ----------- | ------------------------- | ---------- |
| `posts`     | `keyword`, `skip`, `take` | `[Post!]!` |
| `post`      | `id: ID!`                 | `Post`     |
| `postCount` | `keyword`                 | `Int!`     |

### Mutations

| Mutation     | Input                           | Returns    |
| ------------ | ------------------------------- | ---------- |
| `createPost` | `CreatePostInput!`              | `Post!`    |
| `updatePost` | `id: String!, UpdatePostInput!` | `Post!`    |
| `deletePost` | `id: String!`                   | `Boolean!` |
| `addComment` | `CreateCommentInput!`           | `Comment!` |

### Example

```bash
curl -s http://localhost:3000/graphql \
  -H 'Content-Type: application/json' \
  -d '{"query":"{ postCount }"}'
# {"data":{"postCount":3}}
```

## Testing

Unit and E2E tests run under **Vitest** for both apps.

```bash
# Unit tests, both projects
npm test

# Just the API
npx nx test server

# E2E against a real MongoDB
docker compose up -d mongodb
npx nx run server:test:e2e
```

The E2E suite (`apps/server/test/vitest.e2e.config.mts`) sets `SEED_DATABASE=true`
and points `MONGODB_URI` at a dedicated `nestjs_graphql_e2e_test` database, so it
cannot clobber a shared `blog` database. It also disables file parallelism because
the specs share one database instance.

E2E coverage is currently server-only — there is no Angular E2E (Playwright/Cypress)
suite in the repo. Client _unit_ tests do run, but only conditionally in CI; see
[CI and CD](#ci-and-cd).

## Nx Cloud

This workspace is connected to Nx Cloud via the `nxCloudId` entry in `nx.json`.
Per Nx's own schema, setting that id means **"the default tasks runner will be
nx-cloud"** — completed task outputs and logs are uploaded so CI and other machines
reuse them instead of recomputing.

**Workspace dashboard (stable link):**
<https://cloud.nx.app/orgs/6a7330f3bb91bb09533eb03a/workspaces/6a7330f69a78f8b21b654932>

Each cloud-synced command also prints a per-run link such as
`https://nx.app/runs/zbWPezTauB`. Those ids are ephemeral — one per invocation —
so link the dashboard above rather than a single run.

The practical consequence worth knowing: **running `nx` locally publishes build
logs and cache artifacts to nx.app.** To keep a run local, either form works:

```bash
NX_NO_CLOUD=true npx nx test server   # env var
npx nx test server --no-cloud         # equivalent flag
```

Both were verified against this workspace: a normal run prints an `nx.app/runs/...`
link, and each of the two forms suppresses it. Note `--no-cloud` is accepted and
functional but is _not_ listed in `nx run-many --help`; it is documented in Nx's
own `nx-json` typings.

To stop the workspace connecting in the first place, `nx.json` supports
`"neverConnectToCloud": true`. Be aware of the distinction Nx draws: that flag
blocks _connection attempts_ and, in its own words, "does not prevent using Nx
Cloud if already connected" — so for an already-linked workspace like this one it
is removing `nxCloudId` (or using the per-command opt-outs above) that actually
stops syncing.

If artifact confidentiality is a concern, `nxCloudEncryptionKey` is also available
in `nx.json` to encrypt cache data before upload.

## Docker

Each app has its own multi-stage Dockerfile (`node:24-alpine`, build stage then a
slim runtime stage running as the non-root `node` user).

```bash
docker build -f apps/server/Dockerfile -t graphql-server .
docker build -f apps/client/Dockerfile -t graphql-client .

docker run -p 3000:3000 -e MONGODB_URI=mongodb://host.docker.internal:27017/blog \
  graphql-server
```

The server image exposes port 3000 and defines a `HEALTHCHECK` that polls `/`.

## CI and CD

| Workflow                   | Trigger                        | What it does                                                              |
| -------------------------- | ------------------------------ | ------------------------------------------------------------------------- |
| `build.yml`                | push to `master`, pull_request | `nx run server:lint`, `nx affected` build/test, server coverage → Codecov |
| `e2e.yml`                  | push to `master`, pull_request | starts MongoDB, runs the server E2E suite                                 |
| `mkdocs.yml`               | push to `master`               | builds the docs and force-deploys to `gh-pages`                           |
| `dependabot-automerge.yml` | after a green `build` run      | enables auto-merge on Dependabot PRs                                      |

Two honest caveats about that pipeline:

- **Lint covers only the server.** CI runs `nx run server:lint`; the client's lint
  target is not invoked. Running `npm run lint` locally does cover both.
- **Client tests run conditionally.** `nx affected -t test` includes the client only
  when client files actually changed relative to `origin/master`, so a PR touching
  just the server never exercises the Angular suite.

Dependency updates arrive as **grouped** Pull Requests — `nestjs`, `graphql-apollo`,
`nx`, `angular`, `testing`, `tooling`, `types` — so a NestJS minor bump lands as one
reviewable PR instead of a dozen. Groups cover minor/patch only; majors always open
their own PR. Versions that are hard-blocked by peer ranges are pinned in
`.github/dependabot.yml` under `ignore` (see that file for the reason behind each
rule), currently: `typescript` majors, `@apollo/server` majors, `graphql` majors, and
`@as-integrations/express5` majors.

## Contributing

Fork the repo, create a branch off `master`, and open a pull request.

- Install hooks once: `npm install` wires Husky
- Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/)
  and are enforced by commitlint
- Run `npm run lint`, `npm test`, and `npm run format` before requesting review
- Line endings are pinned to LF by `.gitattributes`; don't switch editors to CRLF

## License

[GPLv3](LICENSE)
