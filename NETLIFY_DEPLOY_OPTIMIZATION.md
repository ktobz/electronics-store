# Netlify Deploy Optimization — Electronics Store

This documents every change made to speed up Netlify deploys **without changing
the site's appearance, routes, features, or environment variables**. All work was
done on the `deploy-optimization` branch (off `main`).

---

## 1. Baseline vs. Result (measured locally)

| Metric | Before | After | Change |
|---|---|---|---|
| Build command | `tsc -b && vite build` | `vite build` | — |
| Total build time | **67.2s** | **29.6s** | **~56% faster** |
| Main JS bundle | 586 KB (gzip 184 KB) | 304 KB (gzip 98 KB) + 3 vendor chunks | code-split |
| Hero images (bundled) | 1.80 MB (3 PNGs) | 145 KB (3 WebP) | **~92% smaller** |
| CSS | 141 KB (single) | 40 KB + per-page lazy chunks | split |
| npm packages | 351 | 339 (12 removed) | fewer installs |

---

## 2. Exact Build / Deploy Settings

### Current (correct) settings
- **Build command:** `npm run build` → runs `vite build`
- **Publish directory:** `dist`
- **Node version:** `22` (pinned via `.nvmrc`, `netlify.toml`, and `package.json` `engines`)
- **Plugins:** none (a plain Vite SPA needs no Netlify plugins)

### `netlify.toml`
```toml
[build]
  command = "npm run build"
  publish = "dist"

[build.environment]
  NODE_VERSION = "22"
  NPM_FLAGS = "--no-audit --no-fund"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

### `package.json` scripts
```json
"build": "vite build",
"typecheck": "tsc -b",
"lint": "eslint .",
"dev": "concurrently \"npm run server\" \"vite\"",
"server": "node server.js"
```

> Type checking (`tsc -b`) is now a **separate step** (`npm run typecheck`) and is
> intentionally **not** part of the deploy build. Linting is also separate
> (`npm run lint`). The deploy only transpiles and bundles via `vite build`.

---

## 3. Files Changed (and why)

### Dependencies — removed 3 unused packages (`package.json`, `package-lock.json`)
- `@react-oauth/google` — not imported anywhere in `src/` (Google login now uses the server-side flow).
- `jwt-decode` — not imported anywhere in `src/`.
- `@supabase/supabase-js` — only referenced by dead `supabase.ts` (deleted). Removes a large transitive tree (12 packages total), cutting `npm install` time on Netlify.

### Build / config
- `package.json` — build script now `vite build`; added `typecheck`; added `engines.node`.
- `netlify.toml` — pinned `NODE_VERSION = "22"`, added `NPM_FLAGS` to skip audit/fund during install, kept the SPA redirect.
- `.nvmrc` — new file (`22`) so Netlify and local dev agree on Node.
- `vite.config.ts` — added `manualChunks` to split React / Framer Motion / Lucide into separate cacheable vendor chunks.

### Code splitting (runtime performance)
- `src/App.tsx` — converted all 21 route pages to `React.lazy()` + `<Suspense>`, so each page's JS/CSS loads only when visited (removes the >500 KB single-chunk warning and speeds up first paint).
- `src/styles/main.scss` — added a small `PageLoader` spinner style for the Suspense fallback.

### Image optimization (same dimensions, ~92% smaller, visually identical)
- `src/images/hero-1.png` → `hero-1.webp` (574 KB → 45 KB)
- `src/images/hero-2.png` → `hero-2.webp` (637 KB → 58 KB)
- `src/images/hero-3.png` → `hero-3.webp` (564 KB → 40 KB)
- Updated imports in `src/components/Hero.tsx` and `src/pages/PromoDetailsPage.tsx`.

> Converted at quality 85 (WebP, same 640×640 dimensions) with `sharp`. The
> look, layout, colors, and fonts are unchanged — only the file format/size changed.

### Repository cleanup — deleted unused/backup/junk files
- `server-backup.js`, `server-simple.js`, `server-test.js` — duplicate backend files.
- `build_errors.txt`, `build_errors_utf8.txt` — local build logs.
- `src/context/StoreContext-backup.tsx`, `src/services/api-backup.ts` — backups.
- `src/services/supabase.ts` — dead (unused Supabase client).
- `src/services/mockApi.ts` — dead (1,600+ lines only imported by the deleted backups).
- `src/images/photo-1498050108023-c5249f4df085.jpg` — unreferenced image.
- `.netlify/` — untracked (Netlify CLI local state; now in `.gitignore`).

### `.gitignore`
- Added `.netlify/`, `build_errors*.txt`, `*.tsbuildinfo` so machine-specific/build artifacts never get committed again.

---

## 4. Caching

Netlify automatically caches `node_modules` and the npm cache **between builds** as
long as `package-lock.json` is committed (it is). No plugin is required. To make the
most of this:

- Keep `package-lock.json` committed (do not delete it).
- Pin Node (`22`) so the cache is not invalidated by Node version changes.
- `NPM_FLAGS = "--no-audit --no-fund"` skips the slow audit/fund resolution step.

Netlify's deploy steps and where time is spent are visible in **Deploys → Build log**.

---

## 5. What I Did NOT Change (to keep the site identical)

- **Design, layout, colors, fonts, images, content** — unchanged (only hero images recompressed to same-size WebP).
- **Routes, links, forms, search, filters, checkout** — unchanged (all 22 routes preserved).
- **Environment variables / API keys** — untouched (`.env` still gitignored).
- **Backend** (`server.js` + Express/MongoDB deps) — left in place, since it powers
  local `npm run server`/`dev` and the API is deployed separately (not on Netlify static hosting).
- **framer-motion** — kept (used across ~30 files; replacing it would change animation behavior).

---

## 6. How to Verify

1. **Build is faster (local):**
   ```
   npm run build      # expect ~25–30s (was ~67s with tsc)
   npm run typecheck  # separate type check still passes
   npm run lint       # separate lint still available
   ```
2. **Preview deploy:** `netlify deploy --build` and open the draft URL. Compare to
   production on **mobile and desktop** — check hero images, product grid, cart,
   search, and navigation all look/behave the same.
3. **Netlify build log:** open **Deploys → <latest> → Build log** and compare total
   build time and the "Files uploaded" count/size against the previous deploy.

---

## 7. Rollback Plan

- The previous working deploy is untouched on Netlify. To roll back:
  - **Site rollback:** Netlify → **Deploys** → previous deploy → **Publish deploy**
    (one-click restore).
  - **Code rollback:** the changes live only on `deploy-optimization`. Switch back to
    `main` (`git checkout main`) to return to the original code, or
    `git revert` the optimization commit.

---

## 8. Remaining / Optional (not done — ask first)

These would further speed up installs but carry risk or need a decision:

1. **Split the backend into its own `server/package.json`** — Netlify currently
   installs `express`, `mongoose`, `bcryptjs`, `cors`, `dotenv`, `jsonwebtoken`,
   `google-auth-library` even though the static site doesn't use them. Moving them to
   a sub-package would cut install time significantly. *Needs a decision because it
   changes the local backend workflow.*
2. **Replace `axios` with native `fetch`** in `src/services/api.ts` (~13 KB savings;
   low risk but requires touching the API layer).
3. **Replace `framer-motion`** — the largest vendor chunk (130 KB / gzip 43 KB). This
   would require rewriting ~30 components and would alter animation behavior.
4. **Host hero images on an image CDN** (Cloudinary/ImgBB/Netlify Large Media) instead
   of bundling them — already largely mitigated by the WebP conversion above.
