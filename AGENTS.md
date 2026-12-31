# AGENTS.md — CMLS_WEB

React 19 web application built on TailAdmin React template: Vite 8 · TypeScript ~6 · Tailwind CSS v4 · React Router 8 · Base UI · react-i18next.

## Required Project Guides

Before implementing features or making commits, read and follow:
- [docs/PROJECT_OVERVIEW.md](docs/PROJECT_OVERVIEW.md) — Architecture, coding conventions, and step-by-step feature playbook.
- [docs/UI_UX_DESIGN_GUIDE.md](docs/UI_UX_DESIGN_GUIDE.md) — UI/UX standards, CMLS color/status semantics, Vietnam data formatting, and pre-PR checklist (derived from `ui-ux-pro-max`).
- [design-system/cmls/MASTER.md](design-system/cmls/MASTER.md) — Master Design System tokens & rules (check `design-system/cmls/pages/<page>.md` overrides first when present).
- [docs/GIT_CONVENTIONS.md](docs/GIT_CONVENTIONS.md) — Branching (`dev` → `<type>/<short-description>`), Conventional Commits 1.0.0, and PR template.

## Commands

| Command            | Purpose                                |
| ------------------ | -------------------------------------- |
| `npm run dev`      | Vite dev server                        |
| `npm run build`    | `tsc -b` + Vite production build       |
| `npm run lint`     | Oxlint + ESLint (`lint:fast` = Oxlint) |
| `npm run lint:fix` | Oxlint fixes, then ESLint fixes        |
| `npm run format`   | Prettier across the repo               |

**Run `npm run lint` and `npm run build` after every change.**

## Where Things Live

```text
src/
├── App.tsx              # THE route registry (static imports, no lazy loading)
├── main.tsx             # StrictMode → BrowserRouter → ThemeProvider → HelmetProvider
│                        #   → I18nProvider → TooltipProvider → App
├── index.css            # All Tailwind v4 config: @theme tokens, @utility classes,
│                        #   dark variant, third-party CSS overrides
├── components/
│   ├── layout/app-layout/   # Dashboard shell (sidebar, header, Outlet)
│   │   └── sidebar/data.tsx # Sidebar nav items (separate from routes)
│   ├── shared/              # Cross-route widgets: page-meta, page-breadcrumb,
│   │                        #   component-card, header controls, …
│   └── ui/                  # Flat Base UI primitives (button.tsx, dialog.tsx, …); no barrel
├── pages/{main,others}/<feature>/   # Route features (organizational categories only)
├── contexts/            # React contexts (currently ThemeProvider / useTheme)
├── hooks/<hook-name>.ts # Shared custom hooks
├── i18n/                # i18next setup, hooks, locales, language metadata
├── messages/{en,ar,es,de}.json
├── icons/               # Shared SVG components + barrel; flag-*.svg via `?react`
└── utils/               # cn(), get-initials
```

Path alias: `@/*` → `src/*`.

## Routing

- `src/App.tsx` is the **only** source of routes. Folder structure does not generate URLs, and `pages/main` / `pages/others` are organizational categories, **not** layout boundaries. Read `App.tsx` to see which layout wraps a page.
- Layout groups in `App.tsx`:
  - **`AppLayout`** (pathless): dashboard & internal feature pages (`/`, `/profile`, `/calendar`, `/blank`, `/form-elements`, `/basic-tables`, UI elements, charts).
  - **`AuthLayout`** (`pages/others/auth/layout.tsx`): `/signin`, `/signup`.
  - **No layout**: `/error-404` and the `*` fallback route.
- Import `Link`/hooks from `react-router`, never `react-router-dom`.

### Adding a page

1. Create a lower-kebab-case folder under the fitting `pages/` category. Entry is a default export from `index.tsx` (or `page.tsx` when wrapping reusable content with metadata). Follow sibling barrel conventions where present (`pages/main/pages`, `pages/others/auth`).
2. Colocate page-only components, `data.ts`, `types.ts`, `schema.ts` in that folder. Do not create `src/components/<feature>/`.
3. Add `PageMeta` (`@/components/shared/page-meta`); inner pages usually add `PageBreadcrumb` too.
4. Register the route in `src/App.tsx` under the right layout.
5. For navigation, add an entry to `src/components/layout/app-layout/sidebar/data.tsx` **and** its label key `sidebar.items.<key>` to all four `src/messages/*.json` files.

## Components and State

- Files/folders lower-kebab-case; components PascalCase. Pages default-export; primitives/utilities named-export.
- Import primitives directly: `import { Button } from "@/components/ui/button";`.
- Extend primitives with Base UI composition, `cva` variants, `data-slot` attributes, and `cn()`. Don't introduce another component library pattern.
- Dialogs: controlled `open`/`onOpenChange` with `@/components/ui/dialog`. There is no `Modal` or `useModal`.
- Theme: `useTheme` from `@/contexts` (`light` | `dark` | `auto`). Sidebar: `useSidebar` from `@/components/ui/sidebar`.
- Forms: React Hook Form + Zod resolver + colocated `schema.ts` + `Field`/`FieldLabel`/`FieldError` from `@/components/ui/field`.
- Tables: TanStack Table **v9**. Copy patterns from `src/pages/main/tables/basic-tables`, not older-version docs.
- UI demo sections use `ComponentCard`.

## i18n

- Never reinitialize i18next (`src/i18n/config.ts`; provider mounted once in `main.tsx`).
- Locales `en` (fallback), `ar` (RTL), `es`, `de`. **Every new user-facing string goes into all four `src/messages/*.json` files.** ICU syntax for interpolation/plurals.
- Use wrappers from `@/i18n`:
  ```tsx
  const t = useTranslations("feature.namespace");
  ```
  Use `getTranslations` outside components, `useLocale` / `useChangeLocale` for locale. There is no `useLanguage`.

## Styling

- Tailwind v4 config lives only in `src/index.css`. Never add `tailwind.config.*`, CSS Modules, or CSS-in-JS.
- Prefer `@theme` tokens (`brand-*`, `font-outfit`, `text-heading-*`, `text-title-*`, `shadow-theme-*`) and existing `@utility` classes before adding new ones. New utilities need matching groups in `src/utils/cn.ts`.
- Always add `dark:` styles for new surfaces, text, borders, and states.
- RTL: use logical utilities (`ms/me`, `ps/pe`, `inset-s/e`, `border-s/e`, `text-start/end`) and `rtl:` variants for directional icons/transforms.

## Icons and Assets

- Shared icons: kebab-case `.tsx` component taking `IconProps`, exported from `src/icons/index.tsx`; import from `@/icons`. Feature-only icons live in a colocated `icons.tsx`. Don't inline SVG markup in pages or primitives.
- Flags are SVGR default imports: `import Flag from "./flag-x.svg?react"`.
- `public/` assets use root-relative URLs (`/images/...`).

## Git & Boundaries

- Always create a GitHub Issue (before coding or right after finishing, before opening a PR) via [New issue](https://github.com/DungHienSEP490/CMLS_WEB/issues/new/choose) following template [`feat(tour): implement smart search and filter api for tour catalog (TEMPLATE) #1`](https://github.com/DungHienSEP490/CMLS_WEB/issues/1), and link it (`Closes #<issue-number>`) in commits/PRs.
- Always branch from `dev` using `<type>/<short-description>` and commit using Conventional Commits (see `docs/GIT_CONVENTIONS.md`). Never push directly to `main` or `dev`.
- Ask before installing new npm packages.
- Promote code to `components/shared` or `components/ui` only when genuinely reused across routes.
