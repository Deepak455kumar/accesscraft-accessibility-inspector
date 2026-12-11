# AccessCraft — Automated Testing & Security Verification Guide

**Version:** `v0.1.0`

AccessCraft uses a two-tier automated verification architecture combining **Vitest** (deterministic rule logic, parser resilience, export privacy, and input validation) with **Playwright** (full browser E2E workflows, theme persistence, keyboard accessibility, responsive viewports, and real-Chromium untrusted HTML isolation).

---

## 1. Running the Test Suites

```bash
# Run all unit & security tests (Vitest + jsdom)
npm test

# Build production bundle and run end-to-end browser tests (Playwright Chromium)
npm run build
npm run test:e2e
```

---

## 2. Unit & Security Test Coverage (`tests/unit/`)

### `tests/unit/rules.test.js` (21 tests)
- **Rule 1 (`img-missing-alt`):**
  - Flags `<img>` elements missing `alt` (`Critical`, accurate 1-based line number, human-review placeholder).
  - Accepts decorative empty `alt=""` with zero errors.
  - Accepts meaningful `alt` text.
  - Flags whitespace-only `alt="   "` attributes for human review.
- **Rule 2 (`button-missing-name`):**
  - Flags empty `<button></button>` and unnamed decorative-SVG icon buttons (`Critical`).
  - Passes buttons labeled via visible text, `aria-label`, `aria-labelledby`, child `<img alt>`, and child `<svg><title>`.
- **Rule 3 (`form-control-missing-label`):**
  - Flags unlabeled `<input>`, `<textarea>`, and `<select>` controls (`Major`), explicitly rejecting `placeholder` text as a standalone accessible label.
  - Passes explicit `<label for="...">`, non-empty wrapping `<label>`, `aria-label`, and `aria-labelledby`.
  - Flags empty wrapping `<label><input></label>` lacking label text.
  - Exempts `hidden`, `submit`, `reset`, and `button` input types.
- **Rule 4 (`heading-order-skipped`):**
  - Detects skipped downward heading levels (e.g., `<h1>` → `<h3>`) as `Major` structural guidance without falsely claiming automatic WCAG conformance failure.
  - Passes valid sequential hierarchies including returning upward to higher section levels.
- **Rule 5 (`landmark-missing-main`):**
  - Flags markup lacking `<main>` or `role="main"` as `Minor` with `Line unavailable`.
  - Passes documents containing visible `<main>` or `role="main"`.

### `tests/unit/analyzerAndExport.test.js` (6 tests)
- Dynamic evaluation of `SAMPLE_HTML` (`5` total findings: `2 Critical`, `2 Major`, `1 Minor`, lines `9`, `11`, `13`, `15`, and `Line unavailable`).
- Safe handling of empty and whitespace-only HTML.
- Resilience against malformed unclosed tags and deeply nested (`550+` levels) adversarial HTML without call-stack overflow.
- Pure, non-mutating category filtering across `all`, `images`, `forms`, `buttons`, `headings`, and `landmarks`.
- Privacy-minimized JSON export verification confirming omission of full raw HTML source and redaction of sensitive URL query strings.
- Measured performance test on a `~200 KiB` (`1,200+` sections) synthetic HTML document.

### `tests/unit/securityAndValidation.test.js` (4 tests)
- Multi-vector hostile HTML isolation (`<script>`, external `<script src>`, `onload`/`onerror`/`onclick`/`onfocus`, `<iframe src>`, `<link rel="stylesheet">`, `<base href>`, `<meta http-equiv="refresh">`, `javascript:` URLs, and suspicious HTML entities).
- Enforcement of `1.00 MiB` byte limit on raw HTML strings.
- Pre-read file validation (`readAndValidateHtmlFile`) rejecting unsupported extensions, `0`-byte files, `> 1.00 MiB` files (verified before `arrayBuffer()` is called), and malformed non-UTF-8 byte sequences.
- React UI rendering safety check confirming findings and code suggestions render strictly as escaped text nodes.

---

## 3. End-to-End Browser Test Coverage (`tests/e2e/accesscraft.spec.js`)

Executed against the production Vite bundle (`vite preview`) in real headless Chromium:

1. **Startup, Light Mode, Dark Mode & Persistence:** Verifies default Light Mode, dark CodeMirror 6 workspace preservation in both themes, Dark Mode switching, `localStorage` persistence of `accesscraft-theme` only, and zero persistence of user HTML.
2. **Sample Analysis, Filtering, Copy Suggestion & JSON Download:** Verifies dynamic rule counts, all category filter buttons, clipboard copy of suggested fixes, and browser JSON file download contents.
3. **Paste HTML & Sample Replace Confirmation:** Verifies live CodeMirror 6 editing, analysis line badges, category empty states, and confirmation prompt before overwriting edited markup.
4. **File Upload & Error Handling:** Tests `.html` upload via file picker alongside accessible `role="alert"` error messages for empty analysis, unsupported `.txt` files, and oversized `> 1.00 MiB` uploads.
5. **Real-Browser Security Isolation:** Monitors Chromium `page.on('request')`, `page.on('dialog')`, and `window` execution probes while analyzing hostile HTML containing scripts, event handlers, external images/iframes/stylesheets, `javascript:` URLs, and HTML entities—verifying **zero JavaScript execution and zero external network requests**.
6. **Keyboard Accessibility:** Verifies `Tab` moves focus cleanly out of CodeMirror 6 into **Analyze for Accessibility** (no keyboard trap) and verifies keyboard activation + `Escape` dismissal of the **Workspace Settings** modal.
7. **Responsive Viewport Matrix:** Verifies layout and zero page-level horizontal overflow across all 7 required viewports (`1920×1080`, `1600×900`, `1366×768`, `1024×768`, `768×1024`, `390×844`, and `320×700`).
