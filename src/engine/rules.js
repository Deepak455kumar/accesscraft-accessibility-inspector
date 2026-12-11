import {
  buildMinimalElementSnippet,
  computeSimplifiedButtonName,
  computeSimplifiedControlLabel,
  isElementHidden,
} from './accessibleName.js';
import { getElementSourceColumn, getElementSourceLine } from './safeHtmlParser.js';

export const RULE_CATALOG = [
  {
    ruleId: 'img-missing-alt',
    category: 'images',
    severity: 'critical',
    title: 'Image missing alt text',
    reference: {
      label: 'WCAG 2.2 SC 1.1.1 — Non-text Content (Level A)',
      url: 'https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html',
      kind: 'WCAG Success Criterion',
    },
  },
  {
    ruleId: 'button-missing-name',
    category: 'buttons',
    severity: 'critical',
    title: 'Button has no accessible name',
    reference: {
      label: 'WCAG 2.2 SC 4.1.2 — Name, Role, Value (Level A) · Simplified AccName check',
      url: 'https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html',
      kind: 'WCAG Success Criterion (Simplified Approximation)',
    },
  },
  {
    ruleId: 'form-control-missing-label',
    category: 'forms',
    severity: 'major',
    title: 'Form input is not labeled',
    reference: {
      label: 'WCAG 2.2 SC 1.3.1 & 3.3.2 — Info and Relationships / Labels or Instructions',
      url: 'https://www.w3.org/WAI/tutorials/forms/labels/',
      kind: 'WCAG Success Criterion & WAI Tutorial',
    },
  },
  {
    ruleId: 'heading-order-skipped',
    category: 'headings',
    severity: 'major',
    title: 'Heading hierarchy may be incorrect',
    reference: {
      label: 'W3C WAI Headings Tutorial & WCAG 1.3.1 / 2.4.6 Structural Guidance',
      url: 'https://www.w3.org/WAI/tutorials/page-structure/headings/',
      kind: 'Structural Guidance (Not an automatic WCAG failure)',
    },
  },
  {
    ruleId: 'landmark-missing-main',
    category: 'landmarks',
    severity: 'minor',
    title: 'Consider adding a main landmark',
    reference: {
      label: 'W3C WAI Page Regions Tutorial — Main Landmark Best Practice',
      url: 'https://www.w3.org/WAI/tutorials/page-structure/regions/',
      kind: 'Structural Best-Practice Recommendation',
    },
  },
];

const EXEMPT_INPUT_TYPES = new Set(['hidden', 'submit', 'reset', 'button', 'image']);

function sanitizeIdentifier(raw, fallback) {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '').trim();
  return cleaned.length > 0 ? cleaned.slice(0, 32) : fallback;
}

function sanitizeShortPlainText(raw, fallback, maxLen = 40) {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw.replace(/[\u0000-\u001F\u007F<>]/g, '').replace(/\s+/g, ' ').trim();
  if (!cleaned) return fallback;
  return cleaned.length > maxLen ? `${cleaned.slice(0, maxLen - 3)}...` : cleaned;
}

function createFinding({
  index,
  rule,
  explanation,
  element = null,
  suggestedFix,
  titleOverride = null,
}) {
  const line = element ? getElementSourceLine(element) : null;
  const column = element ? getElementSourceColumn(element) : null;
  return {
    id: `${rule.ruleId}-${index}`,
    ruleId: rule.ruleId,
    category: rule.category,
    severity: rule.severity,
    title: titleOverride || rule.title,
    explanation,
    tagName: element && element.tagName ? element.tagName.toLowerCase() : 'document',
    elementSnippet: element ? buildMinimalElementSnippet(element) : 'Document structure',
    line,
    column,
    lineDisplay: line !== null ? `Line ${line}` : 'Line unavailable',
    suggestedFix,
    reference: rule.reference,
  };
}

/**
 * RULE 1 — Missing Image Alternative Text
 * Distinguishes missing `alt` from decorative `alt=""` (which is valid and NOT flagged).
 * Also catches whitespace-only `alt="   "` where human review is needed.
 */
export function evaluateImageAltRule(doc, startIndex = 1) {
  const rule = RULE_CATALOG[0];
  const findings = [];
  let seq = startIndex;

  const images = doc.querySelectorAll('img');
  for (let i = 0; i < images.length; i += 1) {
    const img = images[i];
    if (isElementHidden(img)) continue;

    const hasAlt = img.hasAttribute('alt');
    const rawAlt = hasAlt ? img.getAttribute('alt') ?? '' : null;

    // Empty alt="" is valid for decorative images; do not flag
    if (hasAlt && rawAlt === '') {
      continue;
    }

    // Non-empty meaningful alt text is valid
    if (hasAlt && rawAlt.trim().length > 0) {
      continue;
    }

    const safeSrc = img.getAttribute('data-ac-orig-src') || 'image.jpg';

    if (!hasAlt) {
      findings.push(
        createFinding({
          index: seq++,
          rule,
          element: img,
          explanation:
            'The <img> element does not have an alt attribute. Screen reader users will not know what the image represents, or may hear its raw filename. Provide descriptive alt text, or use alt="" if the image is purely decorative.',
          suggestedFix: `<img src="${safeSrc}" alt="[Describe the image meaningfully]">`,
        })
      );
    } else {
      // Whitespace-only alt="   "
      findings.push(
        createFinding({
          index: seq++,
          rule,
          element: img,
          titleOverride: 'Image alt attribute contains only whitespace',
          explanation:
            'The <img> element has whitespace-only alt text, which can cause inconsistent screen reader announcements. Use alt="" without spaces for decorative images, or add meaningful alternative text.',
          suggestedFix: `<img src="${safeSrc}" alt="[Describe the image meaningfully]">`,
        })
      );
    }
  }

  return findings;
}

/**
 * RULE 2 — Accessible Button Names (Simplified Approximation)
 */
export function evaluateButtonNameRule(doc, startIndex = 1) {
  const rule = RULE_CATALOG[1];
  const findings = [];
  let seq = startIndex;

  const candidates = doc.querySelectorAll(
    'button, input[type="button" i], input[type="submit" i], input[type="reset" i], input[type="image" i], [role="button" i]'
  );

  for (let i = 0; i < candidates.length; i += 1) {
    const el = candidates[i];
    if (isElementHidden(el)) continue;

    const accessibleName = computeSimplifiedButtonName(el, doc);
    if (accessibleName.length > 0) continue;

    const tag = el.tagName.toLowerCase();
    let suggestedFix = '<button type="button">[Describe button action]</button>';
    let explanation =
      'The button lacks a programmatic accessible name (checked via visible text, aria-label, aria-labelledby, and child image/SVG text). Screen reader users will hear an unnamed button without knowing its action.';

    if (tag === 'input') {
      const inputType = (el.getAttribute('type') || 'button').toLowerCase();
      if (inputType === 'image') {
        const safeSrc = el.getAttribute('data-ac-orig-src') || 'icon.png';
        suggestedFix = `<input type="image" src="${safeSrc}" alt="[Describe button action]">`;
        explanation =
          'The <input type="image"> button is missing alternative text. Image buttons require non-empty alt text or an aria-label describing their action.';
      } else {
        suggestedFix = `<input type="${sanitizeIdentifier(inputType, 'button')}" value="[Describe button action]">`;
      }
    } else if (tag === 'button') {
      const hasChildElements = el.children && el.children.length > 0;
      if (hasChildElements) {
        suggestedFix =
          '<button type="button" aria-label="[Describe button action]">\n  <!-- Icon element -->\n</button>';
        explanation =
          'This icon or composite <button> has no accessible name. Add an aria-label or visibly hidden text describing the button action.';
      } else {
        suggestedFix = '<button type="button">[Describe button action]</button>';
      }
    } else {
      suggestedFix = `<${tag} role="button" tabindex="0" aria-label="[Describe button action]">...</${tag}>`;
    }

    findings.push(
      createFinding({
        index: seq++,
        rule,
        element: el,
        explanation,
        suggestedFix,
      })
    );
  }

  return findings;
}

/**
 * RULE 3 — Form Input Labels
 * Supports <input>, <textarea>, and <select>. Excludes hidden/submit/reset/button/image inputs.
 * Does NOT accept placeholder text as an accessible label.
 */
export function evaluateFormLabelRule(doc, startIndex = 1) {
  const rule = RULE_CATALOG[2];
  const findings = [];
  let seq = startIndex;

  const controls = doc.querySelectorAll('input, textarea, select');
  for (let i = 0; i < controls.length; i += 1) {
    const control = controls[i];
    if (isElementHidden(control)) continue;

    const tag = control.tagName.toLowerCase();
    if (tag === 'input') {
      const inputType = (control.getAttribute('type') || 'text').trim().toLowerCase();
      if (EXEMPT_INPUT_TYPES.has(inputType)) {
        continue;
      }
      // Skip if role="button" was already evaluated by the button rule
      const role = (control.getAttribute('role') || '').trim().toLowerCase();
      if (role === 'button') {
        continue;
      }
    }

    const labelText = computeSimplifiedControlLabel(control, doc);
    if (labelText.length > 0) continue;

    const existingId = sanitizeIdentifier(control.getAttribute('id'), '[field-id]');
    const hasPlaceholder =
      control.hasAttribute('placeholder') &&
      (control.getAttribute('placeholder') || '').trim().length > 0;

    const placeholderNote = hasPlaceholder
      ? ' Placeholder text disappears during typing and is not a reliable accessible label.'
      : '';

    let controlFixLine = `<input id="${existingId}" type="text">`;
    if (tag === 'input') {
      const rawType = sanitizeIdentifier(
        (control.getAttribute('type') || 'text').toLowerCase(),
        'text'
      );
      controlFixLine = `<input id="${existingId}" type="${rawType}">`;
    } else if (tag === 'textarea') {
      controlFixLine = `<textarea id="${existingId}"></textarea>`;
    } else if (tag === 'select') {
      controlFixLine = `<select id="${existingId}">\n  <option value="">[Select an option]</option>\n</select>`;
    }

    const titleMap = {
      input: 'Form input is not labeled',
      textarea: 'Textarea control is not labeled',
      select: 'Select control is not labeled',
    };

    findings.push(
      createFinding({
        index: seq++,
        rule,
        element: control,
        titleOverride: titleMap[tag] || rule.title,
        explanation: `The <${tag}> control has no associated <label>, wrapping <label>, aria-label, or aria-labelledby.${placeholderNote} Users of assistive technologies may not understand its purpose.`,
        suggestedFix: `<label for="${existingId}">[Descriptive field label]</label>\n${controlFixLine}`,
      })
    );
  }

  return findings;
}

/**
 * RULE 4 — Heading Hierarchy
 * Inspects h1–h6 in document order and flags skipped levels when descending (e.g., h1 -> h3).
 * Explicitly frames skipped heading levels as structural guidance rather than automatic WCAG failure.
 */
export function evaluateHeadingHierarchyRule(doc, startIndex = 1) {
  const rule = RULE_CATALOG[3];
  const findings = [];
  let seq = startIndex;

  const headings = doc.querySelectorAll('h1, h2, h3, h4, h5, h6');
  let previousLevel = null;

  for (let i = 0; i < headings.length; i += 1) {
    const heading = headings[i];
    if (isElementHidden(heading)) continue;

    const currentLevel = Number.parseInt(heading.tagName.slice(1), 10);
    if (!Number.isInteger(currentLevel)) continue;

    if (previousLevel !== null && currentLevel > previousLevel + 1) {
      const expectedLevel = previousLevel + 1;
      const skippedSummary =
        currentLevel - previousLevel === 2
          ? `<h${expectedLevel}>`
          : `<h${expectedLevel}> through <h${currentLevel - 1}>`;
      const safeHeadingText = sanitizeShortPlainText(
        heading.textContent,
        '[Section heading text]'
      );

      findings.push(
        createFinding({
          index: seq++,
          rule,
          element: heading,
          explanation: `Heading hierarchy jumps from <h${previousLevel}> to <h${currentLevel}>, skipping ${skippedSummary}. While skipped levels do not automatically fail WCAG in every context, sequential headings improve outline navigation for screen reader users.`,
          suggestedFix: `<h${expectedLevel}>${safeHeadingText}</h${expectedLevel}>`,
        })
      );
    }

    previousLevel = currentLevel;
  }

  return findings;
}

/**
 * RULE 5 — Main Landmark
 * Recognizes <main> or role="main" (as a Recommendation / Minor structural check).
 */
export function evaluateMainLandmarkRule(doc, startIndex = 1) {
  const rule = RULE_CATALOG[4];
  const findings = [];

  const mainElements = doc.querySelectorAll('main, [role]');
  let hasVisibleMain = false;

  for (let i = 0; i < mainElements.length; i += 1) {
    const el = mainElements[i];
    if (isElementHidden(el)) continue;

    const ariaHidden = (el.getAttribute('aria-hidden') || '').trim().toLowerCase() === 'true';
    if (ariaHidden) continue;

    if (el.tagName.toLowerCase() === 'main') {
      hasVisibleMain = true;
      break;
    }

    const roleTokens = (el.getAttribute('role') || '')
      .trim()
      .toLowerCase()
      .split(/\s+/);
    if (roleTokens.includes('main')) {
      hasVisibleMain = true;
      break;
    }
  }

  if (!hasVisibleMain) {
    findings.push(
      createFinding({
        index: startIndex,
        rule,
        element: null,
        explanation:
          'No <main> element or role="main" landmark was found. While optional for isolated HTML snippets, including a primary main landmark on full pages helps assistive technology users bypass repeated navigation.',
        suggestedFix: '<main>\n  <!-- Primary page content -->\n</main>',
      })
    );
  }

  return findings;
}
