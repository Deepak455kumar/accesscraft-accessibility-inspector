import { describe, expect, it } from 'vitest';
import { analyzeHtml } from '../../src/engine/analyzer.js';

describe('AccessCraft Accessibility Rule Engine', () => {
  describe('Rule 1 — Image Alternative Text (img-missing-alt)', () => {
    it('flags <img> elements missing an alt attribute as Critical with human-review placeholder', () => {
      const html = `<main>\n  <h1>Gallery</h1>\n  <img src="hero-banner.jpg">\n</main>`;
      const report = analyzeHtml(html);

      const imgFindings = report.findings.filter((f) => f.ruleId === 'img-missing-alt');
      expect(imgFindings).toHaveLength(1);
      expect(imgFindings[0].severity).toBe('critical');
      expect(imgFindings[0].category).toBe('images');
      expect(imgFindings[0].line).toBe(3);
      expect(imgFindings[0].lineDisplay).toBe('Line 3');
      expect(imgFindings[0].suggestedFix).toBe(
        '<img src="hero-banner.jpg" alt="[Describe the image meaningfully]">'
      );
    });

    it('accepts decorative empty alt="" without flagging an error', () => {
      const html = `<main><h1>Article</h1><img src="divider.svg" alt=""></main>`;
      const report = analyzeHtml(html);

      expect(report.findings).toHaveLength(0);
    });

    it('accepts meaningful non-empty alt text', () => {
      const html = `<main><h1>Team</h1><img src="team.jpg" alt="Engineering team at summit"></main>`;
      const report = analyzeHtml(html);

      expect(report.findings).toHaveLength(0);
    });

    it('flags whitespace-only alt attributes for review', () => {
      const html = `<main><h1>Card</h1><img src="card.png" alt="   "></main>`;
      const report = analyzeHtml(html);

      const imgFindings = report.findings.filter((f) => f.ruleId === 'img-missing-alt');
      expect(imgFindings).toHaveLength(1);
      expect(imgFindings[0].title).toMatch(/whitespace/i);
    });
  });

  describe('Rule 2 — Accessible Button Names (button-missing-name)', () => {
    it('flags empty <button> elements lacking an accessible name', () => {
      const html = `<main><h1>Actions</h1>\n<button></button></main>`;
      const report = analyzeHtml(html);

      const btnFindings = report.findings.filter((f) => f.ruleId === 'button-missing-name');
      expect(btnFindings).toHaveLength(1);
      expect(btnFindings[0].severity).toBe('critical');
      expect(btnFindings[0].category).toBe('buttons');
      expect(btnFindings[0].line).toBe(2);
    });

    it('flags icon-only buttons when decorative icon has no accessible name', () => {
      const html = `<main><h1>Toolbar</h1><button><svg aria-hidden="true"><path d="M0 0"/></svg></button></main>`;
      const report = analyzeHtml(html);

      const btnFindings = report.findings.filter((f) => f.ruleId === 'button-missing-name');
      expect(btnFindings).toHaveLength(1);
      expect(btnFindings[0].suggestedFix).toContain('aria-label="[Describe button action]"');
    });

    it('passes buttons with visible text', () => {
      const html = `<main><h1>Form</h1><button type="button">Save Changes</button></main>`;
      const report = analyzeHtml(html);

      expect(report.findings).toHaveLength(0);
    });

    it('passes buttons named via aria-label', () => {
      const html = `<main><h1>Dialog</h1><button aria-label="Close dialog"><svg aria-hidden="true"></svg></button></main>`;
      const report = analyzeHtml(html);

      expect(report.findings).toHaveLength(0);
    });

    it('passes buttons named via aria-labelledby', () => {
      const html = `<main><h1>Export</h1><span id="dl-heading">Download Report</span><button aria-labelledby="dl-heading"><svg></svg></button></main>`;
      const report = analyzeHtml(html);

      expect(report.findings).toHaveLength(0);
    });

    it('passes buttons containing an image with meaningful alt text or SVG <title>', () => {
      const html = `
        <main>
          <h1>Controls</h1>
          <button><img src="print.svg" alt="Print page"></button>
          <button><svg><title>Search catalog</title></svg></button>
        </main>
      `;
      const report = analyzeHtml(html);

      expect(report.findings).toHaveLength(0);
    });
  });

  describe('Rule 3 — Form Control Labels (form-control-missing-label)', () => {
    it('flags unlabeled text inputs even when placeholder text is present', () => {
      const html = `<main><h1>Signup</h1>\n<input type="text" placeholder="Enter email"></main>`;
      const report = analyzeHtml(html);

      const formFindings = report.findings.filter((f) => f.ruleId === 'form-control-missing-label');
      expect(formFindings).toHaveLength(1);
      expect(formFindings[0].severity).toBe('major');
      expect(formFindings[0].category).toBe('forms');
      expect(formFindings[0].line).toBe(2);
      expect(formFindings[0].explanation).toMatch(/placeholder/i);
    });

    it('flags unlabeled <textarea> and <select> controls', () => {
      const html = `<main><h1>Feedback</h1><textarea></textarea><select><option>One</option></select></main>`;
      const report = analyzeHtml(html);

      const formFindings = report.findings.filter((f) => f.ruleId === 'form-control-missing-label');
      expect(formFindings).toHaveLength(2);
    });

    it('passes inputs with explicit <label for="..."> association', () => {
      const html = `<main><h1>Profile</h1><label for="user-email">Email Address</label><input id="user-email" type="email"></main>`;
      const report = analyzeHtml(html);

      expect(report.findings).toHaveLength(0);
    });

    it('passes inputs wrapped inside a non-empty <label>', () => {
      const html = `<main><h1>Preferences</h1><label><input type="checkbox"> Subscribe to updates</label></main>`;
      const report = analyzeHtml(html);

      expect(report.findings).toHaveLength(0);
    });

    it('flags inputs wrapped inside an empty <label> with no descriptive text', () => {
      const html = `<main><h1>Broken</h1><label><input type="text"></label></main>`;
      const report = analyzeHtml(html);

      const formFindings = report.findings.filter((f) => f.ruleId === 'form-control-missing-label');
      expect(formFindings).toHaveLength(1);
    });

    it('does not require <label> for hidden, submit, reset, or button input types', () => {
      const html = `
        <main>
          <h1>Actions</h1>
          <input type="hidden" name="csrf" value="token">
          <input type="submit" value="Send">
          <input type="reset" value="Clear">
          <input type="button" value="Preview">
        </main>
      `;
      const report = analyzeHtml(html);

      expect(report.findings).toHaveLength(0);
    });
  });

  describe('Rule 4 — Heading Hierarchy (heading-order-skipped)', () => {
    it('detects skipped heading levels (h1 followed by h3) as Major structural guidance', () => {
      const html = `<main>\n  <h1>Overview</h1>\n  <h3>Skipped Subheading</h3>\n</main>`;
      const report = analyzeHtml(html);

      const headingFindings = report.findings.filter((f) => f.ruleId === 'heading-order-skipped');
      expect(headingFindings).toHaveLength(1);
      expect(headingFindings[0].severity).toBe('major');
      expect(headingFindings[0].category).toBe('headings');
      expect(headingFindings[0].line).toBe(3);
      expect(headingFindings[0].explanation).toMatch(/do not automatically fail WCAG/i);
      expect(headingFindings[0].suggestedFix).toBe('<h2>Skipped Subheading</h2>');
    });

    it('allows valid sequential heading progressions including returning to higher section levels', () => {
      const html = `
        <main>
          <h1>Documentation</h1>
          <h2>Getting Started</h2>
          <h3>Installation</h3>
          <h2>Configuration</h2>
          <h3>Advanced Options</h3>
        </main>
      `;
      const report = analyzeHtml(html);

      expect(report.findings).toHaveLength(0);
    });
  });

  describe('Rule 5 — Main Landmark (landmark-missing-main)', () => {
    it('flags documents missing <main> or role="main" as Minor with Line unavailable', () => {
      const html = `<div><h1>Standalone Page</h1><p>Welcome</p></div>`;
      const report = analyzeHtml(html);

      const landmarkFindings = report.findings.filter((f) => f.ruleId === 'landmark-missing-main');
      expect(landmarkFindings).toHaveLength(1);
      expect(landmarkFindings[0].severity).toBe('minor');
      expect(landmarkFindings[0].category).toBe('landmarks');
      expect(landmarkFindings[0].line).toBeNull();
      expect(landmarkFindings[0].lineDisplay).toBe('Line unavailable');
    });

    it('passes when <main> is present', () => {
      const html = `<main><h1>Dashboard</h1></main>`;
      const report = analyzeHtml(html);

      expect(report.findings).toHaveLength(0);
    });

    it('passes when role="main" is present', () => {
      const html = `<div role="main"><h1>Legacy Wrapper</h1></div>`;
      const report = analyzeHtml(html);

      expect(report.findings).toHaveLength(0);
    });
  });
});
