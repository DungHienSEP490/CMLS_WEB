# Coding rules — CMLS_WEB

Adapted from `template-react-router/RULES.md` for the existing Vite SPA. Apply these rules to new and changed code; do not rename or move existing modules solely to conform. The [project overview](../../docs/PROJECT_OVERVIEW.md) describes the current structure.

## Structure and routing

- [App.tsx](../../src/App.tsx) is the only route registry. Declare URLs in [ROUTE_PATHS](../../src/config/paths.ts) and reuse them in route declarations, sidebar and internal links. Use static imports and routing APIs from `react-router`, not `react-router-dom`. Do not introduce framework-mode route files, generated routes, loaders/actions, or SSR as part of ordinary feature work.
- Keep route declarations thin. Render pages from `src/pages/main/` or `src/pages/others/`; those folders are organizational, not layout boundaries. Register the page under the appropriate `AppLayout`, `AuthLayout`, or no-layout group.
- Keep page-only components, schemas, types and data in the feature folder. For new pages, default-export the component from its implementation file and expose it as a named export through the feature's `index.ts` barrel (see [HomePage](../../src/pages/main/home/index.ts)). Keep established exports for existing pages. Add `PageMeta` and, for inner pages where appropriate, `PageBreadcrumb`.
- If a page belongs in the sidebar, update [sidebar data](../../src/components/layout/app-layout/sidebar/data.tsx) and add its `sidebar.items.<key>` label in all four locale files.

## Naming, imports and components

- Use lower-kebab-case file and folder names and PascalCase React components and types. Use camelCase for variables/functions and UPPER_SNAKE_CASE for module-level fixed constants.
- Use the `@/` alias for imports across features (`src/`), and nearby relative imports within a feature. Group external, alias and relative imports in that order. Prefer explicit types or `unknown` with narrowing over `any`.
- Default-export pages and use named exports for primitives, hooks and utilities. Import flat Base UI primitives directly (for example, `@/components/ui/button`). Keep existing public barrels such as icons and page groups; do not add global barrels for APIs, types, constants, utilities or clients.
- Keep code predictable, explicit and free of hidden side effects. Move UI to `components/shared` or `components/ui` only when it is genuinely reused across routes.

## UI, forms, localization and styles

- Compose existing Base UI primitives with `cva`, `data-slot` and `cn()`. Use controlled dialogs from `@/components/ui/dialog` (`open` / `onOpenChange`), `useTheme` from `@/contexts` (`light`, `dark`, `auto`) and `useSidebar` from `@/components/ui/sidebar`. Use `ComponentCard` for UI demo sections.
- Use React Hook Form, Zod resolver, a colocated schema and `Field`, `FieldLabel`, `FieldError`. Show localized validation messages. For TanStack Table **v9**, follow the [basic table examples](../../src/pages/main/tables/basic-tables/).
- Use the wrappers in [i18n](../../src/i18n/) (`useTranslations`, `getTranslations`, `useLocale`, `useChangeLocale`). Do not initialize i18next again. Add every new user-facing string to [en](../../src/messages/en.json) (fallback), [ar](../../src/messages/ar.json) (RTL), [es](../../src/messages/es.json) and [de](../../src/messages/de.json). Use ICU for interpolation and plurals.
- Keep Tailwind v4 tokens and utilities in [index.css](../../src/index.css). Reuse existing tokens; add matching merge groups in [cn.ts](../../src/utils/cn.ts) for new utilities. No additional Tailwind config, CSS Modules or CSS-in-JS. Include `dark:` styles and use logical utilities for RTL, with `rtl:` variants for directional icons/transforms where needed.
- Shared icons take `IconProps` and are exported from [@/icons](../../src/icons/index.tsx); colocate feature-only icons in `icons.tsx`. Do not inline SVG in pages or primitives. Import flags with `?react` and reference public assets via root-relative URLs.

## API, state and auth — when introduced

The Axios HTTP core and TanStack Query provider are available now. Add domain modules, query hooks and auth state only when an actual integration needs them.

- Centralize the Axios client in `src/lib/http.ts`. Keep calls and response mapping in `src/apis/<domain>.api.ts`, with no UI effects there. Use `http.data()` to unwrap the common envelope; use Axios methods when the full response is needed. Map backend errors centrally using the agreed error contract. Colocate feature types; put truly shared domain types in `src/types/`.
- Use the shared [QueryClient](../../src/lib/query-client.ts) for server state. Keep query/mutation hooks in `src/hooks/queries/` and reusable query keys in `src/constants/query-keys.ts`. Include all filters and pagination in the query key, pass the query's `signal` to the API module, and invalidate affected keys after mutations. Keep UI-specific navigation and notifications in the feature. Do not duplicate server state in a client store.
- Validate public env values with Zod in [env.ts](../../src/config/env.ts) and read application-specific `import.meta.env` values there only. Update [.env.example](../../.env.example) for each new variable. Never commit real env files or put secrets in `VITE_*`.
- When real auth is implemented, pass the same session status to [ProtectedRoute and GuestRoute](../../src/routes/guards/index.ts) in the route tree, not scattered checks in pages. Use the [redirect helper](../../src/routes/redirect-to.ts) after login rather than navigating to user-provided `redirectTo` directly. Clear stored access and refresh tokens on sign-out if the session uses them.

## Quality and Git

- Run `npm run lint` and `npm run build` after every change. `npm run typecheck` checks types without bundling; run the test script when one is configured. `npm run format:check` checks formatting without rewriting files.
- Keep changes focused and document what changed, why, and the risk/impact. Follow [Git conventions](../../docs/GIT_CONVENTIONS.md): create a GitHub Issue, branch from `dev`, link it with `Closes #<issue-number>` and do not push directly to `main` or `dev`.
- If unsure, favor consistency with CMLS_WEB, type safety, reuse where warranted, and readability.
