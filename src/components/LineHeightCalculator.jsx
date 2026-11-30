import { useState, useMemo } from 'react';
import './EducationCalculator.css';

const LineHeightCalculator = () => {
  const [fontSize, setFontSize] = useState(16);
  const [contentType, setContentType] = useState('body');
  const [customLineHeight, setCustomLineHeight] = useState('');
  const [useCustom, setUseCustom] = useState(false);

  const contentTypes = {
    body: { label: 'Body Text', min: 1.5, max: 1.75, default: 1.6 },
    heading: { label: 'Headings', min: 1.1, max: 1.3, default: 1.2 },
    ui: { label: 'UI Labels', min: 1.2, max: 1.4, default: 1.3 },
    code: { label: 'Code', min: 1.4, max: 1.6, default: 1.5 },
  };

  const result = useMemo(() => {
    const fs = parseFloat(fontSize);
    if (!fs || fs <= 0) return null;

    const type = contentTypes[contentType];
    const ratio = useCustom && customLineHeight ? parseFloat(customLineHeight) : type.default;
    if (!ratio || ratio <= 0) return null;

    const lineHeightPx = Math.round(fs * ratio * 100) / 100;
    const lineHeightUnitless = ratio;
    const lineHeightEm = ratio;

    const tightRatio = type.min - 0.15;
    const looseRatio = type.max + 0.2;

    return {
      recommended: { px: lineHeightPx, unitless: lineHeightUnitless, em: lineHeightEm },
      tight: { ratio: tightRatio, px: Math.round(fs * tightRatio * 100) / 100 },
      optimal: { ratio, px: lineHeightPx },
      loose: { ratio: looseRatio, px: Math.round(fs * looseRatio * 100) / 100 },
      range: { min: type.min, max: type.max },
      fontSize: fs,
    };
  }, [fontSize, contentType, customLineHeight, useCustom]);

  const sampleText = 'The quick brown fox jumps over the lazy dog. Typography is the art and technique of arranging type to make written language legible, readable, and appealing when displayed. Good line height ensures comfortable reading across different content types and screen sizes.';

  const loadExample = (fs, type) => {
    setFontSize(fs);
    setContentType(type);
    setUseCustom(false);
    setCustomLineHeight('');
  };

  const examples = [
    { label: '16px body text', fs: 16, type: 'body' },
    { label: '32px heading', fs: 32, type: 'heading' },
    { label: '14px UI labels', fs: 14, type: 'ui' },
    { label: '13px code', fs: 13, type: 'code' },
    { label: '20px body text', fs: 20, type: 'body' },
    { label: '48px large heading', fs: 48, type: 'heading' },
  ];

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Line Height Calculator</h2>
        <p className="calculator-description">Calculate optimal line height for any font size and content type</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="edu-row">
            <div className="input-group">
              <label className="input-label">Font Size (px)</label>
              <div className="input-wrapper">
                <input
                  type="number"
                  className="calculator-input"
                  value={fontSize}
                  onChange={(e) => setFontSize(e.target.value)}
                  min="1"
                  max="200"
                />
                <span className="input-suffix">px</span>
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Content Type</label>
              <select
                className="calculator-input"
                value={contentType}
                onChange={(e) => { setContentType(e.target.value); setUseCustom(false); }}
              >
                {Object.entries(contentTypes).map(([key, val]) => (
                  <option key={key} value={key}>{val.label} ({val.min} - {val.max})</option>
                ))}
              </select>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">
              <input
                type="checkbox"
                checked={useCustom}
                onChange={(e) => setUseCustom(e.target.checked)}
                style={{ marginRight: '8px' }}
              />
              Custom Line Height Override (unitless ratio)
            </label>
            {useCustom && (
              <div className="input-wrapper" style={{ maxWidth: '200px' }}>
                <input
                  type="number"
                  className="calculator-input"
                  value={customLineHeight}
                  onChange={(e) => setCustomLineHeight(e.target.value)}
                  placeholder="e.g. 1.5"
                  min="0.5"
                  max="5"
                  step="0.05"
                />
              </div>
            )}
          </div>
        </div>

        {result && (
          <>
            <div className="calculator-results">
              <div className="result-card primary">
                <div className="result-label">Line Height (px)</div>
                <div className="result-value primary-value">{result.recommended.px}px</div>
              </div>
              <div className="result-card">
                <div className="result-label">Unitless</div>
                <div className="result-value">{result.recommended.unitless}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Em</div>
                <div className="result-value">{result.recommended.em}em</div>
              </div>
              <div className="result-card">
                <div className="result-label">Recommended Range</div>
                <div className="result-value">{result.range.min} - {result.range.max}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Font Size</div>
                <div className="result-value">{result.fontSize}px</div>
              </div>
              <div className="result-card">
                <div className="result-label">Content Type</div>
                <div className="result-value">{contentTypes[contentType].label}</div>
              </div>
            </div>

            <div className="result-card" style={{ gridColumn: '1 / -1' }}>
              <div className="result-label" style={{ marginBottom: '16px' }}>Live Preview: Optimal</div>
              <div style={{
                fontSize: `${result.fontSize}px`,
                lineHeight: result.recommended.unitless,
                padding: '16px',
                background: '#f8fafc',
                borderRadius: '8px',
                border: '1px solid #e2e8f0',
                color: '#1e293b',
                maxWidth: '600px',
              }}>
                {sampleText}
              </div>
            </div>

            <div className="result-card" style={{ gridColumn: '1 / -1' }}>
              <div className="result-label" style={{ marginBottom: '16px' }}>Comparison: Too Tight vs Optimal vs Too Loose</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px' }}>
                <div>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#dc2626', marginBottom: '8px', textTransform: 'uppercase' }}>
                    Too Tight (ratio: {result.tight.ratio.toFixed(2)})
                  </div>
                  <div style={{
                    fontSize: `${Math.min(result.fontSize, 24)}px`,
                    lineHeight: result.tight.ratio,
                    padding: '12px',
                    background: '#fef2f2',
                    borderRadius: '8px',
                    border: '1px solid #fecaca',
                    color: '#1e293b',
                  }}>
                    {sampleText.substring(0, 150)}...
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#16a34a', marginBottom: '8px', textTransform: 'uppercase' }}>
                    Optimal (ratio: {result.optimal.ratio.toFixed(2)})
                  </div>
                  <div style={{
                    fontSize: `${Math.min(result.fontSize, 24)}px`,
                    lineHeight: result.optimal.ratio,
                    padding: '12px',
                    background: '#f0fdf4',
                    borderRadius: '8px',
                    border: '1px solid #bbf7d0',
                    color: '#1e293b',
                  }}>
                    {sampleText.substring(0, 150)}...
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#d97706', marginBottom: '8px', textTransform: 'uppercase' }}>
                    Too Loose (ratio: {result.loose.ratio.toFixed(2)})
                  </div>
                  <div style={{
                    fontSize: `${Math.min(result.fontSize, 24)}px`,
                    lineHeight: result.loose.ratio,
                    padding: '12px',
                    background: '#fffbeb',
                    borderRadius: '8px',
                    border: '1px solid #fde68a',
                    color: '#1e293b',
                  }}>
                    {sampleText.substring(0, 150)}...
                  </div>
                </div>
              </div>
            </div>

            <div className="result-card" style={{ gridColumn: '1 / -1' }}>
              <div className="result-label" style={{ marginBottom: '8px' }}>CSS Code</div>
              <pre style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', fontSize: '13px', fontFamily: 'monospace', margin: 0, overflow: 'auto' }}>
{`font-size: ${result.fontSize}px;
line-height: ${result.recommended.unitless};
/* or */
line-height: ${result.recommended.px}px;
/* or */
line-height: ${result.recommended.em}em;`}
              </pre>
            </div>
          </>
        )}

        <div className="quick-examples" style={{ padding: '16px' }}>
          <p className="examples-title" style={{ fontWeight: 600, marginBottom: '10px', fontSize: '14px', color: '#374151' }}>Try an example:</p>
          <div className="examples-grid">
            {examples.map((ex, i) => (
              <button key={i} className="example-button" onClick={() => loadExample(ex.fs, ex.type)}
                style={{ padding: '8px 14px', fontSize: '13px', border: '1px solid #e5e7eb', borderRadius: '8px', background: '#fff', cursor: 'pointer' }}>
                {ex.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LineHeightCalculator;
