/**
 * Simplified Accessible Name & Evidence Helpers for AccessCraft v0.1.0.
 *
 * Scope limitation:
 * This module implements a deterministic static HTML approximation of accessible naming
 * (covering aria-labelledby, aria-label, visible text, native input values, child img alt,
 * and SVG title/aria-label). It is NOT a full implementation of the W3C Accessible Name and
 * Description Computation 1.2 specification (which depends on live layout, computed CSS
 * visibility, pseudo-elements, and shadow DOM).
 */

export function isElementHidden(element) {
  if (!element || element.nodeType !== 1) return false;
  if (element.hasAttribute('hidden')) return true;
  if (typeof element.closest === 'function' && element.closest('[hidden]')) return true;
  return false;
}

export function isAriaHiddenSubtree(element) {
  if (!element || element.nodeType !== 1) return false;
  const val = element.getAttribute('aria-hidden');
  return typeof val === 'string' && val.trim().toLowerCase() === 'true';
}

function normalizeWhitespace(text) {
  return String(text || '').replace(/\s+/g, ' ').trim();
}

/**
 * Finds an element by ID inside an inert Document safely without relying on CSS selector injection.
 */
export function findElementByIdInDoc(doc, id) {
  if (!doc || !id) return null;
  if (typeof doc.getElementById === 'function') {
    const found = doc.getElementById(id);
    if (found) return found;
  }
  const allWithId = doc.querySelectorAll('[id]');
  for (let i = 0; i < allWithId.length; i += 1) {
    if (allWithId[i].getAttribute('id') === id) {
      return allWithId[i];
    }
  }
  return null;
}

/**
 * Extracts readable text from an element subtree using an iterative traversal.
 * Optionally skips nested form controls (when computing a wrapping <label>'s own label text)
 * and optionally respects aria-hidden="true" on child decorative nodes.
 */
export function extractSubtreeAccessibleText(
  rootElement,
  {
    excludeControlNode = null,
    ignoreAriaHiddenChildren = true,
    includeImgAlt = true,
    includeSvgTitle = true,
  } = {}
) {
  if (!rootElement) return '';

  const parts = [];
  const stack = [];
  const rootChildren = rootElement.childNodes ? Array.from(rootElement.childNodes) : [];
  for (let i = rootChildren.length - 1; i >= 0; i -= 1) {
    stack.push(rootChildren[i]);
  }

  while (stack.length > 0) {
    const node = stack.pop();
    if (!node) continue;

    if (excludeControlNode && node === excludeControlNode) {
      continue;
    }

    if (node.nodeType === 3) {
      // Text node
      if (node.nodeValue) {
        parts.push(node.nodeValue);
      }
      continue;
    }

    if (node.nodeType !== 1) {
      continue;
    }

    if (node.hasAttribute('hidden')) {
      continue;
    }

    if (ignoreAriaHiddenChildren && isAriaHiddenSubtree(node)) {
      continue;
    }

    const tag = node.tagName.toLowerCase();

    // When measuring a wrapping <label>'s own label text, don't count <select><option> text
    // or <textarea> default value belonging to the form control itself
    if (
      excludeControlNode &&
      (tag === 'input' || tag === 'select' || tag === 'textarea' || tag === 'button')
    ) {
      continue;
    }

    const childAriaLabel = normalizeWhitespace(node.getAttribute('aria-label'));
    if (childAriaLabel) {
      parts.push(childAriaLabel);
      continue;
    }

    if (tag === 'img' && includeImgAlt) {
      const alt = normalizeWhitespace(node.getAttribute('alt'));
      if (alt) {
        parts.push(alt);
      }
      continue;
    }

    if (tag === 'svg' && includeSvgTitle) {
      const titleEl = node.querySelector('title');
      const titleText = titleEl ? normalizeWhitespace(titleEl.textContent) : '';
      if (titleText) {
        parts.push(titleText);
      }
      continue;
    }

    const children = node.childNodes ? Array.from(node.childNodes) : [];
    for (let i = children.length - 1; i >= 0; i -= 1) {
      stack.push(children[i]);
    }
  }

  return normalizeWhitespace(parts.join(' '));
}

/**
 * Resolves `aria-labelledby` space-separated ID references inside an inert document.
 */
export function resolveAriaLabelledBy(element, doc) {
  if (!element || !doc) return '';
  const rawIds = normalizeWhitespace(element.getAttribute('aria-labelledby'));
  if (!rawIds) return '';

  const ids = rawIds.split(/\s+/).filter(Boolean);
  const resolvedParts = [];

  for (let i = 0; i < ids.length; i += 1) {
    const target = findElementByIdInDoc(doc, ids[i]);
    if (!target) continue;

    const targetAriaLabel = normalizeWhitespace(target.getAttribute('aria-label'));
    if (targetAriaLabel) {
      resolvedParts.push(targetAriaLabel);
      continue;
    }

    // aria-labelledby can reference hidden elements per AccName spec, so allow direct text
    const text = normalizeWhitespace(
      extractSubtreeAccessibleText(target, { ignoreAriaHiddenChildren: false }) ||
        target.textContent
    );
    if (text) {
      resolvedParts.push(text);
    }
  }

  return normalizeWhitespace(resolvedParts.join(' '));
}

/**
 * Computes a simplified accessible name approximation for button-like elements.
 */
export function computeSimplifiedButtonName(element, doc) {
  if (!element) return '';

  // 1. aria-labelledby
  const labelledByText = resolveAriaLabelledBy(element, doc);
  if (labelledByText) return labelledByText;

  // 2. aria-label
  const ariaLabel = normalizeWhitespace(element.getAttribute('aria-label'));
  if (ariaLabel) return ariaLabel;

  const tag = element.tagName.toLowerCase();

  // 3. Native <input> button variants
  if (tag === 'input') {
    const inputType = (element.getAttribute('type') || '').trim().toLowerCase();

    if (inputType === 'image') {
      const alt = normalizeWhitespace(element.getAttribute('alt'));
      if (alt) return alt;
      const val = normalizeWhitespace(element.getAttribute('value'));
      if (val) return val;
      const title = normalizeWhitespace(element.getAttribute('title'));
      return title;
    }

    if (inputType === 'submit' || inputType === 'reset') {
      if (!element.hasAttribute('value')) {
        return inputType === 'submit' ? 'Submit' : 'Reset';
      }
      const explicitVal = normalizeWhitespace(element.getAttribute('value'));
      if (explicitVal) return explicitVal;
      return normalizeWhitespace(element.getAttribute('title'));
    }

    if (inputType === 'button') {
      const val = normalizeWhitespace(element.getAttribute('value'));
      if (val) return val;
      return normalizeWhitespace(element.getAttribute('title'));
    }
  }

  // 4. Visible text, child <img alt>, child <svg><title> / aria-label
  const subtreeText = extractSubtreeAccessibleText(element, {
    ignoreAriaHiddenChildren: true,
    includeImgAlt: true,
    includeSvgTitle: true,
  });
  if (subtreeText) return subtreeText;

  // 5. Last-resort title attribute fallback
  const titleAttr = normalizeWhitespace(element.getAttribute('title'));
  if (titleAttr) return titleAttr;

  return '';
}

/**
 * Computes a simplified accessible label approximation for form controls
 * (<input>, <textarea>, <select>). Does NOT treat `placeholder` as a valid label.
 */
export function computeSimplifiedControlLabel(control, doc) {
  if (!control || !doc) return '';

  // 1. aria-labelledby
  const labelledByText = resolveAriaLabelledBy(control, doc);
  if (labelledByText) return labelledByText;

  // 2. aria-label
  const ariaLabel = normalizeWhitespace(control.getAttribute('aria-label'));
  if (ariaLabel) return ariaLabel;

  // 3. Explicit <label for="...">
  const id = control.getAttribute('id');
  if (id && id.trim().length > 0) {
    const allLabels = doc.querySelectorAll('label[for]');
    const labelParts = [];
    for (let i = 0; i < allLabels.length; i += 1) {
      const lbl = allLabels[i];
      if (lbl.getAttribute('for') === id) {
        const text = extractSubtreeAccessibleText(lbl, {
          excludeControlNode: control,
          ignoreAriaHiddenChildren: true,
        });
        if (text) labelParts.push(text);
      }
    }
    const combinedExplicit = normalizeWhitespace(labelParts.join(' '));
    if (combinedExplicit) return combinedExplicit;
  }

  // 4. Wrapping <label>...</label>
  const wrappingLabel = typeof control.closest === 'function' ? control.closest('label') : null;
  if (wrappingLabel) {
    const implicitText = extractSubtreeAccessibleText(wrappingLabel, {
      excludeControlNode: control,
      ignoreAriaHiddenChildren: true,
    });
    if (implicitText) return implicitText;
  }

  return '';
}

/**
 * Builds a minimal, privacy-conscious, sanitized HTML tag preview for evidence display.
 * Never outputs full inner HTML or sensitive long text values.
 */
export function buildMinimalElementSnippet(element) {
  if (!element || !element.tagName) return '';
  const tag = element.tagName.toLowerCase();
  const safeAttrs = [];

  const allowList = ['id', 'type', 'name', 'role', 'for', 'placeholder', 'alt', 'aria-label', 'aria-labelledby'];
  const origSrc = element.getAttribute('data-ac-orig-src');
  if (origSrc) {
    safeAttrs.push(`src="${origSrc}"`);
  }

  for (let i = 0; i < allowList.length; i += 1) {
    const attrName = allowList[i];
    if (element.hasAttribute(attrName)) {
      const rawVal = String(element.getAttribute(attrName) ?? '')
        .replace(/[\u0000-\u001F\u007F]/g, '')
        .trim();
      const truncated = rawVal.length > 36 ? `${rawVal.slice(0, 33)}...` : rawVal;
      safeAttrs.push(`${attrName}="${truncated}"`);
    }
  }

  const attrSegment = safeAttrs.length > 0 ? ` ${safeAttrs.join(' ')}` : '';
  const isVoid = tag === 'img' || tag === 'input' || tag === 'br' || tag === 'hr';
  if (isVoid) {
    return `<${tag}${attrSegment}>`;
  }

  const innerPreview = normalizeWhitespace(element.textContent || '');
  if (!innerPreview) {
    const hasChildElements = element.children && element.children.length > 0;
    return hasChildElements ? `<${tag}${attrSegment}>...</${tag}>` : `<${tag}${attrSegment}></${tag}>`;
  }

  const shortText = innerPreview.length > 32 ? `${innerPreview.slice(0, 29)}...` : innerPreview;
  return `<${tag}${attrSegment}>${shortText}</${tag}>`;
}
