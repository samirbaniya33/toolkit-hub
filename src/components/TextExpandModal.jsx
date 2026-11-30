import { useState, useEffect, useRef } from 'react';
import './TextExpandModal.css';

const TextExpandModal = ({ isOpen, onClose, value, onChange, title = 'Edit Text', mode = 'text', readOnly = false }) => {
  const [localValue, setLocalValue] = useState(value);
  const [copied, setCopied] = useState(false);
  const textareaRef = useRef(null);
  const lineNumbersRef = useRef(null);

  useEffect(() => {
    setLocalValue(value);
  }, [value, isOpen]);

  useEffect(() => {
    if (copied) {
      const timer = setTimeout(() => setCopied(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [copied]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Sync scroll between line numbers and textarea
  const handleScroll = (e) => {
    if (lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = e.target.scrollTop;
    }
  };

  if (!isOpen) return null;

  const handleSave = () => {
    onChange(localValue);
    onClose();
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setLocalValue(text);
    } catch (err) {
      console.error('Failed to read clipboard:', err);
    }
  };

  const handleClear = () => {
    setLocalValue('');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(localValue);
      setCopied(true);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const isCodeMode = mode === 'code';
  const lines = localValue.split('\n');
  const lineCount = lines.length;

  return (
    <div className="text-expand-modal-overlay" onClick={onClose}>
      <div
        className={`text-expand-modal ${isCodeMode ? 'code-mode' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`text-expand-modal-header ${isCodeMode ? 'code-header' : ''}`}>
          <h3 className="text-expand-modal-title">
            {isCodeMode ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="16 18 22 12 16 6"></polyline>
                <polyline points="8 6 2 12 8 18"></polyline>
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
              </svg>
            )}
            {title}
          </h3>
          <div className="text-expand-modal-actions">
            {readOnly ? (
              <>
                <button onClick={handleCopy} className={`modal-action-button copy ${isCodeMode ? 'code-btn' : ''}`} title="Copy to clipboard">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                  </svg>
                  {copied ? 'Copied!' : 'Copy'}
                </button>
                <button onClick={onClose} className={`modal-save-button ${isCodeMode ? 'code-save-btn' : ''}`}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                  Close
                </button>
              </>
            ) : (
              <>
                <button onClick={handlePaste} className={`modal-action-button paste ${isCodeMode ? 'code-btn' : ''}`} title="Paste from clipboard">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path>
                    <rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect>
                  </svg>
                  Paste
                </button>
                <button onClick={handleClear} className={`modal-action-button clear ${isCodeMode ? 'code-btn' : ''}`} title="Clear text">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M3 6h18"></path>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                  </svg>
                  Clear
                </button>
                <button onClick={handleSave} className={`modal-save-button ${isCodeMode ? 'code-save-btn' : ''}`}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                  Done
                </button>
                <button onClick={onClose} className={`modal-cancel-button ${isCodeMode ? 'code-cancel-btn' : ''}`}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                  </svg>
                </button>
              </>
            )}
          </div>
        </div>
        <div className={`text-expand-modal-body ${isCodeMode ? 'code-body' : ''}`}>
          {isCodeMode ? (
            <div className="code-editor-container">
              <div
                className="line-numbers"
                ref={lineNumbersRef}
              >
                {Array.from({ length: lineCount }, (_, i) => (
                  <div key={i + 1} className="line-number">{i + 1}</div>
                ))}
              </div>
              <textarea
                ref={textareaRef}
                className={`code-textarea ${readOnly ? 'readonly' : ''}`}
                value={localValue}
                onChange={(e) => !readOnly && setLocalValue(e.target.value)}
                onScroll={handleScroll}
                placeholder={readOnly ? '' : '// Enter your code here...'}
                autoFocus
                spellCheck={false}
                readOnly={readOnly}
              />
            </div>
          ) : (
            <textarea
              className={`text-expand-textarea ${readOnly ? 'readonly' : ''}`}
              value={localValue}
              onChange={(e) => !readOnly && setLocalValue(e.target.value)}
              placeholder={readOnly ? '' : 'Enter or paste your text here...'}
              readOnly={readOnly}
              autoFocus
            />
          )}
        </div>
        <div className={`text-expand-modal-footer ${isCodeMode ? 'code-footer' : ''}`}>
          <span className="text-stats">
            {isCodeMode ? (
              <>
                <span className="stat-item">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                    <polyline points="14 2 14 8 20 8"></polyline>
                  </svg>
                  {lineCount} lines
                </span>
                <span className="stat-item">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10"></circle>
                    <polyline points="12 6 12 12 16 14"></polyline>
                  </svg>
                  {localValue.length} chars
                </span>
              </>
            ) : (
              <>{localValue.length} characters | {localValue.split(/\s+/).filter(w => w).length} words | {lineCount} lines</>
            )}
          </span>
        </div>
      </div>
    </div>
  );
};

export default TextExpandModal;
