# MAWIBO

MAWIBO is a frontend-only mental wellness companion for people in Liberia. It includes mood check-ins, mood history, breathing and grounding practices, journaling, short wellbeing notes, general support guidance, and privacy controls.

## Requirements

- Node.js 22.12 or newer
- pnpm 10.26.1

This repository is a pnpm workspace. Install and run commands from the repository root:

```sh
pnpm install --frozen-lockfile
pnpm --filter @workspace/mindful-liberia run dev
```

## Verify and build

```sh
pnpm --filter @workspace/mindful-liberia run typecheck
pnpm --filter @workspace/mindful-liberia run build
```

The static production output is generated in `artifacts/mindful-liberia/dist/public`.

## GitHub and Vercel

Import the full repository into GitHub. The GitHub Actions workflow in `.github/workflows/mawibo.yml` runs the MAWIBO typecheck and production build on pushes and pull requests.

To deploy on Vercel, import the repository and leave the project root directory set to the repository root. The root `vercel.json` contains the pnpm install command, MAWIBO build command, static output directory, and single-page-app route fallback. No environment variables or backend services are required.

## Data and safety

This prototype stores mood and journal entries in browser storage on the current device. The data is not encrypted clinical record storage and does not sync between devices. Avoid entering highly sensitive information. The support page provides general guidance; it is not crisis care and does not list unverified local phone numbers or providers.
