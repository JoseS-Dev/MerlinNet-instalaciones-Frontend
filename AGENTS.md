# AGENTS.md

Marketing site for MerlinNet Instalaciones (Spanish UI). React 19 + TypeScript + Vite, currently a skeleton with a single `/` route.

## Commands

Package manager is **pnpm** (`pnpm-lock.yaml`); don't add npm/yarn lockfiles.

- `pnpm install`
- `pnpm dev`
- `pnpm build` — `tsc -b && vite build`; this is the only typecheck, so run it after non-trivial TS changes.
- `pnpm lint` — Oxlint, not ESLint. No autofix script and type-aware rules are not enabled.
- `pnpm preview`
- No test runner or CI is configured. Don't invent test commands.

## Architecture

- `src/main.tsx` mounts `<BrowserRouter>` around `<App />`; `src/app/App.tsx` renders `routesConfig` via `useRoutes`.
- All routes are declared in `src/app/Router.tsx`. Add pages there.
- Page shells/widgets live in `src/app/layouts/` (e.g. `LayoutStatic`). Layouts are used *inside* page components, not as nested route layouts.
- New pages go in `src/features/<domain>/pages/<Page>.tsx`, re-exported from that folder's `index.ts` (see `src/features/static/pages/`).
- Reusable primitives live in `src/components/ui/` (`Header`, `NavBar`, `NetworkLines`); landing-page sections live in `src/components/common/static/` (`Hero`).
- Import via the `@/*` → `src/*` alias. It is wired in both `tsconfig.app.json` and Vite (`resolve.tsconfigPaths`); don't use long relative paths.
- Installed UI libs to reuse before adding dependencies: `react-router-dom`, `react-router-hash-link`, `lucide-react`, `clsx`, `tailwind-merge`, `sweetalert2`, `aos`.

## Styling

- Tailwind CSS v4 through `@tailwindcss/vite`. There is **no `tailwind.config.js`** — CSS-first config lives in `src/assets/styles/App.css` under `@theme static`.
- Design tokens (`--color-merlin-*`, `--font-*`, `--text-*`, `--radius-*`, `--shadow-*`) generate utilities such as `bg-merlin-bg`, `text-merlin-ink`, `font-display`, `text-hero`. Add new tokens there instead of arbitrary values.
- `App.css` is imported once in `src/app/App.tsx`; don't re-import it in components.
- Fonts (`Inter`, `Manrope`, `Fraunces`, `IBM Plex Mono`) are loaded from Google Fonts in `index.html`; keep that link or the theme falls back to system fonts.
- Only some `--animate-*` tokens have keyframes (`network-flow`, `node-pulse`, `scroll-cue`, `header-menu-in`); add keyframes before using the others.

## Toolchain gotchas

- Bleeding-edge stack: TypeScript ~7, Vite 8, React 19.3, Oxlint. Prefer existing patterns over framework assumptions from older versions.
- `verbatimModuleSyntax` is enabled: use `import type` for type-only imports.
- `noUnusedLocals`/`noUnusedParameters` are on, so unused variables fail `pnpm build`.
- React Compiler runs via `@rolldown/plugin-babel` + `babel-plugin-react-compiler` in `vite.config.ts`; keep that plugin chain intact.
- `README.md` is still the stock Vite template (including its Oxlint advice); trust `package.json`, configs, and this file over it.
- Default branch is `Main` (capitalized).
