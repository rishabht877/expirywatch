import "./SidePanel.css";
import PropTypes from "prop-types";
import { useEffect, useId, useRef } from "react";

const FOCUSABLE = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

function focusableIn(element) {
  return [...element.querySelectorAll(FOCUSABLE)];
}

// A modal side panel built on <dialog>, named by its heading. While open,
// focus starts on initialFocusId, Tab and Shift+Tab stay inside, and Escape
// or Close closes it. When it closes, focus returns to whatever opened it.
function SidePanel({ open, title, initialFocusId, onClose, children }) {
  const titleId = useId();
  const dialogRef = useRef(null);
  const returnFocusRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (open && !dialog.open) {
      returnFocusRef.current = document.activeElement;
      dialog.showModal();
      const target = initialFocusId && document.getElementById(initialFocusId);
      (target || focusableIn(dialog)[0])?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
      if (returnFocusRef.current?.isConnected) {
        returnFocusRef.current.focus();
      }
      returnFocusRef.current = null;
    }
  }, [open, initialFocusId]);

  function handleCancel(event) {
    // Escape: let React state close the panel so focus is restored.
    event.preventDefault();
    onClose();
  }

  function handleKeyDown(event) {
    if (event.key !== "Tab") {
      return;
    }
    const items = focusableIn(dialogRef.current);
    if (items.length === 0) {
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="side-panel"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onCancel={handleCancel}
      onKeyDown={handleKeyDown}
    >
      <div className="side-panel-body">
        <div className="side-panel-header">
          <h2 id={titleId}>{title}</h2>
          <button
            type="button"
            className="btn-cancel btn-small"
            onClick={onClose}
          >
            <span aria-hidden="true">✕</span> Close
          </button>
        </div>
        {open && children}
      </div>
    </dialog>
  );
}

SidePanel.propTypes = {
  open: PropTypes.bool.isRequired,
  title: PropTypes.string.isRequired,
  initialFocusId: PropTypes.string,
  onClose: PropTypes.func.isRequired,
  children: PropTypes.node,
};

export default SidePanel;
