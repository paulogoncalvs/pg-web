# Paulo Gonçalves Website

[![Preact](https://img.shields.io/badge/Preact-11-673ab8?logo=preact)](https://preactjs.com/)
[![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-4-38bdf8?logo=tailwindcss)](https://tailwindcss.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7-3178c6?logo=typescript)](https://www.typescriptlang.org/)
[![Tests](https://img.shields.io/badge/tests-Vitest%20%2B%20Playwright-6e9f18)](https://github.com/paulogoncalvs/pg-web/actions/workflows/ci.yml)
[![Linting](https://img.shields.io/badge/linting-Oxlint%20%2B%20Oxfmt-000000)](https://github.com/paulogoncalvs/pg-web/actions/workflows/ci.yml)
[![PWA](https://img.shields.io/badge/PWA-enabled-5a0fc8?logo=pwa)](https://web.dev/progressive-web-apps/)

[![Node](https://img.shields.io/badge/node-%3E%3D24-brightgreen?logo=node.js)](https://nodejs.org/)
[![pnpm](https://img.shields.io/badge/pnpm-12.30.1-f69220?logo=pnpm)](https://pnpm.io/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Website](https://img.shields.io/badge/website-paulogoncalves.dev-brightgreen)](https://www.paulogoncalves.dev/)

🌐 Personal website for [Paulo Gonçalves](https://www.paulogoncalves.dev/). It is a static-first,
bilingual (English and Portuguese) Preact application with an MDX blog, PWA support, and automated
unit, accessibility, and visual regression tests.

## 📖 Contents

- [🛠️ Tech Stack](#tech-stack)
- [✨ Features](#features)
- [🔌 Integrations](#integrations)
- [📋 Prerequisites](#prerequisites)
- [🚀 Quickstart](#quickstart)
- [💻 CLI Commands](#cli-commands)
- [🌍 Environment](#environment)
- [🧭 Development Workflow](#development-workflow)
- [🚢 Release Process](#release-process)
- [⚙️ CI and Deployment](#ci-and-deployment)
- [🩺 Troubleshooting](#troubleshooting)
- [📁 Project Structure](#project-structure)
- [📄 License](#license)

## <a id="tech-stack"></a>🛠️ Tech Stack

- ⚡ **Preact 11** — Fast, lightweight UI library with `preact/compat` aliases
- 🚀 **Vite 8** — Build tooling, development server, and SSG integration
- 🔷 **TypeScript 7** — Strict type checking
- 🎨 **Tailwind CSS 4** — Utility-first styling
- 📝 **MDX 3** — Blog posts with Preact components, GFM, and syntax highlighting
- 🧭 **wouter-preact** — Client-side routing
- ⚙️ **Workbox** — Service worker precaching and offline support
- 🧪 **Vitest** — Unit tests in jsdom with axe accessibility checks
- 🎭 **Playwright** — End-to-end and visual regression testing
- 🧹 **Oxlint + Oxfmt** — Linting, formatting, and Tailwind class checks
- 🐳 **Docker** — Isolated Playwright test environment

## <a id="features"></a>✨ Features

- ⚡ **Static-first rendering** — Every route is pre-rendered to HTML at build time and hydrated in
  the browser
- 🌐 **Bilingual** — English at `/` and Portuguese under `/pt/`
- 📝 **MDX blog** — Pagination, tags, search, syntax highlighting, and colocated assets
- 📱 **PWA** — Workbox service worker with offline fallback and runtime caching
- 🔍 **SEO** — Per-route metadata, canonical/hreflang links, sitemap, feed, JSON-LD, and a blog
  search index
- ♿ **Accessibility** — Semantic markup, focus management, reduced-motion support, and automated
  axe checks
- 🎨 **Preferences** — Dark/light theme, font-size controls, and animation preferences persisted
  locally
- ✉️ **Contact form** — Client-side validation and optional reCAPTCHA v3 protection

## <a id="integrations"></a>🔌 Integrations

- 📊 **Google Analytics 4** — Loads only after cookie consent is granted
- 🛡️ **Google reCAPTCHA v3** — Protects the contact form when a site key is configured
- 📈 **Web Vitals** — Reports Core Web Vitals metrics
- 🔗 **Contact API** — The contact form posts to `<VITE_API_URL>/send/`; the backend is not included
  in this repository

## <a id="prerequisites"></a>📋 Prerequisites

- 🟢 **Node.js >= 24** — Declared in `package.json` engines (CI uses Node 26)
- 📦 **pnpm 12.30.1** — Declared in `packageManager`; install with Corepack or the pnpm installer
- 🌿 **Git** — Version control
- 🐳 **Docker** — Required for Playwright E2E tests
- 🐙 **GitHub CLI (`gh`)** — Optional; used to create GitHub releases automatically

## <a id="quickstart"></a>🚀 Quickstart

```bash
git clone https://github.com/paulogoncalvs/pg-web.git
cd pg-web
cp .env.example .env.development
pnpm install
pnpm dev
# open http://localhost:4005
```

The development server listens on port `4005` and binds to the local network by default (`--host`).

## <a id="cli-commands"></a>💻 CLI Commands

### 🏗️ Build and Development

| Command             | Description                                                                  |
| ------------------- | ---------------------------------------------------------------------------- |
| `pnpm dev`          | Start Vite dev server on port 4005                                           |
| `pnpm build`        | Subset fonts, build, run SSG, inject the service worker manifest, and validate `dist/` |
| `pnpm ssg`          | Generate static HTML from an existing `dist/` build                                    |
| `pnpm sw:manifest`  | Inject the precache manifest into the compiled service worker                          |
| `pnpm check:dist`   | Validate routes, metadata, assets, sitemap, feed, JSON-LD, and budgets      |
| `pnpm preview`      | Preview the production build locally                                         |
| `pnpm prod`         | Run checks, build, and preview                                               |
| `pnpm fonts:subset` | Regenerate Latin Poppins subsets from `src/assets/fonts/original/`           |

`pnpm build` runs `fonts:subset`, `vite build`, `ssg`, `sw:manifest`, and `check:dist` in order.
`pnpm ssg`, `pnpm sw:manifest`, and `pnpm check:dist` expect an existing `dist/` directory.

### ⚙️ Build Pipeline

1. `pnpm fonts:subset` regenerates the Latin Poppins subsets.
2. `vite build` builds the client assets, MDX blog, SVG sprite, sitemap, feed, search index, OG
   images, and PWA assets.
3. `pnpm ssg` pre-renders every route from `src/config/routes/index.ts` into
   `dist/<route>/index.html`.
4. `pnpm sw:manifest` injects the Workbox precache manifest, including the localized offline
   routes, into the compiled `src/sw.ts` service worker.
5. `pnpm check:dist` validates the production output and JavaScript size budgets.

### 🔤 Font Subsetting

Poppins ships with all unicode sets (Devanagari, etc.), which is unnecessary. The originals are kept
untouched in `src/assets/fonts/original/`, and `pnpm fonts:subset` (runs automatically as part of
`pnpm build`) generates latin-only woff2 subsets into `src/assets/fonts/` based on the characters
actually used in `src/`. To swap font files, replace the ones in `original/` and rebuild.

### 🧪 Unit Tests (Vitest)

| Command            | Description                              |
| ------------------ | ---------------------------------------- |
| `pnpm test`        | Run Vitest unit tests in production mode |
| `pnpm test:update` | Update Vitest snapshot files             |

Tests run in jsdom with `NODE_ENV=production`, and snapshots are committed under
`src/tests/vitest/**/__snapshots__/`.

### 🎭 End-to-End Tests (Playwright + Docker)

| Command                 | Description                                                                 |
| ----------------------- | --------------------------------------------------------------------------- |
| `pnpm test:e2e:install` | Build the Docker test image with Playwright Chromium and a production build |
| `pnpm test:e2e`         | Run Playwright tests in Docker                                              |
| `pnpm test:e2e:update`  | Update Playwright snapshots inside Docker                                   |

The Docker image builds the site with `.env.test`, starts `vite preview` on port `4040`, and runs
Playwright across desktop, wide, and mobile viewports in dark and light themes. The image contains
its own `dist/` build, so rebuild it with `pnpm test:e2e:install` after source changes before
running `pnpm test:e2e` or `pnpm test:e2e:update`.

To test or update snapshots against a host build, build `dist/` first with `pnpm build`, then mount
it into the runner:

```bash
# Test against the host build
docker compose run --rm --remove-orphans -v "$PWD/dist:/app/dist" pg-tests-runner \
  pnpm exec playwright test

# Update snapshots against the host build
docker compose run --rm --remove-orphans -v "$PWD/dist:/app/dist" pg-tests-runner \
  pnpm exec playwright test --update-snapshots
```

On Windows, use an absolute path to `dist/` in the volume mapping. Snapshots must be generated in
the Linux Docker image; host-generated screenshots are not portable.

### ✅ All Tests

| Command                | Description                       |
| ---------------------- | --------------------------------- |
| `pnpm test:all`        | Run all unit and E2E tests        |
| `pnpm test:all:update` | Update all snapshots (unit + E2E) |

### 🧹 Linting and Formatting

| Command           | Description                            |
| ----------------- | -------------------------------------- |
| `pnpm typecheck`  | TypeScript type check (`tsc --noEmit`) |
| `pnpm lint`       | Run Oxlint to detect code issues       |
| `pnpm lint:fix`   | Fix Oxlint issues                      |
| `pnpm format`     | Check code formatting with Oxfmt       |
| `pnpm format:fix` | Format code automatically with Oxfmt   |
| `pnpm check`      | Run typecheck + lint + format check    |

`pnpm check` is enforced by CI before the build. The pre-commit hook blocks tracked `.env` files and
runs Oxfmt and Oxlint on staged files via lint-staged.

### 📦 Release

| Command               | Description                                                      |
| --------------------- | ---------------------------------------------------------------- |
| `pnpm release <bump>` | Run checks and execute the release script (`scripts/release.ts`) |

See [🚢 Release Process](#release-process) for usage details and requirements.

## <a id="environment"></a>🌍 Environment

Local development reads `.env.development`, while production builds read `.env.production`. Copy
the template for each environment:

```bash
cp .env.example .env.development
cp .env.example .env.production
```

The build does not create `.env.production` automatically. Create it locally when you need real GA
or reCAPTCHA values; CI copies `.env.test` to `.env.production` before building.

| Variable                       | Purpose                                                                                  |
| ------------------------------ | ---------------------------------------------------------------------------------------- |
| `VITE_API_URL`                 | Contact API base URL; the form posts to `<VITE_API_URL>/send/` (defaults to `/api/send/`) |
| `VITE_TRACK_GA_MEASUREMENT_ID` | Google Analytics 4 measurement ID                                                        |
| `VITE_RECAPTCHA_SITE_KEY`      | Google reCAPTCHA v3 site key                                                             |

Without real values, GA4 and reCAPTCHA are disabled and the contact form falls back to `/api/`. Only
`.env.example` and `.env.test` are tracked; `.env.development`, `.env.production`, and
`CHANGELOG_RELEASE.md` are gitignored.

## <a id="development-workflow"></a>🧭 Development Workflow

```text
feature branch ──PR──▶ development ──pnpm release──▶ master + v<version> tag ──▶ SFTP deploy
```

- 🌱 Create feature branches from `development` and open pull requests into `development`.
- 🚢 Releases are merged from `development` into `master`.
- ✅ Run `pnpm check` and `pnpm test` before opening a pull request. Run `pnpm build` for UI,
  routing, metadata, or content changes, and regenerate Playwright snapshots in Docker when visual
  changes are intentional.
- 🚫 Do not commit generated output (`dist/`, `dev-dist/`, Playwright results/reports), local env
  files, or `CHANGELOG_RELEASE.md`.

### ✍️ Blog Content

Posts live in `src/pages/Blog/posts/<slug>/index.mdx` with optional colocated assets and components.
Posts are written in English, with English and Portuguese title and description metadata. Add each
post to the `blogPosts` array in `src/config/routes/index.ts` with its slug, date, reading time,
tags, and translations. Every tag needs a matching `tag_<tag>` key in both `src/config/i18n/en.ts`
and `src/config/i18n/pt.ts`.

### 🧩 Adding Pages

Route metadata lives in `src/config/routes/index.ts` and drives SSG, metadata, navigation, and the
sitemap. Register a new page's `View` in both `src/modules/router/pages.tsx` (client) and
`src/modules/router/pages.ssr.tsx` (SSG), and add any translation keys to both
`src/config/i18n/en.ts` and `src/config/i18n/pt.ts`.

## <a id="release-process"></a>🚢 Release Process

`pnpm release` runs `pnpm check` first, then `scripts/release.ts` automates the release. The script
bumps `package.json` on `development`, commits the version bump, merges `development` into `master`
with a merge commit, generates `CHANGELOG_RELEASE.md`, creates a `v<version>` tag, pushes
`development`, `master`, and the new tag in a single atomic push, and creates a GitHub release when
`gh` is available.

Requirements:

- 🧼 A clean working tree on a branch other than a detached `HEAD`
- 🌿 Local `development` and `master` branches, with `master` ready to merge
- 🏷️ The target tag must not already exist
- 🐙 `gh` installed and authenticated for the GitHub release step (optional; the script warns and
  continues if it fails)

Make sure local `development` and `master` are up to date with `origin` before releasing; the script
does not fetch or pull.

```bash
pnpm release patch            # e.g. 1.4.2 → 1.4.3
pnpm release minor            # e.g. 1.4.2 → 1.5.0
pnpm release major            # e.g. 1.4.2 → 2.0.0
pnpm release 2.0.0            # specific version
pnpm release patch --dry-run  # preview without changing files, branches, tags, or remotes
```

The script asks for confirmation before making changes and runs the merge non-interactively, so it
does not depend on your configured Git editor. `--dry-run` validates the repository state (clean
tree, branches, version, and tag availability) and prints the commands it would run without
executing mutating steps. If a merge fails, the script aborts the in-progress merge and restores the
original branch.

`CHANGELOG_RELEASE.md` is generated locally for reference and is gitignored; GitHub release notes are
generated by `gh release create --generate-notes`.

### ✅ Release Checklist

1. 🔄 Sync both long-lived branches:

   ```bash
   git fetch origin
   git switch development
   git pull --ff-only
   git switch master
   git pull --ff-only
   git switch development
   ```

2. 🧪 Preview the release with `pnpm release <bump> --dry-run`.
3. 🚀 Run `pnpm release <bump>` and confirm the prompt.
4. 👀 Verify the GitHub release and watch the `Deploy to SFTP` workflow finish on `master`.

## <a id="ci-and-deployment"></a>⚙️ CI and Deployment

- 🧪 **GitHub Actions**
  - `ci.yml` — Runs on pushes to `development` and `master` and on pull requests targeting those
    branches: typecheck, lint, format check, production build using `.env.test`, uploads `dist/`,
    runs unit tests, and runs Playwright E2E in a Node 26 container. Playwright results and HTML
    reports are uploaded even when tests fail.
  - `deploy.yml` — Runs after a successful `CI` workflow run on `master`, or manually: builds with
    `Production` environment variables and deploys `dist/` over SFTP.
- 🔐 **Secrets** (`Production` environment): `FTP_SERVER`, `FTP_USERNAME`, `FTP_PASSWORD`,
  `FTP_REMOTE_PATH`, and optional `FTP_PORT` (defaults to `22`).
- 🧩 **Variables** (`Production` environment): `VITE_TRACK_GA_MEASUREMENT_ID`, `VITE_API_URL`,
  `VITE_RECAPTCHA_SITE_KEY`.

## <a id="troubleshooting"></a>🩺 Troubleshooting

- 🏗️ **Production build has missing GA or reCAPTCHA values** — Create `.env.production` locally (or
  copy `.env.test` if placeholder values are sufficient). CI copies `.env.test` automatically.
- 🎭 **Playwright tests use stale output** — Rebuild the Docker image with `pnpm test:e2e:install`,
  or mount a freshly built host `dist/` using the commands above.
- 🏷️ **Release fails before pushing** — Check for a dirty tree, out-of-date `development` or
  `master` branches, or an existing version tag. Run `pnpm release <bump> --dry-run` to validate the
  setup; failed merges are aborted automatically and the original branch is restored.
- 🐙 **`gh` is not installed or authenticated** — The script still pushes branches and tags, then
  warns about the GitHub release. Create it later with
  `gh release create v<version> --title "Release v<version>" --generate-notes`.
- 🧰 **Unexpected tooling errors** — Verify `node --version` is >= 24 and `pnpm --version` is
  12.30.1; `corepack enable` can manage the pnpm version declared in `package.json`.

## <a id="project-structure"></a>📁 Project Structure

```
.
├── public/                     # Static files copied verbatim
├── scripts/
│   ├── check-dist.ts           # Production output validation
│   ├── inject-sw-manifest.ts   # Service worker precache manifest injection
│   ├── release.ts              # Release automation
│   └── subset-fonts.mjs        # Font subsetting
├── src/
│   ├── assets/                 # Icons, images, fonts
│   ├── components/             # Preact UI components
│   ├── config/                 # Global config, routes, i18n
│   ├── hooks/                  # Custom Preact hooks
│   ├── modules/                # Feature modules (router, store, i18n, theme, language, etc.)
│   ├── pages/
│   │   ├── Blog/
│   │   │   └── posts/          # MDX blog posts
│   │   └── ...
│   ├── styles/                 # Tailwind CSS, components, prose, utilities
│   ├── tests/
│   │   ├── vitest/             # Unit tests
│   │   └── playwright/         # E2E and visual regression tests
│   ├── utils/                  # Shared utilities
│   ├── vite/                   # Vite plugins, SSG, templates, meta helpers
│   ├── App.tsx                 # Root component
│   ├── index.tsx               # Client hydration entry
│   └── sw.ts                   # Workbox service worker source
├── .github/workflows/          # CI and deployment workflows
├── Dockerfile.tests            # Playwright test image
├── docker-compose.yml          # Local E2E test runner
├── package.json
└── vite.config.ts
```

## <a id="license"></a>📄 License

[MIT](LICENSE) © Paulo Gonçalves

---

**Lovingly crafted in my spare time. ❤️**
