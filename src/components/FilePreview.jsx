import React from 'react';
import './FilePreview.css';

const FilePreview = ({ preview, label, headerActions }) => {
  if (!preview) return null;

  const renderPreviewContent = () => {
    switch (preview.type) {
      case 'text':
        return (
          <pre className="preview-text">{preview.content}</pre>
        );

      case 'html':
        return (
          <div className="preview-html-container">
            <div className="preview-tabs">
              <button className="tab-active">Rendered</button>
            </div>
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
            <div className="preview-tabs">
              <button className="tab-active">Rendered</button>
            </div>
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
        return (
          <pre className="preview-json">{preview.content}</pre>
        );

      case 'pdf':
        return (
          <div className="preview-pdf-container">
            <iframe
              src={`${preview.url}#toolbar=1&navpanes=0&scrollbar=1&view=FitH`}
              className="preview-pdf-iframe"
              title="PDF Preview"
            />
          </div>
        );

      case 'video':
        return <video src={preview.url} controls playsInline style={{ width: '100%' }} aria-label="Converted video" />;

      case 'image':
        return (
          <div className="preview-image-container">
            <img
              src={preview.url}
              alt="Preview"
              className="preview-image"
              style={{ maxWidth: '100%', height: 'auto', display: 'block', margin: '0 auto' }}
            />
          </div>
        );

      case 'unit':
        return (
          <div className="preview-unit-container" style={{ padding: '20px', textAlign: 'center' }}>
            <div style={{ fontSize: '18px', marginBottom: '10px', color: '#666' }}>
              {preview.category} Conversion
            </div>
            <div style={{ fontSize: '32px', fontWeight: 'bold', margin: '20px 0' }}>
              {preview.inputValue} {preview.inputUnit}
            </div>
            <div style={{ fontSize: '24px', color: '#666', margin: '10px 0' }}>
              =
            </div>
            <div style={{ fontSize: '38px', fontWeight: 'bold', color: '#4CAF50', margin: '20px 0' }}>
              {typeof preview.outputValue === 'number' ? preview.outputValue.toFixed(6) : preview.outputValue} {preview.outputUnit}
            </div>
          </div>
        );

      case 'info':
        return (
          <div className="preview-info-message">
            <div className="info-icon"></div>
            <div>{preview.content}</div>
          </div>
        );

      case 'error':
        return (
          <div className="preview-error">
            <div className="error-icon"></div>
            <div>{preview.content}</div>
          </div>
        );

      default:
        return <div className="preview-text">Preview not available</div>;
    }
  };

  return (
    <div className="file-preview">
      <div className="preview-header">
        <h3 className="preview-title">
          {label || preview.title || 'Preview'}
        </h3>
        {headerActions ? (
          <div className="preview-actions">
            {headerActions}
          </div>
        ) : null}
      </div>
      <div className="preview-content">
        {renderPreviewContent()}
      </div>
    </div>
  );
};

export default FilePreview;
