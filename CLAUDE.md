# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Next.js 15 bulletin board application (お知らせ掲示板) designed to be embedded in Google Sites via iframe. It provides a content management system where administrators can create and manage announcements with rich text, file attachments, YouTube embeds, and related links.

**Key Technologies:**
- Next.js 15.5.4 with App Router and Turbopack
- React 19.1.0
- Drizzle ORM with Vercel Postgres
- Vercel Blob Storage for file uploads
- Mantine UI for components
- Tiptap for rich text editing
- Tailwind CSS (preflight disabled due to Mantine)
- Vitest for testing
- TypeScript 5

## Development Commands

```bash
# Development server with Turbopack
npm run dev

# Build for production (uses Turbopack)
npm run build

# Start production server
npm start

# Lint code
npm run lint

# Run all tests
npm run test

# Run tests in watch mode
vitest
```

## Architecture

### Layered Architecture

The codebase follows a clean layered architecture pattern:

```
API Routes (app/api/**)
    ↓
Use Cases (lib/usecases/**)     ← Business logic & orchestration
    ↓
Services (lib/services/**)      ← Domain logic & transformations
    ↓
Repositories (lib/repos/**)     ← Data access layer
    ↓
Database (lib/db/**)            ← Drizzle schema & connection
```

**Important Principles:**
- Repositories handle all database queries and return raw `PostRow` or `SettingsRow`
- Use cases orchestrate business logic, call `revalidatePath()`, and convert rows to records
- Services contain pure domain logic (filtering, sorting, transformations)
- API routes are thin wrappers that call use cases and handle HTTP concerns
- Always use the appropriate layer's `Database` parameter for dependency injection in tests

### Directory Structure

- `app/` - Next.js App Router pages and API routes
  - `app/admin/` - Admin dashboard UI (protected by basic auth)
  - `app/api/` - API endpoints for posts, settings, uploads
  - `app/board/` - Public bulletin board view (embeddable in iframe)
- `lib/` - Shared business logic
  - `lib/db/` - Drizzle schema and database connection
  - `lib/repos/` - Database repositories (data access)
  - `lib/services/` - Domain services (business logic)
  - `lib/usecases/` - Use cases (orchestration + revalidation)
  - `lib/utils/` - Utilities (API helpers, auth, rich text)
  - `lib/validation/` - Zod schemas
- `docs/` - Project documentation (requirements.md)

### Authentication

Basic authentication is implemented via Next.js middleware (`middleware.ts`):
- Protects `/admin/*`, `/api/posts`, `/api/settings`, `/api/uploads`
- Credentials stored in environment variables: `ADMIN_USER`, `ADMIN_PASS`
- Uses standard HTTP Basic Authentication with `Authorization` header

### Data Flow

**Creating/Updating Posts:**
1. Admin UI → `POST /api/posts` or `PATCH /api/posts/[id]`
2. API route validates with `postInputSchema`
3. Calls `createPostAction()` or `updatePostAction()` use case
4. Use case sanitizes input, calls repository
5. Use case calls `revalidatePath('/board')` to invalidate cache
6. Returns `PostRecord` (with `contentHtml` rendered)

**Public Board View:**
1. `/board` page calls `getBoardContent()` use case
2. Fetches published posts and settings from repositories
3. `arrangePostsForBoard()` service applies business rules:
   - Filters published posts only
   - Sorts pinned posts first, then by `publishedAt`
   - Limits non-pinned posts to `settings.latestCount`
4. Returns posts with "New!" badge logic applied

### Database Schema

**posts table:**
- `id` (uuid) - Primary key
- `title`, `slug` (varchar) - Post identification
- `content_json` (jsonb) - Tiptap editor content
- `status` (varchar) - "draft" or "published"
- `author` (varchar) - Post author
- `created_at`, `updated_at`, `published_at` (timestamp)
- `is_pinned` (boolean) - Pin to top of board
- `attachments_json` (jsonb) - Array of `{url, name, type, size, width?, height?}`
- `links_json` (jsonb) - Array of `{url, label}` (max 3)
- `youtube_url` (text) - Optional YouTube video URL

**settings table:**
- `key` (varchar) - Setting identifier
- `value` (jsonb) - Setting value
- `updated_at` (timestamp)

Default settings:
- `latestCount: 10` - Number of posts to show on board
- `newBadgeThresholdDays: 30` - Days to show "New!" badge
- `boardHeaderTitle: "新着情報"` - Board header text

### File Uploads

Files are uploaded via `POST /api/uploads` to Vercel Blob Storage:
- 10MB limit per file
- Allowed types: images, PDF, Word, Excel, PowerPoint
- Images auto-resized to max 1280px width using `sharp`
- Naming: `posts/{postId}/{timestamp}-{filename}`
- Returns `{url, name, type, size, width?, height?}`

### Rich Text Editor

Tiptap editor with extensions:
- StarterKit (basic formatting)
- Link, Color, TextStyle extensions
- Content stored as JSON in `content_json` column
- Rendered to HTML via `renderTiptapToHtml()` in `lib/utils/richText.ts`
- URLs auto-linkified in public view

### Testing Strategy

Vitest configuration with:
- Node environment
- Path alias `@/` mapped to project root
- Coverage reporters: text + HTML
- Use `globals: true` for test globals

When writing tests:
- Use dependency injection with `Database` parameter
- Mock at the repository layer for use case tests
- Mock at the use case layer for API route tests
- Use Zod schemas for validation testing

## Environment Variables

Required for Vercel deployment and local development:

```
# Authentication
ADMIN_USER=your-admin-username
ADMIN_PASS=your-admin-password

# Vercel Postgres (auto-configured on Vercel)
POSTGRES_URL=...

# Vercel Blob Storage (auto-configured on Vercel)
BLOB_READ_WRITE_TOKEN=...
```

## Important Notes

- **Turbopack**: Both dev and build commands use `--turbopack` flag
- **CSS Setup**: `cross-env CSS_TRANSFORMER_WASM=1` required for dev server
- **Tailwind Preflight**: Disabled in `tailwind.config.ts` (Mantine provides reset)
- **Path Aliases**: `@/` maps to project root (configured in `vitest.config.ts`)
- **Revalidation**: Always call `revalidatePath('/board')` after post/settings mutations
- **Type Safety**: Use `PostRecord` for application logic, `PostRow` for database layer
- **iframe Embedding**: `/board` designed for Google Sites iframe with responsive layout
