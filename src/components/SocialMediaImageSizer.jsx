import { useState, useMemo } from 'react';
import './EducationCalculator.css';

const PLATFORMS = {
  Instagram: [
    { name: 'Post', w: 1080, h: 1080 },
    { name: 'Story', w: 1080, h: 1920 },
    { name: 'Reel', w: 1080, h: 1920 },
    { name: 'Profile', w: 320, h: 320 },
    { name: 'Landscape', w: 1080, h: 566 },
  ],
  Facebook: [
    { name: 'Post', w: 1200, h: 630 },
    { name: 'Cover', w: 820, h: 312 },
    { name: 'Profile', w: 170, h: 170 },
    { name: 'Story', w: 1080, h: 1920 },
    { name: 'Event', w: 1920, h: 1005 },
  ],
  'Twitter/X': [
    { name: 'Post', w: 1200, h: 675 },
    { name: 'Header', w: 1500, h: 500 },
    { name: 'Profile', w: 400, h: 400 },
  ],
  LinkedIn: [
    { name: 'Post', w: 1200, h: 627 },
    { name: 'Cover', w: 1584, h: 396 },
    { name: 'Profile', w: 400, h: 400 },
  ],
  YouTube: [
    { name: 'Thumbnail', w: 1280, h: 720 },
    { name: 'Channel Art', w: 2560, h: 1440 },
    { name: 'Profile', w: 800, h: 800 },
  ],
  TikTok: [
    { name: 'Video', w: 1080, h: 1920 },
    { name: 'Profile', w: 200, h: 200 },
  ],
  Pinterest: [
    { name: 'Pin', w: 1000, h: 1500 },
    { name: 'Profile', w: 165, h: 165 },
  ],
};

const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));

const EXAMPLES = [
  { label: 'Instagram Post', platform: 'Instagram' },
  { label: 'YouTube Thumbnail', platform: 'YouTube' },
  { label: 'LinkedIn Banner', platform: 'LinkedIn' },
  { label: 'Twitter Header', platform: 'Twitter/X' },
  { label: 'Facebook Cover', platform: 'Facebook' },
  { label: 'Pinterest Pin', platform: 'Pinterest' },
];

const SocialMediaImageSizer = () => {
  const [selectedPlatform, setSelectedPlatform] = useState('Instagram');
  const [mode, setMode] = useState('browse');
  const [customW, setCustomW] = useState('');
  const [customH, setCustomH] = useState('');

  const customMatches = useMemo(() => {
    if (!customW || !customH) return null;
    const w = Number(customW);
    const h = Number(customH);
    const d = gcd(w, h);
    const ratio = `${w / d}:${h / d}`;
    const ar = w / h;

    const matches = [];
    Object.entries(PLATFORMS).forEach(([platform, sizes]) => {
      sizes.forEach(size => {
        const sizeAr = size.w / size.h;
        if (Math.abs(ar - sizeAr) < 0.02) {
          matches.push({ platform, name: size.name, w: size.w, h: size.h });
        }
      });
    });

    return { ratio, matches, w, h };
  }, [customW, customH]);

  const platformColors = {
    Instagram: '#E1306C',
    Facebook: '#1877F2',
    'Twitter/X': '#1DA1F2',
    LinkedIn: '#0A66C2',
    YouTube: '#FF0000',
    TikTok: '#000000',
    Pinterest: '#E60023',
  };

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Social Media Image Sizer</h2>
        <p className="calculator-description">Find recommended image dimensions for every social media platform</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="edu-row">
            <button className={mode === 'browse' ? 'active' : ''} onClick={() => setMode('browse')}>Browse Platforms</button>
            <button className={mode === 'custom' ? 'active' : ''} onClick={() => setMode('custom')}>Check Custom Size</button>
          </div>

          {mode === 'browse' && (
            <>
              <div className="input-group">
                <label className="input-label">Platform</label>
                <select
                  className="calculator-input"
                  value={selectedPlatform}
                  onChange={(e) => setSelectedPlatform(e.target.value)}
                >
                  {Object.keys(PLATFORMS).map(p => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
              <div className="edu-row" style={{ flexWrap: 'wrap' }}>
                {EXAMPLES.map((ex, i) => (
                  <button key={i} onClick={() => { setSelectedPlatform(ex.platform); setMode('browse'); }}>{ex.label}</button>
                ))}
              </div>
            </>
          )}

          {mode === 'custom' && (
            <div className="edu-row">
              <div className="input-group">
                <label className="input-label">Width (px)</label>
                <input
                  className="calculator-input"
                  type="number"
                  value={customW}
                  onChange={(e) => setCustomW(e.target.value)}
                  placeholder="e.g. 1200"
                />
              </div>
              <div className="input-group">
                <label className="input-label">Height (px)</label>
                <input
                  className="calculator-input"
                  type="number"
                  value={customH}
                  onChange={(e) => setCustomH(e.target.value)}
                  placeholder="e.g. 630"
                />
              </div>
            </div>
          )}
        </div>

        {mode === 'browse' && (
          <div className="calculator-results" style={{ display: 'block' }}>
            <div className="result-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <div style={{ width: 12, height: 12, borderRadius: '50%', background: platformColors[selectedPlatform] || '#4CAF50' }} />
                <div className="result-label" style={{ margin: 0 }}>{selectedPlatform} Image Sizes</div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16 }}>
                {PLATFORMS[selectedPlatform].map((size, i) => {
                  const ar = size.w / size.h;
                  const maxW = 160;
                  const maxH = 100;
                  let pw, ph;
                  if (ar >= maxW / maxH) {
                    pw = maxW;
                    ph = maxW / ar;
                  } else {
                    ph = maxH;
                    pw = maxH * ar;
                  }
                  const d = gcd(size.w, size.h);
                  return (
                    <div key={i} style={{ background: '#f8fafc', borderRadius: 12, padding: 16, textAlign: 'center', border: '1px solid #e5e7eb' }}>
                      <div style={{ fontWeight: 700, fontSize: 14, color: '#2c3e50', marginBottom: 8 }}>{size.name}</div>
                      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8 }}>
                        <div style={{
                          width: pw,
                          height: ph,
                          background: `linear-gradient(135deg, ${platformColors[selectedPlatform] || '#4CAF50'}88, ${platformColors[selectedPlatform] || '#4CAF50'})`,
                          borderRadius: 4,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'white',
                          fontSize: 10,
                          fontWeight: 600,
                        }}>
                          {size.w / d}:{size.h / d}
                        </div>
                      </div>
                      <div style={{ fontWeight: 600, fontSize: 16, color: '#2c3e50' }}>{size.w} x {size.h}</div>
                      <div style={{ fontSize: 12, color: '#7f8c8d', marginTop: 4 }}>Ratio: {size.w / d}:{size.h / d}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="result-card" style={{ marginTop: 16 }}>
              <div className="result-label" style={{ marginBottom: 12 }}>All Platforms Overview</div>
              <div className="table-scroll-wrapper">
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'left', padding: '8px', borderBottom: '2px solid #e5e7eb', fontSize: 12, textTransform: 'uppercase', color: '#5a6c7d' }}>Platform</th>
                      <th style={{ textAlign: 'left', padding: '8px', borderBottom: '2px solid #e5e7eb', fontSize: 12, textTransform: 'uppercase', color: '#5a6c7d' }}>Type</th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '2px solid #e5e7eb', fontSize: 12, textTransform: 'uppercase', color: '#5a6c7d' }}>Width</th>
                      <th style={{ textAlign: 'right', padding: '8px', borderBottom: '2px solid #e5e7eb', fontSize: 12, textTransform: 'uppercase', color: '#5a6c7d' }}>Height</th>
                      <th style={{ textAlign: 'left', padding: '8px', borderBottom: '2px solid #e5e7eb', fontSize: 12, textTransform: 'uppercase', color: '#5a6c7d' }}>Ratio</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(PLATFORMS).map(([platform, sizes]) =>
                      sizes.map((size, i) => {
                        const d = gcd(size.w, size.h);
                        return (
                          <tr key={`${platform}-${i}`} style={{ background: platform === selectedPlatform ? '#f0fdf4' : 'transparent' }}>
                            {i === 0 ? (
                              <td style={{ padding: '8px', borderBottom: '1px solid #f3f4f6', fontWeight: 700, color: platformColors[platform] }} rowSpan={sizes.length}>{platform}</td>
                            ) : null}
                            <td style={{ padding: '8px', borderBottom: '1px solid #f3f4f6' }}>{size.name}</td>
                            <td style={{ padding: '8px', borderBottom: '1px solid #f3f4f6', textAlign: 'right', fontFamily: 'monospace' }}>{size.w}</td>
                            <td style={{ padding: '8px', borderBottom: '1px solid #f3f4f6', textAlign: 'right', fontFamily: 'monospace' }}>{size.h}</td>
                            <td style={{ padding: '8px', borderBottom: '1px solid #f3f4f6', fontFamily: 'monospace' }}>{size.w / d}:{size.h / d}</td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {mode === 'custom' && customMatches && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Aspect Ratio</div>
              <div className="result-value primary-value">{customMatches.ratio}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Dimensions</div>
              <div className="result-value">{customMatches.w} x {customMatches.h}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Matching Platforms</div>
              <div className="result-value">{customMatches.matches.length}</div>
            </div>
            {customMatches.matches.length > 0 && (
              <div className="result-card" style={{ gridColumn: '1 / -1' }}>
                <div className="result-label" style={{ marginBottom: 12 }}>Compatible Platform Sizes</div>
                <div className="table-scroll-wrapper">
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr>
                        <th style={{ textAlign: 'left', padding: '8px', borderBottom: '2px solid #e5e7eb', fontSize: 12, textTransform: 'uppercase', color: '#5a6c7d' }}>Platform</th>
                        <th style={{ textAlign: 'left', padding: '8px', borderBottom: '2px solid #e5e7eb', fontSize: 12, textTransform: 'uppercase', color: '#5a6c7d' }}>Type</th>
                        <th style={{ textAlign: 'right', padding: '8px', borderBottom: '2px solid #e5e7eb', fontSize: 12, textTransform: 'uppercase', color: '#5a6c7d' }}>Recommended Size</th>
                      </tr>
                    </thead>
                    <tbody>
                      {customMatches.matches.map((m, i) => (
                        <tr key={i}>
                          <td style={{ padding: '8px', borderBottom: '1px solid #f3f4f6', fontWeight: 700, color: platformColors[m.platform] }}>{m.platform}</td>
                          <td style={{ padding: '8px', borderBottom: '1px solid #f3f4f6' }}>{m.name}</td>
                          <td style={{ padding: '8px', borderBottom: '1px solid #f3f4f6', textAlign: 'right', fontFamily: 'monospace' }}>{m.w} x {m.h}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
            {customMatches.matches.length === 0 && (
              <div className="result-card" style={{ gridColumn: '1 / -1' }}>
                <div className="result-label">No exact ratio matches found</div>
                <p style={{ color: '#7f8c8d', fontSize: 14, marginTop: 8 }}>Your custom dimensions do not closely match any standard social media aspect ratio.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default SocialMediaImageSizer;
