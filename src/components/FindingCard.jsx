import React, { useState } from 'react';
import {
  CategoryIcon,
  CheckSmallIcon,
  CopyIcon,
  CriticalTriangleIcon,
  MajorAlertIcon,
  MinorInfoIcon,
} from './Icons.jsx';
import { SyntaxFixPreview } from './SyntaxFixPreview.jsx';
import { SEVERITY_META } from '../constants/sampleHtml.js';

function SeverityBadgeIcon({ severity }) {
  if (severity === 'critical') return <CriticalTriangleIcon size={12} />;
  if (severity === 'major') return <MajorAlertIcon size={12} />;
  return <MinorInfoIcon size={12} />;
}

export function FindingCard({ finding, onCopySuccess }) {
  const [copied, setCopied] = useState(false);
  const severityInfo = SEVERITY_META[finding.severity] || SEVERITY_META.minor;

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(finding.suggestedFix);
      } else {
        const tempArea = document.createElement('textarea');
        tempArea.value = finding.suggestedFix;
        tempArea.setAttribute('readonly', '');
        tempArea.style.position = 'fixed';
        tempArea.style.opacity = '0';
        document.body.appendChild(tempArea);
        tempArea.select();
        document.execCommand('copy');
        document.body.removeChild(tempArea);
      }
      setCopied(true);
      if (typeof onCopySuccess === 'function') {
        onCopySuccess(`Copied suggested fix for ${finding.title}.`);
      }
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      if (typeof onCopySuccess === 'function') {
        onCopySuccess('Clipboard permission unavailable in this browser context.');
      }
    }
  };

  return (
    <article
      className={`finding-card finding-card--${finding.severity}`}
      data-testid="finding-card"
      data-rule-id={finding.ruleId}
      data-category={finding.category}
      data-severity={finding.severity}
    >
      <div className="finding-card__info">
        <div
          className={`finding-card__icon-box finding-card__icon-box--${finding.severity}`}
          aria-hidden="true"
        >
          <CategoryIcon category={finding.category} size={21} />
        </div>

        <div className="finding-card__content">
          <div className="finding-card__header-row">
            <div className="finding-card__title-group">
              <h3 className="finding-card__title">{finding.title}</h3>
              <span
                className={`severity-pill severity-pill--${finding.severity}`}
                title={severityInfo.description}
              >
                <SeverityBadgeIcon severity={finding.severity} />
                <span>{severityInfo.label}</span>
              </span>
            </div>

            <span
              className="line-badge"
              data-testid="finding-line-badge"
              title={
                finding.line !== null
                  ? `Detected at source line ${finding.line}`
                  : 'Document-level check; specific source line unavailable'
              }
            >
              {finding.lineDisplay}
            </span>
          </div>

          <p className="finding-card__explanation">{finding.explanation}</p>

          <div className="finding-card__meta-row">
            <code className="finding-card__evidence" title="Sanitized element evidence">
              {finding.elementSnippet}
            </code>
            {finding.reference && (
              <a
                href={finding.reference.url}
                target="_blank"
                rel="noopener noreferrer"
                className="finding-card__ref-link"
              >
                {finding.reference.label}
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="finding-card__fix-box">
        <div className="finding-card__fix-header">
          <span className="finding-card__fix-label">Suggested fix:</span>
          <button
            type="button"
            className={`copy-fix-btn ${copied ? 'copy-fix-btn--copied' : ''}`}
            onClick={handleCopy}
            aria-label={
              copied
                ? `Copied suggested fix for ${finding.title}`
                : `Copy suggested fix for ${finding.title}`
            }
            title={copied ? 'Copied!' : 'Copy suggested fix'}
          >
            {copied ? <CheckSmallIcon /> : <CopyIcon />}
            <span className="copy-fix-btn__text">{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
        <SyntaxFixPreview code={finding.suggestedFix} />
      </div>
    </article>
  );
}
