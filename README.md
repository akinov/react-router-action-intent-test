# React Router v7 + Cloudflare SSR PoC

Technical verification app for React Router framework mode on Cloudflare Workers with D1.

## Features

- Post list (`/posts`) with create form, and post detail (`/posts/:postId`)
- Like on list and detail (via `useFetcher`, no extra resource routes)
- Edit and delete on detail page
- Single `action` per route with `intent` dispatch (`create` on `/posts`; `like`, `update`, `delete` on `/posts/:postId`)
- Intent handlers separated into [`app/lib/post-action-handlers.server.ts`](app/lib/post-action-handlers.server.ts)
- Fixed operator identity: always `userId = 1` (no User model; see [AGENTS.md](./AGENTS.md#fixed-user-identity) for constraints)

## Prerequisites

- Node.js 20+
- npm

## Setup

```bash
npm install
npm run cf-typegen
npm run db:migrate
```

## Development

```bash
npm run dev
```

Open `http://localhost:5173/posts`.

## Verification

```bash
npm run typecheck
npm test
npm run build
```

For manual browser checks and agent-specific constraints, see [AGENTS.md](./AGENTS.md).

## Deploy

```bash
npm run deploy
```

Before first remote deploy, create a D1 database and update `database_id` in `wrangler.jsonc`, then apply migrations remotely:

```bash
wrangler d1 create posts-db
wrangler d1 migrations apply posts-db --remote
```

## Documentation

- [AGENTS.md](./AGENTS.md) — verified commands, fixed user rules, intent architecture, testing, manual verification checklist, and agent boundaries
