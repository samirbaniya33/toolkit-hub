import { useState, useMemo } from 'react';
import './EducationCalculator.css';

const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));

const COMMON_RATIOS = [
  { ratio: '1:1', w: 1, h: 1, resolutions: ['1080x1080', '1024x1024', '512x512'] },
  { ratio: '4:3', w: 4, h: 3, resolutions: ['1024x768', '1600x1200', '2048x1536'] },
  { ratio: '16:9', w: 16, h: 9, resolutions: ['1920x1080', '2560x1440', '3840x2160'] },
  { ratio: '21:9', w: 21, h: 9, resolutions: ['2560x1080', '3440x1440', '5120x2160'] },
  { ratio: '3:2', w: 3, h: 2, resolutions: ['1080x720', '1440x960', '6000x4000'] },
  { ratio: '2:3', w: 2, h: 3, resolutions: ['720x1080', '1000x1500', '4000x6000'] },
  { ratio: '9:16', w: 9, h: 16, resolutions: ['1080x1920', '720x1280', '1170x2080'] },
];

const EXAMPLES = [
  { label: '1920 x 1080', w: 1920, h: 1080 },
  { label: '4000 x 3000', w: 4000, h: 3000 },
  { label: 'Instagram 1080 x 1080', w: 1080, h: 1080 },
  { label: 'iPhone 1170 x 2532', w: 1170, h: 2532 },
  { label: '2560 x 1440', w: 2560, h: 1440 },
  { label: 'A4 Paper 2480 x 3508', w: 2480, h: 3508 },
];

const AspectRatioCalculator = () => {
  const [mode, setMode] = useState('calculate');
  const [width, setWidth] = useState(1920);
  const [height, setHeight] = useState(1080);
  const [newWidth, setNewWidth] = useState('');
  const [newHeight, setNewHeight] = useState('');
  const [lockDimension, setLockDimension] = useState('width');

  const simplifiedRatio = useMemo(() => {
    if (!width || !height) return null;
    const d = gcd(Math.round(width), Math.round(height));
    return { w: Math.round(width) / d, h: Math.round(height) / d };
  }, [width, height]);

  const resized = useMemo(() => {
    if (!width || !height) return null;
    const ar = width / height;
    if (lockDimension === 'width' && newWidth) {
      return { w: Number(newWidth), h: Math.round(Number(newWidth) / ar) };
    }
    if (lockDimension === 'height' && newHeight) {
      return { w: Math.round(Number(newHeight) * ar), h: Number(newHeight) };
    }
    return null;
  }, [width, height, newWidth, newHeight, lockDimension]);

  const previewBox = (w, h, maxSize = 200) => {
    const ar = w / h;
    let pw, ph;
    if (ar >= 1) {
      pw = maxSize;
      ph = maxSize / ar;
    } else {
      ph = maxSize;
      pw = maxSize * ar;
    }
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 16 }}>
        <div style={{
          width: pw,
          height: ph,
          background: 'linear-gradient(135deg, #4CAF50 0%, #81C784 100%)',
          borderRadius: 4,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          fontWeight: 600,
          fontSize: 14,
        }}>
          {simplifiedRatio ? `${simplifiedRatio.w}:${simplifiedRatio.h}` : `${w}x${h}`}
        </div>
      </div>
    );
  };

  const loadExample = (ex) => {
    setWidth(ex.w);
    setHeight(ex.h);
    setMode('calculate');
  };

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Aspect Ratio Calculator</h2>
        <p className="calculator-description">Calculate, simplify, and resize aspect ratios</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="edu-row">
            <button className={mode === 'calculate' ? 'active' : ''} onClick={() => setMode('calculate')}>Calculate Ratio</button>
            <button className={mode === 'resize' ? 'active' : ''} onClick={() => setMode('resize')}>Resize</button>
            <button className={mode === 'common' ? 'active' : ''} onClick={() => setMode('common')}>Common Ratios</button>
          </div>

          {(mode === 'calculate' || mode === 'resize') && (
            <div className="edu-row">
              <div className="input-group">
                <label className="input-label">Width (px)</label>
                <input
                  className="calculator-input"
                  type="number"
                  value={width}
                  onChange={(e) => setWidth(Number(e.target.value) || 0)}
                />
              </div>
              <div className="input-group">
                <label className="input-label">Height (px)</label>
                <input
                  className="calculator-input"
                  type="number"
                  value={height}
                  onChange={(e) => setHeight(Number(e.target.value) || 0)}
                />
              </div>
            </div>
          )}

          {mode === 'resize' && (
            <>
              <div className="edu-row">
                <button className={lockDimension === 'width' ? 'active' : ''} onClick={() => setLockDimension('width')}>Set New Width</button>
                <button className={lockDimension === 'height' ? 'active' : ''} onClick={() => setLockDimension('height')}>Set New Height</button>
              </div>
              <div className="edu-row">
                {lockDimension === 'width' && (
                  <div className="input-group">
                    <label className="input-label">New Width (px)</label>
                    <input
                      className="calculator-input"
                      type="number"
                      value={newWidth}
                      onChange={(e) => setNewWidth(e.target.value)}
                      placeholder="Enter new width"
                    />
                  </div>
                )}
                {lockDimension === 'height' && (
                  <div className="input-group">
                    <label className="input-label">New Height (px)</label>
                    <input
                      className="calculator-input"
                      type="number"
                      value={newHeight}
                      onChange={(e) => setNewHeight(e.target.value)}
                      placeholder="Enter new height"
                    />
                  </div>
                )}
              </div>
            </>
          )}

          {mode !== 'common' && (
            <div className="edu-row" style={{ flexWrap: 'wrap' }}>
              {EXAMPLES.map((ex, i) => (
                <button key={i} onClick={() => loadExample(ex)}>{ex.label}</button>
              ))}
            </div>
          )}
        </div>

        {mode === 'calculate' && simplifiedRatio && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Aspect Ratio</div>
              <div className="result-value primary-value">{simplifiedRatio.w}:{simplifiedRatio.h}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Decimal</div>
              <div className="result-value">{(width / height).toFixed(4)}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Dimensions</div>
              <div className="result-value">{width} x {height}</div>
            </div>
            <div className="result-card" style={{ gridColumn: '1 / -1' }}>
              <div className="result-label">Visual Preview</div>
              {previewBox(width, height)}
            </div>
          </div>
        )}

        {mode === 'resize' && resized && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Resized Dimensions</div>
              <div className="result-value primary-value">{resized.w} x {resized.h}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Original</div>
              <div className="result-value">{width} x {height}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Ratio Maintained</div>
              <div className="result-value">{simplifiedRatio?.w}:{simplifiedRatio?.h}</div>
            </div>
            <div className="result-card" style={{ gridColumn: '1 / -1' }}>
              <div className="result-label">Visual Preview</div>
              {previewBox(resized.w, resized.h)}
            </div>
          </div>
        )}

        {mode === 'common' && (
          <div className="calculator-results" style={{ display: 'block' }}>
            <div className="result-card">
              <div className="result-label" style={{ marginBottom: 12 }}>Common Aspect Ratios</div>
              <div className="table-scroll-wrapper">
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'left', padding: '8px', borderBottom: '2px solid #e5e7eb', fontSize: 12, textTransform: 'uppercase', color: '#5a6c7d' }}>Ratio</th>
                      <th style={{ textAlign: 'left', padding: '8px', borderBottom: '2px solid #e5e7eb', fontSize: 12, textTransform: 'uppercase', color: '#5a6c7d' }}>Decimal</th>
                      <th style={{ textAlign: 'center', padding: '8px', borderBottom: '2px solid #e5e7eb', fontSize: 12, textTransform: 'uppercase', color: '#5a6c7d' }}>Shape</th>
                      <th style={{ textAlign: 'left', padding: '8px', borderBottom: '2px solid #e5e7eb', fontSize: 12, textTransform: 'uppercase', color: '#5a6c7d' }}>Common Resolutions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {COMMON_RATIOS.map(r => {
                      const ar = r.w / r.h;
                      const pw = ar >= 1 ? 60 : 60 * ar;
                      const ph = ar >= 1 ? 60 / ar : 60;
                      return (
                        <tr key={r.ratio}>
                          <td style={{ padding: '8px', borderBottom: '1px solid #f3f4f6', fontWeight: 700 }}>{r.ratio}</td>
                          <td style={{ padding: '8px', borderBottom: '1px solid #f3f4f6', fontFamily: 'monospace' }}>{(r.w / r.h).toFixed(3)}</td>
                          <td style={{ padding: '8px', borderBottom: '1px solid #f3f4f6', textAlign: 'center' }}>
                            <div style={{ display: 'inline-block', width: pw, height: ph, background: '#4CAF50', borderRadius: 2, opacity: 0.7 }} />
                          </td>
                          <td style={{ padding: '8px', borderBottom: '1px solid #f3f4f6', fontSize: 13 }}>{r.resolutions.join(', ')}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AspectRatioCalculator;
