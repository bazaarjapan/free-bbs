# Repository Guidelines

## Project Structure & Module Organization
- `app/` hosts the Next.js App Router entrypoints. Keep shared layouts in `layout.tsx` or nested `layout.tsx` files, and place route-specific UI under route segment folders.
- `app/globals.css` imports Tailwind CSS v4 via `@tailwindcss/postcss` and defines custom theme variables; extend tokens here when needed.
- `public/` stores static assets such as the bundled SVG icons. Reference them with `/asset.svg` paths through `next/image`.
- Root-level configs (`next.config.ts`, `eslint.config.mjs`, `tsconfig.json`, `postcss.config.mjs`) should only be adjusted when introducing framework-level changes to keep tooling consistent.

## Build, Test, and Development Commands
- `npm run dev` launches the development server with Turbopack at http://localhost:3000.
- `npm run build` produces an optimized production bundle.
- `npm run start` serves the last production build.
- `npm run lint` runs ESLint with the Next.js Core Web Vitals ruleset; keep it passing before every push.

## Coding Style & Naming Conventions
- Use TypeScript throughout; prefer strict typings and avoid `any`. Components stay in PascalCase (`ForumList.tsx`), while hooks and utilities use camelCase (`useForumFeed`).
- Follow two-space indentation from the Next.js formatter or matching editor defaults.
- Favor Tailwind utility classes for styling. Add reusable tokens through the inline theme in `globals.css`, and document overrides in code comments when the intent is non-obvious.

## Testing Guidelines
- Automated tests are not yet configured. When adding a harness, prefer Jest + Testing Library for unit coverage and Playwright for App Router flows. Co-locate specs under `__tests__/` or alongside components (`Component.test.tsx`) and expose scripts like `npm run test`.
- Until then, rely on `npm run lint` and targeted manual QA. Record the scenarios you exercised in your pull request description so reviewers can follow them.

## Commit & Pull Request Guidelines
- Current history (`1eee9ee Initial commit from Create Next App`) uses concise sentence-case subjects. Continue with clear, 72-character-or-shorter imperative lines (for example, `Add forum topic creation route`) and include bodies for context when the change is non-trivial.
- Open pull requests with a summary, screenshots or recordings for UI updates, and references to tracked issues. Note any follow-up work and list validation steps executed locally.

## Configuration & Secrets
- Store environment-specific settings in `.env.local` (ignored by Git) and document the required variables in `README.md`.
- Never commit secrets or generated `.next/` output. Rotate credentials immediately if accidental exposure occurs.
