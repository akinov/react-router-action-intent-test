# Agent Instructions

React Router v7 framework mode on Cloudflare Workers with D1. Posts CRUD + like PoC. No authentication.

Human-oriented overview: [README.md](./README.md)

## Verified Commands

Run from the repository root.

**First-time setup:**

```bash
npm install
npm run cf-typegen
npm run db:migrate
```

**Development:**

```bash
npm run dev
```

Open `http://localhost:5173/posts`.

**After code changes (run in this order):**

```bash
npm run typecheck
npm test
npm run build
```

**Before deploy:** run the three commands above, then confirm remote D1 migrations are applied (see [README.md](./README.md#deploy)).

## Fixed User Identity

There is no User model or authentication. The operator is always user ID 1.

- Constant: `CURRENT_USER_ID = 1` in [`app/types/post.ts`](app/types/post.ts)
- Header display: fixed "User ID: 1" in [`app/root.tsx`](app/root.tsx)
- **create**: inserts with `author_id = 1` ([`app/lib/post.server.ts`](app/lib/post.server.ts))
- **update/delete**: SQL includes `author_id = CURRENT_USER_ID`; non-owned posts return 404
- **like**: no authorization check; anyone can like any post
- Seed data in [`migrations/0001_init.sql`](migrations/0001_init.sql): 3 posts, all `author_id = 1`

## Architecture: Intent-based Actions

Follow the React Router pattern: one `action` per route, branch on `intent`. See [Handling multiple actions per route](https://reactrouter.com/6.30.1/route/action#handling-multiple-actions-per-route).

**Route actions (dispatch only):**

| Route | Intents | File |
|-------|---------|------|
| `/posts` | `create` | [`app/routes/posts.tsx`](app/routes/posts.tsx) |
| `/posts/:postId` | `like`, `update`, `delete` | [`app/routes/posts.$postId.tsx`](app/routes/posts.$postId.tsx) |

**Layers:**

- Intent constants and guard: [`app/lib/post-intents.ts`](app/lib/post-intents.ts) — shared by UI and server
- Intent handlers: [`app/lib/post-action-handlers.server.ts`](app/lib/post-action-handlers.server.ts)
- DB access: [`app/lib/post.server.ts`](app/lib/post.server.ts)

Route `action` functions must only parse input, validate intent, and delegate to handlers.

## Form vs Fetcher

| Operation | Component | Mechanism | Navigation |
|-----------|-----------|-----------|------------|
| create | `CreatePostForm` | `<Form>` + `useNavigation` | redirect to `/posts/:id` |
| update | `PostDetail` | `<Form>` + `useNavigation` | stay on detail page |
| delete | `PostDetail` | `useFetcher` | redirect to `/posts` |
| like | `LikeButton` | `useFetcher` | no navigation (list and detail) |

Pending UI must match `formData.get("intent")` against `POST_INTENTS`, not raw string literals.

## Testing

- Runner: Vitest (`npm test`)
- Location: `app/test/**/*.spec.ts`
- Coverage: input validation, intent guard, handler success/failure paths
- No E2E tests; no route action integration tests yet

## Manual Verification Checklist

1. Create a post at `/posts` → redirects to detail page
2. Like from list → likes count increases, page stays on list
3. Edit on detail → Save → title/body update
4. Delete on detail → redirects to `/posts`
5. Invalid post ID or empty title → error message shown

## Boundaries

- Do not hardcode intent strings; use `POST_INTENTS` from [`app/lib/post-intents.ts`](app/lib/post-intents.ts)
- Do not add separate action routes for like/update/delete
- Do not change `database_id` in [`wrangler.jsonc`](wrangler.jsonc) without user confirmation
- Do not run destructive git or wrangler commands unless explicitly requested
- Do not import `.server.ts` modules from client components (except shared non-server modules like `post-intents.ts`)

## Common Mistakes

- Wrong: DB logic inline in route `action`
- Right: delegate to handlers in `post-action-handlers.server.ts`
- Wrong: delete pending state from `fetcher.state !== "idle"` alone
- Right: also check `fetcher.formData?.get("intent") === POST_INTENTS.delete`

## References

- [README.md](./README.md) — setup, deploy, human overview
- [React Router: Handling multiple actions per route](https://reactrouter.com/6.30.1/route/action#handling-multiple-actions-per-route)
