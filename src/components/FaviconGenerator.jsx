import { useState, useRef, useEffect, useCallback } from 'react';
import './EducationCalculator.css';

const FaviconGenerator = () => {
  const [text, setText] = useState('AB');
  const [bgColor, setBgColor] = useState('#3b82f6');
  const [textColor, setTextColor] = useState('#ffffff');
  const [fontSizeRatio, setFontSizeRatio] = useState(50);
  const [borderRadius, setBorderRadius] = useState(50);
  const [selectedSize, setSelectedSize] = useState(64);
  const [copied, setCopied] = useState(false);

  const previewSizes = [16, 32, 64, 128];
  const downloadSizes = [16, 32, 64, 128, 192];
  const canvasRefs = useRef({});

  const drawFavicon = useCallback((canvas, size) => {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = size;
    canvas.height = size;

    ctx.clearRect(0, 0, size, size);

    const r = (borderRadius / 100) * (size / 2);

    ctx.beginPath();
    if (r > 0) {
      ctx.moveTo(r, 0);
      ctx.lineTo(size - r, 0);
      ctx.arcTo(size, 0, size, r, r);
      ctx.lineTo(size, size - r);
      ctx.arcTo(size, size, size - r, size, r);
      ctx.lineTo(r, size);
      ctx.arcTo(0, size, 0, size - r, r);
      ctx.lineTo(0, r);
      ctx.arcTo(0, 0, r, 0, r);
    } else {
      ctx.rect(0, 0, size, size);
    }
    ctx.closePath();
    ctx.fillStyle = bgColor;
    ctx.fill();

    const displayText = text.substring(0, 2);
    const calculatedFontSize = size * (fontSizeRatio / 100);
    ctx.fillStyle = textColor;
    ctx.font = `bold ${calculatedFontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(displayText, size / 2, size / 2 + calculatedFontSize * 0.03);
  }, [text, bgColor, textColor, fontSizeRatio, borderRadius]);

  useEffect(() => {
    previewSizes.forEach(size => {
      const canvas = canvasRefs.current[size];
      if (canvas) drawFavicon(canvas, size);
    });
    const mainCanvas = canvasRefs.current['main'];
    if (mainCanvas) drawFavicon(mainCanvas, 192);
  }, [text, bgColor, textColor, fontSizeRatio, borderRadius, drawFavicon]);

  const handleDownload = (size) => {
    const canvas = document.createElement('canvas');
    drawFavicon(canvas, size);
    const link = document.createElement('a');
    link.download = `favicon-${size}x${size}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const getHtmlTags = () => {
    return `<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="icon" type="image/png" sizes="192x192" href="/favicon-192x192.png">
<link rel="apple-touch-icon" sizes="192x192" href="/favicon-192x192.png">`;
  };

  const copyHtmlTags = () => {
    navigator.clipboard.writeText(getHtmlTags()).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const loadExample = (t, bg, tc, fs, br) => {
    setText(t);
    setBgColor(bg);
    setTextColor(tc);
    setFontSizeRatio(fs);
    setBorderRadius(br);
  };

  const examples = [
    { label: '"AB" blue circle', action: () => loadExample('AB', '#3b82f6', '#ffffff', 50, 50) },
    { label: '"X" red square', action: () => loadExample('X', '#dc2626', '#ffffff', 60, 0) },
    { label: '"JS" yellow', action: () => loadExample('JS', '#eab308', '#1e293b', 50, 20) },
    { label: '"SM" green circle', action: () => loadExample('SM', '#16a34a', '#ffffff', 50, 50) },
    { label: '"R" purple rounded', action: () => loadExample('R', '#7c3aed', '#ffffff', 60, 30) },
    { label: '"OK" dark minimal', action: () => loadExample('OK', '#1e293b', '#f8fafc', 45, 15) },
  ];

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Favicon Generator</h2>
        <p className="calculator-description">Generate a simple favicon from text or initials</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="edu-row">
            <div className="input-group">
              <label className="input-label">Text (1-2 chars)</label>
              <input
                type="text"
                className="calculator-input"
                value={text}
                onChange={(e) => setText(e.target.value.substring(0, 2))}
                maxLength={2}
                placeholder="AB"
              />
            </div>
            <div className="input-group">
              <label className="input-label">Background Color</label>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <input
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  style={{ width: '40px', height: '40px', border: 'none', cursor: 'pointer', borderRadius: '8px' }}
                />
                <input
                  type="text"
                  className="calculator-input"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  style={{ fontFamily: 'monospace' }}
                />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Text Color</label>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <input
                  type="color"
                  value={textColor}
                  onChange={(e) => setTextColor(e.target.value)}
                  style={{ width: '40px', height: '40px', border: 'none', cursor: 'pointer', borderRadius: '8px' }}
                />
                <input
                  type="text"
                  className="calculator-input"
                  value={textColor}
                  onChange={(e) => setTextColor(e.target.value)}
                  style={{ fontFamily: 'monospace' }}
                />
              </div>
            </div>
          </div>

          <div className="edu-row">
            <div className="input-group">
              <label className="input-label">Font Size: {fontSizeRatio}%</label>
              <input
                type="range"
                value={fontSizeRatio}
                onChange={(e) => setFontSizeRatio(parseInt(e.target.value))}
                min="20"
                max="90"
                style={{ width: '100%' }}
              />
            </div>
            <div className="input-group">
              <label className="input-label">Border Radius: {borderRadius}% {borderRadius === 50 ? '(circle)' : borderRadius === 0 ? '(square)' : ''}</label>
              <input
                type="range"
                value={borderRadius}
                onChange={(e) => setBorderRadius(parseInt(e.target.value))}
                min="0"
                max="50"
                style={{ width: '100%' }}
              />
            </div>
          </div>
        </div>

        <div className="result-card">
          <div className="result-label" style={{ marginBottom: '16px' }}>Large Preview</div>
          <div style={{ display: 'flex', justifyContent: 'center', padding: '20px' }}>
            <canvas
              ref={(el) => { canvasRefs.current['main'] = el; }}
              width={192}
              height={192}
              style={{ imageRendering: 'pixelated' }}
            />
          </div>
        </div>

        <div className="result-card">
          <div className="result-label" style={{ marginBottom: '16px' }}>Size Previews</div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '24px', flexWrap: 'wrap', justifyContent: 'center' }}>
            {previewSizes.map(size => (
              <div key={size} style={{ textAlign: 'center' }}>
                <canvas
                  ref={(el) => { canvasRefs.current[size] = el; }}
                  width={size}
                  height={size}
                  style={{ imageRendering: size <= 32 ? 'pixelated' : 'auto', border: '1px solid #e5e7eb', borderRadius: '4px' }}
                />
                <div style={{ fontSize: '11px', color: '#6b7280', marginTop: '4px', fontWeight: 600 }}>{size}x{size}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="result-card">
          <div className="result-label" style={{ marginBottom: '12px' }}>Download</div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {downloadSizes.map(size => (
              <button
                key={size}
                onClick={() => handleDownload(size)}
                style={{
                  padding: '8px 16px', borderRadius: '8px', border: '1px solid #e5e7eb',
                  background: selectedSize === size ? '#f0fdf4' : '#fff', cursor: 'pointer',
                  fontWeight: 600, fontSize: '13px', color: '#374151'
                }}
                onMouseDown={() => setSelectedSize(size)}
              >
                {size}x{size} PNG
              </button>
            ))}
          </div>
        </div>

        <div className="result-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <div className="result-label">HTML Link Tags</div>
            <button
              onClick={copyHtmlTags}
              style={{ fontSize: '12px', padding: '4px 12px', borderRadius: '6px', border: '1px solid #e5e7eb', background: copied ? '#f0fdf4' : '#fff', cursor: 'pointer', fontWeight: 600, color: copied ? '#166534' : '#374151' }}
            >
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
          <pre style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', fontSize: '12px', fontFamily: 'monospace', margin: 0, overflow: 'auto', whiteSpace: 'pre-wrap' }}>
            {getHtmlTags()}
          </pre>
        </div>

        <div className="quick-examples" style={{ padding: '16px' }}>
          <p className="examples-title" style={{ fontWeight: 600, marginBottom: '10px', fontSize: '14px', color: '#374151' }}>Try an example:</p>
          <div className="examples-grid">
            {examples.map((ex, i) => (
              <button key={i} className="example-button" onClick={ex.action}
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

export default FaviconGenerator;
