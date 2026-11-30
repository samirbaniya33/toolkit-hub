import React, { useState, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import { DataGrid } from 'react-data-grid';
import 'react-data-grid/lib/styles.css';
import './EnhancedEditor.css';

const EnhancedEditor = ({ preview, label, onSave, isInputPreview, onEditingChange, headerActions, compactMode = false }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState('');
  const [editedTableData, setEditedTableData] = useState([]);
  const [validationErrors, setValidationErrors] = useState([]);
  const [isValid, setIsValid] = useState(true);

  if (!preview || !isInputPreview) {
    return null;
  }

  const isEditable = ['text', 'json', 'html', 'markdown', 'csv', 'excel'].includes(preview.type);

  const handleEditClick = () => {
    if (preview.type === 'csv' || preview.type === 'excel') {
      // Preserve full dataset for edits; preview rows are intentionally truncated to first 100.
      setEditedTableData([...(preview.allRows || preview.rows || [])]);
      setIsValid(true);
      setValidationErrors([]);
    } else {
      const content = preview.content || preview.rawContent || '';
      setEditedContent(content);
      validateContent(content, preview.type);
    }
    setIsEditing(true);
    if (onEditingChange) onEditingChange(true);
  };

  const validateContent = (content, type) => {
    const errors = [];

    switch (type) {
      case 'json':
        try {
          JSON.parse(content);
          setIsValid(true);
          setValidationErrors([]);
        } catch (error) {
          setIsValid(false);
          const errorMsg = error.message;
          const match = errorMsg.match(/position (\d+)/);
          const position = match ? parseInt(match[1]) : null;
          errors.push({
            message: `JSON Syntax Error: ${errorMsg}`,
            line: position ? getLineFromPosition(content, position) : null
          });
          setValidationErrors(errors);
        }
        break;

      case 'html':
        // Basic HTML validation
        if (!content.trim()) {
          errors.push({ message: 'HTML content is empty' });
          setIsValid(false);
        } else {
          setIsValid(true);
        }
        setValidationErrors(errors);
        break;

      case 'markdown':
      case 'text':
        // Always valid for these formats
        setIsValid(true);
        setValidationErrors([]);
        break;

      default:
        setIsValid(true);
        setValidationErrors([]);
    }
  };

  const getLineFromPosition = (content, position) => {
    const beforeError = content.substring(0, position);
    return beforeError.split('\n').length;
  };

  const handleEditorChange = (value) => {
    setEditedContent(value || '');
    validateContent(value || '', preview.type);
  };

  const handleSave = () => {
    if (!isValid && preview.type === 'json') {
      return; // Don't save invalid JSON
    }

    if (preview.type === 'csv' || preview.type === 'excel') {
      onSave(editedTableData, preview.type);
    } else {
      onSave(editedContent, preview.type);
    }
    // Close editor after saving - user can click Edit again to continue editing
    setIsEditing(false);
    if (onEditingChange) onEditingChange(false);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditedContent('');
    setEditedTableData([]);
    setValidationErrors([]);
    setIsValid(true);
    if (onEditingChange) onEditingChange(false);
  };

  const getLanguageForMonaco = () => {
    switch (preview.type) {
      case 'json':
        return 'json';
      case 'html':
        return 'html';
      case 'markdown':
        return 'markdown';
      case 'text':
      default:
        return 'plaintext';
    }
  };

  const handleCellEdit = (rowIndex, header, newValue) => {
    const updatedData = [...editedTableData];
    updatedData[rowIndex] = {
      ...updatedData[rowIndex],
      [header]: newValue
    };
    setEditedTableData(updatedData);
  };

  const renderEditMode = () => {
    if (preview.type === 'csv' || preview.type === 'excel') {
      return (
        <div className="enhanced-editor-container">
          <div className="editor-toolbar">
            <div className="editor-info">
              <span className="info-badge">Editing Mode</span>
              <span className="info-text">Click any cell to edit</span>
            </div>
          </div>
          <div className="table-editor-wrapper">
            <div className="editable-table-container">
              <table className="editable-table">
                <thead>
                  <tr>
                    {preview.headers.map((header, idx) => (
                      <th key={idx}>{header}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {editedTableData.map((row, rowIdx) => (
                    <tr key={rowIdx}>
                      {preview.headers.map((header, colIdx) => (
                        <td
                          key={colIdx}
                          contentEditable
                          suppressContentEditableWarning
                          onBlur={(e) => handleCellEdit(rowIdx, header, e.target.textContent)}
                          style={{ minWidth: '150px' }}
                        >
                          {row[header]?.toString() || ''}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      );
    } else {
      return (
        <div className="enhanced-editor-container">
          <div className="editor-toolbar">
            <div className="editor-info">
              <span className={`info-badge ${isValid ? 'valid' : 'invalid'}`}>
                {isValid ? 'Valid' : 'Invalid'}
              </span>
              {!isValid && <span className="info-text">Fix errors before saving</span>}
            </div>
          </div>

          {validationErrors.length > 0 && (
            <div className="validation-errors">
              {validationErrors.map((error, idx) => (
                <div key={idx} className="error-message">
                  <span className="error-text">
                    {error.message}
                    {error.line && ` (Line ${error.line})`}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="monaco-editor-wrapper">
            <Editor
              height="100%"
              language={getLanguageForMonaco()}
              theme="vs" // Light theme (white background)
              value={editedContent}
              onChange={handleEditorChange}
              options={{
                minimap: { enabled: true },
                fontSize: 14,
                lineNumbers: 'on',
                scrollBeyondLastLine: false,
                automaticLayout: true,
                formatOnPaste: true,
                formatOnType: true,
                tabSize: 2,
                wordWrap: 'on',
                folding: true,
                bracketPairColorization: {
                  enabled: true
                },
                renderWhitespace: 'selection',
                scrollbar: {
                  vertical: 'visible',
                  horizontal: 'visible'
                }
              }}
            />
          </div>
        </div>
      );
    }
  };

  const renderViewMode = () => {
    switch (preview.type) {
      case 'text':
        return <pre className="preview-text">{preview.content}</pre>;

      case 'html':
        if (isInputPreview) {
          return <pre className="preview-text">{preview.content}</pre>;
        }
        return (
          <div className="preview-html-container">
            <iframe
              srcDoc={preview.content}
              className="preview-html-iframe"
              sandbox="allow-same-origin"
              title="HTML Preview"
            />
          </div>
        );

      case 'markdown':
        return (
          <div className="preview-markdown-container">
            <div
              className="preview-markdown-rendered"
              dangerouslySetInnerHTML={{ __html: preview.htmlContent }}
            />
          </div>
        );

      case 'csv':
      case 'excel':
        return (
          <div className="preview-table-container">
            {preview.totalRows > 100 && (
              <div className="preview-info">
                Showing first 100 rows of {preview.totalRows} total rows
              </div>
            )}
            <div className="table-wrapper">
              <table className="preview-table">
                <thead>
                  <tr>
                    {preview.headers.map((header, idx) => (
                      <th key={idx}>{header}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {preview.rows.map((row, idx) => (
                    <tr key={idx}>
                      {preview.headers.map((header, colIdx) => (
                        <td key={colIdx}>{row[header]?.toString() || ''}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'json':
        return <pre className="preview-json">{preview.content}</pre>;

      case 'pdf':
        return (
          <div className="preview-pdf-container">
            <iframe
              src={preview.url}
              className="preview-pdf-iframe"
              title="PDF Preview"
            />
          </div>
        );

      default:
        return <div className="preview-text">Preview not available</div>;
    }
  };

  return (
    <div className={`file-preview enhanced ${compactMode ? 'compact-mode' : ''}`}>
      <div className="preview-header">
        <h3 className="preview-title">{label || preview.title || 'Preview'}</h3>
        {isEditable && (
          <div className="preview-actions">
            <button onClick={handleEditClick} className="edit-button">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px' }}>
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
              </svg>
              Edit
            </button>
            {headerActions}
          </div>
        )}
      </div>
      {!compactMode && (
        <div className="preview-content enhanced">
          {renderViewMode()}
        </div>
      )}

      {/* Edit Modal */}
      {isEditing && (
        <div className="editor-modal-overlay" onClick={handleCancel}>
          <div className="editor-modal" onClick={(e) => e.stopPropagation()}>
            <div className="editor-modal-header">
              <h3 className="editor-modal-title">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '8px' }}>
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                </svg>
                Edit {preview.type.toUpperCase()}
              </h3>
              <div className="editor-modal-actions">
                <button
                  onClick={handleSave}
                  className="modal-save-button"
                  disabled={!isValid && preview.type === 'json'}
                  title={!isValid ? 'Fix errors before saving' : 'Save changes'}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px' }}>
                    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
                    <polyline points="17 21 17 13 7 13 7 21"></polyline>
                    <polyline points="7 3 7 8 15 8"></polyline>
                  </svg>
                  Save
                </button>
                <button onClick={handleCancel} className="modal-cancel-button">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px' }}>
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                  </svg>
                  Cancel
                </button>
              </div>
            </div>
            <div className="editor-modal-body">
              {renderEditMode()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EnhancedEditor;
