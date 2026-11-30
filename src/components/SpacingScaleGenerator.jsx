import { useState, useMemo } from 'react';
import './EducationCalculator.css';

const SpacingScaleGenerator = () => {
  const [baseUnit, setBaseUnit] = useState(4);
  const [scaleType, setScaleType] = useState('linear');
  const [steps, setSteps] = useState(10);
  const [customValues, setCustomValues] = useState('0, 4, 8, 12, 16, 24, 32, 48, 64, 96');
  const [rootFontSize, setRootFontSize] = useState(16);
  const [copied, setCopied] = useState('');

  const scale = useMemo(() => {
    if (scaleType === 'custom') {
      return customValues
        .split(',')
        .map(v => parseFloat(v.trim()))
        .filter(v => !isNaN(v) && v >= 0)
        .map((px, i) => ({
          step: i,
          px,
          rem: (px / rootFontSize).toFixed(3).replace(/\.?0+$/, '') || '0',
        }));
    }

    const values = [];
    for (let i = 0; i < steps; i++) {
      let px;
      if (scaleType === 'linear') {
        px = baseUnit * i;
      } else {
        px = i === 0 ? 0 : baseUnit * Math.pow(2, i - 1);
      }
      values.push({
        step: i,
        px: Math.round(px),
        rem: (Math.round(px) / rootFontSize).toFixed(3).replace(/\.?0+$/, '') || '0',
      });
    }
    return values;
  }, [baseUnit, scaleType, steps, customValues, rootFontSize]);

  const generateCSS = () => {
    return ':root {\n' + scale.map(s => `  --space-${s.step}: ${s.px}px;`).join('\n') + '\n}';
  };

  const generateTailwind = () => {
    const obj = scale.map(s => `      '${s.step}': '${s.rem}rem',`).join('\n');
    return `// tailwind.config.js\nmodule.exports = {\n  theme: {\n    spacing: {\n${obj}\n    },\n  },\n}`;
  };

  const copyToClipboard = (text, label) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(label);
      setTimeout(() => setCopied(''), 2000);
    });
  };

  const loadExample = (base, type, numSteps, custom) => {
    setBaseUnit(base);
    setScaleType(type);
    setSteps(numSteps);
    if (custom) setCustomValues(custom);
  };

  const examples = [
    { label: '4px base, linear (10 steps)', action: () => loadExample(4, 'linear', 10, '') },
    { label: '8px base, linear (10 steps)', action: () => loadExample(8, 'linear', 10, '') },
    { label: '4px base, geometric', action: () => loadExample(4, 'geometric', 10, '') },
    { label: 'Tailwind defaults', action: () => loadExample(4, 'custom', 10, '0, 1, 2, 4, 6, 8, 10, 12, 14, 16, 20, 24, 28, 32, 36, 40, 44, 48, 56, 64, 72, 80, 96') },
    { label: '8px base, geometric', action: () => loadExample(8, 'geometric', 8, '') },
  ];

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Spacing Scale Generator</h2>
        <p className="calculator-description">Generate consistent spacing scales for design systems</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="edu-row">
            <div className="input-group">
              <label className="input-label">Scale Type</label>
              <div className="edu-row" style={{ gap: '8px' }}>
                {['linear', 'geometric', 'custom'].map(t => (
                  <button key={t} className={scaleType === t ? 'active' : ''} onClick={() => setScaleType(t)}
                    style={{ textTransform: 'capitalize' }}>{t}</button>
                ))}
              </div>
            </div>
          </div>

          {scaleType !== 'custom' && (
            <div className="edu-row">
              <div className="input-group">
                <label className="input-label">Base Unit (px)</label>
                <input type="number" className="calculator-input" value={baseUnit} onChange={(e) => setBaseUnit(Math.max(1, parseInt(e.target.value) || 1))} min="1" max="32" />
              </div>
              <div className="input-group">
                <label className="input-label">Number of Steps</label>
                <input type="number" className="calculator-input" value={steps} onChange={(e) => setSteps(Math.max(2, Math.min(20, parseInt(e.target.value) || 2)))} min="2" max="20" />
              </div>
            </div>
          )}

          {scaleType === 'custom' && (
            <div className="input-group">
              <label className="input-label">Custom Values (comma-separated px)</label>
              <textarea
                className="calculator-input"
                value={customValues}
                onChange={(e) => setCustomValues(e.target.value)}
                rows={3}
                placeholder="0, 4, 8, 12, 16, 24, 32, 48"
                style={{ resize: 'vertical' }}
              />
            </div>
          )}

          <div className="input-group" style={{ maxWidth: '200px' }}>
            <label className="input-label">Root Font Size (px)</label>
            <input type="number" className="calculator-input" value={rootFontSize} onChange={(e) => setRootFontSize(Math.max(1, parseInt(e.target.value) || 16))} min="1" />
          </div>
        </div>

        {scale.length > 0 && (
          <>
            <div className="result-card">
              <div className="result-label" style={{ marginBottom: '12px' }}>Scale Values</div>
              <div className="table-scroll-wrapper">
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                      <th style={{ textAlign: 'left', padding: '8px', fontWeight: 600, color: '#5a6c7d', fontSize: '12px', textTransform: 'uppercase' }}>Step</th>
                      <th style={{ textAlign: 'left', padding: '8px', fontWeight: 600, color: '#5a6c7d', fontSize: '12px', textTransform: 'uppercase' }}>px</th>
                      <th style={{ textAlign: 'left', padding: '8px', fontWeight: 600, color: '#5a6c7d', fontSize: '12px', textTransform: 'uppercase' }}>rem</th>
                      <th style={{ textAlign: 'left', padding: '8px', fontWeight: 600, color: '#5a6c7d', fontSize: '12px', textTransform: 'uppercase' }}>Preview</th>
                    </tr>
                  </thead>
                  <tbody>
                    {scale.map((s) => (
                      <tr key={s.step} style={{ borderBottom: '1px solid #f3f4f6' }}>
                        <td style={{ padding: '8px', fontWeight: 600 }}>{s.step}</td>
                        <td style={{ padding: '8px', fontFamily: 'monospace' }}>{s.px}px</td>
                        <td style={{ padding: '8px', fontFamily: 'monospace' }}>{s.rem}rem</td>
                        <td style={{ padding: '8px' }}>
                          <div style={{
                            width: `${Math.min(s.px, 300)}px`,
                            height: '16px',
                            background: `hsl(${140 + s.step * 12}, 60%, 50%)`,
                            borderRadius: '4px',
                            minWidth: s.px > 0 ? '2px' : '0',
                          }} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="edu-grid">
              <div className="result-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <div className="result-label">CSS Custom Properties</div>
                  <button
                    onClick={() => copyToClipboard(generateCSS(), 'css')}
                    style={{ fontSize: '12px', padding: '4px 12px', borderRadius: '6px', border: '1px solid #e5e7eb', background: copied === 'css' ? '#f0fdf4' : '#fff', cursor: 'pointer', fontWeight: 600, color: copied === 'css' ? '#166534' : '#374151' }}
                  >
                    {copied === 'css' ? 'Copied!' : 'Copy'}
                  </button>
                </div>
                <pre style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', fontSize: '12px', fontFamily: 'monospace', overflow: 'auto', margin: 0, whiteSpace: 'pre-wrap' }}>
                  {generateCSS()}
                </pre>
              </div>
              <div className="result-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <div className="result-label">Tailwind Config</div>
                  <button
                    onClick={() => copyToClipboard(generateTailwind(), 'tailwind')}
                    style={{ fontSize: '12px', padding: '4px 12px', borderRadius: '6px', border: '1px solid #e5e7eb', background: copied === 'tailwind' ? '#f0fdf4' : '#fff', cursor: 'pointer', fontWeight: 600, color: copied === 'tailwind' ? '#166534' : '#374151' }}
                  >
                    {copied === 'tailwind' ? 'Copied!' : 'Copy'}
                  </button>
                </div>
                <pre style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', fontSize: '12px', fontFamily: 'monospace', overflow: 'auto', margin: 0, whiteSpace: 'pre-wrap' }}>
                  {generateTailwind()}
                </pre>
              </div>
            </div>
          </>
        )}

        <div className="quick-examples" style={{ padding: '16px' }}>
          <p className="examples-title" style={{ fontWeight: 600, marginBottom: '10px', fontSize: '14px', color: '#374151' }}>Try an example:</p>
          <div className="examples-grid">
            {examples.map((ex, i) => (
              <button key={i} className="example-button" onClick={ex.action}
                style={{ padding: '8px 14px', fontSize: '13px', border: '1px solid #e5e7eb', borderRadius: '8px', background: '#fff', cursor: 'pointer', textAlign: 'left' }}>
                {ex.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SpacingScaleGenerator;
