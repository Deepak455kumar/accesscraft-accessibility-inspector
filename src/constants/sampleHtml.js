export const APP_NAME = 'AccessCraft';
export const APP_SUBTITLE = 'Accessibility Inspector';
export const APP_VERSION = '0.1.0';
export const RELEASE_LABEL = 'AccessCraft v0.1.0 — Accessibility Inspector MVP';

/** 1 MiB strict input ceiling for v0.1.0 */
export const MAX_HTML_BYTES = 1024 * 1024;

export const ALLOWED_EXTENSIONS = ['.html', '.htm'];

/**
 * Fictional synthetic sample HTML demonstrating all five rule categories.
 * Line numbers align deterministically:
 *  - Line 9:  <img> missing alt attribute
 *  - Line 11: <button> missing accessible name
 *  - Line 13: <input> missing accessible label (placeholder alone is insufficient)
 *  - Line 15: <h3> skipping <h2> after <h1>
 *  - Document: No <main> or role="main" landmark
 */
export const SAMPLE_FILENAME = 'sample-storefront.html';

export const SAMPLE_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Northwind Craft Goods — Sample Page</title>
</head>
<body>
  <h1>Our Handcrafted Products</h1>
  <img src="product.jpg">
  <p>Thoughtfully designed everyday goods built to last.</p>
  <button></button>
  <div class="newsletter-form">
    <input type="text" placeholder="Your name">
  </div>
  <h3>Customer Highlights</h3>
  <p>Fast, reliable, and welcoming for every visitor.</p>
</body>
</html>`;

export const CATEGORIES = [
  { id: 'all', label: 'All', shortLabel: 'All' },
  { id: 'images', label: 'Images', shortLabel: 'Images' },
  { id: 'forms', label: 'Forms', shortLabel: 'Forms' },
  { id: 'buttons', label: 'Buttons', shortLabel: 'Buttons' },
  { id: 'headings', label: 'Headings', shortLabel: 'Headings' },
  { id: 'landmarks', label: 'Structure', shortLabel: 'Structure' },
];

export const SEVERITY_META = {
  critical: {
    id: 'critical',
    label: 'Critical',
    order: 1,
    description: 'High-priority barrier likely to block screen reader or assistive technology comprehension.',
  },
  major: {
    id: 'major',
    label: 'Major',
    order: 2,
    description: 'Significant usability or structural accessibility barrier requiring review.',
  },
  minor: {
    id: 'minor',
    label: 'Minor',
    order: 3,
    description: 'Structural best-practice recommendation that improves landmark navigation.',
  },
};
