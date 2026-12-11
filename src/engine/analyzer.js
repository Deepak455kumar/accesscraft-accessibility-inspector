import { APP_NAME, APP_VERSION, CATEGORIES, MAX_HTML_BYTES } from '../constants/sampleHtml.js';
import { parseUntrustedHtml } from './safeHtmlParser.js';
import {
  evaluateButtonNameRule,
  evaluateFormLabelRule,
  evaluateHeadingHierarchyRule,
  evaluateImageAltRule,
  evaluateMainLandmarkRule,
  RULE_CATALOG,
} from './rules.js';

export const ENGINE_LIMITATIONS_DISCLAIMER =
  'Rule-based static HTML analysis, not a WCAG conformance certification. Button and form naming checks use a simplified Accessible Name approximation without live CSS layout, color-contrast rendering, or dynamic JavaScript execution.';

export const EXPORT_PRIVACY_NOTICE =
  'Full original HTML is omitted by default. Minimal element snippets, suggested fixes, and source filenames may still contain user-supplied text—review before sharing publicly.';

function createEmptyCounts() {
  const bySeverity = {
    critical: 0,
    major: 0,
    minor: 0,
  };
  const byCategory = {};
  for (let i = 0; i < CATEGORIES.length; i += 1) {
    byCategory[CATEGORIES[i].id] = 0;
  }
  return {
    total: 0,
    bySeverity,
    byCategory,
  };
}

function summarizeFindings(findings) {
  const summary = createEmptyCounts();
  summary.total = findings.length;
  summary.byCategory.all = findings.length;

  for (let i = 0; i < findings.length; i += 1) {
    const finding = findings[i];
    if (Object.prototype.hasOwnProperty.call(summary.bySeverity, finding.severity)) {
      summary.bySeverity[finding.severity] += 1;
    }
    if (Object.prototype.hasOwnProperty.call(summary.byCategory, finding.category)) {
      summary.byCategory[finding.category] += 1;
    }
  }

  return summary;
}

export function sanitizeSourceLabel(label) {
  if (typeof label !== 'string') return 'Pasted HTML';
  const stripped = label
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/^.*[\\/]/, '')
    .trim();
  if (!stripped) return 'Pasted HTML';
  return stripped.length > 80 ? `${stripped.slice(0, 77)}...` : stripped;
}

/**
 * Runs deterministic accessibility analysis on untrusted HTML source.
 */
export function analyzeHtml(rawHtml, options = {}) {
  const startTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const maxBytes = options.maxBytes ?? MAX_HTML_BYTES;
  const sourceLabel = sanitizeSourceLabel(options.sourceLabel || 'Pasted HTML');

  const parsed = parseUntrustedHtml(rawHtml, maxBytes);

  if (parsed.isEmpty || !parsed.document) {
    const endTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
    return {
      tool: APP_NAME,
      version: APP_VERSION,
      analyzedAt: new Date().toISOString(),
      sourceLabel,
      isEmpty: true,
      byteLength: parsed.byteLength,
      elementCount: 0,
      durationMs: Math.max(0, Number((endTime - startTime).toFixed(2))),
      summary: createEmptyCounts(),
      findings: [],
      rulesEvaluated: RULE_CATALOG.map((r) => ({
        ruleId: r.ruleId,
        category: r.category,
        severity: r.severity,
        title: r.title,
      })),
      securityStats: parsed.securityStats,
      disclaimer: ENGINE_LIMITATIONS_DISCLAIMER,
    };
  }

  const doc = parsed.document;

  const findings = [
    ...evaluateImageAltRule(doc),
    ...evaluateButtonNameRule(doc),
    ...evaluateFormLabelRule(doc),
    ...evaluateHeadingHierarchyRule(doc),
    ...evaluateMainLandmarkRule(doc),
  ];

  // Sort by severity priority (Critical -> Major -> Minor) while preserving document line order within severity
  const severityRank = { critical: 1, major: 2, minor: 3 };
  findings.sort((a, b) => {
    const rankDiff = (severityRank[a.severity] || 99) - (severityRank[b.severity] || 99);
    if (rankDiff !== 0) return rankDiff;
    if (a.line !== null && b.line !== null) return a.line - b.line;
    if (a.line !== null) return -1;
    if (b.line !== null) return 1;
    return 0;
  });

  const summary = summarizeFindings(findings);
  const endTime = typeof performance !== 'undefined' ? performance.now() : Date.now();

  return {
    tool: APP_NAME,
    version: APP_VERSION,
    analyzedAt: new Date().toISOString(),
    sourceLabel,
    isEmpty: false,
    byteLength: parsed.byteLength,
    elementCount: parsed.elementCount,
    durationMs: Math.max(0, Number((endTime - startTime).toFixed(2))),
    summary,
    findings,
    rulesEvaluated: RULE_CATALOG.map((r) => ({
      ruleId: r.ruleId,
      category: r.category,
      severity: r.severity,
      title: r.title,
      reference: r.reference,
    })),
    securityStats: parsed.securityStats,
    disclaimer: ENGINE_LIMITATIONS_DISCLAIMER,
  };
}

/**
 * Pure non-mutating category filter.
 */
export function filterFindingsByCategory(findings, categoryId = 'all') {
  if (!Array.isArray(findings)) return [];
  if (!categoryId || categoryId === 'all') {
    return [...findings];
  }
  return findings.filter((item) => item.category === categoryId);
}

/**
 * Produces a safe download filename for JSON exports.
 */
export function buildSafeExportFilename(sourceLabel, isoTimestamp) {
  const baseSlug = sanitizeSourceLabel(sourceLabel)
    .replace(/\.html?$/i, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 36);

  const datePart = (isoTimestamp || new Date().toISOString()).slice(0, 10);
  const safeBase = baseSlug || 'html-input';
  return `accesscraft-report-${safeBase}-${datePart}.json`;
}

/**
 * Serializes an analysis report into a privacy-preserving JSON payload.
 * Never includes the raw HTML input string.
 */
export function buildJsonReportPayload(report) {
  if (!report) {
    throw new Error('Cannot build export payload without an analysis report.');
  }

  const categoryCounts = {
    images: report.summary.byCategory.images ?? 0,
    forms: report.summary.byCategory.forms ?? 0,
    buttons: report.summary.byCategory.buttons ?? 0,
    headings: report.summary.byCategory.headings ?? 0,
    landmarks: report.summary.byCategory.landmarks ?? 0,
  };

  return {
    toolName: report.tool || APP_NAME,
    version: report.version || APP_VERSION,
    analysisTimestamp: report.analyzedAt,
    inputSource: sanitizeSourceLabel(report.sourceLabel),
    totalFindings: report.summary.total,
    severityCounts: {
      critical: report.summary.bySeverity.critical,
      major: report.summary.bySeverity.major,
      minor: report.summary.bySeverity.minor,
    },
    categoryCounts,
    ruleIdentifiers: RULE_CATALOG.map((r) => r.ruleId),
    findings: report.findings.map((finding) => ({
      id: finding.id,
      ruleId: finding.ruleId,
      category: finding.category,
      severity: finding.severity,
      title: finding.title,
      explanation: finding.explanation,
      sourceLocation: {
        line: finding.line,
        column: finding.column,
        display: finding.lineDisplay,
      },
      minimalElementEvidence: finding.elementSnippet,
      suggestedCorrection: finding.suggestedFix,
      reference: finding.reference,
    })),
    privacyNotice: EXPORT_PRIVACY_NOTICE,
    limitationsDisclaimer: ENGINE_LIMITATIONS_DISCLAIMER,
  };
}
