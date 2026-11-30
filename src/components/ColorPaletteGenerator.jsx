import { useState, useCallback } from 'react';
import './EducationCalculator.css';

const hexToRgb = (hex) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? { r: parseInt(result[1], 16), g: parseInt(result[2], 16), b: parseInt(result[3], 16) } : null;
};

const rgbToHex = (r, g, b) => '#' + [r, g, b].map(x => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('');

const rgbToHsl = (r, g, b) => {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;
  if (max === min) { h = s = 0; }
  else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
      default: h = 0;
    }
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
};

const hslToRgb = (h, s, l) => {
  h /= 360; s /= 100; l /= 100;
  let r, g, b;
  if (s === 0) { r = g = b = l; }
  else {
    const hue2rgb = (p, q, t) => { if (t < 0) t += 1; if (t > 1) t -= 1; if (t < 1 / 6) return p + (q - p) * 6 * t; if (t < 1 / 2) return q; if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6; return p; };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3); g = hue2rgb(p, q, h); b = hue2rgb(p, q, h - 1 / 3);
  }
  return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) };
};

const modes = ['Complementary', 'Analogous', 'Triadic', 'Tetradic', 'Monochromatic', 'Split-Complementary'];

const generatePalette = (hex, mode) => {
  const rgb = hexToRgb(hex);
  if (!rgb) return [];
  const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
  const { h, s, l } = hsl;
  const wrap = (deg) => ((deg % 360) + 360) % 360;

  const makeColor = (hue, sat, lit) => {
    const clamped = { h: wrap(hue), s: Math.max(0, Math.min(100, sat)), l: Math.max(0, Math.min(100, lit)) };
    const cRgb = hslToRgb(clamped.h, clamped.s, clamped.l);
    const cHex = rgbToHex(cRgb.r, cRgb.g, cRgb.b);
    return { hex: cHex, rgb: cRgb, hsl: clamped };
  };

  const base = makeColor(h, s, l);

  switch (mode) {
    case 'Complementary':
      return [base, makeColor(h + 180, s, l)];
    case 'Analogous':
      return [makeColor(h - 30, s, l), base, makeColor(h + 30, s, l)];
    case 'Triadic':
      return [base, makeColor(h + 120, s, l), makeColor(h + 240, s, l)];
    case 'Tetradic':
      return [base, makeColor(h + 90, s, l), makeColor(h + 180, s, l), makeColor(h + 270, s, l)];
    case 'Monochromatic':
      return [makeColor(h, s, 20), makeColor(h, s, 40), makeColor(h, s, 60), makeColor(h, s, 80)];
    case 'Split-Complementary':
      return [base, makeColor(h + 150, s, l), makeColor(h + 210, s, l)];
    default:
      return [base];
  }
};

const ColorPaletteGenerator = () => {
  const [baseColor, setBaseColor] = useState('#3b82f6');
  const [mode, setMode] = useState('Complementary');
  const [copied, setCopied] = useState('');

  const palette = generatePalette(baseColor, mode);

  const handleCopy = useCallback((text) => {
    navigator.clipboard.writeText(text);
    setCopied(text);
    setTimeout(() => setCopied(''), 1500);
  }, []);

  const handleHexInput = (val) => {
    if (val.startsWith('#')) setBaseColor(val);
    else setBaseColor('#' + val);
  };

  const examples = [
    { label: '#3b82f6 (Blue)', value: '#3b82f6' },
    { label: '#ef4444 (Red)', value: '#ef4444' },
    { label: '#10b981 (Green)', value: '#10b981' },
    { label: '#f59e0b (Amber)', value: '#f59e0b' },
    { label: '#8b5cf6 (Violet)', value: '#8b5cf6' },
    { label: '#ec4899 (Pink)', value: '#ec4899' },
  ];

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Color Palette Generator</h2>
        <p className="calculator-description">Generate harmonious color palettes from a base color using color theory</p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Base Color</label>
            <div className="input-wrapper" style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <input
                type="color"
                value={baseColor}
                onChange={(e) => setBaseColor(e.target.value)}
                style={{ width: '50px', height: '40px', border: 'none', cursor: 'pointer', borderRadius: '8px', padding: 0 }}
              />
              <input
                className="calculator-input"
                type="text"
                value={baseColor}
                onChange={(e) => handleHexInput(e.target.value)}
                placeholder="#3b82f6"
                maxLength={7}
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Harmony Mode</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {modes.map((m) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '8px',
                    border: mode === m ? '2px solid #3b82f6' : '1px solid #d1d5db',
                    background: mode === m ? '#eff6ff' : '#fff',
                    color: mode === m ? '#3b82f6' : '#374151',
                    fontWeight: mode === m ? 600 : 400,
                    cursor: 'pointer',
                    fontSize: '13px',
                  }}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
        </div>

        {palette.length > 0 && (
          <div className="calculator-results">
            <div style={{
              display: 'flex',
              borderRadius: '12px',
              overflow: 'hidden',
              height: '60px',
              marginBottom: '20px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            }}>
              {palette.map((c, i) => (
                <div
                  key={i}
                  style={{ flex: 1, backgroundColor: c.hex, cursor: 'pointer', position: 'relative' }}
                  onClick={() => handleCopy(c.hex)}
                  title={`Click to copy ${c.hex}`}
                />
              ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '16px' }}>
              {palette.map((c, i) => (
                <div
                  key={i}
                  onClick={() => handleCopy(c.hex)}
                  style={{
                    borderRadius: '12px',
                    overflow: 'hidden',
                    border: '1px solid #e5e7eb',
                    cursor: 'pointer',
                    transition: 'transform 0.15s',
                  }}
                >
                  <div style={{ height: '80px', backgroundColor: c.hex }} />
                  <div style={{ padding: '12px', fontSize: '13px' }}>
                    <div style={{ fontWeight: 600, marginBottom: '4px' }}>
                      {c.hex.toUpperCase()}
                      {copied === c.hex && <span style={{ color: '#10b981', marginLeft: '6px', fontSize: '11px' }}>Copied!</span>}
                    </div>
                    <div style={{ color: '#6b7280' }}>RGB({c.rgb.r}, {c.rgb.g}, {c.rgb.b})</div>
                    <div style={{ color: '#6b7280' }}>HSL({c.hsl.h}, {c.hsl.s}%, {c.hsl.l}%)</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="quick-examples">
        <p className="examples-title">Examples:</p>
        <div className="examples-grid">
          {examples.map((ex) => (
            <button key={ex.value} className="example-button" onClick={() => setBaseColor(ex.value)}>
              <span style={{
                display: 'inline-block',
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                backgroundColor: ex.value,
                marginRight: '6px',
                verticalAlign: 'middle',
              }} />
              {ex.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ColorPaletteGenerator;
