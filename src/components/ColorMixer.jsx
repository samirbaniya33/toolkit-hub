import { useState, useMemo, useCallback } from 'react';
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
  let r, g, b2;
  if (s === 0) { r = g = b2 = l; }
  else {
    const hue2rgb = (p, q, t) => { if (t < 0) t += 1; if (t > 1) t -= 1; if (t < 1 / 6) return p + (q - p) * 6 * t; if (t < 1 / 2) return q; if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6; return p; };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3); g = hue2rgb(p, q, h); b2 = hue2rgb(p, q, h - 1 / 3);
  }
  return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b2 * 255) };
};

// Approximate RGB to LAB
const rgbToLab = (r, g, b) => {
  // RGB to XYZ
  let rr = r / 255, gg = g / 255, bb = b / 255;
  rr = rr > 0.04045 ? Math.pow((rr + 0.055) / 1.055, 2.4) : rr / 12.92;
  gg = gg > 0.04045 ? Math.pow((gg + 0.055) / 1.055, 2.4) : gg / 12.92;
  bb = bb > 0.04045 ? Math.pow((bb + 0.055) / 1.055, 2.4) : bb / 12.92;
  let x = (rr * 0.4124564 + gg * 0.3575761 + bb * 0.1804375) / 0.95047;
  let y = (rr * 0.2126729 + gg * 0.7151522 + bb * 0.0721750) / 1.00000;
  let z = (rr * 0.0193339 + gg * 0.1191920 + bb * 0.9503041) / 1.08883;
  const f = (t) => t > 0.008856 ? Math.pow(t, 1 / 3) : 7.787 * t + 16 / 116;
  x = f(x); y = f(y); z = f(z);
  return { L: 116 * y - 16, a: 500 * (x - y), b: 200 * (y - z) };
};

const labToRgb = (L, a, b) => {
  let y = (L + 16) / 116;
  let x = a / 500 + y;
  let z = y - b / 200;
  const finv = (t) => t > 0.206896 ? t * t * t : (t - 16 / 116) / 7.787;
  x = finv(x) * 0.95047;
  y = finv(y) * 1.00000;
  z = finv(z) * 1.08883;
  let rr = x * 3.2404542 - y * 1.5371385 - z * 0.4985314;
  let gg = -x * 0.9692660 + y * 1.8760108 + z * 0.0415560;
  let bb = x * 0.0556434 - y * 0.2040259 + z * 1.0572252;
  const gamma = (c) => c > 0.0031308 ? 1.055 * Math.pow(c, 1 / 2.4) - 0.055 : 12.92 * c;
  rr = gamma(rr); gg = gamma(gg); bb = gamma(bb);
  return {
    r: Math.max(0, Math.min(255, Math.round(rr * 255))),
    g: Math.max(0, Math.min(255, Math.round(gg * 255))),
    b: Math.max(0, Math.min(255, Math.round(bb * 255))),
  };
};

const mixRgb = (c1, c2, ratio) => {
  const t = ratio / 100;
  return {
    r: Math.round(c1.r * (1 - t) + c2.r * t),
    g: Math.round(c1.g * (1 - t) + c2.g * t),
    b: Math.round(c1.b * (1 - t) + c2.b * t),
  };
};

const mixHsl = (c1, c2, ratio) => {
  const t = ratio / 100;
  const hsl1 = rgbToHsl(c1.r, c1.g, c1.b);
  const hsl2 = rgbToHsl(c2.r, c2.g, c2.b);
  // Handle hue wrapping
  let h1 = hsl1.h, h2 = hsl2.h;
  if (Math.abs(h2 - h1) > 180) {
    if (h1 < h2) h1 += 360; else h2 += 360;
  }
  const h = ((h1 * (1 - t) + h2 * t) % 360 + 360) % 360;
  const s = hsl1.s * (1 - t) + hsl2.s * t;
  const l = hsl1.l * (1 - t) + hsl2.l * t;
  return hslToRgb(Math.round(h), Math.round(s), Math.round(l));
};

const mixLab = (c1, c2, ratio) => {
  const t = ratio / 100;
  const lab1 = rgbToLab(c1.r, c1.g, c1.b);
  const lab2 = rgbToLab(c2.r, c2.g, c2.b);
  return labToRgb(
    lab1.L * (1 - t) + lab2.L * t,
    lab1.a * (1 - t) + lab2.a * t,
    lab1.b * (1 - t) + lab2.b * t,
  );
};

const ColorMixer = () => {
  const [color1, setColor1] = useState('#ff0000');
  const [color2, setColor2] = useState('#0000ff');
  const [ratio, setRatio] = useState(50);
  const [copied, setCopied] = useState('');

  const handleCopy = useCallback((text) => {
    navigator.clipboard.writeText(text);
    setCopied(text);
    setTimeout(() => setCopied(''), 1500);
  }, []);

  const handleHexInput = (setter) => (val) => {
    if (!val.startsWith('#')) val = '#' + val;
    setter(val);
  };

  const result = useMemo(() => {
    const c1 = hexToRgb(color1);
    const c2 = hexToRgb(color2);
    if (!c1 || !c2) return null;

    const rgbMix = mixRgb(c1, c2, ratio);
    const hslMix = mixHsl(c1, c2, ratio);
    const labMix = mixLab(c1, c2, ratio);

    const toInfo = (rgb) => ({
      rgb,
      hex: rgbToHex(rgb.r, rgb.g, rgb.b),
      hsl: rgbToHsl(rgb.r, rgb.g, rgb.b),
    });

    // Generate gradient steps
    const steps = [];
    for (let i = 0; i <= 10; i++) {
      const t = i * 10;
      const stepRgb = mixRgb(c1, c2, t);
      steps.push(rgbToHex(stepRgb.r, stepRgb.g, stepRgb.b));
    }

    return {
      rgb: toInfo(rgbMix),
      hsl: toInfo(hslMix),
      lab: toInfo(labMix),
      steps,
    };
  }, [color1, color2, ratio]);

  const ColorResult = ({ label, info }) => (
    <div
      style={{
        borderRadius: '12px',
        overflow: 'hidden',
        border: '1px solid #e5e7eb',
        cursor: 'pointer',
      }}
      onClick={() => handleCopy(info.hex)}
    >
      <div style={{ height: '60px', backgroundColor: info.hex }} />
      <div style={{ padding: '12px' }}>
        <div style={{ fontWeight: 600, fontSize: '13px', color: '#374151', marginBottom: '4px' }}>{label}</div>
        <div style={{ fontFamily: 'monospace', fontSize: '14px', fontWeight: 600 }}>
          {info.hex}
          {copied === info.hex && <span style={{ color: '#10b981', marginLeft: '6px', fontSize: '11px' }}>Copied!</span>}
        </div>
        <div style={{ fontSize: '12px', color: '#6b7280' }}>RGB({info.rgb.r}, {info.rgb.g}, {info.rgb.b})</div>
        <div style={{ fontSize: '12px', color: '#6b7280' }}>HSL({info.hsl.h}, {info.hsl.s}%, {info.hsl.l}%)</div>
      </div>
    </div>
  );

  const examples = [
    { label: 'Red + Blue = Purple', c1: '#ff0000', c2: '#0000ff', r: 50 },
    { label: 'Yellow + Blue = Green', c1: '#ffff00', c2: '#0000ff', r: 50 },
    { label: 'White + Black = Grey', c1: '#ffffff', c2: '#000000', r: 50 },
    { label: 'Red + Yellow = Orange', c1: '#ff0000', c2: '#ffff00', r: 50 },
    { label: 'Cyan + Magenta', c1: '#00ffff', c2: '#ff00ff', r: 50 },
    { label: 'Blue 25% + Green 75%', c1: '#3b82f6', c2: '#10b981', r: 75 },
  ];

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Color Mixer</h2>
        <p className="calculator-description">Mix two colors together in RGB, HSL, and LAB color spaces</p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
            <div className="input-group" style={{ flex: 1, minWidth: '160px' }}>
              <label className="input-label">Color 1</label>
              <div className="input-wrapper" style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <input
                  type="color"
                  value={color1}
                  onChange={(e) => setColor1(e.target.value)}
                  style={{ width: '50px', height: '40px', border: 'none', cursor: 'pointer', borderRadius: '8px', padding: 0 }}
                />
                <input
                  className="calculator-input"
                  type="text"
                  value={color1}
                  onChange={(e) => handleHexInput(setColor1)(e.target.value)}
                  maxLength={7}
                />
              </div>
            </div>

            <div className="input-group" style={{ flex: 1, minWidth: '160px' }}>
              <label className="input-label">Color 2</label>
              <div className="input-wrapper" style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <input
                  type="color"
                  value={color2}
                  onChange={(e) => setColor2(e.target.value)}
                  style={{ width: '50px', height: '40px', border: 'none', cursor: 'pointer', borderRadius: '8px', padding: 0 }}
                />
                <input
                  className="calculator-input"
                  type="text"
                  value={color2}
                  onChange={(e) => handleHexInput(setColor2)(e.target.value)}
                  maxLength={7}
                />
              </div>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Mix Ratio: {ratio}% (Color 2)</label>
            <div className="input-wrapper" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ fontSize: '12px', color: '#6b7280', whiteSpace: 'nowrap' }}>Color 1</span>
              <input
                type="range"
                min="0"
                max="100"
                value={ratio}
                onChange={(e) => setRatio(Number(e.target.value))}
                style={{ flex: 1 }}
              />
              <span style={{ fontSize: '12px', color: '#6b7280', whiteSpace: 'nowrap' }}>Color 2</span>
            </div>
          </div>
        </div>

        {result && (
          <div className="calculator-results">
            {/* Gradient Strip */}
            <div style={{ marginBottom: '20px' }}>
              <div style={{ fontSize: '14px', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>Gradient (11 steps)</div>
              <div style={{
                display: 'flex',
                borderRadius: '12px',
                overflow: 'hidden',
                height: '50px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              }}>
                {result.steps.map((hex, i) => (
                  <div
                    key={i}
                    style={{
                      flex: 1,
                      backgroundColor: hex,
                      cursor: 'pointer',
                      position: 'relative',
                    }}
                    onClick={() => handleCopy(hex)}
                    title={hex}
                  />
                ))}
              </div>
            </div>

            {/* Mixed Results */}
            <div style={{ fontSize: '14px', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>
              Mixed Results at {ratio}%
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '16px' }}>
              <ColorResult label="RGB Mix" info={result.rgb} />
              <ColorResult label="HSL Mix" info={result.hsl} />
              <ColorResult label="LAB Mix (approx)" info={result.lab} />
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
              onClick={() => { setColor1(ex.c1); setColor2(ex.c2); setRatio(ex.r); }}
            >
              <span style={{
                display: 'inline-flex',
                gap: '2px',
                marginRight: '6px',
                verticalAlign: 'middle',
              }}>
                <span style={{ display: 'inline-block', width: '10px', height: '10px', borderRadius: '50%', backgroundColor: ex.c1 }} />
                <span style={{ display: 'inline-block', width: '10px', height: '10px', borderRadius: '50%', backgroundColor: ex.c2 }} />
              </span>
              {ex.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ColorMixer;
