# AGENTS.md

Instructions for AI agents working on this repository. Read this before changing code, content, or
config.

## Project overview

Personal website for Paulo Gonçalves (https://www.paulogoncalves.dev/).

- Preact 11 + TypeScript, built with Vite 8.
- Static-first: every route is pre-rendered to HTML at build time (SSG) and hydrated in the browser.
- MDX blog with per-post metadata and colocated assets.
- Bilingual: English is the default at `/`; Portuguese lives under `/pt/`.
- Tailwind CSS 4, PWA with Workbox, GA4, and reCAPTCHA-protected contact form.
- No backend in this repo. The contact form posts to `VITE_API_URL` (`/api/send/`).

Blog posts are written in English only, but each post has English and Portuguese route metadata.

## Requirements

- Node.js >= 24
- pnpm 12.30.1 (declared in `package.json`; use pnpm, not npm/yarn)
- Docker (only for Playwright E2E tests)
- `.env.development` for local development (copy `.env.example`)

```bash
cp .env.example .env.development
pnpm install
pnpm dev          # http://localhost:4005
```

## Commands

Use these scripts from `package.json`; do not invent alternate tooling.

| Task                  | Command                                       | Notes                                                           |
| --------------------- | --------------------------------------------- | --------------------------------------------------------------- |
| Dev server            | `pnpm dev`                                    | Vite on port 4005                                               |
| Typecheck             | `pnpm typecheck`                              | `tsc --noEmit`                                                  |
| Lint                  | `pnpm lint` / `pnpm lint:fix`                 | Oxlint                                                          |
| Format check          | `pnpm format` / `pnpm format:fix`             | Oxfmt                                                           |
| Full check            | `pnpm check`                                  | typecheck + lint + format check                                 |
| Production build      | `pnpm build`                                  | fonts subset + Vite build + SSG + service-worker precache patch |
| SSG only              | `pnpm ssg`                                    | Requires an existing `dist/` from `vite build`                  |
| Preview               | `pnpm preview`                                | Serves `dist/`                                                  |
| Font subsetting       | `pnpm fonts:subset`                           | Regenerates Latin subsets from `src/assets/fonts/original/`     |
| Unit tests            | `pnpm test`                                   | Vitest in production mode, jsdom                                |
| Update unit snapshots | `pnpm test:update`                            | Review resulting diffs                                          |
| E2E tests             | `pnpm test:e2e`                               | Docker; needs built `dist/`                                     |
| Build E2E image       | `pnpm test:e2e:install`                       |                                                                 |
| Update E2E snapshots  | `pnpm test:e2e:update`                        | Runs inside Docker                                              |
| All tests             | `pnpm test:all`                               | Unit + E2E                                                      |
| Release               | `pnpm release <patch\|minor\|major\|version>` | Requires a clean git tree                                       |

Notes:

- `pnpm check` is what CI enforces before building. Run it before handing work off.
- Unit tests run with `NODE_ENV=production`; snapshots are committed.
- Playwright runs against `vite preview` on port 4040 inside Docker (`Dockerfile.tests` /
  `docker-compose.yml`).
- `.env.production` is not created automatically by `pnpm build`. CI copies `.env.test` to
  `.env.production` (or writes real values for deploys); locally create it yourself if you need real
  GA/reCAPTCHA values.

## Build pipeline

```
index.html
  -> src/index.tsx (client hydration entry)
  -> src/App.tsx
  -> hydrate(...)

pnpm build
  -> pnpm fonts:subset
  -> vite build
  -> pnpm ssg
  -> pnpm sw:manifest
  -> pnpm check:dist
```

- `vite build` produces `dist/`, including `.vite/manifest.json`, hashed assets, the SVG sprite, and
  `sitemap.xml`.
- `src/vite/plugins/vite-plugin-app.ts` injects SSR HTML and head tags during dev, transforms icon
  SVGs into sprite references, and emits the sprite in production.
- `src/vite/ssg.ts` renders every route from `src/config/routes/index.ts` with
  `preact-render-to-string` into `dist/<route>/index.html`. It reads `dist/.vite/manifest.json`, so
  `vite build` must run first.
- `src/sw.ts` is the custom Workbox service worker (precache, network-first navigation with
  locale-aware `/offline/` and `/pt/offline/` fallbacks, runtime image and font caches, update
  message handler). `VitePWA` uses the `injectManifest` strategy with `injectionPoint: ""` so
  `vite build` compiles it without injecting the precache manifest.
- `scripts/inject-sw-manifest.ts` runs `workbox-build`'s `injectManifest` after SSG to populate
  `self.__WB_MANIFEST` with hashed assets, PWA icons, `manifest.webmanifest`, and the offline routes
  (mapped from `offline/index.html` and `pt/offline/index.html`). Do not go back to patching the
  generated `dist/sw.js` with literal string replacements.
- `scripts/subset-fonts.mjs` rewrites `src/assets/fonts/*.woff2` from `original/`. Builds can
  therefore show modified binary font files. Do not hand-edit the generated subsets; replace files
  in `original/` and rebuild.

## Routing and rendering

`src/config/routes/index.ts` is the single source of truth for routes. It defines:

- output `filename`
- `url`, `lang`, `View`
- title, description, canonical/hreflang links, OG metadata
- blog date, reading time, tags
- menu entries
- test names

It is consumed by SSG, the sitemap plugin, `HeadUpdater`, and the blog list. Changing its shape
requires updating all consumers.

There are two rendering paths that must stay in sync:

- Client: `src/modules/router/pages.tsx` maps `View` names to lazy imports. Add new pages here.
- SSR/SSG: `src/modules/router/pages.ssr.tsx` maps the same `View` names to eager imports and MDX
  modules. Add new pages here too.

Other routing details:

- `src/index.tsx` preloads the page chunk and translation before hydration.
- `src/App.tsx` uses `wouter-preact`. During SSG it uses a memory location derived from the `url` in
  the store.
- `src/components/HeadUpdater/index.tsx` updates title/meta/link tags on client navigation.
- Portuguese routes are prefixed with `/pt/`; English routes are unprefixed. Canonical and hreflang
  links are generated in route config.
- `getRouteView(url)` normalizes a raw location (query string, hash, trailing slash, and
  `index.html`) before looking up the route. Pass the raw path; do not strip suffixes at the call
  site.
- `PageTransition` animates the height of `main` through `useSmoothHeight`; `main.is-resizing` pins
  the outgoing height only while the animation runs. It already respects `animationsEnabled` and
  `prefers-reduced-motion`, so do not replace it with fixed heights.

### Adding a page

1. Create the component in `src/pages/<Name>/index.tsx`.
2. Add a route definition in `src/config/routes/index.ts`.
3. Register the `View` in `src/modules/router/pages.tsx`.
4. Register the same `View` in `src/modules/router/pages.ssr.tsx`.
5. Add translations to both `src/config/i18n/en.ts` and `src/config/i18n/pt.ts` if the page uses
   `t()`.
6. Add/adjust tests if the page has testable content.

## Blog content

Posts live at `src/pages/Blog/posts/<slug>/index.mdx`, with optional colocated
images/SVGs/components.

To add a post:

1. Create the MDX file and assets under a new slug directory.
2. Add the post to the `blogPosts` array in `src/config/routes/index.ts` with:
   - `slug`
   - `date` (`YYYY-MM-DD`)
   - `readingTime`
   - `tags`
   - English and Portuguese title/description
3. Ensure the slug directory name matches the `slug` value.

How posts are loaded:

- `src/pages/Blog/posts/index.ts` globs `./*/index.mdx` lazily and joins each post with route
  metadata for the client.
- `src/modules/router/pages.ssr.tsx` eager-globs the same MDX for SSG.
- A post directory without a matching route entry is not listed.
- Blog pagination is generated automatically at `blogPostsPerPage` (6) posts per page
  (`/blog/page/N/`); the value lives in `src/config/global/constants.ts`.
- Use `getBlogPostSlug`, `stripBlogPagePath`, and `getBlogPageFromPath` from `src/utils/blog.ts`
  instead of ad-hoc regexes when parsing blog paths. `useBlogNavigation` owns the post open/back
  `history.state` flow.

### Blog tags

- Tags live in the `tags` array in `src/config/routes/index.ts`; `getBlogPosts` joins them onto each
  post. The filter is generated from the tags actually used, so a new tag appears only after a post
  uses it.
- Every tag needs `tag_<tag>` in both `src/config/i18n/en.ts` and `src/config/i18n/pt.ts`.
- Keep the taxonomy broad and reusable. Current tags: `ai`, `architecture`, `frontend`,
  `performance`, `productivity`, `typescript`. Prefer 2–4 tags that describe the post's main themes,
  not every technology it mentions.

MDX supports GFM and syntax highlighting via `remark-gfm` and `rehype-highlight`. Preact components
can be used directly inside posts.

## Internationalization

- Dictionaries: `src/config/i18n/en.ts` and `src/config/i18n/pt.ts`.
- `en.ts` is the source of truth for keys (`TranslationKey`). `pt.ts` is typed to require every key,
  so a missing/extra key fails typecheck.
- Use `useTranslate()` from `src/modules/i18n`, which returns `{ l, t }`.
- Interpolation uses `%name%` placeholders in the dictionary string:

```tsx
t("contact_page_contact_form_success_msg", { name: submittedName });
```

- Shared UI strings belong in the dictionaries. Page titles/descriptions belong in
  `src/config/routes/index.ts`.
- Build and parse language paths with `getLanguagePrefix`, `localizePath`, and `stripLanguagePrefix`
  from `src/modules/language`; do not hardcode `/pt/` or add prefixes by hand. `localizePath` leaves
  external URLs, hashes, and already-prefixed paths untouched.
- `src/components/Link/index.tsx` prefixes internal router links with the active language and adds
  the new-window accessibility suffix.

## State and feature modules

- State is a custom Preact context + reducer in `src/modules/store`. The initial state comes from
  the `STORE` global injected into the HTML (`src/vite/templates/html/scripts.ts`).
- `STORE` is declared in `src/types.d.ts`; do not shadow it.
- Feature modules live under `src/modules/`: `theme`, `language`, `i18n`, `cookieConsent`,
  `fontSize`, `animations`, `tracking`, `webVitals`, `router`, `store`.
- Preferences are persisted in localStorage under `color-theme`, `font-size`, `animations`, and
  `cookie-consent`.
- GA4 loads only after consent; consent changes dispatch `cookie-consent-granted`.
- Theme starts dark during SSR, then follows the saved preference or `prefers-color-scheme`; dark
  mode is class-based on `<html>`.
- The contact form lives in `src/pages/Contact/useContactForm.ts` plus `src/components/Form`.
  reCAPTCHA is optional in development when no site key is set.

## Styling

- Tailwind CSS 4 via `@tailwindcss/vite`. Entry point: `src/styles/index.css`.
- Theme tokens, the `dark` variant, and the `bg-gradient` utility live in
  `src/styles/theme/theme.css` (`@theme`, `@custom-variant`, `@utility`).
- `bg-gradient` paints the radial washes on a fixed `::before` layer instead of using
  `background-attachment: fixed`. Keep dark overrides outside `&::before`: nesting `@variant dark`
  inside the pseudo-element compiles to an unmatched `:where()` selector and silently drops the dark
  gradient.
- Component styles live in `src/styles/components/` and `src/styles/prose/`; utilities in
  `src/styles/utilities/`.
- Use Preact's `class` attribute, not `className`. Use `classNames` from `src/utils/classNames.ts`
  for conditional classes.
- Reuse existing component classes such as `interactive`, `interactive-card`, `interactive-icon`,
  `interactive-sm/md`, `focus-ring`, `translate-up`, `form-error-message`, and `prose` instead of
  recreating them. Selected filter states use `interactiveActive` from `src/utils/interactive.ts`.
- Shared layout and copy utilities live in `src/styles/utilities/custom.css`. Use `page-shell`,
  `section-shell`, `home-section`, and `footer-shell` for width and gutters; `eyebrow` for small
  labels; `body-copy`, `body-copy-strong`, `muted-copy`, `meta-copy`, and `strong-copy` for text;
  `hairline`, `divide-hairline`, and `glass-divider` for separators; and `chip`, `surface-card`,
  `surface-panel`, `glass-panel`, and `overlay-surface` for surfaces. `muted-copy` sets only colour;
  `strong-copy` sets colour and weight. Add size and line-height when the copy needs them.
- Prefer those utilities over repeating raw stone/zinc colours, borders, and shadows. Components
  that accept a class override use `class`, not `className` (`Banner`, `Overlay`, `LoadingContent`,
  and others).
- Dark mode uses `dark:` variants. Motion-sensitive styles use `motion-reduce:` and the store's
  `animationsEnabled` flag.
- `main` uses container queries (`@container`, `@3xl:` variants); this is intentional.
- Backdrop blur is opt-in. Keep it only where the glass effect needs it (header, overlay, banners);
  prefer layered translucent backgrounds elsewhere. The header uses
  `backdrop-blur-sm md:backdrop-blur-md`.
- Avoid SVG `feGaussianBlur` filters. Approximate glows with a wider low-opacity shape or a radial
  gradient. Do not add persistent `will-change`; apply it only while an animation is active.
- Use the `content-auto` utility on heavy sections below the fold. Do not apply it to above-the-fold
  content or containers with fixed/sticky descendants.
- Oxfmt sorts Tailwind classes. Oxlint validates unknown Tailwind classes against
  `src/styles/index.css`; add intentional exceptions to `.oxlintrc.json` instead of disabling the
  rule broadly.

## Assets

- Icons: `src/assets/icons/**/*.svg`, imported and rendered through `<Icon src={icon} />`. The build
  creates an SVG sprite; do not use `<img>` for icons.
- Images: `src/assets/img/`, rendered through `<Image>` for native lazy loading, load fades, and
  blur transitions. Always provide `alt`, `width`, and `height`.
- MDX blog pictures are raw `<picture>` elements, not `<Image>`. Provide both desktop and mobile
  sources, `width`/`height`, responsive `aspect-[...]` classes, and `decoding="async"`. Use
  `loading="eager"` plus `fetchpriority="high"` for post headers and `loading="lazy"` for diagrams
  below the fold. Content diagrams should have meaningful `alt` text; use `alt=""` only for
  decorative art.
- Fonts: originals in `src/assets/fonts/original/`; generated subsets in `src/assets/fonts/`.
  Replace originals and rerun `pnpm fonts:subset`.
- Static files that should be copied untouched belong in `public/`.

## Testing

### Vitest

- Tests: `src/tests/vitest/`.
- Environment: jsdom, globals enabled, setup files mock `matchMedia` and freeze `Date` to
  `2026-01-01T00:00:00Z`.
- Components are rendered with `preact-render-to-string`; accessibility checks use `axe-core`.
- Snapshots are committed under `__snapshots__/`.
- Excludes `src/tests/playwright/**`.

### Playwright

- Tests: `src/tests/playwright/`.
- Projects: desktop (1280×720), desktop wide (1920×1080), and mobile, in dark and light.
- HTML and screenshot snapshots are committed.
- `BasePage` clears cookies/storage, sets the theme, disables animations, waits for fonts, and
  normalizes hashes/emojis. It also forces `content-auto` sections visible and settles the full-page
  height twice so viewport-dependent layout is stable before snapshots; do not remove that without
  rechecking full-page screenshots.
- Tests run against a production preview on port 4040 inside Docker; they require `dist/`.
  `docker-compose.yml` uses an anonymous `/app/dist`, so `pnpm test:e2e` can test the image build.
  To test the current host build, mount it explicitly:

  ```bash
  docker compose run --rm --remove-orphans -v "<repo>/dist:/app/dist" pg-tests-runner \
    pnpm exec playwright test
  ```

- Update snapshots with `pnpm test:e2e:update` (image build) or by adding `--update-snapshots` to
  the host-build command above. Inspect the diff before committing.
- The closed side drawer is part of every page, so changing its markup rewrites every HTML `.snap`
  even when the screenshots stay identical. Treat that as expected: markup-only changes should not
  move screenshots, and screenshot changes should correspond to a visible change.
- `nojs.test.ts` verifies the no-JS fallbacks in `src/styles/base/overrides.css`; keep the reveal
  and consent-bar rules intact. The drawer test asserts that the panel receives focus, so keep
  `useFocusTrap`'s `focusContainer` behaviour.
- Do not weaken or remove axe/accessibility assertions. Keep labels, alt text, headings, and
  keyboard support intact.

## Code conventions

- Preact 11, not React. `react` and `react-dom` are aliased to `preact/compat`; do not add
  React-only libraries or change the aliases.
- TypeScript is strict with `noUnusedLocals` and `noUnusedParameters`. Use `import type` for
  type-only imports.
- `@/` maps to `src/`. Some existing imports include `.ts` extensions; both forms work because
  `allowImportingTsExtensions` is enabled.
- Reusable components are folders with `index.tsx` and named exports (for example
  `export const Link`). Pages use default exports (for example `export default HomePage`).
- Type component props with interfaces and `FunctionalComponent`.
- Keep hooks in `src/hooks` or colocated with their feature/page.
- Use `useLinkNavigation` for client-side link navigation: it ignores modified clicks, prevents
  default, and forwards router options (`replace`, `state`). `useBlogNavigation` composes it for
  opening posts and returning to the saved list.
- Use `LoadingContent` for loading states instead of hand-written spinner and status markup. Pass
  `align` or `spinnerClass` when the placement differs.
- Form controls use `useFormField` for the error lookup and `FormField` for the label/error wrapper;
  keep the control element itself in `Input`/`Textarea`.
- Track outbound or CTA links with `trackLinkClick(location, name)`, and use `contactEmail` from
  `src/config/global/constants.ts` instead of repeating the address.
- Home sections share `SectionHeading` and `HomeCtaLinks`; the blog list uses `FilterLink`/
  `FilterGroup`, and pagination uses `PaginationArrow`. Extend those instead of duplicating the
  markup.
- Avoid `any`; prefer `unknown` and explicit narrowing.
- Comments should be sparse and explain non-obvious rationale, matching the existing style. Do not
  add comments that restate the code.
- Accessibility is a requirement, not an enhancement: semantic elements, labels, `aria-*`, focus
  handling, and alt text.
- Reuse `useFocusTrap` for modal/drawer focus. It focuses the first focusable element by default;
  pass `{ focusContainer: true }` when the container itself should receive initial focus (give it
  `tabIndex={-1}`). `SideDrawer` uses this so opening it does not focus the language selector.

### Formatting and linting

Oxfmt (`.oxfmtrc.json`):

- 4-space indent, 100-column width, semicolons, single quotes, trailing commas, LF.
- JSON/YAML/CSS: 2-space indent, 80 columns.
- Markdown/MDX: 2-space indent, 80 columns, wrapped prose.
- Imports are sorted into groups (type imports, external/builtin, internal, parent/sibling/index)
  with blank lines between groups.
- Tailwind classes are sorted automatically.

Oxlint (`.oxlintrc.json`):

- Correctness is an error; suspicious/perf are warnings; style/pedantic are off.
- `curly: all`, `eqeqeq: always`, no `var`, no `eval`, no `debugger` (warn).
- `no-console` allows `warn`, `error`, and `info`; avoid `console.log`.
- React hooks and jsx-a11y rules are enforced.
- If suppression is truly necessary, use a targeted `oxlint-disable-next-line` with the rule name
  rather than disabling a rule globally.

## Environment and secrets

Variables used:

- `VITE_API_URL`
- `VITE_TRACK_GA_MEASUREMENT_ID`
- `VITE_RECAPTCHA_SITE_KEY`

Rules:

- Only `.env.example` and `.env.test` may be committed.
- `.env.development` and `.env.production` are gitignored and blocked by the pre-commit hook
  (`.husky/check-env-files.js`).
- Never put real credentials in `.env.test`, source, tests, or snapshots.
- Without real values, GA4 and reCAPTCHA are effectively disabled; the contact form falls back to
  `/api/`.

## CI/CD and release

- `.github/workflows/ci.yml` runs on pushes to `development` and `master` and on pull requests
  targeting those branches: install, typecheck, lint, format check, build, upload `dist`, unit
  tests; then E2E in a Node container using the built artifact. Playwright results and reports
  upload on failure.
- `.github/workflows/deploy.yml` runs after a successful `CI` workflow run on `master` or manually:
  checks out the tested commit, writes `.env.production` from GitHub variables, builds, and deploys
  `dist/*` over SFTP.
- Branch flow: develop on `development`; releases merge into `master`.
- `pnpm release <patch|minor|major|version>` requires a clean tree, bumps `package.json`, commits,
  merges `development` into `master`, tags, pushes all refs atomically, and creates a GitHub
  release.
- Commit messages follow Conventional Commits, for example `feat:`, `fix:`, `chore(deps):`,
  `refactor:`, `test:`.
- Do not commit unless the user explicitly asks.
- Never commit generated artifacts: `dist/`, `dev-dist/`, `src/tests/**/results`,
  `src/tests/**/report`, `.env.development`, `.env.production`, or `CHANGELOG_RELEASE.md`.

## Before finishing work

1. Run `pnpm check`.
2. Run `pnpm test` for unit tests. If the intended markup changed, refresh snapshots with
   `pnpm test:update` and review the diff.
3. For UI, routing, or content changes, run `pnpm build`. If Docker is available, run
   `pnpm test:e2e` against the built `dist/` (or update snapshots when the change is legitimate).
4. Review snapshot changes: markup-only edits should not move screenshots; visible edits should.
5. Confirm new routes are registered in both `pages.tsx` and `pages.ssr.tsx`.
6. Confirm new translation keys exist in both `en.ts` and `pt.ts`.
7. Check `git status` for generated files and secrets; stage only intended changes.
8. Do not commit or push unless the user asks.
