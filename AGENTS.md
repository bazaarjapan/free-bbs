# Repository Guidelines

## Project Structure & Module Organization
- `app/` hosts the App Router tree. Keep global UI in `app/layout.tsx`, design tokens in `app/globals.css`, and add features under `app/{route}/page.tsx`.
- `public/` contains static assets (SVGs, favicons). Reference them via `next/image` or direct `/asset.svg` paths.
- `docs/requirements.md` is the living scope document; update it when features change. `.sdd/` stores SDD artifacts that guide upcoming work.
- Tests are not committed yet; place future specs in `__tests__/` or beside the target module (`Component.test.tsx`).

## Build, Test, and Development Commands
- `npm run dev` — Launch the Turbopack dev server at `http://localhost:3000` with hot updates.
- `npm run build` — Produce the production bundle; run before deploying or requesting review of release-ready work.
- `npm run start` — Serve the last build locally for smoke testing.
- `npm run lint` — Execute ESLint with the Next.js Core Web Vitals rules; resolve all warnings before opening a PR.

## Coding Style & Naming Conventions
- Write strict TypeScript (`tsconfig.json` enforces `strict`); avoid `any` unless wrapped with justification.
- Use PascalCase for components/pages (e.g., `AdminDashboard.tsx`) and camelCase for hooks or utilities (e.g., `useNoticeBoard.ts`).
- Format with two-space indentation. Enable editor integration with Prettier/ESLint so saves match repository settings.
- Favor Tailwind utility classes; extend shared tokens in `app/globals.css` instead of adding ad-hoc CSS.

## Testing Guidelines
- Automated testing is pending. When introducing tests, default to Jest + Testing Library for units and Playwright for App Router flows.
- Co-locate fixtures and mocks to keep routes self-contained. Document manual QA steps in PRs until automated coverage exists.

## Commit & Pull Request Guidelines
- Commits: imperative subject ≤72 characters (e.g., `Add notice pinning toggle`), optional body for rationale.
- Pull requests: include summary, validation steps (`npm run lint`, manual checks), and screenshots or recordings for UI changes. Link related requirement entries or issues.

## Security & Configuration Tips
- Keep secrets in `.env.local` and mirror them in Vercel environment variables (`ADMIN_PASSWORD`, `SESSION_PASSWORD`, `POSTGRES_*`, `BLOB_*`).
- Do not change root configs (`next.config.ts`, `eslint.config.mjs`, `tsconfig.json`, `postcss.config.mjs`) without team consensus—they define the production deployment profile.
- Before merging admin-facing changes, confirm middleware basic auth env vars are set in all environments.
