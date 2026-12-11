import { describe, expect, it } from 'vitest';
import {
  analyzeHtml,
  buildJsonReportPayload,
  buildSafeExportFilename,
  filterFindingsByCategory,
} from '../../src/engine/analyzer.js';
import { SAMPLE_FILENAME, SAMPLE_HTML } from '../../src/constants/sampleHtml.js';

describe('Analyzer Summary, Filtering, Resilience, and JSON Report Export', () => {
  it('dynamically analyzes SAMPLE_HTML into 5 findings with accurate severity and category counts', () => {
    const report = analyzeHtml(SAMPLE_HTML, { sourceLabel: SAMPLE_FILENAME });

    expect(report.isEmpty).toBe(false);
    expect(report.summary.total).toBe(5);
    expect(report.summary.bySeverity).toEqual({
      critical: 2,
      major: 2,
      minor: 1,
    });
    expect(report.summary.byCategory).toEqual({
      all: 5,
      images: 1,
      forms: 1,
      buttons: 1,
      headings: 1,
      landmarks: 1,
    });

    const linesByRule = Object.fromEntries(report.findings.map((f) => [f.ruleId, f.lineDisplay]));
    expect(linesByRule).toEqual({
      'img-missing-alt': 'Line 9',
      'button-missing-name': 'Line 11',
      'form-control-missing-label': 'Line 13',
      'heading-order-skipped': 'Line 15',
      'landmark-missing-main': 'Line unavailable',
    });
  });

  it('handles empty and whitespace-only HTML safely without false findings', () => {
    const emptyReport = analyzeHtml('');
    expect(emptyReport.isEmpty).toBe(true);
    expect(emptyReport.summary.total).toBe(0);
    expect(emptyReport.findings).toEqual([]);

    const whitespaceReport = analyzeHtml('   \n\t  ');
    expect(whitespaceReport.isEmpty).toBe(true);
    expect(whitespaceReport.summary.total).toBe(0);
  });

  it('handles malformed and deeply nested HTML without throwing or overflowing the call stack', () => {
    const malformed = `<div><p>Unclosed tags<img src="broken.jpg"><button><span></div><h3>Jump`;
    const report = analyzeHtml(malformed);

    expect(report.summary.total).toBeGreaterThanOrEqual(3);
    expect(report.findings.some((f) => f.ruleId === 'img-missing-alt')).toBe(true);
    expect(report.findings.some((f) => f.ruleId === 'button-missing-name')).toBe(true);

    // 550 nested <div> tags to exercise iterative bounded AST traversal
    const deepOpen = '<div>'.repeat(550);
    const deepClose = '</div>'.repeat(550);
    const deepReport = analyzeHtml(`<main>${deepOpen}<p>Deep node</p>${deepClose}</main>`);
    expect(deepReport.isEmpty).toBe(false);
    expect(deepReport.securityStats.truncatedByLimit).toBe(true);
  });

  it('filters findings by category without mutating the underlying report', () => {
    const report = analyzeHtml(SAMPLE_HTML);
    const originalLength = report.findings.length;

    const imagesOnly = filterFindingsByCategory(report.findings, 'images');
    const formsOnly = filterFindingsByCategory(report.findings, 'forms');
    const buttonsOnly = filterFindingsByCategory(report.findings, 'buttons');
    const headingsOnly = filterFindingsByCategory(report.findings, 'headings');
    const landmarksOnly = filterFindingsByCategory(report.findings, 'landmarks');
    const allItems = filterFindingsByCategory(report.findings, 'all');

    expect(imagesOnly).toHaveLength(1);
    expect(formsOnly).toHaveLength(1);
    expect(buttonsOnly).toHaveLength(1);
    expect(headingsOnly).toHaveLength(1);
    expect(landmarksOnly).toHaveLength(1);
    expect(allItems).toHaveLength(5);
    expect(report.findings).toHaveLength(originalLength);
  });

  it('generates privacy-preserving JSON exports omitting raw HTML source', () => {
    const secretMarker = 'CONFIDENTIAL_PARAGRAPH_DO_NOT_EXPORT_99412';
    const html = `<main><h1>Portal</h1><p>${secretMarker}</p><img src="chart.png?api_key=TOP_SECRET_KEY"></main>`;
    const report = analyzeHtml(html, { sourceLabel: '../unsafe/path/My Report!!.html' });

    const payload = buildJsonReportPayload(report);
    const serialized = JSON.stringify(payload);

    expect(payload.toolName).toBe('AccessCraft');
    expect(payload.version).toBe('0.1.0');
    expect(payload.inputSource).toBe('My Report!!.html');
    expect(payload.totalFindings).toBe(1);
    expect(payload.severityCounts).toEqual({ critical: 1, major: 0, minor: 0 });
    expect(payload.ruleIdentifiers).toHaveLength(5);
    expect(payload.limitationsDisclaimer).toMatch(/not a WCAG conformance certification/i);
    expect(payload.privacyNotice).toMatch(/omitted by default/i);

    // Ensure full HTML and secret query parameters are excluded
    expect(serialized).not.toContain(secretMarker);
    expect(serialized).not.toContain('TOP_SECRET_KEY');

    const filename = buildSafeExportFilename(report.sourceLabel, '2026-12-11T10:20:30.000Z');
    expect(filename).toBe('accesscraft-report-my-report-2026-12-11.json');
  });

  it('completes analysis of a ~200 KiB synthetic document quickly', () => {
    const row = `<section><h2>Item</h2><p> Accessible paragraph block with clean markup. </p><img src="ok.png" alt="Valid item"></section>\n`;
    const bigHtml = `<!DOCTYPE html><html><body><main><h1>Catalog</h1>${row.repeat(1200)}</main></body></html>`;

    const report = analyzeHtml(bigHtml, { sourceLabel: 'stress-200kb.html' });
    expect(report.byteLength).toBeGreaterThan(140000);
    expect(report.summary.total).toBe(0);
    expect(report.durationMs).toBeLessThan(1500);
  });
});
