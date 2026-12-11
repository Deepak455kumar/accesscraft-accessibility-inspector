import React, { useEffect, useRef } from 'react';

export function SettingsModal({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  theme,
  hasExplicitTheme,
  onResetThemeToSystem,
}) {
  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    closeButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-modal-title"
      >
        <div className="modal-panel__header">
          <h2 id="settings-modal-title" className="modal-panel__title">
            Workspace Settings
          </h2>
          <button
            ref={closeButtonRef}
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close workspace settings"
          >
            ✕
          </button>
        </div>

        <div className="modal-panel__body">
          <div className="setting-row">
            <div className="setting-row__text">
              <label htmlFor="setting-line-numbers" className="setting-row__label">
                Show editor line numbers
              </label>
              <span className="setting-row__desc">
                Displays line numbers in the dark HTML code editor gutter.
              </span>
            </div>
            <input
              id="setting-line-numbers"
              type="checkbox"
              className="setting-checkbox"
              checked={settings.showLineNumbers}
              onChange={(e) =>
                onUpdateSettings({ ...settings, showLineNumbers: e.target.checked })
              }
            />
          </div>

          <div className="setting-row">
            <div className="setting-row__text">
              <label htmlFor="setting-font-size" className="setting-row__label">
                Editor font size
              </label>
              <span className="setting-row__desc">
                Adjust code editor text size for comfortable reading.
              </span>
            </div>
            <select
              id="setting-font-size"
              className="setting-select"
              value={settings.fontSizePx}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  fontSizePx: Number.parseInt(e.target.value, 10) || 13,
                })
              }
            >
              <option value={12}>12 px (Compact)</option>
              <option value={13}>13 px (Default)</option>
              <option value={15}>15 px (Large)</option>
              <option value={17}>17 px (Extra Large)</option>
            </select>
          </div>

          <div className="setting-row">
            <div className="setting-row__text">
              <label htmlFor="setting-confirm-sample" className="setting-row__label">
                Confirm before replacing edited HTML
              </label>
              <span className="setting-row__desc">
                Prompts before overwriting custom markup when clicking Load Sample.
              </span>
            </div>
            <input
              id="setting-confirm-sample"
              type="checkbox"
              className="setting-checkbox"
              checked={settings.confirmSampleReplace}
              onChange={(e) =>
                onUpdateSettings({ ...settings, confirmSampleReplace: e.target.checked })
              }
            />
          </div>

          <div className="setting-row setting-row--footer">
            <div className="setting-row__text">
              <span className="setting-row__label">Theme preference</span>
              <span className="setting-row__desc">
                Active theme: <strong>{theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</strong>{' '}
                ({hasExplicitTheme ? 'Saved in localStorage' : 'Following system/default'}).
                HTML code is never stored.
              </span>
            </div>
            <button
              type="button"
              className="secondary-action-btn"
              onClick={onResetThemeToSystem}
              disabled={!hasExplicitTheme}
            >
              Use System Default
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
