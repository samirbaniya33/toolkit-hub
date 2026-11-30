import { useState, useMemo, useCallback } from 'react';
import './EducationCalculator.css';

const hexToRgb = (hex) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? { r: parseInt(result[1], 16), g: parseInt(result[2], 16), b: parseInt(result[3], 16) } : null;
};

const rgbToHex = (r, g, b) => '#' + [r, g, b].map(x => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('');

const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));

const simulateProtanopia = (r, g, b) => ({
  r: clamp(0.567 * r + 0.433 * g),
  g: clamp(0.558 * r + 0.442 * g),
  b: clamp(0.242 * r + 0.758 * b),
});

const simulateDeuteranopia = (r, g, b) => ({
  r: clamp(0.625 * r + 0.375 * g),
  g: clamp(0.7 * r + 0.3 * g),
  b: clamp(0.3 * r + 0.7 * b),
});

const simulateTritanopia = (r, g, b) => ({
  r: clamp(0.95 * r + 0.05 * g),
  g: clamp(0.433 * g + 0.567 * b),
  b: clamp(0.475 * g + 0.525 * b),
});

const simulateAchromatopsia = (r, g, b) => {
  const gray = clamp(0.299 * r + 0.587 * g + 0.114 * b);
  return { r: gray, g: gray, b: gray };
};

const simTypes = [
  { key: 'protanopia', label: 'Protanopia', desc: 'No red cones', fn: simulateProtanopia },
  { key: 'deuteranopia', label: 'Deuteranopia', desc: 'No green cones', fn: simulateDeuteranopia },
  { key: 'tritanopia', label: 'Tritanopia', desc: 'No blue cones', fn: simulateTritanopia },
  { key: 'achromatopsia', label: 'Achromatopsia', desc: 'Total color blindness', fn: simulateAchromatopsia },
];

const simulateColor = (hex) => {
  const rgb = hexToRgb(hex);
  if (!rgb) return null;
  const results = {};
  for (const sim of simTypes) {
    const simRgb = sim.fn(rgb.r, rgb.g, rgb.b);
    results[sim.key] = {
      rgb: simRgb,
      hex: rgbToHex(simRgb.r, simRgb.g, simRgb.b),
    };
  }
  return results;
};

const ColorBlindnessSimulator = () => {
  const [singleColor, setSingleColor] = useState('#ef4444');
  const [paletteInput, setPaletteInput] = useState('');
  const [mode, setMode] = useState('single'); // 'single' or 'palette'
  const [copied, setCopied] = useState('');

  const handleCopy = useCallback((text) => {
    navigator.clipboard.writeText(text);
    setCopied(text);
    setTimeout(() => setCopied(''), 1500);
  }, []);

  const handleHexInput = (val) => {
    if (!val.startsWith('#')) val = '#' + val;
    setSingleColor(val);
  };

  const singleResult = useMemo(() => simulateColor(singleColor), [singleColor]);

  const paletteColors = useMemo(() => {
    if (!paletteInput.trim()) return [];
    return paletteInput
      .split(',')
      .map(c => c.trim())
      .filter(c => /^#?[a-f\d]{6}$/i.test(c))
      .map(c => (c.startsWith('#') ? c : '#' + c));
  }, [paletteInput]);

  const paletteResults = useMemo(() => {
    return paletteColors.map(hex => ({
      hex,
      simulations: simulateColor(hex),
    }));
  }, [paletteColors]);

  const SwatchCard = ({ label, hex, desc, onClick }) => (
    <div
      onClick={onClick}
      style={{
        borderRadius: '10px',
        overflow: 'hidden',
        border: '1px solid #e5e7eb',
        cursor: 'pointer',
        minWidth: '120px',
        flex: '1 1 120px',
      }}
    >
      <div style={{ height: '60px', backgroundColor: hex }} />
      <div style={{ padding: '8px 10px' }}>
        <div style={{ fontSize: '12px', fontWeight: 600, color: '#374151' }}>{label}</div>
        {desc && <div style={{ fontSize: '11px', color: '#9ca3af' }}>{desc}</div>}
        <div style={{ fontFamily: 'monospace', fontSize: '12px', color: '#6b7280', marginTop: '2px' }}>
          {hex}
          {copied === hex + label && <span style={{ color: '#10b981', fontSize: '10px', marginLeft: '4px' }}>Copied!</span>}
        </div>
      </div>
    </div>
  );

  const examples = [
    { label: '#ef4444 (Red)', value: '#ef4444', type: 'single' },
    { label: '#10b981 (Green)', value: '#10b981', type: 'single' },
    { label: '#3b82f6 (Blue)', value: '#3b82f6', type: 'single' },
    { label: '#f59e0b (Amber)', value: '#f59e0b', type: 'single' },
    { label: 'Traffic Lights', value: '#ef4444, #f59e0b, #10b981', type: 'palette' },
    { label: 'Brand Palette', value: '#3b82f6, #8b5cf6, #ec4899, #f59e0b', type: 'palette' },
  ];

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Color Blindness Simulator</h2>
        <p className="calculator-description">Preview how colors appear to people with different types of color vision deficiency</p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Mode</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={() => setMode('single')}
                style={{
                  padding: '8px 20px',
                  borderRadius: '8px',
                  border: mode === 'single' ? '2px solid #3b82f6' : '1px solid #d1d5db',
                  background: mode === 'single' ? '#eff6ff' : '#fff',
                  color: mode === 'single' ? '#3b82f6' : '#374151',
                  fontWeight: mode === 'single' ? 600 : 400,
                  cursor: 'pointer',
                  fontSize: '13px',
                }}
              >
                Single Color
              </button>
              <button
                onClick={() => setMode('palette')}
                style={{
                  padding: '8px 20px',
                  borderRadius: '8px',
                  border: mode === 'palette' ? '2px solid #3b82f6' : '1px solid #d1d5db',
                  background: mode === 'palette' ? '#eff6ff' : '#fff',
                  color: mode === 'palette' ? '#3b82f6' : '#374151',
                  fontWeight: mode === 'palette' ? 600 : 400,
                  cursor: 'pointer',
                  fontSize: '13px',
                }}
              >
                Palette
              </button>
            </div>
          </div>

          {mode === 'single' ? (
            <div className="input-group">
              <label className="input-label">Color</label>
              <div className="input-wrapper" style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <input
                  type="color"
                  value={singleColor}
                  onChange={(e) => setSingleColor(e.target.value)}
                  style={{ width: '50px', height: '40px', border: 'none', cursor: 'pointer', borderRadius: '8px', padding: 0 }}
                />
                <input
                  className="calculator-input"
                  type="text"
                  value={singleColor}
                  onChange={(e) => handleHexInput(e.target.value)}
                  placeholder="#ef4444"
                  maxLength={7}
                />
              </div>
            </div>
          ) : (
            <div className="input-group">
              <label className="input-label">Palette (comma-separated hex values)</label>
              <div className="input-wrapper">
                <input
                  className="calculator-input"
                  type="text"
                  value={paletteInput}
                  onChange={(e) => setPaletteInput(e.target.value)}
                  placeholder="#ef4444, #f59e0b, #10b981"
                />
              </div>
            </div>
          )}
        </div>

        {mode === 'single' && singleResult && (
          <div className="calculator-results">
            <div style={{ fontSize: '14px', fontWeight: 600, color: '#374151', marginBottom: '12px' }}>
              Simulation Results
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
              <SwatchCard
                label="Original"
                hex={singleColor}
                desc="Normal vision"
                onClick={() => handleCopy(singleColor)}
              />
              {simTypes.map((sim) => (
                <SwatchCard
                  key={sim.key}
                  label={sim.label}
                  hex={singleResult[sim.key].hex}
                  desc={sim.desc}
                  onClick={() => { handleCopy(singleResult[sim.key].hex); setCopied(singleResult[sim.key].hex + sim.label); }}
                />
              ))}
            </div>

            {/* Comparison strip */}
            <div style={{ marginTop: '20px' }}>
              <div style={{ fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>Side-by-Side Comparison</div>
              <div style={{
                display: 'flex',
                borderRadius: '12px',
                overflow: 'hidden',
                height: '50px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              }}>
                <div style={{ flex: 1, backgroundColor: singleColor, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ fontSize: '10px', color: '#fff', textShadow: '0 1px 2px rgba(0,0,0,0.5)', fontWeight: 600 }}>Original</span>
                </div>
                {simTypes.map((sim) => (
                  <div
                    key={sim.key}
                    style={{ flex: 1, backgroundColor: singleResult[sim.key].hex, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  >
                    <span style={{ fontSize: '9px', color: '#fff', textShadow: '0 1px 2px rgba(0,0,0,0.5)', fontWeight: 600, textAlign: 'center', lineHeight: 1.2 }}>
                      {sim.label.slice(0, 6)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {mode === 'palette' && paletteResults.length > 0 && (
          <div className="calculator-results">
            <div style={{ fontSize: '14px', fontWeight: 600, color: '#374151', marginBottom: '12px' }}>
              Palette Simulation ({paletteResults.length} colors)
            </div>

            {/* Original palette strip */}
            <div style={{ marginBottom: '16px' }}>
              <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>Original</div>
              <div style={{ display: 'flex', borderRadius: '8px', overflow: 'hidden', height: '40px' }}>
                {paletteResults.map((c, i) => (
                  <div key={i} style={{ flex: 1, backgroundColor: c.hex }} title={c.hex} />
                ))}
              </div>
            </div>

            {/* Simulated palette strips */}
            {simTypes.map((sim) => (
              <div key={sim.key} style={{ marginBottom: '16px' }}>
                <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '4px' }}>{sim.label} ({sim.desc})</div>
                <div style={{ display: 'flex', borderRadius: '8px', overflow: 'hidden', height: '40px' }}>
                  {paletteResults.map((c, i) => (
                    <div key={i} style={{ flex: 1, backgroundColor: c.simulations[sim.key].hex }} title={c.simulations[sim.key].hex} />
                  ))}
                </div>
              </div>
            ))}

            {/* Detail table */}
            <div style={{ overflowX: 'auto', marginTop: '16px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                    <th style={{ padding: '8px', textAlign: 'left', color: '#374151' }}>Original</th>
                    {simTypes.map(s => (
                      <th key={s.key} style={{ padding: '8px', textAlign: 'left', color: '#374151' }}>{s.label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {paletteResults.map((c, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid #f3f4f6' }}>
                      <td style={{ padding: '8px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ width: '20px', height: '20px', borderRadius: '4px', backgroundColor: c.hex, display: 'inline-block', border: '1px solid #e5e7eb' }} />
                          <span style={{ fontFamily: 'monospace' }}>{c.hex}</span>
                        </div>
                      </td>
                      {simTypes.map(s => (
                        <td key={s.key} style={{ padding: '8px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span style={{ width: '20px', height: '20px', borderRadius: '4px', backgroundColor: c.simulations[s.key].hex, display: 'inline-block', border: '1px solid #e5e7eb' }} />
                            <span style={{ fontFamily: 'monospace' }}>{c.simulations[s.key].hex}</span>
                          </div>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <div className="quick-examples">
        <p className="examples-title">Examples:</p>
        <div className="examples-grid">
          {examples.map((ex) => (
            <button
              key={ex.label}
              className="example-button"
              onClick={() => {
                if (ex.type === 'single') {
                  setMode('single');
                  setSingleColor(ex.value);
                } else {
                  setMode('palette');
                  setPaletteInput(ex.value);
                }
              }}
            >
              {ex.type === 'single' && (
                <span style={{
                  display: 'inline-block',
                  width: '12px',
                  height: '12px',
                  borderRadius: '50%',
                  backgroundColor: ex.value,
                  marginRight: '6px',
                  verticalAlign: 'middle',
                }} />
              )}
              {ex.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ColorBlindnessSimulator;
