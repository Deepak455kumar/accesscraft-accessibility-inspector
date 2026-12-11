import { parse } from 'parse5';
import { MAX_HTML_BYTES } from '../constants/sampleHtml.js';

/**
 * Active, executable, or external-resource-loading elements excluded from inert DOM inspection.
 * Excluding these before DOMParser guarantees scripts, stylesheets, iframes, meta-refresh,
 * base-URI hijacking, and embedded media/plugins are never instantiated in the browser DOM.
 */
const BLOCKED_TAGS = new Set([
  'script',
  'noscript',
  'style',
  'link',
  'meta',
  'base',
  'template',
  'iframe',
  'frame',
  'frameset',
  'object',
  'embed',
  'applet',
  'audio',
  'video',
  'source',
  'track',
  'portal',
]);

/** Standard HTML5 void elements that must not emit closing tags */
const VOID_TAGS = new Set([
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'param',
  'source',
  'track',
  'wbr',
]);

/**
 * Attributes capable of initiating network activity, executing inline styles/URLs,
 * or referencing external resources. Neutralized prior to DOMParser ingestion.
 */
const URL_OR_RESOURCE_ATTRS = new Set([
  'src',
  'srcset',
  'href',
  'xlink:href',
  'action',
  'formaction',
  'poster',
  'data',
  'background',
  'ping',
  'cite',
  'profile',
  'manifest',
  'longdesc',
  'usemap',
  'dynsrc',
  'lowsrc',
  'style',
]);

/** Defensive bounds against pathological/adversarial markup (Section 15) */
const MAX_AST_ELEMENTS = 25000;
const MAX_AST_DEPTH = 400;

export class HtmlInputError extends Error {
  constructor(message, code = 'INVALID_HTML_INPUT') {
    super(message);
    this.name = 'HtmlInputError';
    this.code = code;
  }
}

export function getUtf8ByteLength(str) {
  if (typeof str !== 'string') return 0;
  return new TextEncoder().encode(str).byteLength;
}

function escapeHtmlText(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlAttr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Sanitizes a raw URL/src attribute value purely for non-executing display evidence
 * (e.g., suggested fixes). Strips executable schemes, data blobs, credentials,
 * query strings, and fragments to protect privacy and safety.
 */
export function sanitizeResourceReference(rawValue, fallback = 'image.jpg') {
  if (typeof rawValue !== 'string') return fallback;
  const cleaned = rawValue.replace(/[\u0000-\u001F\u007F]/g, '').trim();
  if (!cleaned) return fallback;

  const lower = cleaned.toLowerCase();
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('vbscript:') ||
    lower.startsWith('data:') ||
    lower.startsWith('blob:') ||
    lower.startsWith('file:')
  ) {
    return fallback;
  }

  // Strip query parameters and hash fragments to avoid leaking tokens in snippets/reports
  const withoutQueryOrHash = cleaned.split(/[?#]/)[0].trim();
  if (!withoutQueryOrHash) return fallback;

  // If external URL (http://, https://, //), extract only the final filename segment or safe placeholder
  if (/^(https?:)?\/\//i.test(withoutQueryOrHash)) {
    try {
      const normalizedUrl = withoutQueryOrHash.startsWith('//')
        ? `https:${withoutQueryOrHash}`
        : withoutQueryOrHash;
      const parsedUrl = new URL(normalizedUrl);
      const segments = parsedUrl.pathname.split('/').filter(Boolean);
      const lastSegment = segments[segments.length - 1];
      if (lastSegment && /^[a-zA-Z0-9._-]+$/.test(lastSegment) && lastSegment.length <= 64) {
        return lastSegment;
      }
      return fallback;
    } catch {
      return fallback;
    }
  }

  // Keep clean relative path up to 64 safe characters
  const safeRelative = withoutQueryOrHash.replace(/[<>"'`\\\s]/g, '');
  if (!safeRelative) return fallback;
  return safeRelative.length > 64 ? safeRelative.slice(0, 64) : safeRelative;
}

function isSafeTagName(tagName) {
  return typeof tagName === 'string' && /^[a-zA-Z][a-zA-Z0-9:-]*$/.test(tagName);
}

function isSafeAttrName(attrName) {
  return typeof attrName === 'string' && /^[a-zA-Z_:][a-zA-Z0-9_.:-]*$/.test(attrName);
}

/**
 * Iteratively serializes a parse5 AST into a scrubbed, zero-script, zero-network HTML string
 * stamped with exact parser-backed `data-ac-line` and `data-ac-col` metadata.
 *
 * Uses an explicit stack instead of recursion so deeply nested untrusted HTML cannot
 * overflow the JavaScript call stack.
 */
function serializeInertAst(astRoot) {
  const chunks = ['<!DOCTYPE html>'];
  const securityStats = {
    strippedElements: 0,
    strippedEventHandlers: 0,
    neutralizedResourceAttrs: 0,
    truncatedByLimit: false,
  };

  let elementCount = 0;

  // Stack frames: { type: 'enter' | 'exit', node, depth }
  const rootChildren = Array.isArray(astRoot.childNodes) ? astRoot.childNodes : [];
  const stack = [];
  for (let i = rootChildren.length - 1; i >= 0; i -= 1) {
    stack.push({ type: 'enter', node: rootChildren[i], depth: 0 });
  }

  while (stack.length > 0) {
    const frame = stack.pop();
    const { node, depth } = frame;

    if (!node) continue;

    if (frame.type === 'exit') {
      chunks.push(`</${frame.tagName}>`);
      continue;
    }

    // Text node
    if (node.nodeName === '#text') {
      if (typeof node.value === 'string' && node.value.length > 0) {
        chunks.push(escapeHtmlText(node.value));
      }
      continue;
    }

    // Ignore comments, doctypes, and non-element nodes
    if (!node.tagName) {
      continue;
    }

    const tagName = String(node.tagName).toLowerCase();
    if (!isSafeTagName(tagName)) {
      continue;
    }

    if (BLOCKED_TAGS.has(tagName)) {
      securityStats.strippedElements += 1;
      continue;
    }

    if (depth > MAX_AST_DEPTH || elementCount >= MAX_AST_ELEMENTS) {
      securityStats.truncatedByLimit = true;
      continue;
    }

    elementCount += 1;

    const attrParts = [];
    const rawAttrs = Array.isArray(node.attrs) ? node.attrs : [];

    for (let i = 0; i < rawAttrs.length; i += 1) {
      const attr = rawAttrs[i];
      if (!attr || !attr.name) continue;
      const rawName = attr.prefix ? `${attr.prefix}:${attr.name}` : attr.name;
      const lowerName = rawName.toLowerCase();

      if (!isSafeAttrName(lowerName)) continue;

      // Prevent user HTML from spoofing internal parser metadata attributes
      if (lowerName.startsWith('data-ac-')) continue;

      // Strip all inline event handlers (onclick, onerror, onload, etc.)
      if (lowerName.startsWith('on')) {
        securityStats.strippedEventHandlers += 1;
        continue;
      }

      // Neutralize live network/resource/style attributes
      if (URL_OR_RESOURCE_ATTRS.has(lowerName)) {
        securityStats.neutralizedResourceAttrs += 1;
        if (lowerName === 'src') {
          const safeRef = sanitizeResourceReference(attr.value, 'image.jpg');
          attrParts.push(`data-ac-orig-src="${escapeHtmlAttr(safeRef)}"`);
        }
        continue;
      }

      attrParts.push(`${lowerName}="${escapeHtmlAttr(attr.value ?? '')}"`);
    }

    // Stamp authentic 1-based line & column numbers when parse5 confirms explicit source presence
    const loc = node.sourceCodeLocation;
    if (loc && typeof loc.startLine === 'number' && loc.startLine >= 1) {
      attrParts.push(`data-ac-line="${loc.startLine}"`);
      if (typeof loc.startCol === 'number' && loc.startCol >= 1) {
        attrParts.push(`data-ac-col="${loc.startCol}"`);
      }
    }

    const attrString = attrParts.length > 0 ? ` ${attrParts.join(' ')}` : '';
    chunks.push(`<${tagName}${attrString}>`);

    if (VOID_TAGS.has(tagName)) {
      continue;
    }

    stack.push({ type: 'exit', tagName, node, depth });

    const children = Array.isArray(node.childNodes) ? node.childNodes : [];
    for (let i = children.length - 1; i >= 0; i -= 1) {
      stack.push({ type: 'enter', node: children[i], depth: depth + 1 });
    }
  }

  return {
    inertHtml: chunks.join(''),
    elementCount,
    securityStats,
  };
}

/**
 * Safely parses untrusted HTML into an inert DOMParser Document enriched with
 * deterministic source line numbers.
 *
 * Security boundary:
 * 1. Validates UTF-8 byte size <= 1 MiB.
 * 2. Tokenizes purely in JS via `parse5` (`sourceCodeLocationInfo: true`).
 * 3. Strips `<script>`, `<iframe>`, `<link>`, `<style>`, `<meta>`, `<base>`, `<object>`,
 *    all `on*` event handler attributes, and all live `src`/`href`/`srcset`/`style` URLs.
 * 4. Parses the neutralized structural markup via `DOMParser.parseFromString(..., 'text/html')`
 *    into a detached Document that is never attached to `window.document`.
 */
export function parseUntrustedHtml(rawHtml, maxBytes = MAX_HTML_BYTES) {
  if (typeof rawHtml !== 'string') {
    throw new HtmlInputError('HTML input must be a text string.', 'INVALID_TYPE');
  }

  const byteLength = getUtf8ByteLength(rawHtml);
  if (byteLength > maxBytes) {
    throw new HtmlInputError(
      `HTML input size (${(byteLength / 1024).toFixed(1)} KiB) exceeds the 1 MiB (1,024 KiB) safety limit.`,
      'FILE_TOO_LARGE'
    );
  }

  const trimmed = rawHtml.trim();
  if (trimmed.length === 0) {
    return {
      isEmpty: true,
      byteLength,
      document: null,
      elementCount: 0,
      securityStats: {
        strippedElements: 0,
        strippedEventHandlers: 0,
        neutralizedResourceAttrs: 0,
        truncatedByLimit: false,
      },
    };
  }

  const ast = parse(rawHtml, { sourceCodeLocationInfo: true });
  const { inertHtml, elementCount, securityStats } = serializeInertAst(ast);

  const parser = new DOMParser();
  const doc = parser.parseFromString(inertHtml, 'text/html');

  return {
    isEmpty: false,
    byteLength,
    document: doc,
    elementCount,
    securityStats,
  };
}

/**
 * Extracts verified 1-based source line number stamped on an element, or null if unavailable.
 */
export function getElementSourceLine(element) {
  if (!element || typeof element.getAttribute !== 'function') return null;
  const raw = element.getAttribute('data-ac-line');
  if (!raw) return null;
  const parsed = Number.parseInt(raw, 10);
  return Number.isInteger(parsed) && parsed >= 1 ? parsed : null;
}

export function getElementSourceColumn(element) {
  if (!element || typeof element.getAttribute !== 'function') return null;
  const raw = element.getAttribute('data-ac-col');
  if (!raw) return null;
  const parsed = Number.parseInt(raw, 10);
  return Number.isInteger(parsed) && parsed >= 1 ? parsed : null;
}
