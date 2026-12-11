import { Buffer } from 'node:buffer';
import fs from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test.describe('AccessCraft v0.1.0 — End-to-End Browser Verification', () => {
  test('1–4. Startup empty state, Light & Dark mode switching, dark editor preservation, and theme persistence', async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
    await page.goto('/');

    // Verify startup branding, privacy pill, welcome empty state, and default light theme
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(page.getByRole('heading', { name: 'Accessibility Inspector' })).toBeVisible();
    await expect(page.getByText('Local Mode')).toBeVisible();
    await expect(page.getByTestId('empty-state-welcome')).toBeVisible();
    await expect(page.getByTestId('count-total')).toHaveText('0');

    // Verify dark code editor remains dark in Light Mode
    const editorCard = page.locator('.dark-editor-card');
    const lightModeEditorBg = await editorCard.evaluate(
      (el) => window.getComputedStyle(el).backgroundColor
    );
    expect(lightModeEditorBg).toBe('rgb(14, 19, 40)');
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(246, 243, 254)');

    // Switch to Dark Mode
    const themeBtn = page.getByTestId('theme-toggle-btn');
    await expect(themeBtn).toHaveAttribute('aria-label', /Switch to dark theme/i);
    await themeBtn.click();

    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(themeBtn).toHaveAttribute('aria-label', /Switch to light theme/i);
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(11, 14, 34)');

    // Dark editor stays dark in Dark Mode
    const darkModeEditorBg = await editorCard.evaluate(
      (el) => window.getComputedStyle(el).backgroundColor
    );
    expect(darkModeEditorBg).toBe('rgb(14, 19, 40)');

    // Reload and verify theme persistence (and confirm no HTML is persisted)
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    const storageKeys = await page.evaluate(() => Object.keys(window.localStorage));
    expect(storageKeys).toEqual(['accesscraft-theme']);
  });

  test('5, 9–12. Load Sample, dynamic severity counts, category filtering, copy fix, and JSON export', async ({
    page,
    context,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/');

    await page.getByTestId('load-sample-btn').click();

    // Verify dynamic counts from rule engine (5 total: 2 critical, 2 major, 1 minor)
    await expect(page.getByTestId('count-total')).toHaveText('5');
    await expect(page.getByTestId('count-critical')).toHaveText('2');
    await expect(page.getByTestId('count-major')).toHaveText('2');
    await expect(page.getByTestId('count-minor')).toHaveText('1');
    await expect(page.getByTestId('finding-card')).toHaveCount(5);

    // Verify category filtering across all 5 rule categories
    for (const cat of ['images', 'forms', 'buttons', 'headings', 'landmarks']) {
      await page.getByTestId(`filter-${cat}`).click();
      await expect(page.getByTestId('finding-card')).toHaveCount(1);
      // Underlying total counter must remain unchanged
      await expect(page.getByTestId('count-total')).toHaveText('5');
    }

    await page.getByTestId('filter-all').click();
    await expect(page.getByTestId('finding-card')).toHaveCount(5);

    // Test Copy Suggested Fix on first finding card
    const firstCopyBtn = page
      .getByRole('button', { name: /Copy suggested fix for Image missing alt text/i })
      .first();
    await firstCopyBtn.click();
    await expect(
      page.getByRole('button', { name: /Copied suggested fix for Image missing alt text/i })
    ).toBeVisible();

    const clipboardText = await page.evaluate(() => navigator.clipboard.readText());
    expect(clipboardText).toContain('alt="[Describe the image meaningfully]"');

    // Test JSON Report Export
    const downloadPromise = page.waitForEvent('download');
    await page.getByTestId('export-json-btn').click();
    const download = await downloadPromise;

    expect(download.suggestedFilename()).toMatch(/^accesscraft-report-sample-storefront-.*\.json$/);
    const downloadPath = await download.path();
    const rawJson = await fs.readFile(downloadPath, 'utf-8');
    const parsedReport = JSON.parse(rawJson);

    expect(parsedReport.toolName).toBe('AccessCraft');
    expect(parsedReport.version).toBe('0.1.0');
    expect(parsedReport.totalFindings).toBe(5);
    expect(parsedReport.severityCounts).toEqual({ critical: 2, major: 2, minor: 1 });
    expect(parsedReport.findings).toHaveLength(5);
    expect(parsedReport.limitationsDisclaimer).toContain('not a WCAG conformance certification');
    // Confirm full sample HTML source is not dumped into the report
    expect(rawJson).not.toContain('<!DOCTYPE html>');
  });

  test('6 & 8. Paste custom HTML, run analysis, verify category empty state, and confirm sample replace prompt', async ({
    page,
  }) => {
    await page.goto('/');

    const editorTextbox = page.getByRole('textbox', { name: /HTML source code editor/i });
    await editorTextbox.click();
    await editorTextbox.fill(
      '<main>\n  <h1>Checkout</h1>\n  <img src="shoe.png">\n  <button>Pay Now</button>\n</main>'
    );

    await page.getByTestId('analyze-btn').click();

    await expect(page.getByTestId('count-total')).toHaveText('1');
    await expect(page.getByTestId('count-critical')).toHaveText('1');
    await expect(page.getByTestId('count-major')).toHaveText('0');
    await expect(page.getByTestId('count-minor')).toHaveText('0');
    await expect(page.getByTestId('finding-line-badge').first()).toHaveText('Line 3');

    // Category with 0 findings shows category-specific empty state
    await page.getByTestId('filter-headings').click();
    await expect(page.getByTestId('empty-state-category')).toBeVisible();

    // Clicking Load Sample while custom HTML is in the editor opens replace confirmation
    await page.getByTestId('load-sample-btn').click();
    const dialog = page.getByRole('alertdialog');
    await expect(dialog).toBeVisible();
    await page.getByRole('button', { name: 'Replace with Sample' }).click();
    await expect(page.getByTestId('count-total')).toHaveText('5');
  });

  test('7 & 15. Upload valid .html file and handle invalid / empty / oversized inputs gracefully', async ({
    page,
  }) => {
    await page.goto('/');

    // Empty input analyze -> shows helpful validation alert
    await page.getByTestId('analyze-btn').click();
    await expect(page.getByTestId('error-alert')).toContainText(/non-empty HTML/i);

    // Switch to Upload .html tab
    await page.getByTestId('tab-upload').click();
    const fileInput = page.getByTestId('html-file-input');

    // Unsupported file type rejected
    await fileInput.setInputFiles({
      name: 'notes.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('hello world', 'utf-8'),
    });
    await expect(page.getByTestId('error-alert')).toContainText(/Unsupported file format/i);

    // Oversized > 1 MiB file rejected
    await fileInput.setInputFiles({
      name: 'oversized.html',
      mimeType: 'text/html',
      buffer: Buffer.alloc(1024 * 1024 + 512, 'a'),
    });
    await expect(page.getByTestId('error-alert')).toContainText(/exceeds the 1\.00 MiB/i);

    // Valid .html file accepted and analyzed
    const validUploadHtml = `<!DOCTYPE html><html><body><h1>Uploaded Page</h1><input type="email" placeholder="Email"></body></html>`;
    await fileInput.setInputFiles({
      name: 'contact-form.html',
      mimeType: 'text/html',
      buffer: Buffer.from(validUploadHtml, 'utf-8'),
    });

    await expect(page.getByTestId('source-indicator')).toContainText('contact-form.html');
    await page.getByTestId('analyze-btn').click();

    // Expect 2 findings: unlabeled email input (Major) + missing main landmark (Minor)
    await expect(page.getByTestId('count-total')).toHaveText('2');
    await expect(page.getByTestId('count-major')).toHaveText('1');
    await expect(page.getByTestId('count-minor')).toHaveText('1');
  });

  test('Security E2E: Analyzing hostile HTML in real Chromium executes zero JS and makes zero external network requests', async ({
    page,
  }) => {
    const externalRequests = [];
    const dialogsTriggered = [];

    page.on('request', (req) => {
      const url = req.url();
      if (!url.startsWith('http://127.0.0.1:4173') && !url.startsWith('data:') && !url.startsWith('blob:')) {
        externalRequests.push(url);
      }
    });

    page.on('dialog', (dialog) => {
      dialogsTriggered.push(dialog.message());
      dialog.dismiss();
    });

    await page.goto('/');

    const hostilePayload = `
      <!DOCTYPE html>
      <html>
        <head>
          <base href="https://untrusted-external.example/">
          <link rel="stylesheet" href="https://untrusted-external.example/leak.css">
          <script>window.__browser_xss_executed = true; alert('XSS');</script>
        </head>
        <body onload="window.__browser_xss_executed = true">
          <h1>Security Check</h1>
          <img src="https://untrusted-external.example/pixel.png" onerror="window.__browser_xss_executed = true">
          <iframe src="https://untrusted-external.example/embed.html"></iframe>
          <button onclick="window.__browser_xss_executed = true"></button>
          <a href="javascript:window.__browser_xss_executed=true">Script URL</a>
          <p>&#x3C;script&#x3E;window.__browser_xss_executed=true&#x3C;/script&#x3E;</p>
        </body>
      </html>
    `;

    await page.getByTestId('tab-upload').click();
    await page.getByTestId('html-file-input').setInputFiles({
      name: 'hostile-test.html',
      mimeType: 'text/html',
      buffer: Buffer.from(hostilePayload, 'utf-8'),
    });

    await page.getByTestId('analyze-btn').click();
    await expect(page.getByTestId('count-total')).toHaveText('3');

    const xssFlag = await page.evaluate(() => window.__browser_xss_executed);
    expect(xssFlag).toBeUndefined();
    expect(dialogsTriggered).toEqual([]);
    expect(externalRequests).toEqual([]);
  });

  test('14. Keyboard navigation: no editor Tab trap, accessible Settings modal, and Escape dismissal', async ({
    page,
  }) => {
    await page.goto('/');

    // Focus editor, then press Tab and confirm focus escapes cleanly to Analyze button (no Tab trap)
    const editorTextbox = page.getByRole('textbox', { name: /HTML source code editor/i });
    await editorTextbox.focus();
    await page.keyboard.press('Tab');
    await expect(page.getByTestId('analyze-btn')).toBeFocused();

    // Open Settings via keyboard and close with Escape
    const settingsBtn = page.getByTestId('settings-btn');
    await settingsBtn.focus();
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog', { name: /Workspace Settings/i });
    await expect(dialog).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });

  test('13. Responsive layout verification across all 7 required desktop, tablet, and mobile viewports', async ({
    page,
  }) => {
    const viewports = [
      { width: 1920, height: 1080, expectTwoColumns: true },
      { width: 1600, height: 900, expectTwoColumns: true },
      { width: 1366, height: 768, expectTwoColumns: true },
      { width: 1024, height: 768, expectTwoColumns: true },
      { width: 768, height: 1024, expectTwoColumns: false },
      { width: 390, height: 844, expectTwoColumns: false },
      { width: 320, height: 700, expectTwoColumns: false },
    ];

    await page.goto('/');
    await page.getByTestId('load-sample-btn').click();
    await expect(page.getByTestId('finding-card')).toHaveCount(5);

    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });

      const overflowMetrics = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      expect(
        overflowMetrics.scrollWidth,
        `Horizontal overflow detected at ${vp.width}x${vp.height}`
      ).toBeLessThanOrEqual(overflowMetrics.innerWidth);

      const leftBox = await page.locator('.workspace-panel').boundingBox();
      const rightBox = await page.locator('.results-panel').boundingBox();
      expect(leftBox).not.toBeNull();
      expect(rightBox).not.toBeNull();

      if (vp.expectTwoColumns) {
        expect(rightBox.x).toBeGreaterThan(leftBox.x + 200);
      } else {
        expect(rightBox.y).toBeGreaterThan(leftBox.y + 150);
      }

      await expect(page.getByTestId('analyze-btn')).toBeVisible();
      await expect(page.getByTestId('theme-toggle-btn')).toBeVisible();
    }
  });
});
