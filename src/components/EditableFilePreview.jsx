import React, { useState } from 'react';
import Editor from 'react-simple-code-editor';
import { highlight, languages } from 'prismjs';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-markup';
import 'prismjs/components/prism-markdown';
import 'prismjs/themes/prism-tomorrow.css';
import { DataGrid } from 'react-data-grid';
import 'react-data-grid/lib/styles.css';
import './FilePreview.css';

const EditableFilePreview = ({ preview, label, onSave, isInputPreview }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState('');
  const [editedTableData, setEditedTableData] = useState([]);

  if (!preview || !isInputPreview) {
    // Only input previews can be edited
    return null;
  }

  const isEditable = ['text', 'json', 'html', 'markdown', 'csv', 'excel'].includes(preview.type);

  const handleEditClick = () => {
    if (preview.type === 'csv' || preview.type === 'excel') {
      // For tables, copy the rows
      setEditedTableData([...preview.rows]);
    } else {
      // For text, get the content
      setEditedContent(preview.content || preview.rawContent || '');
    }
    setIsEditing(true);
  };

  const handleSave = () => {
    if (preview.type === 'csv' || preview.type === 'excel') {
      onSave(editedTableData, preview.type);
    } else {
      onSave(editedContent, preview.type);
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditedContent('');
    setEditedTableData([]);
  };

  const getLanguageForHighlight = () => {
    switch (preview.type) {
      case 'json':
        return languages.json;
      case 'html':
        return languages.markup;
      case 'markdown':
        return languages.markdown;
      default:
        return languages.markup;
    }
  };

  const renderEditMode = () => {
    if (preview.type === 'csv' || preview.type === 'excel') {
      // Editable table
      const columns = preview.headers.map(header => ({
        key: header,
        name: header,
        editable: true,
        resizable: true
      }));

      return (
        <div className="editable-table-container">
          <DataGrid
            columns={columns}
            rows={editedTableData}
            onRowsChange={setEditedTableData}
            className="editable-data-grid"
          />
        </div>
      );
    } else {
      // Code editor for text formats
      return (
        <div className="code-editor-container">
          <Editor
            value={editedContent}
            onValueChange={setEditedContent}
            highlight={code => highlight(code, getLanguageForHighlight(), preview.type)}
            padding={16}
            className="code-editor"
            style={{
              fontFamily: '"Fira code", "Fira Mono", monospace',
              fontSize: 14,
              backgroundColor: '#2d2d2d',
              color: '#ccc',
              borderRadius: '8px',
              minHeight: '400px',
              maxHeight: '500px',
              overflow: 'auto'
            }}
          />
        </div>
      );
    }
  };

  const renderViewMode = () => {
    switch (preview.type) {
      case 'text':
        return <pre className="preview-text">{preview.content}</pre>;

      case 'html':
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
    <div className="file-preview">
      <div className="preview-header">
        <h3 className="preview-title">{label || preview.title || 'Preview'}</h3>
        {isEditable && (
          <div className="preview-actions">
            {!isEditing ? (
              <button onClick={handleEditClick} className="edit-button">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px' }}>
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                </svg>
                Edit
              </button>
            ) : (
              <>
                <button onClick={handleSave} className="save-button">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px' }}>
                    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
                    <polyline points="17 21 17 13 7 13 7 21"></polyline>
                    <polyline points="7 3 7 8 15 8"></polyline>
                  </svg>
                  Save
                </button>
                <button onClick={handleCancel} className="cancel-button">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px' }}>
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                  </svg>
                  Cancel
                </button>
              </>
            )}
          </div>
        )}
      </div>
      <div className="preview-content">
        {isEditing ? renderEditMode() : renderViewMode()}
      </div>
    </div>
  );
};

export default EditableFilePreview;
