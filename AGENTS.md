# Repository Guidelines

## Project Structure & Module Organization
- `app/` contains the App Router tree. Keep shared UI in `layout.tsx`; add route folders such as `app/board/page.tsx` for new screens.
- `docs/requirements.md` tracks product scope. Update it alongside significant feature changes so contributors stay aligned.
- `public/` holds static assets (SVG icons, favicons). Serve them via `next/image` or direct paths.
- Root configs (`next.config.ts`, `eslint.config.mjs`, `tsconfig.json`, `postcss.config.mjs`) govern tooling. Discuss before modifying to avoid breaking the Vercel deployment profile.

## Build, Test, and Development Commands
- `npm run dev` launches the Turbopack dev server at http://localhost:3000.
- `npm run build` compiles production assets; run before deploying custom changes.
- `npm run start` serves the last build locally for smoke tests.
- `npm run lint` enforces the Next.js Core Web Vitals ESLint ruleset. Keep a clean run before committing.

## Coding Style & Naming Conventions
- Use TypeScript everywhere; prefer explicit types over `any`. Components and pages use PascalCase (`AdminDashboard.tsx`); hooks/utilities use camelCase (`useNoticeBoard`).
- Follow the repository default of two-space indentation. Prettier with the Next.js configuration will match this automatically.
- Favor Tailwind utility classes. Extend shared design tokens in `app/globals.css` when new colors or spacing values are needed.

## Testing Guidelines
- Automated tests are not yet set up. When adding coverage, prefer Jest + Testing Library for units and Playwright for App Router flows.
- Place specs in `__tests__/` or next to the source file (`Component.test.tsx`). Expose scripts such as `npm run test` and document any prerequisites in the README.
- Until tooling lands, record manual QA steps in pull requests and rely on `npm run lint` as the minimum gate.

## Commit & Pull Request Guidelines
- Keep commit subjects imperative and under 72 characters (e.g., `Add notice pinning toggle`). Use bodies for rationale when the diff is non-trivial.
- PRs should summarize scope, list validation steps, and attach screenshots or recordings for UI updates. Link related issues or checklist items when available.

## Configuration & Security Tips
- Store secrets and credentials in `.env.local` (ignored by Git) and mirror them in Vercel Environment Variables. Rotate immediately after accidental exposure.
- Middleware-driven basic auth for `/admin` depends on `ADMIN_USER` and `ADMIN_PASS`; confirm these exist in every environment.
- The project relies solely on Vercel-managed services. Flag any dependency that would require additional infrastructure before merging.
