import React, { useEffect, useRef } from 'react';

export function ConfirmReplaceDialog({ isOpen, onConfirm, onCancel }) {
  const cancelRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    cancelRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div
        className="modal-panel modal-panel--compact"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-replace-title"
        aria-describedby="confirm-replace-desc"
      >
        <h2 id="confirm-replace-title" className="modal-panel__title">
          Replace current HTML input?
        </h2>
        <p id="confirm-replace-desc" className="modal-panel__paragraph">
          Loading the sample page will replace the unsaved HTML currently in the editor. Because
          AccessCraft runs in Local Mode, your current markup is not saved anywhere automatically.
        </p>
        <div className="modal-panel__actions">
          <button
            ref={cancelRef}
            type="button"
            className="secondary-action-btn"
            onClick={onCancel}
          >
            Keep Current HTML
          </button>
          <button
            type="button"
            className="primary-confirm-btn"
            onClick={onConfirm}
          >
            Replace with Sample
          </button>
        </div>
      </div>
    </div>
  );
}
