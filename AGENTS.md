# Repository Guidelines

## Project Structure & Module Organization
- `app/` hosts the Next.js App Router tree. Pages live in `app/{route}/page.tsx`, and shared UI belongs in `app/_components/`.
- `app/layout.tsx` defines the global shell used for iframe embedding; keep global styles in `app/globals.css`.
- Static assets such as favicons or SVGs go in `public/` and are referenced via `/asset.svg` or `next/image`.
- Product scope and upcoming work live in `docs/requirements.md`; systems design artefacts land in `.sdd/`.
- Tests (when added) should sit beside the component (`Component.test.tsx`) or under `__tests__/`.

## Build, Test, and Development Commands
- `npm run dev` — Launches the Turbopack dev server at `http://localhost:3000` with hot reload.
- `npm run build` — Produces an optimized production bundle; run before release reviews.
- `npm run start` — Serves the most recent build for smoke checks.
- `npm run lint` — Executes ESLint with Next.js Core Web Vitals rules; resolve all warnings.

## Coding Style & Naming Conventions
- TypeScript is `strict`; avoid `any` unless you document the exception.
- Use two-space indentation and rely on ESLint/Prettier defaults; enable editor save-on-format.
- Components and pages use PascalCase (`NoticeList.tsx`); hooks and utilities use camelCase (`useNoticeBoard.ts`).
- Prefer Tailwind utility classes; extend shared tokens inside `app/globals.css` instead of ad-hoc CSS.

## Testing Guidelines
- Default stack: Jest + Testing Library for units, Playwright for App Router flows (to be introduced).
- Name specs after the target (`Component.test.tsx` or `route.test.ts`).
- Document manual QA steps in PR descriptions until automated coverage arrives.

## Commit & Pull Request Guidelines
- Commit subjects are imperative, ≤72 chars (e.g., `Refine embed layout`); add body context when it aids reviewers.
- PRs should summarize changes, list validation (`npm run lint`, manual checks), attach relevant screenshots, and link requirement entries or issues.
- Verify iframe sizing in Google Sites before requesting review.

## Security & Configuration Tips
- Keep secrets in `.env.local` and mirror them to Vercel (`ADMIN_PASSWORD`, `SESSION_PASSWORD`, `POSTGRES_*`, `BLOB_*`).
- Avoid editing root configs (`next.config.ts`, `tsconfig.json`, `eslint.config.mjs`, `postcss.config.mjs`) without team consensus.
- Confirm middleware basic auth environment variables are set prior to deploying admin-facing updates.
