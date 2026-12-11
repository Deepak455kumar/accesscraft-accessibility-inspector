import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  APP_NAME,
  APP_SUBTITLE,
  CATEGORIES,
  SAMPLE_FILENAME,
  SAMPLE_HTML,
} from './constants/sampleHtml.js';
import {
  analyzeHtml,
  buildJsonReportPayload,
  buildSafeExportFilename,
  ENGINE_LIMITATIONS_DISCLAIMER,
  EXPORT_PRIVACY_NOTICE,
  filterFindingsByCategory,
} from './engine/analyzer.js';
import { HtmlInputError, getUtf8ByteLength } from './engine/safeHtmlParser.js';
import { FileValidationError, readAndValidateHtmlFile } from './utils/fileValidator.js';
import { useTheme } from './hooks/useTheme.js';
import {
  AccessCraftLogo,
  BookOpenIcon,
  CategoryIcon,
  ClipboardCheckIcon,
  CodeTagsIcon,
  CriticalTriangleIcon,
  DocumentSampleIcon,
  DownloadIcon,
  ExternalLinkIcon,
  GreenCheckBadgeIcon,
  LaptopPrivacyIcon,
  MajorAlertIcon,
  MinorInfoIcon,
  MoonIcon,
  PlayIcon,
  QuickGuideIllustration,
  SettingsGearIcon,
  ShieldCheckIcon,
  SunIcon,
  TrashIcon,
  UploadIcon,
} from './components/Icons.jsx';
import { HtmlCodeEditor } from './components/HtmlCodeEditor.jsx';
import { FindingCard } from './components/FindingCard.jsx';
import { SettingsModal } from './components/SettingsModal.jsx';
import { ConfirmReplaceDialog } from './components/ConfirmReplaceDialog.jsx';

const QUICK_GUIDE_TIPS = [
  'Add meaningful alt text for images.',
  'Use descriptive button labels.',
  'Label all form controls.',
  'Keep a logical heading order (h1 → h2 → h3).',
  'Use semantic HTML (main, nav, section, etc.).',
];

export default function App() {
  const { theme, hasExplicitPreference, toggleTheme, resetThemeToSystem } = useTheme();

  const [activeInputTab, setActiveInputTab] = useState('paste'); // 'paste' | 'upload'
  const [htmlInput, setHtmlInput] = useState('');
  const [sourceLabel, setSourceLabel] = useState('Pasted HTML');
  const [uploadedFileMeta, setUploadedFileMeta] = useState(null);

  const [report, setReport] = useState(null);
  const [activeCategory, setActiveCategory] = useState('all');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [liveAnnouncement, setLiveAnnouncement] = useState('');
  const [showDisclaimerDetail, setShowDisclaimerDetail] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isConfirmSampleOpen, setIsConfirmSampleOpen] = useState(false);
  const [settings, setSettings] = useState({
    showLineNumbers: true,
    fontSizePx: 13,
    confirmSampleReplace: true,
  });

  const fileInputRef = useRef(null);

  const announce = useCallback((message) => {
    setLiveAnnouncement('');
    window.requestAnimationFrame(() => {
      setLiveAnnouncement(message);
    });
  }, []);

  const executeAnalysis = useCallback(
    (markup, labelToUse) => {
      setErrorMessage('');

      if (typeof markup !== 'string' || markup.trim().length === 0) {
        setReport(null);
        const msg = 'Enter, paste, or upload non-empty HTML markup before analyzing.';
        setErrorMessage(msg);
        announce(msg);
        return;
      }

      setIsAnalyzing(true);
      try {
        const nextReport = analyzeHtml(markup, { sourceLabel: labelToUse });
        setReport(nextReport);
        const { total, bySeverity } = nextReport.summary;
        announce(
          `Analysis complete for ${nextReport.sourceLabel}: ${total} ${
            total === 1 ? 'issue' : 'issues'
          } found (${bySeverity.critical} critical, ${bySeverity.major} major, ${
            bySeverity.minor
          } minor).`
        );
      } catch (err) {
        setReport(null);
        const friendly =
          err instanceof HtmlInputError
            ? err.message
            : 'Unable to parse the provided HTML safely. Please check input size and format.';
        setErrorMessage(friendly);
        announce(friendly);
      } finally {
        setIsAnalyzing(false);
      }
    },
    [announce]
  );

  const applySampleHtml = useCallback(() => {
    setIsConfirmSampleOpen(false);
    setErrorMessage('');
    setUploadedFileMeta(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setHtmlInput(SAMPLE_HTML);
    setSourceLabel(SAMPLE_FILENAME);
    setActiveCategory('all');
    executeAnalysis(SAMPLE_HTML, SAMPLE_FILENAME);
  }, [executeAnalysis]);

  const handleLoadSampleClick = () => {
    const hasUnsavedCustomHtml =
      htmlInput.trim().length > 0 && htmlInput !== SAMPLE_HTML && settings.confirmSampleReplace;
    if (hasUnsavedCustomHtml) {
      setIsConfirmSampleOpen(true);
      return;
    }
    applySampleHtml();
  };

  const handleEditorChange = useCallback(
    (nextValue) => {
      setHtmlInput(nextValue);
      if (errorMessage) {
        setErrorMessage('');
      }
      if (!uploadedFileMeta && sourceLabel === SAMPLE_FILENAME && nextValue !== SAMPLE_HTML) {
        setSourceLabel('Pasted HTML');
      }
    },
    [errorMessage, sourceLabel, uploadedFileMeta]
  );

  const handleClearWorkspace = () => {
    setHtmlInput('');
    setSourceLabel('Pasted HTML');
    setUploadedFileMeta(null);
    setReport(null);
    setActiveCategory('all');
    setErrorMessage('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    announce('Cleared HTML workspace and analysis results.');
  };

  const processSelectedFile = async (file) => {
    if (!file) return;
    setErrorMessage('');
    try {
      const validated = await readAndValidateHtmlFile(file);
      setHtmlInput(validated.content);
      setSourceLabel(validated.filename);
      setUploadedFileMeta({
        filename: validated.filename,
        byteLength: validated.byteLength,
      });
      setActiveCategory('all');
      announce(
        `Loaded ${validated.filename} (${(validated.byteLength / 1024).toFixed(
          1
        )} KiB). Click Analyze for Accessibility to inspect.`
      );
    } catch (err) {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      const friendly =
        err instanceof FileValidationError
          ? err.message
          : 'Could not read the selected file safely.';
      setErrorMessage(friendly);
      announce(friendly);
    }
  };

  const handleFileInputChange = async (event) => {
    const file = event.target.files && event.target.files[0];
    await processSelectedFile(file);
  };

  const handleDrop = async (event) => {
    event.preventDefault();
    setIsDragOver(false);
    const file = event.dataTransfer?.files && event.dataTransfer.files[0];
    if (file) {
      await processSelectedFile(file);
    }
  };

  const handleThemeSwitch = () => {
    const nextLabel = theme === 'light' ? 'Dark Mode' : 'Light Mode';
    toggleTheme();
    announce(`Switched theme to ${nextLabel}.`);
  };

  const handleExportJson = () => {
    if (!report) return;
    const payload = buildJsonReportPayload(report);
    const jsonString = JSON.stringify(payload, null, 2);
    const filename = buildSafeExportFilename(report.sourceLabel, report.analyzedAt);

    const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    window.setTimeout(() => URL.revokeObjectURL(url), 250);

    announce(`Exported accessibility report as ${filename}.`);
  };

  const filteredFindings = useMemo(() => {
    if (!report) return [];
    return filterFindingsByCategory(report.findings, activeCategory);
  }, [report, activeCategory]);

  const inputByteSize = useMemo(() => getUtf8ByteLength(htmlInput), [htmlInput]);

  const summaryCounts = report
    ? report.summary
    : {
        total: 0,
        bySeverity: { critical: 0, major: 0, minor: 0 },
        byCategory: { all: 0, images: 0, forms: 0, buttons: 0, headings: 0, landmarks: 0 },
      };

  const activeCategoryObj =
    CATEGORIES.find((cat) => cat.id === activeCategory) || CATEGORIES[0];

  return (
    <div className="app-shell">
      <a href="#main-workspace" className="skip-link">
        Skip to main workspace
      </a>

      {/* Polite Screen-Reader Live Region */}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>

      {/* Top Application Header */}
      <header className="app-header">
        <div className="app-header__inner">
          <div className="header-brand-cluster">
            <div className="brand-identity">
              <AccessCraftLogo />
              <div className="brand-wordmark-group">
                <span className="brand-wordmark">{APP_NAME}</span>
                <span className="brand-subwordmark">{APP_SUBTITLE}</span>
              </div>
            </div>

            <span className="header-divider" aria-hidden="true" />

            <div className="header-title-stack">
              <h1 className="header-main-title">Accessibility Inspector</h1>
              <p className="header-subtitle">Web Accessibility &amp; UI Quality Inspector</p>
            </div>
          </div>

          <div className="header-actions-cluster">
            <div
              className="privacy-pill"
              title="All HTML parsing and rule checks run locally inside your browser. Zero server uploads and zero HTML persistence."
            >
              <LaptopPrivacyIcon />
              <span>
                <strong>Local Mode</strong>{' '}
                <span className="privacy-pill__sub">(Your Code Stays Private)</span>
              </span>
            </div>

            <span className="header-divider header-divider--actions" aria-hidden="true" />

            <button
              type="button"
              className="load-sample-btn"
              data-testid="load-sample-btn"
              onClick={handleLoadSampleClick}
            >
              <DocumentSampleIcon />
              <span>Load Sample</span>
            </button>

            <button
              type="button"
              className="icon-circle-btn icon-circle-btn--theme"
              data-testid="theme-toggle-btn"
              onClick={handleThemeSwitch}
              aria-label={
                theme === 'light'
                  ? 'Switch to dark theme (currently light theme)'
                  : 'Switch to light theme (currently dark theme)'
              }
              title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
            >
              {theme === 'light' ? <MoonIcon /> : <SunIcon />}
            </button>

            <button
              type="button"
              className="icon-circle-btn icon-circle-btn--settings"
              data-testid="settings-btn"
              onClick={() => setIsSettingsOpen(true)}
              aria-label="Open workspace settings"
              aria-haspopup="dialog"
              aria-expanded={isSettingsOpen}
              title="Workspace Settings"
            >
              <SettingsGearIcon />
            </button>
          </div>
        </div>
      </header>

      {/* Main Two-Column Workspace */}
      <main id="main-workspace" className="app-main">
        <div className="workspace-grid">
          {/* LEFT PANEL — HTML WORKSPACE */}
          <section
            className="panel-card workspace-panel"
            aria-labelledby="html-workspace-heading"
          >
            <h2 id="html-workspace-heading" className="sr-only">
              HTML Input Workspace
            </h2>

            {/* Mode Switcher Tabs */}
            <div className="input-mode-tabs" role="tablist" aria-label="HTML input method">
              <button
                type="button"
                role="tab"
                id="tab-btn-paste"
                aria-selected={activeInputTab === 'paste'}
                aria-controls="workspace-editor-region"
                data-testid="tab-paste"
                className={`mode-tab-btn ${activeInputTab === 'paste' ? 'mode-tab-btn--active' : ''}`}
                onClick={() => setActiveInputTab('paste')}
              >
                <CodeTagsIcon />
                <span>Paste HTML</span>
              </button>

              <button
                type="button"
                role="tab"
                id="tab-btn-upload"
                aria-selected={activeInputTab === 'upload'}
                aria-controls="workspace-editor-region"
                data-testid="tab-upload"
                className={`mode-tab-btn ${activeInputTab === 'upload' ? 'mode-tab-btn--active' : ''}`}
                onClick={() => setActiveInputTab('upload')}
              >
                <UploadIcon />
                <span>Upload .html</span>
              </button>
            </div>

            {/* File Upload Picker Drawer when Upload .html tab is active */}
            {activeInputTab === 'upload' && (
              <div
                className={`upload-dropzone ${isDragOver ? 'upload-dropzone--drag' : ''}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragOver(true);
                }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={handleDrop}
              >
                <input
                  ref={fileInputRef}
                  id="html-file-input"
                  data-testid="html-file-input"
                  type="file"
                  accept=".html,.htm,text/html"
                  className="sr-only"
                  onChange={handleFileInputChange}
                />
                <div className="upload-dropzone__content">
                  <div className="upload-dropzone__info">
                    <span className="upload-dropzone__title">
                      {uploadedFileMeta
                        ? `Loaded: ${uploadedFileMeta.filename} (${(
                            uploadedFileMeta.byteLength / 1024
                          ).toFixed(1)} KiB)`
                        : 'Select or drop a local .html / .htm file'}
                    </span>
                    <span className="upload-dropzone__hint">
                      UTF-8 decoded · Max 1.00 MiB · Never uploaded to any server
                    </span>
                  </div>
                  <label htmlFor="html-file-input" className="upload-pick-label">
                    <UploadIcon />
                    <span>Choose File</span>
                  </label>
                </div>
              </div>
            )}

            {/* Validation / Size Error Alert */}
            {errorMessage && (
              <div className="error-banner" role="alert" data-testid="error-alert">
                <span className="error-banner__text">{errorMessage}</span>
                <button
                  type="button"
                  className="error-banner__close"
                  onClick={() => setErrorMessage('')}
                  aria-label="Dismiss error message"
                >
                  ✕
                </button>
              </div>
            )}

            {/* Dark Code Editor Frame */}
            <div
              id="workspace-editor-region"
              className="dark-editor-card"
              role="tabpanel"
              aria-labelledby={activeInputTab === 'paste' ? 'tab-btn-paste' : 'tab-btn-upload'}
            >
              <div className="dark-editor-topbar">
                <div className="dark-editor-source" data-testid="source-indicator">
                  <span className="dark-editor-file-badge" aria-hidden="true">
                    <DocumentSampleIcon />
                  </span>
                  <span className="dark-editor-filename">{sourceLabel}</span>
                  <span className="dark-editor-status">
                    {isAnalyzing
                      ? '(Analyzing...)'
                      : htmlInput.length > 0
                      ? `(${(inputByteSize / 1024).toFixed(1)} KiB)`
                      : '(Empty)'}
                  </span>
                </div>

                <button
                  type="button"
                  className="editor-clear-btn"
                  data-testid="clear-editor-btn"
                  onClick={handleClearWorkspace}
                  disabled={htmlInput.length === 0 && !report && !errorMessage}
                  aria-label="Clear HTML editor and findings"
                >
                  <TrashIcon />
                  <span>Clear</span>
                </button>
              </div>

              <div className="dark-editor-body">
                <HtmlCodeEditor
                  value={htmlInput}
                  onChange={handleEditorChange}
                  showLineNumbers={settings.showLineNumbers}
                  fontSizePx={settings.fontSizePx}
                />
              </div>
            </div>

            {/* Primary CTA Button */}
            <button
              type="button"
              className="analyze-cta-btn"
              data-testid="analyze-btn"
              onClick={() => executeAnalysis(htmlInput, sourceLabel)}
              disabled={isAnalyzing}
            >
              <PlayIcon />
              <span>{isAnalyzing ? 'Analyzing Markup...' : 'Analyze for Accessibility'}</span>
            </button>
          </section>

          {/* RIGHT PANEL — ANALYSIS RESULTS */}
          <section
            className="panel-card results-panel"
            aria-labelledby="analysis-results-heading"
          >
            <h2 id="analysis-results-heading" className="sr-only">
              Accessibility Analysis Results
            </h2>

            {/* Top Summary Metrics Strip */}
            <div className="summary-strip">
              <div className="issues-total-block">
                <ClipboardCheckIcon />
                <div className="issues-total-text">
                  <span className="issues-total-label">Issues Found</span>
                  <strong className="issues-total-number" data-testid="count-total">
                    {summaryCounts.total}
                  </strong>
                </div>
              </div>

              <div className="severity-counters-group" role="group" aria-label="Findings by severity">
                <div className="severity-stat-box severity-stat-box--critical">
                  <div className="severity-stat-box__top">
                    <span className="severity-stat-icon severity-stat-icon--critical">
                      <CriticalTriangleIcon size={15} />
                    </span>
                    <span className="severity-stat-label">Critical</span>
                  </div>
                  <strong className="severity-stat-value" data-testid="count-critical">
                    {summaryCounts.bySeverity.critical}
                  </strong>
                </div>

                <div className="severity-stat-box severity-stat-box--major">
                  <div className="severity-stat-box__top">
                    <span className="severity-stat-icon severity-stat-icon--major">
                      <MajorAlertIcon size={15} />
                    </span>
                    <span className="severity-stat-label">Major</span>
                  </div>
                  <strong className="severity-stat-value" data-testid="count-major">
                    {summaryCounts.bySeverity.major}
                  </strong>
                </div>

                <div className="severity-stat-box severity-stat-box--minor">
                  <div className="severity-stat-box__top">
                    <span className="severity-stat-icon severity-stat-icon--minor">
                      <MinorInfoIcon size={15} />
                    </span>
                    <span className="severity-stat-label">Minor</span>
                  </div>
                  <strong className="severity-stat-value" data-testid="count-minor">
                    {summaryCounts.bySeverity.minor}
                  </strong>
                </div>
              </div>

              <div className="disclaimer-box">
                <ShieldCheckIcon />
                <div className="disclaimer-box__text">
                  <span>Rule-based checks •</span>
                  <strong>Not a WCAG certification</strong>
                </div>
                <button
                  type="button"
                  className="disclaimer-info-btn"
                  onClick={() => setShowDisclaimerDetail((prev) => !prev)}
                  aria-expanded={showDisclaimerDetail}
                  aria-label="About rule-based inspection scope and limitations"
                  title="Inspection scope and limitations"
                >
                  i
                </button>
              </div>
            </div>

            {showDisclaimerDetail && (
              <div className="disclaimer-expanded-note" role="note">
                <p>{ENGINE_LIMITATIONS_DISCLAIMER}</p>
              </div>
            )}

            {/* Category Filters & Export JSON Row */}
            <div className="filters-toolbar">
              <div
                className="category-filter-pills"
                role="group"
                aria-label="Filter findings by category"
              >
                {CATEGORIES.map((cat) => {
                  const count = summaryCounts.byCategory[cat.id] ?? 0;
                  const isActive = activeCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      data-testid={`filter-${cat.id}`}
                      aria-pressed={isActive}
                      className={`filter-pill ${isActive ? 'filter-pill--active' : ''}`}
                      onClick={() => setActiveCategory(cat.id)}
                    >
                      {cat.id !== 'all' && <CategoryIcon category={cat.id} size={14} />}
                      <span>
                        {cat.label} ({count})
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                className="export-json-btn"
                data-testid="export-json-btn"
                onClick={handleExportJson}
                disabled={!report}
                title={
                  report
                    ? 'Download privacy-minimized JSON accessibility report'
                    : 'Run analysis first to export a JSON report'
                }
              >
                <DownloadIcon />
                <span>Export JSON</span>
              </button>
            </div>

            {/* Findings Cards List or Contextual Empty States */}
            <div className="findings-region">
              {!report && (
                <div className="empty-state-card" data-testid="empty-state-welcome">
                  <div className="empty-state-card__badge" aria-hidden="true">
                    <ClipboardCheckIcon />
                  </div>
                  <h3 className="empty-state-card__title">Ready to inspect HTML locally</h3>
                  <p className="empty-state-card__desc">
                    Paste HTML markup on the left, upload a local <code>.html</code> file (up to 1
                    MiB), or load the sample storefront page to run deterministic checks across
                    images, buttons, form controls, heading hierarchy, and main landmarks.
                  </p>
                  <div className="empty-state-card__actions">
                    <button
                      type="button"
                      className="load-sample-btn"
                      onClick={handleLoadSampleClick}
                    >
                      <DocumentSampleIcon />
                      <span>Load Sample HTML</span>
                    </button>
                  </div>
                </div>
              )}

              {report && report.summary.total === 0 && (
                <div className="empty-state-card empty-state-card--clean" data-testid="empty-state-zero">
                  <div className="empty-state-card__badge" aria-hidden="true">
                    <GreenCheckBadgeIcon />
                  </div>
                  <h3 className="empty-state-card__title">
                    No issues flagged across the 5 supported rule checks
                  </h3>
                  <p className="empty-state-card__desc">
                    Inspected <strong>{report.sourceLabel}</strong> ({report.durationMs} ms). Static
                    rule checks passed, though comprehensive accessibility still requires keyboard
                    testing, screen reader verification, and live color-contrast review.
                  </p>
                </div>
              )}

              {report && report.summary.total > 0 && filteredFindings.length === 0 && (
                <div className="empty-state-card" data-testid="empty-state-category">
                  <h3 className="empty-state-card__title">
                    No findings in {activeCategoryObj.label}
                  </h3>
                  <p className="empty-state-card__desc">
                    This HTML input has {report.summary.total}{' '}
                    {report.summary.total === 1 ? 'finding' : 'findings'} in other categories, but
                    none in <strong>{activeCategoryObj.label}</strong>.
                  </p>
                  <button
                    type="button"
                    className="secondary-action-btn"
                    onClick={() => setActiveCategory('all')}
                  >
                    Show All Findings ({report.summary.total})
                  </button>
                </div>
              )}

              {report && filteredFindings.length > 0 && (
                <>
                  <div className="findings-list" data-testid="findings-list">
                    {filteredFindings.map((finding) => (
                      <FindingCard
                        key={finding.id}
                        finding={finding}
                        onCopySuccess={announce}
                      />
                    ))}
                  </div>

                  <p className="report-privacy-footnote">
                    <strong>Report privacy note:</strong> {EXPORT_PRIVACY_NOTICE} Analyzed in{' '}
                    {report.durationMs} ms.
                  </p>
                </>
              )}
            </div>
          </section>
        </div>
      </main>

      {/* Bottom Panel — Accessibility Quick Guide */}
      <aside className="quick-guide-wrapper" aria-labelledby="quick-guide-heading">
        <div className="panel-card quick-guide-card">
          <div className="quick-guide-card__illustration">
            <QuickGuideIllustration />
          </div>

          <div className="quick-guide-card__body">
            <div className="quick-guide-card__header">
              <BookOpenIcon />
              <div>
                <h2 id="quick-guide-heading" className="quick-guide-card__title">
                  Accessibility Quick Guide
                </h2>
                <p className="quick-guide-card__subtitle">
                  Follow these best practices to build more inclusive and usable web experiences.
                </p>
              </div>
            </div>

            <ul className="quick-guide-tips">
              {QUICK_GUIDE_TIPS.map((tip) => (
                <li key={tip} className="quick-guide-tip-item">
                  <span className="quick-guide-tip-icon" aria-hidden="true">
                    <GreenCheckBadgeIcon />
                  </span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="quick-guide-card__cta">
            <a
              href="https://www.w3.org/WAI/fundamentals/accessibility-intro/"
              target="_blank"
              rel="noopener noreferrer"
              className="learn-more-link"
            >
              <ExternalLinkIcon />
              <span className="learn-more-link__stack">
                <strong>Learn More:</strong>
                <span>Web Accessibility (WCAG)</span>
              </span>
              <span className="learn-more-link__arrow" aria-hidden="true">
                →
              </span>
            </a>
          </div>
        </div>
      </aside>

      {/* Functional Workspace Settings Dialog */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={setSettings}
        theme={theme}
        hasExplicitTheme={hasExplicitPreference}
        onResetThemeToSystem={() => {
          resetThemeToSystem();
          announce('Reset theme preference to system default.');
        }}
      />

      {/* Unsaved HTML Replace Confirmation Dialog */}
      <ConfirmReplaceDialog
        isOpen={isConfirmSampleOpen}
        onConfirm={applySampleHtml}
        onCancel={() => setIsConfirmSampleOpen(false)}
      />
    </div>
  );
}
