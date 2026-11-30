import { useState, useMemo } from 'react';
import './EducationCalculator.css';

/*
 * BeamDeflectionCalculator
 * ------------------------
 * Computes maximum deflection and bending stress for common beam
 * configurations (cantilever / simply supported, point load / UDL).
 * Supports material and cross-section presets and shows an SVG diagram.
 */

const fmt = (n, d = 4) => {
  if (n == null || !Number.isFinite(n)) return '—';
  if (Math.abs(n) < 1e-12) return '0';
  const abs = Math.abs(n);
  if (abs >= 1e6 || (abs > 0 && abs < 1e-3)) return n.toExponential(d);
  return Number(n.toFixed(d)).toString();
};

const numOrNull = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

const BEAM_TYPES = [
  { key: 'cant-point', label: 'Cantilever (point load at end)' },
  { key: 'cant-udl', label: 'Cantilever (UDL)' },
  { key: 'simple-point', label: 'Simply supported (point load center)' },
  { key: 'simple-udl', label: 'Simply supported (UDL)' },
];

const MATERIALS = [
  { key: 'steel', label: 'Steel', E: 200e9, yield: 250e6 },
  { key: 'aluminum', label: 'Aluminum', E: 70e9, yield: 95e6 },
  { key: 'wood', label: 'Wood', E: 12e9, yield: 40e6 },
  { key: 'concrete', label: 'Concrete', E: 30e9, yield: 3e6 },
];

const SECTIONS = [
  { key: 'rect', label: 'Rectangle (b × h)' },
  { key: 'circle', label: 'Circle (d)' },
  { key: 'ibeam', label: 'I-beam (simplified)' },
  { key: 'custom', label: 'Custom I value' },
];

const BeamDeflectionCalculator = () => {
  const [beamType, setBeamType] = useState('cant-point');
  const [length, setLength] = useState('2');
  const [loadP, setLoadP] = useState('1000'); // N
  const [loadW, setLoadW] = useState('500'); // N/m
  const [material, setMaterial] = useState('steel');
  const [youngsE, setYoungsE] = useState('200'); // GPa
  const [section, setSection] = useState('rect');
  const [rectB, setRectB] = useState('0.05');
  const [rectH, setRectH] = useState('0.1');
  const [circleD, setCircleD] = useState('0.05');
  const [ibH, setIbH] = useState('0.2');
  const [ibB, setIbB] = useState('0.1');
  const [ibTf, setIbTf] = useState('0.012');
  const [ibTw, setIbTw] = useState('0.008');
  const [customI, setCustomI] = useState('4.1667e-6');

  const selectMaterial = (key) => {
    const m = MATERIALS.find((x) => x.key === key);
    if (!m) return;
    setMaterial(key);
    setYoungsE(String(m.E / 1e9));
  };

  const result = useMemo(() => {
    const L = numOrNull(length);
    const EgPa = numOrNull(youngsE);
    if (L == null || L <= 0) return { error: 'Enter a positive length L' };
    if (EgPa == null || EgPa <= 0) return { error: "Enter a positive Young's modulus" };
    const E = EgPa * 1e9; // convert GPa -> Pa

    // Compute moment of inertia I (m^4) and distance to extreme fiber c (m)
    let I = null;
    let c = null;
    let sectionFormula = '';
    if (section === 'rect') {
      const b = numOrNull(rectB);
      const h = numOrNull(rectH);
      if (b == null || h == null || b <= 0 || h <= 0) return { error: 'Enter positive b and h' };
      I = (b * Math.pow(h, 3)) / 12;
      c = h / 2;
      sectionFormula = `I = bh³/12 = ${fmt(I)} m⁴`;
    } else if (section === 'circle') {
      const d = numOrNull(circleD);
      if (d == null || d <= 0) return { error: 'Enter positive diameter d' };
      I = (Math.PI * Math.pow(d, 4)) / 64;
      c = d / 2;
      sectionFormula = `I = πd⁴/64 = ${fmt(I)} m⁴`;
    } else if (section === 'ibeam') {
      const H = numOrNull(ibH);
      const B = numOrNull(ibB);
      const tf = numOrNull(ibTf);
      const tw = numOrNull(ibTw);
      if ([H, B, tf, tw].some((v) => v == null || v <= 0)) return { error: 'Enter positive I-beam dims' };
      if (2 * tf >= H) return { error: 'Flange thickness too large' };
      const hw = H - 2 * tf; // web height
      // I = (B H³ - (B - tw) hw³) / 12
      I = (B * Math.pow(H, 3) - (B - tw) * Math.pow(hw, 3)) / 12;
      c = H / 2;
      sectionFormula = `I = [BH³ − (B−t_w)h_w³]/12 = ${fmt(I)} m⁴`;
    } else {
      const ci = numOrNull(customI);
      if (ci == null || ci <= 0) return { error: 'Enter positive I' };
      I = ci;
      c = null;
      sectionFormula = `I = ${fmt(I)} m⁴ (user)`;
    }

    const isUDL = beamType.endsWith('udl');
    const P = numOrNull(loadP);
    const w = numOrNull(loadW);
    if (!isUDL && (P == null || P <= 0)) return { error: 'Enter positive point load P' };
    if (isUDL && (w == null || w <= 0)) return { error: 'Enter positive UDL w' };

    let delta = 0; // max deflection in m
    let Mmax = 0; // max bending moment in N·m
    let deflFormula = '';
    let momFormula = '';

    switch (beamType) {
      case 'cant-point':
        delta = (P * Math.pow(L, 3)) / (3 * E * I);
        Mmax = P * L;
        deflFormula = 'δ_max = PL³ / (3EI)';
        momFormula = 'M_max = PL (at fixed end)';
        break;
      case 'cant-udl':
        delta = (w * Math.pow(L, 4)) / (8 * E * I);
        Mmax = (w * L * L) / 2;
        deflFormula = 'δ_max = wL⁴ / (8EI)';
        momFormula = 'M_max = wL²/2 (at fixed end)';
        break;
      case 'simple-point':
        delta = (P * Math.pow(L, 3)) / (48 * E * I);
        Mmax = (P * L) / 4;
        deflFormula = 'δ_max = PL³ / (48EI)';
        momFormula = 'M_max = PL/4 (at center)';
        break;
      case 'simple-udl':
        delta = (5 * w * Math.pow(L, 4)) / (384 * E * I);
        Mmax = (w * L * L) / 8;
        deflFormula = 'δ_max = 5wL⁴ / (384EI)';
        momFormula = 'M_max = wL²/8 (at center)';
        break;
      default:
        break;
    }

    // Max bending stress σ = M c / I
    const sigma = c != null ? (Mmax * c) / I : null;

    return {
      L,
      E,
      I,
      c,
      delta,
      deltaMm: delta * 1000,
      Mmax,
      sigma,
      sigmaMPa: sigma != null ? sigma / 1e6 : null,
      isUDL,
      P,
      w,
      deflFormula,
      momFormula,
      sectionFormula,
    };
  }, [beamType, length, loadP, loadW, youngsE, section, rectB, rectH, circleD, ibH, ibB, ibTf, ibTw, customI]);

  // SVG diagram
  const renderDiagram = () => {
    const vbW = 440;
    const vbH = 180;
    const beamY = 80;
    const beamX1 = 60;
    const beamX2 = 380;
    const beamLen = beamX2 - beamX1;
    const stroke = '#374151';

    const defl = result.error ? 0 : Math.min(40, Math.max(10, result.deltaMm * 0.5 + 14));
    const isCant = beamType.startsWith('cant');
    const isUDL = beamType.endsWith('udl');

    // Deflected curve points
    const curvePoints = [];
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps; // 0..1 along length
      const x = beamX1 + t * beamLen;
      let yOff = 0;
      if (beamType === 'cant-point') {
        // v(x) = P x² (3L - x) / (6EI); max at x=L: PL³/(3EI)
        yOff = t * t * (3 - t) / 2; // normalized shape, max 1 at t=1
      } else if (beamType === 'cant-udl') {
        // v ∝ x² (6L² - 4Lx + x²) / 24 ; normalized max at t=1 is 3/24 = 0.125 so scale
        yOff = (t * t * (6 - 4 * t + t * t)) / 3;
      } else if (beamType === 'simple-point') {
        // symmetric, max at center
        const u = t <= 0.5 ? t : 1 - t;
        yOff = (3 * u - 4 * u * u * u); // rough shape, max at u=0.5 → 1.0
      } else if (beamType === 'simple-udl') {
        // v ∝ x (L-x)(L² + x(L-x)) - use simple symmetric bump
        yOff = 16 * t * t * (1 - t) * (1 - t) + 0; // 0 at ends, max 1 at center
      }
      curvePoints.push(`${x},${beamY + yOff * defl}`);
    }

    return (
      <svg viewBox={`0 0 ${vbW} ${vbH}`} style={{ width: '100%', maxWidth: '460px' }}>
        {/* Support(s) */}
        {isCant ? (
          <>
            {/* Fixed wall at left */}
            <rect x={beamX1 - 16} y={beamY - 30} width="16" height="70" fill="#9ca3af" />
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <line key={i} x1={beamX1 - 16} y1={beamY - 30 + i * 14} x2={beamX1 - 26} y2={beamY - 20 + i * 14} stroke="#6b7280" strokeWidth="1.5" />
            ))}
          </>
        ) : (
          <>
            {/* Pin on left, roller on right */}
            <polygon points={`${beamX1},${beamY + 2} ${beamX1 - 12},${beamY + 24} ${beamX1 + 12},${beamY + 24}`} fill="#9ca3af" stroke={stroke} strokeWidth="1" />
            <circle cx={beamX2} cy={beamY + 14} r="10" fill="#9ca3af" stroke={stroke} strokeWidth="1" />
            <line x1={beamX1 - 16} y1={beamY + 28} x2={beamX1 + 16} y2={beamY + 28} stroke="#6b7280" strokeWidth="1.5" />
            <line x1={beamX2 - 16} y1={beamY + 28} x2={beamX2 + 16} y2={beamY + 28} stroke="#6b7280" strokeWidth="1.5" />
          </>
        )}

        {/* Original (undeflected) beam — dashed */}
        <line x1={beamX1} y1={beamY} x2={beamX2} y2={beamY} stroke="#d1d5db" strokeWidth="2" strokeDasharray="4,3" />

        {/* Deflected beam */}
        <polyline points={curvePoints.join(' ')} fill="none" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" />

        {/* Load arrows */}
        {isUDL ? (
          <>
            {Array.from({ length: 9 }).map((_, i) => {
              const x = beamX1 + (i / 8) * beamLen;
              return (
                <g key={i}>
                  <line x1={x} y1={beamY - 34} x2={x} y2={beamY - 4} stroke="#ef4444" strokeWidth="2" />
                  <polygon points={`${x - 4},${beamY - 8} ${x + 4},${beamY - 8} ${x},${beamY - 1}`} fill="#ef4444" />
                </g>
              );
            })}
            <text x={(beamX1 + beamX2) / 2} y={beamY - 40} textAnchor="middle" fontSize="13" fontWeight="700" fill="#ef4444">w</text>
          </>
        ) : (
          <>
            {(() => {
              const x = beamType === 'cant-point' ? beamX2 : (beamX1 + beamX2) / 2;
              return (
                <g>
                  <line x1={x} y1={beamY - 40} x2={x} y2={beamY - 4} stroke="#ef4444" strokeWidth="2.5" />
                  <polygon points={`${x - 5},${beamY - 10} ${x + 5},${beamY - 10} ${x},${beamY - 1}`} fill="#ef4444" />
                  <text x={x + 8} y={beamY - 32} fontSize="13" fontWeight="700" fill="#ef4444">P</text>
                </g>
              );
            })()}
          </>
        )}

        {/* Length label */}
        <line x1={beamX1} y1={beamY + 50} x2={beamX2} y2={beamY + 50} stroke="#9ca3af" strokeWidth="1" markerEnd="url(#arrEnd)" markerStart="url(#arrStart)" />
        <text x={(beamX1 + beamX2) / 2} y={beamY + 66} textAnchor="middle" fontSize="13" fontWeight="600" fill="#374151">L = {fmt(result.L ?? 0, 3)} m</text>
      </svg>
    );
  };

  const loadExample = (cfg) => {
    if (cfg.beamType) setBeamType(cfg.beamType);
    if (cfg.length != null) setLength(String(cfg.length));
    if (cfg.loadP != null) setLoadP(String(cfg.loadP));
    if (cfg.loadW != null) setLoadW(String(cfg.loadW));
    if (cfg.material) selectMaterial(cfg.material);
    if (cfg.section) setSection(cfg.section);
    if (cfg.rectB != null) setRectB(String(cfg.rectB));
    if (cfg.rectH != null) setRectH(String(cfg.rectH));
    if (cfg.circleD != null) setCircleD(String(cfg.circleD));
  };

  const mat = MATERIALS.find((m) => m.key === material);
  const overStress = !result.error && result.sigma != null && mat && result.sigma > mat.yield;

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Beam Deflection Calculator</h2>
        <p className="calculator-description">
          Maximum deflection and bending stress for cantilever and simply supported beams
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          {/* Beam type selector */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
            gap: '8px',
            gridColumn: '1 / -1',
          }}>
            {BEAM_TYPES.map((b) => (
              <button
                key={b.key}
                onClick={() => setBeamType(b.key)}
                style={{
                  padding: '10px 12px',
                  border: '1px solid #e5e7eb',
                  borderRadius: '10px',
                  background: beamType === b.key ? '#4b5563' : '#f9fafb',
                  color: beamType === b.key ? '#fff' : '#374151',
                  cursor: 'pointer',
                  fontSize: '13px',
                  fontWeight: 600,
                }}
              >
                {b.label}
              </button>
            ))}
          </div>

          <div className="input-group">
            <label className="input-label">Length L</label>
            <div className="input-wrapper">
              <input className="calculator-input" type="number" value={length} onChange={(e) => setLength(e.target.value)} placeholder="2" />
              <span className="input-suffix">m</span>
            </div>
          </div>

          {!beamType.endsWith('udl') ? (
            <div className="input-group">
              <label className="input-label">Point Load P</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={loadP} onChange={(e) => setLoadP(e.target.value)} placeholder="1000" />
                <span className="input-suffix">N</span>
              </div>
            </div>
          ) : (
            <div className="input-group">
              <label className="input-label">Distributed Load w</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={loadW} onChange={(e) => setLoadW(e.target.value)} placeholder="500" />
                <span className="input-suffix">N/m</span>
              </div>
            </div>
          )}

          <div className="input-group">
            <label className="input-label">Young's Modulus E</label>
            <div className="input-wrapper">
              <input className="calculator-input" type="number" value={youngsE} onChange={(e) => setYoungsE(e.target.value)} placeholder="200" />
              <span className="input-suffix">GPa</span>
            </div>
          </div>

          {/* Material presets */}
          <div style={{ gridColumn: '1 / -1' }}>
            <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 700, textTransform: 'uppercase', marginBottom: '6px' }}>Material presets</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {MATERIALS.map((m) => (
                <button
                  key={m.key}
                  onClick={() => selectMaterial(m.key)}
                  style={{
                    padding: '8px 14px',
                    border: '1px solid #e5e7eb',
                    borderRadius: '999px',
                    background: material === m.key ? '#4b5563' : '#f9fafb',
                    color: material === m.key ? '#fff' : '#374151',
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontWeight: 600,
                  }}
                >
                  {m.label} ({m.E / 1e9} GPa)
                </button>
              ))}
            </div>
          </div>

          {/* Cross-section selector */}
          <div style={{ gridColumn: '1 / -1' }}>
            <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 700, textTransform: 'uppercase', marginBottom: '6px' }}>Cross-section</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {SECTIONS.map((s) => (
                <button
                  key={s.key}
                  onClick={() => setSection(s.key)}
                  style={{
                    padding: '8px 14px',
                    border: '1px solid #e5e7eb',
                    borderRadius: '999px',
                    background: section === s.key ? '#4b5563' : '#f9fafb',
                    color: section === s.key ? '#fff' : '#374151',
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontWeight: 600,
                  }}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {section === 'rect' && (
            <>
              <div className="input-group">
                <label className="input-label">Width b</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={rectB} onChange={(e) => setRectB(e.target.value)} placeholder="0.05" />
                  <span className="input-suffix">m</span>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Height h</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={rectH} onChange={(e) => setRectH(e.target.value)} placeholder="0.1" />
                  <span className="input-suffix">m</span>
                </div>
              </div>
            </>
          )}
          {section === 'circle' && (
            <div className="input-group">
              <label className="input-label">Diameter d</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={circleD} onChange={(e) => setCircleD(e.target.value)} placeholder="0.05" />
                <span className="input-suffix">m</span>
              </div>
            </div>
          )}
          {section === 'ibeam' && (
            <>
              <div className="input-group">
                <label className="input-label">Total height H</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={ibH} onChange={(e) => setIbH(e.target.value)} placeholder="0.2" />
                  <span className="input-suffix">m</span>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Flange width B</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={ibB} onChange={(e) => setIbB(e.target.value)} placeholder="0.1" />
                  <span className="input-suffix">m</span>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Flange thickness tf</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={ibTf} onChange={(e) => setIbTf(e.target.value)} placeholder="0.012" />
                  <span className="input-suffix">m</span>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Web thickness tw</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={ibTw} onChange={(e) => setIbTw(e.target.value)} placeholder="0.008" />
                  <span className="input-suffix">m</span>
                </div>
              </div>
            </>
          )}
          {section === 'custom' && (
            <div className="input-group">
              <label className="input-label">Moment of Inertia I</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={customI} onChange={(e) => setCustomI(e.target.value)} placeholder="4.1667e-6" />
                <span className="input-suffix">m⁴</span>
              </div>
            </div>
          )}
        </div>

        <div className="calculator-results">
          {result.error ? (
            <div style={{
              background: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#ef4444',
              padding: '16px',
              borderRadius: '12px',
              fontWeight: 600,
            }}>
              {result.error}
            </div>
          ) : (
            <>
              {/* Diagram */}
              <div style={{
                background: '#fff',
                border: '1px solid #e5e7eb',
                borderRadius: '12px',
                padding: '20px',
                textAlign: 'center',
              }}>
                {renderDiagram()}
              </div>

              {/* Stats */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: '12px',
                marginTop: '16px',
              }}>
                <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '16px', textAlign: 'center' }}>
                  <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>Max Deflection</div>
                  <div style={{ fontSize: '24px', fontWeight: 700, color: '#111827', marginTop: '4px' }}>{fmt(result.deltaMm, 4)} mm</div>
                  <div style={{ fontSize: '11px', color: '#6b7280', marginTop: '2px' }}>{fmt(result.delta, 6)} m</div>
                </div>
                <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '16px', textAlign: 'center' }}>
                  <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>Max Moment</div>
                  <div style={{ fontSize: '24px', fontWeight: 700, color: '#111827', marginTop: '4px' }}>{fmt(result.Mmax, 3)} N·m</div>
                </div>
                <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '16px', textAlign: 'center' }}>
                  <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>Max Bending Stress</div>
                  <div style={{ fontSize: '24px', fontWeight: 700, color: overStress ? '#ef4444' : '#111827', marginTop: '4px' }}>
                    {result.sigmaMPa != null ? `${fmt(result.sigmaMPa, 3)} MPa` : '—'}
                  </div>
                </div>
                <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '16px', textAlign: 'center' }}>
                  <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>Moment of Inertia I</div>
                  <div style={{ fontSize: '18px', fontWeight: 700, color: '#111827', marginTop: '4px' }}>{fmt(result.I, 5)} m⁴</div>
                </div>
              </div>

              {overStress && (
                <div style={{
                  background: '#fffbeb',
                  border: '1px solid #fde68a',
                  color: '#b45309',
                  padding: '12px 14px',
                  borderRadius: '12px',
                  marginTop: '12px',
                  fontWeight: 600,
                  fontSize: '13px',
                }}>
                  Warning: Bending stress exceeds typical yield strength of {mat.label} ({mat.yield / 1e6} MPa).
                </div>
              )}

              {/* Formulas */}
              <div style={{
                background: '#f9fafb',
                border: '1px solid #e5e7eb',
                borderRadius: '12px',
                padding: '16px',
                marginTop: '16px',
              }}>
                <div style={{ fontSize: '13px', color: '#6b7280', fontWeight: 700, textTransform: 'uppercase', marginBottom: '8px' }}>
                  Formulas used
                </div>
                <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '14px', lineHeight: '1.8', color: '#374151', fontFamily: 'monospace' }}>
                  <li>{result.deflFormula}</li>
                  <li>{result.momFormula}</li>
                  <li>σ_max = M·c / I</li>
                  <li>{result.sectionFormula}</li>
                </ul>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="quick-examples">
        <p className="examples-title">Quick examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={() => loadExample({ beamType: 'cant-point', length: 2, loadP: 1000, material: 'steel', section: 'rect', rectB: 0.05, rectH: 0.1 })}>2m steel cantilever, 1kN tip</button>
          <button className="example-button" onClick={() => loadExample({ beamType: 'cant-udl', length: 3, loadW: 800, material: 'aluminum', section: 'rect', rectB: 0.06, rectH: 0.12 })}>3m Al cantilever, 800 N/m UDL</button>
          <button className="example-button" onClick={() => loadExample({ beamType: 'simple-point', length: 4, loadP: 5000, material: 'steel', section: 'ibeam' })}>4m steel I-beam, 5kN center</button>
          <button className="example-button" onClick={() => loadExample({ beamType: 'simple-udl', length: 5, loadW: 2000, material: 'aluminum', section: 'rect', rectB: 0.1, rectH: 0.2 })}>5m Al beam, 2 kN/m UDL</button>
          <button className="example-button" onClick={() => loadExample({ beamType: 'simple-udl', length: 6, loadW: 1500, material: 'wood', section: 'rect', rectB: 0.1, rectH: 0.15 })}>6m wood beam, 1.5 kN/m</button>
          <button className="example-button" onClick={() => loadExample({ beamType: 'cant-point', length: 1.5, loadP: 2000, material: 'steel', section: 'circle', circleD: 0.04 })}>1.5m steel rod cantilever</button>
        </div>
      </div>
    </div>
  );
};

export default BeamDeflectionCalculator;
