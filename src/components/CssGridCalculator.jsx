import { useState, useMemo } from 'react';
import './EducationCalculator.css';

const EXAMPLES = [
  { label: '1200px 12-col 24px gap', container: 1200, cols: 12, gap: 24, padding: 0, mode: 'equal' },
  { label: '960px 3-col 16px gap', container: 960, cols: 3, gap: 16, padding: 0, mode: 'equal' },
  { label: 'Bootstrap Grid', container: 1140, cols: 12, gap: 30, padding: 15, mode: 'equal' },
  { label: 'Dashboard Layout', container: 1200, cols: 1, gap: 24, padding: 0, mode: 'mixed', sidebar: 250 },
  { label: '1440px 4-col 32px gap', container: 1440, cols: 4, gap: 32, padding: 0, mode: 'equal' },
  { label: 'Blog Layout', container: 1024, cols: 1, gap: 20, padding: 0, mode: 'mixed', sidebar: 300 },
];

const CssGridCalculator = () => {
  const [containerWidth, setContainerWidth] = useState(1200);
  const [columns, setColumns] = useState(12);
  const [gap, setGap] = useState(24);
  const [padding, setPadding] = useState(0);
  const [mode, setMode] = useState('equal');
  const [sidebarWidth, setSidebarWidth] = useState(250);
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    const innerWidth = containerWidth - (padding * 2);

    if (mode === 'equal') {
      const totalGapSpace = gap * (columns - 1);
      const availableSpace = innerWidth - totalGapSpace;
      const colWidth = availableSpace / columns;
      return {
        colWidth: Math.round(colWidth * 100) / 100,
        totalGapSpace,
        availableSpace,
        innerWidth,
      };
    } else {
      const mainWidth = innerWidth - sidebarWidth - gap;
      return {
        sidebarWidth,
        mainWidth: Math.round(mainWidth * 100) / 100,
        innerWidth,
      };
    }
  }, [containerWidth, columns, gap, padding, mode, sidebarWidth]);

  const generateCSS = () => {
    const lines = ['.container {'];
    if (padding > 0) lines.push(`  padding: 0 ${padding}px;`);
    lines.push(`  max-width: ${containerWidth}px;`);
    lines.push('  display: grid;');
    if (mode === 'equal') {
      lines.push(`  grid-template-columns: repeat(${columns}, 1fr);`);
    } else {
      lines.push(`  grid-template-columns: ${sidebarWidth}px 1fr;`);
    }
    lines.push(`  gap: ${gap}px;`);
    lines.push('}');
    return lines.join('\n');
  };

  const copyCSS = () => {
    navigator.clipboard.writeText(generateCSS());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const loadExample = (ex) => {
    setContainerWidth(ex.container);
    setColumns(ex.cols);
    setGap(ex.gap);
    setPadding(ex.padding);
    setMode(ex.mode);
    if (ex.sidebar) setSidebarWidth(ex.sidebar);
  };

  const previewScale = 0.5;
  const previewWidth = Math.min(containerWidth * previewScale, 600);

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>CSS Grid Calculator</h2>
        <p className="calculator-description">Calculate grid column widths, gaps, and generate CSS code</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="edu-row">
            <button className={mode === 'equal' ? 'active' : ''} onClick={() => setMode('equal')}>Equal Columns</button>
            <button className={mode === 'mixed' ? 'active' : ''} onClick={() => setMode('mixed')}>Fixed + Fluid</button>
          </div>
          <div className="edu-row">
            <div className="input-group">
              <label className="input-label">Container Width (px)</label>
              <input
                className="calculator-input"
                type="number"
                value={containerWidth}
                onChange={(e) => setContainerWidth(Number(e.target.value) || 0)}
              />
            </div>
            {mode === 'equal' && (
              <div className="input-group">
                <label className="input-label">Columns</label>
                <input
                  className="calculator-input"
                  type="number"
                  min="1"
                  max="24"
                  value={columns}
                  onChange={(e) => setColumns(Math.min(24, Math.max(1, Number(e.target.value) || 1)))}
                />
              </div>
            )}
            {mode === 'mixed' && (
              <div className="input-group">
                <label className="input-label">Sidebar Width (px)</label>
                <input
                  className="calculator-input"
                  type="number"
                  value={sidebarWidth}
                  onChange={(e) => setSidebarWidth(Number(e.target.value) || 0)}
                />
              </div>
            )}
          </div>
          <div className="edu-row">
            <div className="input-group">
              <label className="input-label">Gap / Gutter (px)</label>
              <input
                className="calculator-input"
                type="number"
                min="0"
                value={gap}
                onChange={(e) => setGap(Number(e.target.value) || 0)}
              />
            </div>
            <div className="input-group">
              <label className="input-label">Padding (px)</label>
              <input
                className="calculator-input"
                type="number"
                min="0"
                value={padding}
                onChange={(e) => setPadding(Number(e.target.value) || 0)}
              />
            </div>
          </div>
          <div className="edu-row" style={{ flexWrap: 'wrap' }}>
            {EXAMPLES.map((ex, i) => (
              <button key={i} onClick={() => loadExample(ex)}>{ex.label}</button>
            ))}
          </div>
        </div>

        <div className="calculator-results">
          {mode === 'equal' ? (
            <>
              <div className="result-card primary">
                <div className="result-label">Column Width</div>
                <div className="result-value primary-value">{result.colWidth}px</div>
              </div>
              <div className="result-card">
                <div className="result-label">Total Gap Space</div>
                <div className="result-value">{result.totalGapSpace}px</div>
              </div>
              <div className="result-card">
                <div className="result-label">Available Space</div>
                <div className="result-value">{result.availableSpace}px</div>
              </div>
            </>
          ) : (
            <>
              <div className="result-card primary">
                <div className="result-label">Main Content Width</div>
                <div className="result-value primary-value">{result.mainWidth}px</div>
              </div>
              <div className="result-card">
                <div className="result-label">Sidebar Width</div>
                <div className="result-value">{result.sidebarWidth}px</div>
              </div>
              <div className="result-card">
                <div className="result-label">Inner Width</div>
                <div className="result-value">{result.innerWidth}px</div>
              </div>
            </>
          )}
        </div>

        <div className="result-card" style={{ marginTop: 0 }}>
          <div className="result-label" style={{ marginBottom: 12 }}>Grid Preview</div>
          <div style={{ overflowX: 'auto', padding: '8px 0' }}>
            <div style={{
              width: previewWidth,
              margin: '0 auto',
              background: '#f8fafc',
              border: '2px dashed #e5e7eb',
              borderRadius: 8,
              padding: padding * previewScale,
              display: 'flex',
              gap: gap * previewScale,
            }}>
              {mode === 'equal' ? (
                Array.from({ length: columns }).map((_, i) => (
                  <div key={i} style={{
                    flex: 1,
                    height: 60,
                    background: 'linear-gradient(135deg, #4CAF50 0%, #81C784 100%)',
                    borderRadius: 4,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontSize: columns > 6 ? 9 : 11,
                    fontWeight: 600,
                  }}>
                    {columns <= 6 ? `${result.colWidth}px` : (i + 1)}
                  </div>
                ))
              ) : (
                <>
                  <div style={{
                    width: sidebarWidth * previewScale,
                    minWidth: sidebarWidth * previewScale,
                    height: 60,
                    background: '#2196F3',
                    borderRadius: 4,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontSize: 11,
                    fontWeight: 600,
                  }}>
                    {sidebarWidth}px
                  </div>
                  <div style={{
                    flex: 1,
                    height: 60,
                    background: 'linear-gradient(135deg, #4CAF50 0%, #81C784 100%)',
                    borderRadius: 4,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontSize: 11,
                    fontWeight: 600,
                  }}>
                    {result.mainWidth}px (fluid)
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="result-card" style={{ marginTop: 0 }}>
          <div className="result-label" style={{ marginBottom: 12 }}>Generated CSS</div>
          <pre style={{ background: '#1e293b', color: '#e2e8f0', padding: 16, borderRadius: 8, fontSize: 13, overflow: 'auto', fontFamily: 'monospace' }}>
{generateCSS()}
          </pre>
          <button className="edu-action" onClick={copyCSS} style={{ marginTop: 12 }}>
            {copied ? 'Copied!' : 'Copy CSS'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CssGridCalculator;
