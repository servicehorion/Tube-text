# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # Start dev server (port 3000, falls back to 3001)
npm run build        # Production build
npm run lint         # ESLint (next/core-web-vitals)
npx tsc --noEmit     # Type-check without emitting files
node scripts/convert-html.mjs  # Re-generate pages from Superdesign HTML exports
```

> The project folder is named "Tube text" (with a space), which is invalid for npm. The package name is `miam-yum-web`.

## Architecture

**Stack:** Next.js 15.1.7 · React 19 · TypeScript 5 strict · Tailwind CSS 3.4 · `@iconify/react` v5

**Path alias:** `@/*` → `./src/*`

### Page Layer — Superdesign origin

All 31 pages in `src/app/` were generated from HTML exports located in `c:/Users/DELL/Downloads/frontend miam-yum/` using `scripts/convert-html.mjs`. Every page file:
- Has `"use client"` at the top (required by `@iconify/react`)
- Is a faithful structural copy of the Superdesign design — do not modify HTML structure, CSS classes, or DOM hierarchy
- May contain a `pageStyles` const with page-scoped CSS injected via `<style dangerouslySetInnerHTML />`

Dynamic route page functions take **no params argument** (params were unused, removed during audit):
- `/restaurants/[slug]`, `/restaurants/[slug]/dish/[id]`
- `/orders/[id]`, `/orders/[id]/tracking`, `/orders/[id]/rate`

### Component scaffolds (empty, ready for development)

- `src/components/ui/` — primitive UI components
- `src/components/layout/` — layout wrappers
- `src/components/features/` — feature-specific components
- `src/hooks/` — custom hooks
- `src/store/` — state management

### Utilities

- `src/lib/api.ts` — `apiFetch<T>(endpoint, options?)` wrapper around `NEXT_PUBLIC_API_URL`
- `src/lib/supabase.ts` — Supabase client: `supabase` (browser singleton) + `createServerClient()` (server)
- `src/lib/utils.ts` — `formatPrice(amount, currency?)` (currency defaults to `"CFA"`), `cn(...classes)` (className merger)
- `src/types/database.ts` — types bruts générés depuis le schéma Supabase (`Database`, `Tables<T>`, `Enums<T>`)
- `src/types/index.ts` — types applicatifs (`Restaurant`, `Dish`, `Order`, `Profile`, …) et types composites

### Supabase integration

```tsx
// Côté client ("use client")
import { supabase } from "@/lib/supabase";
const { data } = await supabase.from("restaurants").select("*").eq("is_active", true);

// Côté serveur (Server Component ou Route Handler)
import { createServerClient } from "@/lib/supabase";
const sb = createServerClient(); // utilise SUPABASE_SECRET_KEY — bypass RLS
const { data } = await sb.from("orders").select("*").eq("user_id", userId);
```

Toutes les valeurs monétaires sont stockées en **XAF entiers** (BIGINT, sans décimales).
Afficher avec `formatPrice(dish.price_xaf)` → `"6 225 CFA"`.

Pour régénérer les types TypeScript depuis le schéma :
```bash
npx supabase gen types typescript --project-id wzqcrfihmkvddjufxwps > src/types/database.ts
```

## Key Patterns

### Icons

```tsx
import { Icon } from "@iconify/react";
<Icon icon="mdi:home" className="w-6 h-6" />
```

This replaces the `<iconify-icon>` web component used in raw Superdesign HTML.

### CSS ownership contract

`globals.css` owns these rules — never duplicate them in page-level CSS:
- `@view-transition` and all `::view-transition-*` rules
- `@keyframes fade-out` / `@keyframes fade-in`
- `.no-scrollbar` utility
- `body` font / smoothing rules

When adding page-local CSS, place it only in the `pageStyles` const within the page file.

### JSX quirk: textarea rows

The Superdesign HTML uses `rows="4"` (string). React requires a number:
```tsx
<textarea rows={4} />   // ✓
<textarea rows="4" />   // ✗ TypeScript error
```

## Conversion Script

`scripts/convert-html.mjs` batch-converts HTML files from the Superdesign export folder into Next.js TSX pages.

**Source:** `c:/Users/DELL/Downloads/frontend miam-yum/*.html`
**Output:** `src/app/` (file paths defined in `FILE_ROUTES`)

Transformations applied:
- `class` → `className`, `for` → `htmlFor`, `tabindex` → `tabIndex`
- `style="..."` string → `style={{ camelCaseProp: 'value' }}` JSX object
- `<iconify-icon icon="X" class="Y">` → `<Icon icon="X" className="Y" />`
- HTML comments → JSX comments
- Void elements get self-closing slash
- Superdesign draft URLs → internal Next.js routes (via `DRAFT_MAP`)
- CDN scripts (Tailwind, Iconify) stripped from body

To add a new page: add an entry to both `FILE_ROUTES` and (if needed) `DRAFT_MAP` in the script, then re-run it.
