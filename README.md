# AccessCraft — Accessibility Inspector

**Release:** **AccessCraft v0.1.0 — Accessibility Inspector MVP**

AccessCraft is a local, privacy-preserving **Web Accessibility & UI Quality Inspector** for HTML markup. Built as a practical developer tool with React and Vite, AccessCraft inspects user-supplied HTML completely inside the browser, identifies deterministic accessibility issues across five core rule categories, provides context-aware remediation placeholders, and exports privacy-minimized JSON reports.

---

## Visual Reference — Approved Light & Dark Themes

### Light Mode (Default)
![AccessCraft Light Mode Reference](docs/design-reference-light.png)

### Dark Mode
![AccessCraft Dark Mode Reference](docs/design-reference-dark.png)

---

## Key Features

- **100% Local Mode Processing:** No backend, no database, and zero network transmission of HTML markup.
- **Two HTML Input Workflows:**
  - **Paste HTML:** Dark syntax-highlighted **CodeMirror 6** editor with line numbers, adjustable font size, keyboard-friendly navigation (no `Tab` focus trap), and instant clearing.
  - **Upload `.html` / `.htm`:** Client-side UTF-8 file reader enforcing a strict **1.00 MiB** pre-read size limit, extension validation, and empty-file handling.
- **Deterministic 5-Rule Accessibility Engine:** Evaluates image alternative text, button accessible names, form control labels, heading hierarchy progressions, and main content landmarks.
- **Parser-Backed Source Line Mapping:** Uses `parse5` (`sourceCodeLocationInfo: true`) to report authentic 1-based line numbers (`Line 9`, `Line 11`, etc.) without fragile regex or string-search guessing, falling back honestly to `Line unavailable` for document-level checks.
- **Actionable Human-Review Suggestions:** Context-aware HTML fix templates with one-click copy and explicit placeholders (`[Describe the image meaningfully]`) rather than fabricated descriptions.
- **Category Filtering & Dynamic Counters:** Live counters for Total, Critical, Major, and Minor findings plus non-destructive category filters (`All`, `Images`, `Forms`, `Buttons`, `Headings`, `Structure`).
- **Privacy-Minimized JSON Report Export:** Downloads structured findings, counts, rule references, and disclaimers while omitting the raw HTML document by default.
- **Polished Light & Dark Themes:** Instant theme switching with FOUC prevention, `localStorage` persistence for theme preference only, system `prefers-color-scheme` support on first visit (with Light Mode fallback), and `prefers-reduced-motion` support.

---

## Technology Stack

| Layer | Technology |
| --- | --- |
| UI Framework | React 18 (JavaScript ESM) |
| Build Tool | Vite 6 |
| Code Editor | CodeMirror 6 (`@codemirror/view`, `@codemirror/state`, `@codemirror/lang-html`) |
| Safe HTML AST & Line Mapping | `parse5` (`sourceCodeLocationInfo: true`) + Browser `DOMParser` |
| Styling | Custom CSS Variables & Responsive Grid/Flexbox |
| Unit & Security Testing | Vitest + Testing Library (`jsdom`) |
| End-to-End Browser Testing | Playwright (`Chromium`) |
| Deployment Target | Static Vite site (Vercel compatible) |

---

## Local Installation & Usage

### Prerequisites
- **Node.js** `>= 18.18.0` (tested on Node `v24.x`)
- **npm** `>= 9.x`

### Setup & Run

```bash
# 1. Install dependencies
npm install

# 2. Start local development server
npm run dev

# 3. Run unit & security tests (Vitest)
npm test

# 4. Build static production bundle
npm run build

# 5. Preview production build locally
npm run preview

# 6. Run end-to-end browser tests (Playwright)
npm run test:e2e
```

### How to Use AccessCraft

1. **Choose an Input Method:**
   - Paste or type HTML directly into the **Paste HTML** editor, or
   - Switch to **Upload `.html`** to pick or drop a local `.html` / `.htm` file (up to `1.00 MiB`), or
   - Click **Load Sample** in the header to inspect a synthetic sample storefront page.
2. **Analyze:** Click **Analyze for Accessibility** to run deterministic local checks.
3. **Inspect & Filter:** Review severity summary counters, filter findings by category (`All`, `Images`, `Forms`, `Buttons`, `Headings`, `Structure`), and inspect source line badges and W3C guidance links.
4. **Remediate & Export:** Copy suggested fix templates and replace bracketed placeholders with real domain text, or click **Export JSON** to download a structured report.

---

## Supported Accessibility Rules (v0.1.0)

| Rule ID | Category | App Severity | What It Checks | Guidance Reference |
| --- | --- | --- | --- | --- |
| `img-missing-alt` | Images | **Critical** | Flags `<img>` elements missing an `alt` attribute or containing whitespace-only `alt` text. **Does not** flag decorative `alt=""`. | WCAG 2.2 SC 1.1.1 (Non-text Content) |
| `button-missing-name` | Buttons | **Critical** | Flags `<button>`, button-type `<input>`, and `[role="button"]` elements lacking an accessible name across `aria-labelledby`, `aria-label`, visible text, native input values, child `<img alt>`, or `<svg><title>`. | WCAG 2.2 SC 4.1.2 (Name, Role, Value) |
| `form-control-missing-label` | Forms | **Major** | Flags `<input>` (excluding `hidden`, `submit`, `reset`, `button`, `image`), `<textarea>`, and `<select>` controls without `<label for>`, non-empty wrapping `<label>`, `aria-label`, or `aria-labelledby`. Rejects `placeholder` as a standalone label. | WCAG 2.2 SC 1.3.1 & 3.3.2 |
| `heading-order-skipped` | Headings | **Major** | Inspects `<h1>`–`<h6>` sequence and flags downward level skips (e.g., `<h1>` followed by `<h3>`). Framed as structural guidance rather than an automatic WCAG failure. | W3C WAI Headings Tutorial / WCAG 1.3.1 & 2.4.6 |
| `landmark-missing-main` | Structure | **Minor** | Checks whether the markup contains a visible `<main>` element or `role="main"` landmark. Reported as a structural best-practice recommendation. | W3C WAI Page Regions Tutorial |

---

## Rule Severity Mapping

AccessCraft uses three prioritization tiers:

- **Critical:** High-likelihood barriers that prevent assistive technology users from perceiving image meaning or understanding interactive button actions (`img-missing-alt`, `button-missing-name`).
- **Major:** Significant form labeling or structural hierarchy issues requiring developer review (`form-control-missing-label`, `heading-order-skipped`).
- **Minor:** Structural best-practice recommendations (`landmark-missing-main`).

> **Important Note:** `Critical`, `Major`, and `Minor` are **application-defined prioritization labels** designed to help developers triage work. They are **not** official W3C WCAG conformance levels (`A`, `AA`, `AAA`), and passing all five checks does **not** constitute WCAG certification.

---

## Privacy Architecture

- **Zero Server Communication:** HTML pasted or uploaded into AccessCraft never leaves your browser tab.
- **No HTML Persistence:** AccessCraft never saves user HTML, filenames, or reports in `localStorage`, `sessionStorage`, IndexedDB, or cookies. Only the non-sensitive theme setting (`accesscraft-theme`: `"light"` or `"dark"`) is stored when you toggle themes.
- **No Sensitive Console Logging:** User markup is never logged to the browser console.
- **Minimized JSON Exports:** Exported JSON reports omit the full HTML document by default. Because minimal element snippets (e.g., `<input id="email" type="email">`) and filenames are included as evidence, review exported JSON files before sharing publicly.

---

## Security Architecture & Limitations

### How Untrusted HTML Is Isolated
`DOMParser.parseFromString(html, 'text/html')` disables script execution, **but `DOMParser` alone should not be relied upon to guarantee zero network activity across all browser engines and resource types.**

AccessCraft enforces a strict multi-layer isolation boundary:

1. **Pre-Read & Byte-Size Ceilings:** Uploaded files and pasted strings exceeding **1.00 MiB (`1,048,576` bytes)** are rejected before DOM parsing.
2. **Pure-JS AST Neutralization (`parse5`):** Raw HTML is first tokenized in pure JavaScript memory via `parse5` (`sourceCodeLocationInfo: true`) using a bounded iterative traversal (`MAX_AST_DEPTH = 400`, `MAX_AST_ELEMENTS = 25,000`) to prevent stack-overflow DoS on deeply nested malformed markup.
3. **Active Element & Attribute Stripping Before `DOMParser`:** Before `DOMParser` ever receives markup, AccessCraft strips `<script>`, `<iframe>`, `<frame>`, `<object>`, `<embed>`, `<link>`, `<style>`, `<meta>`, `<base>`, `<audio>`, `<video>`, `<portal>`, all inline `on*` event handler attributes, and all live URL/style attributes (`src`, `href`, `srcset`, `action`, `formaction`, `style`). Only a sanitized, query-stripped filename reference is kept in an inert `data-ac-orig-src` attribute for suggestion formatting.
4. **Inert Detached Document & Escaped React Text Rendering:** The scrubbed document parsed by `DOMParser` is never mounted into the live DOM. All findings and code suggestions are rendered strictly as escaped React text nodes (`innerHTML` and `dangerouslySetInnerHTML` are never used).
5. **Static Security Headers:** `vercel.json` configures a restrictive `Content-Security-Policy` (`script-src 'self'; frame-src 'none'; object-src 'none'`), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, and `Referrer-Policy: no-referrer`.

---

## Accessibility Scope & Known Limitations (v0.1.0)

- **Static HTML Only:** AccessCraft analyzes static markup without executing JavaScript or computing CSS layout. Dynamically rendered client-side components, CSS `display: none` / `visibility: hidden` rules, and color contrast ratios are outside v0.1.0 static rule scope.
- **Simplified Accessible Name Approximation:** Button and form naming checks implement a documented static approximation (`aria-labelledby`, `aria-label`, `<label for>`, wrapping `<label>`, visible text, native input values, child `<img alt>`, and `<svg><title>`), not the complete W3C Accessible Name and Description Computation 1.2 specification (such as CSS pseudo-element text or Shadow DOM traversal).
- **Fragment vs. Full-Page Context:** When inspecting a small partial HTML component snippet rather than a full page document, `landmark-missing-main` may appear as a `Minor` reminder because snippets typically omit `<main>`.
- **1 MiB Input Ceiling:** Very large monolithic HTML dumps (`> 1.00 MiB`) are rejected in v0.1.0 to keep browser parsing instantaneous and responsive.

---

## Future Roadmap

See [ROADMAP.md](ROADMAP.md) for planned milestones across **v0.2** (additional rules & deeper AccName computation), **v0.3** (contrast analysis & enhanced source ranges), **v0.4** (additional export formats & advanced filtering), and **v1.0** (expanded test suites, full accessibility audit, and production hardening).
