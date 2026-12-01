# MAWIBO

A responsive, frontend-only mental wellness companion for people in Liberia, with daily check-ins, reflection, guided practices, learning, and general support guidance.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm --filter @workspace/mindful-liberia run dev` — run the MAWIBO web app
- `pnpm --filter @workspace/mindful-liberia run typecheck` — typecheck the MAWIBO web app
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/mindful-liberia/src/App.tsx` — app screens, navigation, and local-only features
- `artifacts/mindful-liberia/src/index.css` — MAWIBO visual theme and responsive layout

## Architecture decisions

- MAWIBO is a frontend-only prototype; mood and journal data stay in browser storage.
- Browser storage is not encrypted clinical record storage; the app discloses this and advises against sensitive entries.
- Support guidance is general until Liberia-specific contacts are independently verified.

## Product

MAWIBO offers mood check-ins and trends, breathing and grounding exercises, a private-on-device journal, short learning notes, general support guidance, and privacy controls.

## User preferences

- The app name is MAWIBO; the user requested a frontend-only experience for Liberia with desktop menu and mobile tabs.
- The user wants white surfaces with strong contrast, a few green hero or content blocks, and restrained decoration.

## Gotchas

- Do not add unverified crisis numbers, provider listings, or treatment claims to support guidance.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
