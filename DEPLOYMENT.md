# AccessCraft — Deployment & Publication Guide

**Suggested GitHub Repository Name:** `accesscraft-accessibility-inspector`  
**Release Target:** `v0.1.0`

AccessCraft is a 100% client-side static Vite application requiring **no backend server, no database, no paid services, and no environment secrets**.

---

## 1. Pre-Publication Checklist

Verify the project root contains only intended source, configuration, documentation, and reference assets:

### Included in Repository
- `src/` — React components, hooks, styles, safe HTML parser, and rule engine.
- `public/` — `favicon.svg` and synchronous `theme-init.js`.
- `tests/` — Vitest unit/security suites (`tests/unit/`) and Playwright E2E specs (`tests/e2e/`).
- `docs/` — `design-reference-light.png` and `design-reference-dark.png`.
- Root configuration & docs — `index.html`, `package.json`, `package-lock.json`, `vite.config.js`, `playwright.config.js`, `vercel.json`, `.gitignore`, `README.md`, `DESIGN.md`, `TESTING.md`, `ROADMAP.md`, `DEPLOYMENT.md`.

### Excluded (via `.gitignore`)
- `node_modules/`
- `dist/`
- `test-results/`, `playwright-report/`, `coverage/`
- `.env` / `.env.*`
- Any temporary HTML uploads, exported JSON files, logs, or editor caches.

---

## 2. Vercel Static Deployment Configuration

AccessCraft includes a preconfigured [`vercel.json`](vercel.json) tailored for static Vite hosting.

### Recommended Vercel Project Settings

| Setting | Value |
| --- | --- |
| **Framework Preset** | `Vite` |
| **Build Command** | `npm run build` |
| **Output Directory** | `dist` |
| **Install Command** | `npm ci` |
| **Root Directory** | `./` |
| **Environment Variables** | *None required* |

---

## 3. Configured Static Security Headers (`vercel.json`)

`vercel.json` applies defensive HTTP response headers to all static routes:

- **`Content-Security-Policy`:**
  - `default-src 'self'`
  - `script-src 'self'` (no `'unsafe-inline'` or `'unsafe-eval'`; compatible with external `theme-init.js` and hashed Vite module bundles)
  - `style-src 'self' 'unsafe-inline'` (required by CodeMirror 6 runtime style injection)
  - `img-src 'self' data:`
  - `font-src 'self' data:`
  - `connect-src 'self'`
  - `frame-src 'none'; child-src 'none'; object-src 'none'; media-src 'none'; frame-ancestors 'none'; form-action 'none'`
- **`X-Content-Type-Options`:** `nosniff`
- **`X-Frame-Options`:** `DENY`
- **`Referrer-Policy`:** `no-referrer`
- **`Permissions-Policy`:** `camera=(), microphone=(), geolocation=(), payment=(), usb=()`

---

## 4. Post-Deployment Verification Steps

> **Note:** Vercel production behavior is only considered verified after deploying and testing the live URL.

After deploying to Vercel:
1. Open the deployed HTTPS URL and verify both Light and Dark themes render without console or CSP errors.
2. Confirm HTTP response headers in browser DevTools (`Network` → Document response headers) match `vercel.json`.
3. Click **Load Sample**, upload a local `.html` file, copy a suggested fix, and verify **Export JSON** downloads cleanly.
