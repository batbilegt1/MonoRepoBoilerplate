# web

Next.js (App Router) frontend. Tailwind CSS v4 + shadcn/ui primitives, a Zod-validated env module, and one end-to-end feature (`users`) wired to the NestJS API.

## Layout

```
app/                    routes only: layout.tsx, page.tsx, loading.tsx, globals.css
src/
  components/ui/        shadcn primitives (Button, Card, Input, Label) - generated, mostly untouched
  components/           shared components that aren't shadcn primitives (e.g. PageHeader)
  features/users/       feature-specific components, server actions, api calls, types
  lib/                  cn() helper, the API client wrapper
  hooks/                shared hooks (e.g. useCopyToClipboard)
  types/                shared types not owned by one feature (e.g. ApiError)
  config/               site name/description - single source of branding
  env.ts                Zod-validated env vars
```

## Env vars

`src/env.ts` validates env vars with Zod at import time and throws a readable error if one is missing/invalid:

- `NEXT_PUBLIC_API_URL` - base URL of the NestJS API.

`dev`/`build`/`start` load the repo-root `.env` via `dotenv-cli` (Next.js only auto-loads `.env` files from its own app directory, not the monorepo root).

## The `users` feature

- `src/features/users/components/user-list.tsx` - **Server Component**, calls the API directly during render (`cache: 'no-store'`) and renders each user in a shadcn `Card`.
- `src/features/users/components/create-user-form.tsx` - **Client Component**. Uses a Server Action (`src/features/users/actions.ts`, validated with Zod) via React's `useActionState`/`useFormStatus`, then `revalidatePath('/')` so the list updates without a client-side refetch.
- `src/features/users/components/copy-email-button.tsx` - small Client Component using the shared `useCopyToClipboard` hook, to demonstrate the `src/hooks` pattern.

## Scripts

```bash
pnpm --filter web dev
pnpm --filter web build
pnpm --filter web test        # vitest + @testing-library/react
pnpm --filter web lint
pnpm --filter web typecheck
```

## Adding more shadcn components

```bash
cd apps/web
npx shadcn@latest add <component>
```

`components.json` is already configured (Tailwind v4, `new-york` style, `@/components` aliases).
