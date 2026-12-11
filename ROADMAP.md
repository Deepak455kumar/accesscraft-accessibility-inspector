# AccessCraft — Product Roadmap

This roadmap outlines planned post-MVP iterations following **AccessCraft v0.1.0 — Accessibility Inspector MVP**.

---

## Current Release — v0.1.0 (MVP)

- Local, zero-backend HTML inspection via inert AST neutralization + `DOMParser`.
- Five deterministic rule checks: missing `<img>` `alt`, accessible button names, form input labels, heading hierarchy skips, and main landmark detection.
- Parser-backed source line numbers via `parse5` (`sourceCodeLocationInfo: true`).
- Approved Light Mode and Dark Mode themes with persistent dark CodeMirror 6 workspace.
- Category filtering, copyable placeholder remediation snippets, and privacy-minimized JSON report export.
- Automated Vitest unit/security suites and Playwright end-to-end browser verification.

---

## v0.2 — Expanded Rules & Accessible Name Depth

- **Additional Accessibility Rules:**
  - Link accessible names (`<a>` without discernible text or `href` misuse).
  - Document language & title checks (`<html lang="...">`, `<title>`).
  - Duplicate `id` detection affecting `for` / `aria-labelledby` integrity.
  - Table header associations (`<th>`, `scope`, `headers`).
  - ARIA role and required attribute validation.
- **Better Accessible-Name Computation:**
  - Deeper multi-node traversal aligned more closely with W3C AccName 1.2 precedence rules, nested control embedded values, and `aria-owns` / `aria-describedby` hints.

---

## v0.3 — Contrast & Precision Source Locations

- **More Detailed Contrast Analysis:**
  - Static inline/embedded CSS foreground-vs-background contrast estimation where deterministic color pairs can be resolved, with explicit uncertainty flags for background images and gradients.
- **Improved Source-Location Support:**
  - Line + column range highlighting (`startLine:startCol` to `endLine:endCol`) and click-to-jump from a finding card directly to the corresponding line inside the CodeMirror 6 editor.

---

## v0.4 — Reporting & Filtering Workflow

- **Better Report Formats:**
  - Export options for Markdown (`.md`) pull-request checklists, CSV issue tables, and standalone printable HTML summaries alongside JSON.
- **Advanced Filtering:**
  - Multi-facet filtering by Severity (`Critical`, `Major`, `Minor`), Category, Rule ID, and free-text search across findings.

---

## v1.0 — Production Hardening & Comprehensive Audit

- **Expanded Automated Tests:**
  - Broader W3C ACT (Accessibility Conformance Testing) rule test fixtures, mutation testing, and cross-browser Playwright runs (Chromium, Firefox, WebKit).
- **Accessibility Review:**
  - Manual assistive technology verification across NVDA, VoiceOver, and TalkBack plus full WCAG 2.2 AA audit of the AccessCraft interface.
- **Performance Improvements:**
  - Off-main-thread Web Worker HTML parsing and analysis for multi-megabyte HTML documents.
- **Production Hardening:**
  - Strict Subresource Integrity (SRI), reproducible CI pipelines, and optional CLI runner package.
