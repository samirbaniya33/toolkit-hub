import { useState, useMemo } from 'react';
import './EducationCalculator.css';

const SCALE_RATIOS = [
  { name: 'Minor Second', value: 1.067 },
  { name: 'Major Second', value: 1.125 },
  { name: 'Minor Third', value: 1.2 },
  { name: 'Major Third', value: 1.25 },
  { name: 'Perfect Fourth', value: 1.333 },
  { name: 'Augmented Fourth', value: 1.414 },
  { name: 'Perfect Fifth', value: 1.5 },
  { name: 'Golden Ratio', value: 1.618 },
];

const STEP_NAMES_UP = ['base', 'lg', 'xl', '2xl', '3xl', '4xl', '5xl', '6xl', '7xl', '8xl'];
const STEP_NAMES_DOWN = ['xs', 'sm'];

const EXAMPLES = [
  { label: '16px / Major Third (1.25)', base: 16, ratio: 1.25, up: 6, down: 2 },
  { label: '18px / Perfect Fourth (1.333)', base: 18, ratio: 1.333, up: 6, down: 2 },
  { label: '14px / Perfect Fifth (1.5)', base: 14, ratio: 1.5, up: 5, down: 1 },
  { label: '16px / Golden Ratio (1.618)', base: 16, ratio: 1.618, up: 5, down: 2 },
  { label: '20px / Minor Third (1.2)', base: 20, ratio: 1.2, up: 6, down: 2 },
  { label: '12px / Major Second (1.125)', base: 12, ratio: 1.125, up: 8, down: 2 },
];

const FontSizeScaleCalculator = () => {
  const [baseSize, setBaseSize] = useState(16);
  const [ratio, setRatio] = useState(1.25);
  const [stepsUp, setStepsUp] = useState(6);
  const [stepsDown, setStepsDown] = useState(2);
  const [copied, setCopied] = useState(false);

  const scale = useMemo(() => {
    const results = [];
    for (let i = -stepsDown; i <= stepsUp; i++) {
      const px = baseSize * Math.pow(ratio, i);
      let name;
      if (i < 0) {
        name = STEP_NAMES_DOWN[STEP_NAMES_DOWN.length + i] || `${Math.abs(i)}xs`;
      } else {
        name = STEP_NAMES_UP[i] || `${i}xl`;
      }
      results.push({
        step: i,
        name,
        px: Math.round(px * 100) / 100,
        rem: Math.round((px / 16) * 1000) / 1000,
        em: Math.round((px / baseSize) * 1000) / 1000,
      });
    }
    return results;
  }, [baseSize, ratio, stepsUp, stepsDown]);

  const generateCSS = () => {
    return scale.map(s => `  --font-size-${s.name}: ${s.px.toFixed(2)}px;`).join('\n');
  };

  const copyCSS = () => {
    const css = `:root {\n${generateCSS()}\n}`;
    navigator.clipboard.writeText(css);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const loadExample = (ex) => {
    setBaseSize(ex.base);
    setRatio(ex.ratio);
    setStepsUp(ex.up);
    setStepsDown(ex.down);
  };

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Font Size Scale Calculator</h2>
        <p className="calculator-description">Generate a modular type scale based on a base size and ratio</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="edu-row">
            <div className="input-group">
              <label className="input-label">Base Size (px)</label>
              <input
                className="calculator-input"
                type="number"
                min="8"
                max="72"
                value={baseSize}
                onChange={(e) => setBaseSize(Number(e.target.value) || 16)}
              />
            </div>
            <div className="input-group">
              <label className="input-label">Scale Ratio</label>
              <select
                className="calculator-input"
                value={ratio}
                onChange={(e) => setRatio(Number(e.target.value))}
              >
                {SCALE_RATIOS.map(r => (
                  <option key={r.value} value={r.value}>{r.name} ({r.value})</option>
                ))}
              </select>
            </div>
          </div>
          <div className="edu-row">
            <div className="input-group">
              <label className="input-label">Steps Up</label>
              <input
                className="calculator-input"
                type="number"
                min="1"
                max="10"
                value={stepsUp}
                onChange={(e) => setStepsUp(Math.min(10, Math.max(1, Number(e.target.value) || 1)))}
              />
            </div>
            <div className="input-group">
              <label className="input-label">Steps Down</label>
              <input
                className="calculator-input"
                type="number"
                min="0"
                max="5"
                value={stepsDown}
                onChange={(e) => setStepsDown(Math.min(5, Math.max(0, Number(e.target.value) || 0)))}
              />
            </div>
          </div>
          <div className="edu-row" style={{ flexWrap: 'wrap' }}>
            {EXAMPLES.map((ex, i) => (
              <button key={i} onClick={() => loadExample(ex)}>{ex.label}</button>
            ))}
          </div>
        </div>

        <div className="calculator-results" style={{ display: 'block' }}>
          <div className="result-card" style={{ marginBottom: 16 }}>
            <div className="result-label" style={{ marginBottom: 12 }}>Type Scale</div>
            <div className="table-scroll-wrapper">
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    <th style={{ textAlign: 'left', padding: '8px', borderBottom: '2px solid #e5e7eb', fontSize: 12, textTransform: 'uppercase', color: '#5a6c7d' }}>Step</th>
                    <th style={{ textAlign: 'right', padding: '8px', borderBottom: '2px solid #e5e7eb', fontSize: 12, textTransform: 'uppercase', color: '#5a6c7d' }}>px</th>
                    <th style={{ textAlign: 'right', padding: '8px', borderBottom: '2px solid #e5e7eb', fontSize: 12, textTransform: 'uppercase', color: '#5a6c7d' }}>rem</th>
                    <th style={{ textAlign: 'right', padding: '8px', borderBottom: '2px solid #e5e7eb', fontSize: 12, textTransform: 'uppercase', color: '#5a6c7d' }}>em</th>
                    <th style={{ textAlign: 'left', padding: '8px', borderBottom: '2px solid #e5e7eb', fontSize: 12, textTransform: 'uppercase', color: '#5a6c7d' }}>Preview</th>
                  </tr>
                </thead>
                <tbody>
                  {scale.map(s => (
                    <tr key={s.step} style={{ background: s.step === 0 ? '#f0fdf4' : 'transparent' }}>
                      <td style={{ padding: '8px', borderBottom: '1px solid #f3f4f6', fontWeight: s.step === 0 ? 700 : 600, color: '#2c3e50' }}>{s.name}</td>
                      <td style={{ padding: '8px', borderBottom: '1px solid #f3f4f6', textAlign: 'right', fontFamily: 'monospace' }}>{s.px.toFixed(2)}</td>
                      <td style={{ padding: '8px', borderBottom: '1px solid #f3f4f6', textAlign: 'right', fontFamily: 'monospace' }}>{s.rem.toFixed(3)}</td>
                      <td style={{ padding: '8px', borderBottom: '1px solid #f3f4f6', textAlign: 'right', fontFamily: 'monospace' }}>{s.em.toFixed(3)}</td>
                      <td style={{ padding: '8px', borderBottom: '1px solid #f3f4f6' }}>
                        <span style={{ fontSize: `${Math.min(s.px, 48)}px`, lineHeight: 1.2, whiteSpace: 'nowrap' }}>
                          The quick brown fox
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="result-card">
            <div className="result-label" style={{ marginBottom: 12 }}>CSS Custom Properties</div>
            <pre style={{ background: '#1e293b', color: '#e2e8f0', padding: 16, borderRadius: 8, fontSize: 13, overflow: 'auto', fontFamily: 'monospace' }}>
{`:root {\n${generateCSS()}\n}`}
            </pre>
            <button className="edu-action" onClick={copyCSS} style={{ marginTop: 12 }}>
              {copied ? 'Copied!' : 'Copy CSS Custom Properties'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FontSizeScaleCalculator;
