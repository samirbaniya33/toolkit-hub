import { useState, useMemo } from 'react';
import './EducationCalculator.css';

const TrigonometryCalculator = () => {
  const [mode, setMode] = useState('functions');
  const [angleUnit, setAngleUnit] = useState('deg');
  const [angle, setAngle] = useState('30');
  const [inverseFunc, setInverseFunc] = useState('asin');
  const [inverseValue, setInverseValue] = useState('0.5');

  // Right triangle inputs
  const [triMode, setTriMode] = useState('two-sides'); // two-sides | side-angle
  const [sideA, setSideA] = useState('3');
  const [sideB, setSideB] = useState('4');
  const [sideC, setSideC] = useState('');
  const [triAngle, setTriAngle] = useState('30');

  const toRad = (val) => angleUnit === 'deg' ? (val * Math.PI / 180) : val;
  const toDeg = (val) => angleUnit === 'deg' ? (val * 180 / Math.PI) : val;
  const fmt = (n, d = 4) => {
    if (Math.abs(n) < 1e-10) return '0';
    if (!isFinite(n)) return '∞';
    return Number(n.toFixed(d)).toString();
  };

  // Function values
  const trigValues = useMemo(() => {
    const a = parseFloat(angle);
    if (isNaN(a)) return null;
    const rad = toRad(a);
    const sinV = Math.sin(rad);
    const cosV = Math.cos(rad);
    const tanV = Math.tan(rad);
    return {
      sin: sinV,
      cos: cosV,
      tan: tanV,
      csc: 1 / sinV,
      sec: 1 / cosV,
      cot: 1 / tanV,
      rad,
      deg: angleUnit === 'deg' ? a : toDeg(a),
    };
  }, [angle, angleUnit]);

  // Inverse function result
  const inverseResult = useMemo(() => {
    const v = parseFloat(inverseValue);
    if (isNaN(v)) return null;
    let rad = null;
    if (inverseFunc === 'asin') {
      if (v < -1 || v > 1) return { error: 'asin domain: -1 to 1' };
      rad = Math.asin(v);
    } else if (inverseFunc === 'acos') {
      if (v < -1 || v > 1) return { error: 'acos domain: -1 to 1' };
      rad = Math.acos(v);
    } else if (inverseFunc === 'atan') {
      rad = Math.atan(v);
    }
    return {
      rad,
      deg: rad * 180 / Math.PI,
    };
  }, [inverseFunc, inverseValue]);

  // Right triangle calculation
  const triangle = useMemo(() => {
    if (triMode === 'two-sides') {
      const a = parseFloat(sideA);
      const b = parseFloat(sideB);
      if (isNaN(a) || isNaN(b) || a <= 0 || b <= 0) return null;
      const c = Math.sqrt(a * a + b * b);
      const angleA = Math.atan(a / b) * 180 / Math.PI; // angle opposite to side a
      const angleB = Math.atan(b / a) * 180 / Math.PI;
      return { a, b, c, angleA, angleB, angleC: 90 };
    } else {
      const a = parseFloat(sideA);
      const angDeg = parseFloat(triAngle);
      if (isNaN(a) || isNaN(angDeg) || a <= 0 || angDeg <= 0 || angDeg >= 90) return null;
      // Given side a (opposite to angle A) and angle A
      const angRad = angDeg * Math.PI / 180;
      const c = a / Math.sin(angRad); // hypotenuse
      const b = a / Math.tan(angRad); // adjacent
      return { a, b, c, angleA: angDeg, angleB: 90 - angDeg, angleC: 90 };
    }
  }, [triMode, sideA, sideB, triAngle]);

  // Common angles for unit circle
  const commonAngles = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330, 360];

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Trigonometry Calculator</h2>
        <p className="calculator-description">Calculate trig functions, inverse, triangles, and visualize the unit circle</p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          {/* Mode Toggle */}
          <div style={{
            display: 'inline-flex',
            border: '1px solid #e5e7eb',
            borderRadius: '10px',
            overflow: 'hidden',
            alignSelf: 'flex-start',
            gridColumn: '1 / -1',
            flexWrap: 'wrap'
          }}>
            {[
              { key: 'functions', label: 'Trig Functions' },
              { key: 'inverse', label: 'Inverse' },
              { key: 'triangle', label: 'Right Triangle' },
              { key: 'circle', label: 'Unit Circle' },
              { key: 'identities', label: 'Identities' },
            ].map(t => (
              <button
                key={t.key}
                onClick={() => setMode(t.key)}
                style={{
                  padding: '10px 16px',
                  border: 'none',
                  background: mode === t.key ? '#4b5563' : 'transparent',
                  color: mode === t.key ? '#fff' : '#6b7280',
                  cursor: 'pointer',
                  fontSize: '13px',
                  fontWeight: 600
                }}
              >{t.label}</button>
            ))}
          </div>

          {/* Functions Mode */}
          {mode === 'functions' && (
            <>
              <div className="input-group">
                <label className="input-label">Angle</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={angle} onChange={(e) => setAngle(e.target.value)} placeholder="30" />
                  <span className="input-suffix">{angleUnit === 'deg' ? '°' : 'rad'}</span>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Unit</label>
                <div style={{ display: 'inline-flex', border: '1px solid #e5e7eb', borderRadius: '10px', overflow: 'hidden' }}>
                  <button onClick={() => setAngleUnit('deg')} style={{ padding: '12px 20px', border: 'none', background: angleUnit === 'deg' ? '#4b5563' : 'transparent', color: angleUnit === 'deg' ? '#fff' : '#6b7280', cursor: 'pointer', fontWeight: 600 }}>Degrees</button>
                  <button onClick={() => setAngleUnit('rad')} style={{ padding: '12px 20px', border: 'none', background: angleUnit === 'rad' ? '#4b5563' : 'transparent', color: angleUnit === 'rad' ? '#fff' : '#6b7280', cursor: 'pointer', fontWeight: 600 }}>Radians</button>
                </div>
              </div>
            </>
          )}

          {/* Inverse Mode */}
          {mode === 'inverse' && (
            <>
              <div className="input-group">
                <label className="input-label">Function</label>
                <div className="input-wrapper">
                  <select className="calculator-input" value={inverseFunc} onChange={(e) => setInverseFunc(e.target.value)}>
                    <option value="asin">arcsin (sin⁻¹)</option>
                    <option value="acos">arccos (cos⁻¹)</option>
                    <option value="atan">arctan (tan⁻¹)</option>
                  </select>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Value</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" step="0.01" value={inverseValue} onChange={(e) => setInverseValue(e.target.value)} placeholder="0.5" />
                </div>
              </div>
            </>
          )}

          {/* Triangle Mode */}
          {mode === 'triangle' && (
            <>
              <div style={{
                display: 'inline-flex',
                border: '1px solid #e5e7eb',
                borderRadius: '10px',
                overflow: 'hidden',
                gridColumn: '1 / -1',
                alignSelf: 'flex-start'
              }}>
                <button onClick={() => setTriMode('two-sides')} style={{ padding: '10px 16px', border: 'none', background: triMode === 'two-sides' ? '#4b5563' : 'transparent', color: triMode === 'two-sides' ? '#fff' : '#6b7280', cursor: 'pointer', fontWeight: 600, fontSize: '13px' }}>Two Sides</button>
                <button onClick={() => setTriMode('side-angle')} style={{ padding: '10px 16px', border: 'none', background: triMode === 'side-angle' ? '#4b5563' : 'transparent', color: triMode === 'side-angle' ? '#fff' : '#6b7280', cursor: 'pointer', fontWeight: 600, fontSize: '13px' }}>Side & Angle</button>
              </div>
              {triMode === 'two-sides' ? (
                <>
                  <div className="input-group">
                    <label className="input-label">Side A (opposite)</label>
                    <div className="input-wrapper">
                      <input className="calculator-input" type="number" value={sideA} onChange={(e) => setSideA(e.target.value)} placeholder="3" />
                    </div>
                  </div>
                  <div className="input-group">
                    <label className="input-label">Side B (adjacent)</label>
                    <div className="input-wrapper">
                      <input className="calculator-input" type="number" value={sideB} onChange={(e) => setSideB(e.target.value)} placeholder="4" />
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="input-group">
                    <label className="input-label">Side A (opposite to angle)</label>
                    <div className="input-wrapper">
                      <input className="calculator-input" type="number" value={sideA} onChange={(e) => setSideA(e.target.value)} placeholder="5" />
                    </div>
                  </div>
                  <div className="input-group">
                    <label className="input-label">Angle (degrees)</label>
                    <div className="input-wrapper">
                      <input className="calculator-input" type="number" value={triAngle} onChange={(e) => setTriAngle(e.target.value)} placeholder="30" />
                      <span className="input-suffix">°</span>
                    </div>
                  </div>
                </>
              )}
            </>
          )}
        </div>

        {/* Functions Results */}
        {mode === 'functions' && trigValues && (
          <div className="calculator-results">
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
              gap: '12px'
            }}>
              {[
                { label: 'sin', val: trigValues.sin },
                { label: 'cos', val: trigValues.cos },
                { label: 'tan', val: trigValues.tan },
                { label: 'csc', val: trigValues.csc },
                { label: 'sec', val: trigValues.sec },
                { label: 'cot', val: trigValues.cot },
              ].map(item => (
                <div key={item.label} style={{
                  background: '#fff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '12px',
                  padding: '16px',
                  textAlign: 'center'
                }}>
                  <div style={{ fontSize: '13px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase', marginBottom: '6px' }}>{item.label}({angle}{angleUnit === 'deg' ? '°' : 'rad'})</div>
                  <div style={{ fontSize: '22px', fontWeight: 700, color: '#111827' }}>{fmt(item.val)}</div>
                </div>
              ))}
            </div>

            {/* Conversion */}
            <div style={{ background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '16px', marginTop: '16px', display: 'flex', justifyContent: 'space-around', flexWrap: 'wrap', gap: '12px' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '12px', color: '#6b7280', textTransform: 'uppercase', fontWeight: 600 }}>In Degrees</div>
                <div style={{ fontSize: '18px', fontWeight: 700, color: '#111827' }}>{fmt(trigValues.deg)}°</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '12px', color: '#6b7280', textTransform: 'uppercase', fontWeight: 600 }}>In Radians</div>
                <div style={{ fontSize: '18px', fontWeight: 700, color: '#111827' }}>{fmt(trigValues.rad)}</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '12px', color: '#6b7280', textTransform: 'uppercase', fontWeight: 600 }}>In π</div>
                <div style={{ fontSize: '18px', fontWeight: 700, color: '#111827' }}>{fmt(trigValues.rad / Math.PI)}π</div>
              </div>
            </div>
          </div>
        )}

        {/* Inverse Results */}
        {mode === 'inverse' && inverseResult && (
          <div className="calculator-results">
            {inverseResult.error ? (
              <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#ef4444', padding: '20px', borderRadius: '12px', textAlign: 'center', fontWeight: 600 }}>
                {inverseResult.error}
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '20px', textAlign: 'center' }}>
                  <div style={{ fontSize: '12px', color: '#6b7280', textTransform: 'uppercase', fontWeight: 600 }}>Result (Degrees)</div>
                  <div style={{ fontSize: '28px', fontWeight: 700, color: '#111827', marginTop: '6px' }}>{fmt(inverseResult.deg)}°</div>
                </div>
                <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '20px', textAlign: 'center' }}>
                  <div style={{ fontSize: '12px', color: '#6b7280', textTransform: 'uppercase', fontWeight: 600 }}>Result (Radians)</div>
                  <div style={{ fontSize: '28px', fontWeight: 700, color: '#111827', marginTop: '6px' }}>{fmt(inverseResult.rad)}</div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Triangle Results */}
        {mode === 'triangle' && triangle && (
          <div className="calculator-results">
            {/* Triangle Visualization */}
            <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '20px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#1f2937', marginBottom: '16px' }}>Right Triangle</h3>
              {(() => {
                const maxSize = Math.max(triangle.a, triangle.b);
                const scale = 250 / maxSize;
                const w = triangle.b * scale;
                const h = triangle.a * scale;
                const padding = 50;
                return (
                  <svg viewBox={`0 0 ${w + padding * 2} ${h + padding * 2}`} style={{ width: '100%', maxWidth: '500px', display: 'block', margin: '0 auto' }}>
                    {/* Triangle */}
                    <polygon
                      points={`${padding},${h + padding} ${w + padding},${h + padding} ${padding},${padding}`}
                      fill="#f0f9ff"
                      stroke="#4b5563"
                      strokeWidth="2"
                    />
                    {/* Right angle marker */}
                    <rect x={padding} y={h + padding - 12} width="12" height="12" fill="none" stroke="#4b5563" strokeWidth="1.5" />

                    {/* Side labels */}
                    <text x={padding - 10} y={h / 2 + padding} textAnchor="end" fontSize="14" fontWeight="600" fill="#111827">a = {fmt(triangle.a, 2)}</text>
                    <text x={w / 2 + padding} y={h + padding + 25} textAnchor="middle" fontSize="14" fontWeight="600" fill="#111827">b = {fmt(triangle.b, 2)}</text>
                    <text x={w / 2 + padding + 20} y={h / 2 + padding - 10} textAnchor="middle" fontSize="14" fontWeight="600" fill="#111827" transform={`rotate(-${Math.atan(h / w) * 180 / Math.PI}, ${w / 2 + padding + 20}, ${h / 2 + padding - 10})`}>c = {fmt(triangle.c, 2)}</text>

                    {/* Angle labels */}
                    <text x={w + padding - 25} y={h + padding - 8} fontSize="12" fill="#ef4444" fontWeight="600">B</text>
                    <text x={padding + 8} y={padding + 18} fontSize="12" fill="#ef4444" fontWeight="600">A</text>
                    <text x={padding + 14} y={h + padding - 4} fontSize="12" fill="#ef4444" fontWeight="600">C</text>
                  </svg>
                );
              })()}
            </div>

            {/* Triangle Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '12px' }}>
              <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '10px', padding: '16px', textAlign: 'center' }}>
                <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>Side a</div>
                <div style={{ fontSize: '20px', fontWeight: 700, color: '#111827' }}>{fmt(triangle.a, 3)}</div>
              </div>
              <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '10px', padding: '16px', textAlign: 'center' }}>
                <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>Side b</div>
                <div style={{ fontSize: '20px', fontWeight: 700, color: '#111827' }}>{fmt(triangle.b, 3)}</div>
              </div>
              <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '10px', padding: '16px', textAlign: 'center' }}>
                <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>Hypotenuse c</div>
                <div style={{ fontSize: '20px', fontWeight: 700, color: '#111827' }}>{fmt(triangle.c, 3)}</div>
              </div>
              <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '10px', padding: '16px', textAlign: 'center' }}>
                <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>Angle A</div>
                <div style={{ fontSize: '20px', fontWeight: 700, color: '#111827' }}>{fmt(triangle.angleA, 2)}°</div>
              </div>
              <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '10px', padding: '16px', textAlign: 'center' }}>
                <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>Angle B</div>
                <div style={{ fontSize: '20px', fontWeight: 700, color: '#111827' }}>{fmt(triangle.angleB, 2)}°</div>
              </div>
              <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '10px', padding: '16px', textAlign: 'center' }}>
                <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>Area</div>
                <div style={{ fontSize: '20px', fontWeight: 700, color: '#111827' }}>{fmt(0.5 * triangle.a * triangle.b, 3)}</div>
              </div>
            </div>
          </div>
        )}

        {/* Unit Circle */}
        {mode === 'circle' && (
          <div className="calculator-results">
            <div className="calculator-inputs" style={{ marginBottom: '16px' }}>
              <div className="input-group" style={{ gridColumn: '1 / -1' }}>
                <label className="input-label">Angle (degrees)</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={angle} onChange={(e) => { setAngle(e.target.value); setAngleUnit('deg'); }} placeholder="30" />
                  <span className="input-suffix">°</span>
                </div>
              </div>
            </div>

            <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '20px', textAlign: 'center' }}>
              {(() => {
                const a = parseFloat(angle) || 0;
                const rad = a * Math.PI / 180;
                const r = 150;
                const cx = 200;
                const cy = 200;
                const px = cx + r * Math.cos(rad);
                const py = cy - r * Math.sin(rad);
                const sinV = Math.sin(rad);
                const cosV = Math.cos(rad);

                return (
                  <>
                    <svg viewBox="0 0 400 400" style={{ width: '100%', maxWidth: '400px' }}>
                      {/* Axes */}
                      <line x1="20" y1={cy} x2="380" y2={cy} stroke="#e5e7eb" strokeWidth="1" />
                      <line x1={cx} y1="20" x2={cx} y2="380" stroke="#e5e7eb" strokeWidth="1" />
                      {/* Circle */}
                      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#4b5563" strokeWidth="2" />
                      {/* Angle arc */}
                      <path
                        d={`M ${cx + 30} ${cy} A 30 30 0 ${a > 180 ? 1 : 0} ${a >= 0 ? 0 : 1} ${cx + 30 * Math.cos(rad)} ${cy - 30 * Math.sin(rad)}`}
                        fill="none"
                        stroke="#ef4444"
                        strokeWidth="2"
                      />
                      {/* Radius line */}
                      <line x1={cx} y1={cy} x2={px} y2={py} stroke="#3b82f6" strokeWidth="2.5" />
                      {/* sin (vertical) */}
                      <line x1={px} y1={py} x2={px} y2={cy} stroke="#10b981" strokeWidth="2" strokeDasharray="4,2" />
                      {/* cos (horizontal) */}
                      <line x1={cx} y1={cy} x2={px} y2={cy} stroke="#f59e0b" strokeWidth="2" strokeDasharray="4,2" />
                      {/* Point */}
                      <circle cx={px} cy={py} r="5" fill="#3b82f6" />
                      {/* Labels */}
                      <text x={px + 8} y={py - 8} fontSize="12" fontWeight="700" fill="#3b82f6">({fmt(cosV, 2)}, {fmt(sinV, 2)})</text>
                      <text x={cx + 50} y={cy - 5} fontSize="11" fill="#ef4444" fontWeight="600">{a}°</text>
                    </svg>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '12px', flexWrap: 'wrap', fontSize: '13px' }}>
                      <span style={{ color: '#f59e0b', fontWeight: 600 }}>cos = {fmt(cosV)}</span>
                      <span style={{ color: '#10b981', fontWeight: 600 }}>sin = {fmt(sinV)}</span>
                      <span style={{ color: '#3b82f6', fontWeight: 600 }}>tan = {fmt(sinV / cosV)}</span>
                    </div>
                  </>
                );
              })()}
            </div>

            {/* Common angles quick set */}
            <div style={{ marginTop: '16px' }}>
              <div style={{ fontSize: '13px', color: '#6b7280', fontWeight: 600, marginBottom: '8px', textTransform: 'uppercase' }}>Quick Angles</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {commonAngles.map(a => (
                  <button key={a} onClick={() => setAngle(a.toString())} style={{
                    padding: '6px 12px',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    background: parseFloat(angle) === a ? '#4b5563' : '#f9fafb',
                    color: parseFloat(angle) === a ? '#fff' : '#374151',
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontWeight: 600
                  }}>{a}°</button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Identities */}
        {mode === 'identities' && (
          <div className="calculator-results">
            <div className="formula-section">
              <h3 className="formula-title">Pythagorean Identities</h3>
              <div className="formula-description">
                <ul style={{ fontFamily: 'monospace', fontSize: '14px', lineHeight: '1.8' }}>
                  <li>sin²(θ) + cos²(θ) = 1</li>
                  <li>1 + tan²(θ) = sec²(θ)</li>
                  <li>1 + cot²(θ) = csc²(θ)</li>
                </ul>
              </div>
            </div>
            <div className="formula-section">
              <h3 className="formula-title">Reciprocal Identities</h3>
              <div className="formula-description">
                <ul style={{ fontFamily: 'monospace', fontSize: '14px', lineHeight: '1.8' }}>
                  <li>csc(θ) = 1 / sin(θ)</li>
                  <li>sec(θ) = 1 / cos(θ)</li>
                  <li>cot(θ) = 1 / tan(θ)</li>
                  <li>tan(θ) = sin(θ) / cos(θ)</li>
                </ul>
              </div>
            </div>
            <div className="formula-section">
              <h3 className="formula-title">Sum & Difference</h3>
              <div className="formula-description">
                <ul style={{ fontFamily: 'monospace', fontSize: '14px', lineHeight: '1.8' }}>
                  <li>sin(A ± B) = sin(A)cos(B) ± cos(A)sin(B)</li>
                  <li>cos(A ± B) = cos(A)cos(B) ∓ sin(A)sin(B)</li>
                  <li>tan(A ± B) = (tan(A) ± tan(B)) / (1 ∓ tan(A)tan(B))</li>
                </ul>
              </div>
            </div>
            <div className="formula-section">
              <h3 className="formula-title">Double Angle</h3>
              <div className="formula-description">
                <ul style={{ fontFamily: 'monospace', fontSize: '14px', lineHeight: '1.8' }}>
                  <li>sin(2θ) = 2 sin(θ) cos(θ)</li>
                  <li>cos(2θ) = cos²(θ) - sin²(θ) = 2cos²(θ) - 1 = 1 - 2sin²(θ)</li>
                  <li>tan(2θ) = 2 tan(θ) / (1 - tan²(θ))</li>
                </ul>
              </div>
            </div>
            <div className="formula-section">
              <h3 className="formula-title">Common Values</h3>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                      <th style={{ padding: '8px', textAlign: 'left', color: '#6b7280' }}>Angle</th>
                      <th style={{ padding: '8px', textAlign: 'center', color: '#6b7280' }}>sin</th>
                      <th style={{ padding: '8px', textAlign: 'center', color: '#6b7280' }}>cos</th>
                      <th style={{ padding: '8px', textAlign: 'center', color: '#6b7280' }}>tan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { a: '0°', s: '0', c: '1', t: '0' },
                      { a: '30° (π/6)', s: '1/2', c: '√3/2', t: '1/√3' },
                      { a: '45° (π/4)', s: '√2/2', c: '√2/2', t: '1' },
                      { a: '60° (π/3)', s: '√3/2', c: '1/2', t: '√3' },
                      { a: '90° (π/2)', s: '1', c: '0', t: '∞' },
                      { a: '180° (π)', s: '0', c: '-1', t: '0' },
                      { a: '270° (3π/2)', s: '-1', c: '0', t: '∞' },
                      { a: '360° (2π)', s: '0', c: '1', t: '0' },
                    ].map((row, i) => (
                      <tr key={i} style={{ borderBottom: '1px solid #f3f4f6' }}>
                        <td style={{ padding: '8px', fontWeight: 600 }}>{row.a}</td>
                        <td style={{ padding: '8px', textAlign: 'center', fontFamily: 'monospace' }}>{row.s}</td>
                        <td style={{ padding: '8px', textAlign: 'center', fontFamily: 'monospace' }}>{row.c}</td>
                        <td style={{ padding: '8px', textAlign: 'center', fontFamily: 'monospace' }}>{row.t}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Quick Examples */}
      <div className="quick-examples">
        <p className="examples-title">Quick examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={() => { setMode('functions'); setAngle('30'); setAngleUnit('deg'); }}>sin(30°)</button>
          <button className="example-button" onClick={() => { setMode('functions'); setAngle('45'); setAngleUnit('deg'); }}>tan(45°)</button>
          <button className="example-button" onClick={() => { setMode('triangle'); setTriMode('two-sides'); setSideA('3'); setSideB('4'); }}>3-4-5 Triangle</button>
          <button className="example-button" onClick={() => { setMode('circle'); setAngle('60'); }}>Unit Circle 60°</button>
        </div>
      </div>
    </div>
  );
};

export default TrigonometryCalculator;
