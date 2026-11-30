import { useState, useMemo, useCallback } from 'react';
import './EducationCalculator.css';

const hexToRgb = (hex) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? { r: parseInt(result[1], 16), g: parseInt(result[2], 16), b: parseInt(result[3], 16) } : null;
};

const rgbToHex = (r, g, b) => '#' + [r, g, b].map(x => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('');

const linearize = (c) => {
  c = c / 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
};

const relativeLuminance = (r, g, b) => {
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
};

const contrastRatio = (l1, l2) => {
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
};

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

const suggestAccessibleColor = (fgHex, bgHex, targetRatio) => {
  const fg = hexToRgb(fgHex);
  const bg = hexToRgb(bgHex);
  if (!fg || !bg) return null;

  const bgLum = relativeLuminance(bg.r, bg.g, bg.b);
  const fgHsl = rgbToHsl(fg.r, fg.g, fg.b);

  // Try adjusting lightness to meet target ratio
  for (let dir = -1; dir <= 1; dir += 2) {
    for (let step = 1; step <= 100; step++) {
      const newL = Math.max(0, Math.min(100, fgHsl.l + dir * step));
      const newRgb = hslToRgb(fgHsl.h, fgHsl.s, newL);
      const newLum = relativeLuminance(newRgb.r, newRgb.g, newRgb.b);
      const ratio = contrastRatio(newLum, bgLum);
      if (ratio >= targetRatio) {
        return rgbToHex(newRgb.r, newRgb.g, newRgb.b);
      }
    }
  }
  return null;
};

const ColorContrastChecker = () => {
  const [fgColor, setFgColor] = useState('#333333');
  const [bgColor, setBgColor] = useState('#ffffff');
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
    const fg = hexToRgb(fgColor);
    const bg = hexToRgb(bgColor);
    if (!fg || !bg) return null;

    const fgLum = relativeLuminance(fg.r, fg.g, fg.b);
    const bgLum = relativeLuminance(bg.r, bg.g, bg.b);
    const ratio = contrastRatio(fgLum, bgLum);

    return {
      ratio: Math.round(ratio * 100) / 100,
      aa: {
        normalText: ratio >= 4.5,
        largeText: ratio >= 3.0,
        uiComponents: ratio >= 3.0,
      },
      aaa: {
        normalText: ratio >= 7.0,
        largeText: ratio >= 4.5,
      },
    };
  }, [fgColor, bgColor]);

  const suggestion = useMemo(() => {
    if (!result || result.aa.normalText) return null;
    return suggestAccessibleColor(fgColor, bgColor, 4.5);
  }, [fgColor, bgColor, result]);

  const swapColors = () => {
    setFgColor(bgColor);
    setBgColor(fgColor);
  };

  const PassFail = ({ pass }) => (
    <span style={{
      display: 'inline-block',
      padding: '2px 10px',
      borderRadius: '6px',
      fontSize: '12px',
      fontWeight: 600,
      backgroundColor: pass ? '#d1fae5' : '#fee2e2',
      color: pass ? '#065f46' : '#991b1b',
    }}>
      {pass ? 'PASS' : 'FAIL'}
    </span>
  );

  const examples = [
    { label: 'Black on White (21:1)', fg: '#000000', bg: '#ffffff' },
    { label: 'Grey on White', fg: '#767676', bg: '#ffffff' },
    { label: 'Blue on White', fg: '#3b82f6', bg: '#ffffff' },
    { label: 'Red on Black', fg: '#ef4444', bg: '#000000' },
    { label: 'Yellow on White', fg: '#fbbf24', bg: '#ffffff' },
    { label: 'Dark on Light Grey', fg: '#1f2937', bg: '#f3f4f6' },
  ];

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Color Contrast Checker</h2>
        <p className="calculator-description">Check WCAG accessibility contrast ratios between foreground and background colors</p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
            <div className="input-group" style={{ flex: 1, minWidth: '180px' }}>
              <label className="input-label">Foreground Color</label>
              <div className="input-wrapper" style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <input
                  type="color"
                  value={fgColor}
                  onChange={(e) => setFgColor(e.target.value)}
                  style={{ width: '50px', height: '40px', border: 'none', cursor: 'pointer', borderRadius: '8px', padding: 0 }}
                />
                <input
                  className="calculator-input"
                  type="text"
                  value={fgColor}
                  onChange={(e) => handleHexInput(setFgColor)(e.target.value)}
                  maxLength={7}
                />
              </div>
            </div>

            <button
              onClick={swapColors}
              style={{
                padding: '10px 16px',
                borderRadius: '8px',
                border: '1px solid #d1d5db',
                background: '#f9fafb',
                cursor: 'pointer',
                fontSize: '18px',
                marginBottom: '2px',
              }}
              title="Swap foreground and background"
            >
              &#8596;
            </button>

            <div className="input-group" style={{ flex: 1, minWidth: '180px' }}>
              <label className="input-label">Background Color</label>
              <div className="input-wrapper" style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <input
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  style={{ width: '50px', height: '40px', border: 'none', cursor: 'pointer', borderRadius: '8px', padding: 0 }}
                />
                <input
                  className="calculator-input"
                  type="text"
                  value={bgColor}
                  onChange={(e) => handleHexInput(setBgColor)(e.target.value)}
                  maxLength={7}
                />
              </div>
            </div>
          </div>
        </div>

        {result && (
          <div className="calculator-results">
            {/* Live Preview */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
              <div style={{
                backgroundColor: bgColor,
                color: fgColor,
                padding: '24px',
                borderRadius: '12px',
                border: '1px solid #e5e7eb',
                textAlign: 'center',
              }}>
                <div style={{ fontSize: '24px', fontWeight: 700, marginBottom: '8px' }}>Aa</div>
                <div style={{ fontSize: '16px' }}>Normal text preview</div>
                <div style={{ fontSize: '12px', marginTop: '4px' }}>Small text sample</div>
              </div>
              <div style={{
                backgroundColor: fgColor,
                color: bgColor,
                padding: '24px',
                borderRadius: '12px',
                border: '1px solid #e5e7eb',
                textAlign: 'center',
              }}>
                <div style={{ fontSize: '24px', fontWeight: 700, marginBottom: '8px' }}>Aa</div>
                <div style={{ fontSize: '16px' }}>Inverted preview</div>
                <div style={{ fontSize: '12px', marginTop: '4px' }}>Small text sample</div>
              </div>
            </div>

            {/* Contrast Ratio */}
            <div style={{
              textAlign: 'center',
              padding: '20px',
              borderRadius: '12px',
              background: result.ratio >= 7 ? '#d1fae5' : result.ratio >= 4.5 ? '#fef3c7' : '#fee2e2',
              marginBottom: '20px',
            }}>
              <div style={{ fontSize: '36px', fontWeight: 700, color: '#1f2937' }}>{result.ratio}:1</div>
              <div style={{ fontSize: '14px', color: '#6b7280' }}>Contrast Ratio</div>
            </div>

            {/* WCAG Results */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div style={{ border: '1px solid #e5e7eb', borderRadius: '12px', padding: '16px' }}>
                <h4 style={{ margin: '0 0 12px', fontSize: '15px', color: '#374151' }}>WCAG AA</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '13px', color: '#6b7280' }}>Normal Text (4.5:1)</span>
                    <PassFail pass={result.aa.normalText} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '13px', color: '#6b7280' }}>Large Text (3:1)</span>
                    <PassFail pass={result.aa.largeText} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '13px', color: '#6b7280' }}>UI Components (3:1)</span>
                    <PassFail pass={result.aa.uiComponents} />
                  </div>
                </div>
              </div>

              <div style={{ border: '1px solid #e5e7eb', borderRadius: '12px', padding: '16px' }}>
                <h4 style={{ margin: '0 0 12px', fontSize: '15px', color: '#374151' }}>WCAG AAA</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '13px', color: '#6b7280' }}>Normal Text (7:1)</span>
                    <PassFail pass={result.aaa.normalText} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '13px', color: '#6b7280' }}>Large Text (4.5:1)</span>
                    <PassFail pass={result.aaa.largeText} />
                  </div>
                </div>
              </div>
            </div>

            {suggestion && (
              <div style={{
                marginTop: '16px',
                padding: '16px',
                borderRadius: '12px',
                background: '#fffbeb',
                border: '1px solid #fde68a',
              }}>
                <div style={{ fontSize: '14px', fontWeight: 600, color: '#92400e', marginBottom: '8px' }}>
                  Suggested Accessible Foreground Color
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '8px',
                    backgroundColor: suggestion,
                    border: '1px solid #d1d5db',
                  }} />
                  <span
                    style={{ fontFamily: 'monospace', fontSize: '15px', cursor: 'pointer', color: '#374151' }}
                    onClick={() => handleCopy(suggestion)}
                  >
                    {suggestion} {copied === suggestion ? '(Copied!)' : '(click to copy)'}
                  </span>
                  <button
                    onClick={() => setFgColor(suggestion)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: '6px',
                      border: '1px solid #d1d5db',
                      background: '#fff',
                      cursor: 'pointer',
                      fontSize: '12px',
                    }}
                  >
                    Apply
                  </button>
                </div>
              </div>
            )}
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
              onClick={() => { setFgColor(ex.fg); setBgColor(ex.bg); }}
            >
              <span style={{
                display: 'inline-block',
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                backgroundColor: ex.fg,
                border: '1px solid #d1d5db',
                marginRight: '4px',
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

export default ColorContrastChecker;
