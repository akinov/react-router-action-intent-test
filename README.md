# React Router v7 + Cloudflare SSR PoC

Technical verification app for React Router framework mode on Cloudflare Workers with D1.

## Features

- Post list (`/posts`) with create form, and post detail (`/posts/:postId`)
- Like on list and detail (via `useFetcher`, no extra resource routes)
- Edit and delete on detail page
- Single `action` on `posts/:postId` with `intent` (`like`, `update`, `delete`)
- Fixed operator identity: always `userId = 1` (no User model)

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

## Deploy

```bash
npm run deploy
```

Before first remote deploy, create a D1 database and update `database_id` in `wrangler.jsonc`, then apply migrations remotely:

```bash
wrangler d1 create posts-db
wrangler d1 migrations apply posts-db --remote
```
