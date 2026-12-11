# AccessCraft — UI/UX & Accessibility Design Specification

**Version:** `v0.1.0`

---

## 1. Visual Design Philosophy

AccessCraft balances approachable developer aesthetics with unambiguous information hierarchy. Both themes follow the approved visual references preserved in `docs/design-reference-light.png` and `docs/design-reference-dark.png`.

### Light Mode (Default Fallback)
- **Canvas:** Soft lavender-ivory (`#f6f3fe`) accented with warm pastel peach, pink, and lavender corner radial auras.
- **Panels:** Frosted white elevated surfaces (`rgba(255, 255, 255, 0.92)`) with `20px` border radius and diffused indigo-tinted shadows.
- **Typography:** Crisp deep navy (`#181c39`) primary text and slate-indigo (`#4a5175`) secondary copy.
- **Accents:** Mint-emerald primary workflow triggers, coral-rose Critical badges, warm amber Major badges, and pastel lavender Minor badges.

### Dark Mode
- **Canvas:** Deep midnight navy (`#0b0e22`) with controlled indigo, violet, and coral edge radial glows.
- **Panels:** Layered midnight-indigo surfaces (`rgba(20, 26, 54, 0.95)`) with subtle luminous borders.
- **Finding Cards:** Dark slate-indigo cards bordered by high-contrast coral (`#e06483`), amber (`#d99b44`), and lavender (`#8276d9`) accents, paired with deep teal-navy (`#102130`) remediation code subpanels.

### Consistent Dark Code Editor
In **both** Light and Dark modes, the CodeMirror 6 HTML workspace remains dark (`#0e1328` canvas, `#171f3d` top bar) to preserve syntax-highlighting legibility across coral tags (`#ff7597`), electric mint attributes (`#6ee7b7`), and warm gold attribute strings (`#fcd34d`).

---

## 2. Theme Switching & Persistence

- **Zero-Flash Startup (`public/theme-init.js`):** A synchronous external script in `<head>` resolves `data-theme` before first paint while staying compatible with strict `script-src 'self'` Content Security Policies.
- **Resolution Order:**
  1. Explicit user preference in `localStorage` (`accesscraft-theme` = `"light"` or `"dark"`).
  2. OS/browser preference via `window.matchMedia('(prefers-color-scheme: dark)')`.
  3. `"light"` default fallback.
- **Strict Storage Privacy:** Only the theme token is stored. No user HTML or uploaded metadata is persisted.

---

## 3. Accessibility of AccessCraft Itself

AccessCraft is built to practice the accessibility standards it teaches (targeting WCAG 2.2 Level AA principles):

- **Semantic Landmarks:** Skip-to-workspace link (`.skip-link`), `<header>`, `<main id="main-workspace">`, labeled `<section>` regions, and `<aside>` Quick Guide.
- **Keyboard Navigation & No Tab Trap:** CodeMirror 6 is configured **without** `indentWithTab`, allowing keyboard-only users to press `Tab` and `Shift+Tab` freely through the editor and into the **Analyze for Accessibility** button without being trapped.
- **Accessible Dialogs:** Both the functional **Workspace Settings** modal (`role="dialog"`) and **Replace Sample Confirmation** dialog (`role="alertdialog"`) manage initial focus and close cleanly on `Escape`.
- **Non-Color Severity Indicators:** Every severity stat tile and finding pill pairs color with distinct iconography (triangle-exclamation for Critical, circle-exclamation for Major, circle-info for Minor) and explicit text labels.
- **Screen-Reader Announcements:** A polite live region (`role="status" aria-live="polite"`) announces analysis totals, theme changes, clipboard copies, and workspace resets, while validation errors use `role="alert"`.
- **Motion Sensitivity:** Respects `@media (prefers-reduced-motion: reduce)` by disabling non-essential transitions and animations.

---

## 4. Responsive Layout Matrix

| Viewport Class | Tested Dimensions | Layout Behavior |
| --- | --- | --- |
| Full HD / Wide Desktop | `1920×1080`, `1600×900`, `1366×768` | Two-column workspace (`HTML Workspace` left, `Analysis Results` right), two-column finding cards, 5-column Quick Guide tips. |
| Compact Desktop / Landscape Tablet | `1024×768` | Preserves two-column workspace; finding cards stack explanation above `Suggested fix:` subpanel for comfortable line length. |
| Portrait Tablet | `768×1024` | Stacks HTML Workspace above Analysis Results; 2-column Quick Guide checklist. |
| Mobile Handsets | `390×844`, `320×700` | Single-column vertical stack, touch-friendly controls (`>= 36–48px`), scrollable code previews, zero page-level horizontal overflow. |
