import { useState, useMemo } from 'react';
import './EducationCalculator.css';

/*
 * HeatTransferCalculator
 * ----------------------
 * Computes heat transfer rate Q (Watts) for three modes:
 *   - Conduction  : Q = k·A·(T1 − T2)/L   (Fourier's law)
 *   - Convection  : Q = h·A·(Ts − T∞)      (Newton's law of cooling)
 *   - Radiation   : Q = ε·σ·A·(T1⁴ − T2⁴) (Stefan–Boltzmann)
 */

const SIGMA = 5.67e-8; // Stefan–Boltzmann constant, W/(m²·K⁴)

const fmt = (n, d = 4) => {
  if (n == null || !Number.isFinite(n)) return '—';
  if (Math.abs(n) < 1e-12) return '0';
  const abs = Math.abs(n);
  if (abs >= 1e7 || (abs > 0 && abs < 1e-3)) return n.toExponential(d);
  return Number(n.toFixed(d)).toString();
};

const numOrNull = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

const MODES = [
  { key: 'conduction', label: 'Conduction' },
  { key: 'convection', label: 'Convection' },
  { key: 'radiation', label: 'Radiation' },
];

// Thermal conductivity k in W/(m·K)
const K_MATERIALS = [
  { key: 'copper', label: 'Copper', k: 401 },
  { key: 'aluminum', label: 'Aluminum', k: 237 },
  { key: 'steel', label: 'Steel', k: 50 },
  { key: 'glass', label: 'Glass', k: 1 },
  { key: 'wood', label: 'Wood', k: 0.15 },
  { key: 'air', label: 'Air', k: 0.025 },
  { key: 'water', label: 'Water', k: 0.6 },
  { key: 'concrete', label: 'Concrete', k: 1.7 },
  { key: 'insulation', label: 'Insulation', k: 0.04 },
];

// Convective heat transfer coefficient h in W/(m²·K)
const H_PRESETS = [
  { key: 'free-air', label: 'Free air', h: 15 },
  { key: 'forced-air', label: 'Forced air', h: 100 },
  { key: 'free-water', label: 'Free water', h: 500 },
  { key: 'forced-water', label: 'Forced water', h: 5000 },
  { key: 'boiling', label: 'Boiling', h: 20000 },
];

// Emissivity (dimensionless, 0..1)
const EMISS_PRESETS = [
  { key: 'polished-al', label: 'Polished aluminum', e: 0.05 },
  { key: 'ox-al', label: 'Aluminum (oxidized)', e: 0.25 },
  { key: 'steel', label: 'Steel', e: 0.8 },
  { key: 'concrete', label: 'Concrete', e: 0.85 },
  { key: 'blackbody', label: 'Black body', e: 1.0 },
];

const HeatTransferCalculator = () => {
  const [mode, setMode] = useState('conduction');

  // Conduction inputs
  const [kVal, setKVal] = useState('50');
  const [condArea, setCondArea] = useState('1');
  const [condT1, setCondT1] = useState('100');
  const [condT2, setCondT2] = useState('20');
  const [condL, setCondL] = useState('0.01');

  // Convection inputs
  const [hVal, setHVal] = useState('15');
  const [convArea, setConvArea] = useState('1');
  const [tSurf, setTSurf] = useState('80');
  const [tInf, setTInf] = useState('20');

  // Radiation inputs
  const [emiss, setEmiss] = useState('0.8');
  const [radArea, setRadArea] = useState('1');
  const [radT1, setRadT1] = useState('500');
  const [radT2, setRadT2] = useState('25');

  const result = useMemo(() => {
    if (mode === 'conduction') {
      const k = numOrNull(kVal);
      const A = numOrNull(condArea);
      const T1 = numOrNull(condT1);
      const T2 = numOrNull(condT2);
      const L = numOrNull(condL);
      if (k == null || k <= 0) return { error: 'Enter positive thermal conductivity k' };
      if (A == null || A <= 0) return { error: 'Enter positive area A' };
      if (T1 == null || T2 == null) return { error: 'Enter both temperatures' };
      if (L == null || L <= 0) return { error: 'Enter positive thickness L' };
      const dT = T1 - T2;
      const Q = (k * A * dT) / L;
      return {
        Q,
        dT,
        formula: 'Q = k·A·(T₁ − T₂) / L',
        explanation: "Fourier's law of conduction. Q is heat flow rate through a solid of thickness L with thermal conductivity k.",
        substitution: `Q = ${k} · ${A} · (${T1} − ${T2}) / ${L}`,
      };
    }
    if (mode === 'convection') {
      const h = numOrNull(hVal);
      const A = numOrNull(convArea);
      const Ts = numOrNull(tSurf);
      const Ti = numOrNull(tInf);
      if (h == null || h <= 0) return { error: 'Enter positive h' };
      if (A == null || A <= 0) return { error: 'Enter positive area A' };
      if (Ts == null || Ti == null) return { error: 'Enter both temperatures' };
      const dT = Ts - Ti;
      const Q = h * A * dT;
      return {
        Q,
        dT,
        formula: 'Q = h·A·(T_s − T_∞)',
        explanation: "Newton's law of cooling. Q is heat transferred between a surface and a moving fluid.",
        substitution: `Q = ${h} · ${A} · (${Ts} − ${Ti})`,
      };
    }
    if (mode === 'radiation') {
      const eps = numOrNull(emiss);
      const A = numOrNull(radArea);
      const T1c = numOrNull(radT1);
      const T2c = numOrNull(radT2);
      if (eps == null || eps < 0 || eps > 1) return { error: 'Enter emissivity ε between 0 and 1' };
      if (A == null || A <= 0) return { error: 'Enter positive area A' };
      if (T1c == null || T2c == null) return { error: 'Enter both temperatures' };
      const T1K = T1c + 273.15;
      const T2K = T2c + 273.15;
      const Q = eps * SIGMA * A * (Math.pow(T1K, 4) - Math.pow(T2K, 4));
      return {
        Q,
        T1K,
        T2K,
        formula: 'Q = ε·σ·A·(T₁⁴ − T₂⁴)',
        explanation: 'Stefan–Boltzmann law of radiation. Temperatures MUST be in Kelvin. σ = 5.67×10⁻⁸ W/(m²·K⁴).',
        substitution: `Q = ${eps} · 5.67e-8 · ${A} · (${fmt(T1K, 2)}⁴ − ${fmt(T2K, 2)}⁴)`,
      };
    }
    return { error: 'Select a mode' };
  }, [mode, kVal, condArea, condT1, condT2, condL, hVal, convArea, tSurf, tInf, emiss, radArea, radT1, radT2]);

  const loadExample = (cfg) => {
    if (cfg.mode) setMode(cfg.mode);
    if (cfg.kVal != null) setKVal(String(cfg.kVal));
    if (cfg.condArea != null) setCondArea(String(cfg.condArea));
    if (cfg.condT1 != null) setCondT1(String(cfg.condT1));
    if (cfg.condT2 != null) setCondT2(String(cfg.condT2));
    if (cfg.condL != null) setCondL(String(cfg.condL));
    if (cfg.hVal != null) setHVal(String(cfg.hVal));
    if (cfg.convArea != null) setConvArea(String(cfg.convArea));
    if (cfg.tSurf != null) setTSurf(String(cfg.tSurf));
    if (cfg.tInf != null) setTInf(String(cfg.tInf));
    if (cfg.emiss != null) setEmiss(String(cfg.emiss));
    if (cfg.radArea != null) setRadArea(String(cfg.radArea));
    if (cfg.radT1 != null) setRadT1(String(cfg.radT1));
    if (cfg.radT2 != null) setRadT2(String(cfg.radT2));
  };

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Heat Transfer Calculator</h2>
        <p className="calculator-description">
          Conduction, convection, and radiation heat transfer with material presets
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          {/* Mode selector */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
            gap: '8px',
            gridColumn: '1 / -1',
          }}>
            {MODES.map((m) => (
              <button
                key={m.key}
                onClick={() => setMode(m.key)}
                style={{
                  padding: '10px 12px',
                  border: '1px solid #e5e7eb',
                  borderRadius: '10px',
                  background: mode === m.key ? '#4b5563' : '#f9fafb',
                  color: mode === m.key ? '#fff' : '#374151',
                  cursor: 'pointer',
                  fontSize: '13px',
                  fontWeight: 600,
                }}
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* Formula display */}
          <div style={{
            gridColumn: '1 / -1',
            background: '#eef2ff',
            border: '1px solid #c7d2fe',
            borderRadius: '10px',
            padding: '12px 16px',
            fontFamily: 'monospace',
            fontSize: '15px',
            fontWeight: 700,
            color: '#3730a3',
          }}>
            {mode === 'conduction' && 'Formula: Q = k·A·(T₁ − T₂) / L'}
            {mode === 'convection' && 'Formula: Q = h·A·(T_s − T_∞)'}
            {mode === 'radiation' && 'Formula: Q = ε·σ·A·(T₁⁴ − T₂⁴)   where σ = 5.67×10⁻⁸ W/(m²·K⁴)'}
          </div>

          {mode === 'conduction' && (
            <>
              <div className="input-group">
                <label className="input-label">Thermal conductivity k</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={kVal} onChange={(e) => setKVal(e.target.value)} placeholder="50" />
                  <span className="input-suffix">W/m·K</span>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Area A</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={condArea} onChange={(e) => setCondArea(e.target.value)} placeholder="1" />
                  <span className="input-suffix">m²</span>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Hot side T₁</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={condT1} onChange={(e) => setCondT1(e.target.value)} placeholder="100" />
                  <span className="input-suffix">°C</span>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Cold side T₂</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={condT2} onChange={(e) => setCondT2(e.target.value)} placeholder="20" />
                  <span className="input-suffix">°C</span>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Thickness L</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={condL} onChange={(e) => setCondL(e.target.value)} placeholder="0.01" />
                  <span className="input-suffix">m</span>
                </div>
              </div>

              <div style={{ gridColumn: '1 / -1' }}>
                <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 700, textTransform: 'uppercase', marginBottom: '6px' }}>Material presets (k)</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {K_MATERIALS.map((m) => (
                    <button
                      key={m.key}
                      onClick={() => setKVal(String(m.k))}
                      style={{
                        padding: '6px 12px',
                        border: '1px solid #e5e7eb',
                        borderRadius: '999px',
                        background: Number(kVal) === m.k ? '#4b5563' : '#f9fafb',
                        color: Number(kVal) === m.k ? '#fff' : '#374151',
                        cursor: 'pointer',
                        fontSize: '12px',
                        fontWeight: 600,
                      }}
                    >
                      {m.label} ({m.k})
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {mode === 'convection' && (
            <>
              <div className="input-group">
                <label className="input-label">Convective coefficient h</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={hVal} onChange={(e) => setHVal(e.target.value)} placeholder="15" />
                  <span className="input-suffix">W/m²·K</span>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Area A</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={convArea} onChange={(e) => setConvArea(e.target.value)} placeholder="1" />
                  <span className="input-suffix">m²</span>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Surface temperature T_s</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={tSurf} onChange={(e) => setTSurf(e.target.value)} placeholder="80" />
                  <span className="input-suffix">°C</span>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Fluid temperature T_∞</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={tInf} onChange={(e) => setTInf(e.target.value)} placeholder="20" />
                  <span className="input-suffix">°C</span>
                </div>
              </div>

              <div style={{ gridColumn: '1 / -1' }}>
                <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 700, textTransform: 'uppercase', marginBottom: '6px' }}>h presets (W/m²·K)</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {H_PRESETS.map((p) => (
                    <button
                      key={p.key}
                      onClick={() => setHVal(String(p.h))}
                      style={{
                        padding: '6px 12px',
                        border: '1px solid #e5e7eb',
                        borderRadius: '999px',
                        background: Number(hVal) === p.h ? '#4b5563' : '#f9fafb',
                        color: Number(hVal) === p.h ? '#fff' : '#374151',
                        cursor: 'pointer',
                        fontSize: '12px',
                        fontWeight: 600,
                      }}
                    >
                      {p.label} (~{p.h})
                    </button>
                  ))}
                </div>
                <div style={{ fontSize: '11px', color: '#6b7280', marginTop: '6px', fontStyle: 'italic' }}>
                  Typical ranges: free air 5–25, forced air 10–300, free water 50–1000, forced water 300–12000, boiling 3000–50000
                </div>
              </div>
            </>
          )}

          {mode === 'radiation' && (
            <>
              <div className="input-group">
                <label className="input-label">Emissivity ε</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={emiss} onChange={(e) => setEmiss(e.target.value)} placeholder="0.8" step="0.01" min="0" max="1" />
                  <span className="input-suffix">—</span>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Area A</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={radArea} onChange={(e) => setRadArea(e.target.value)} placeholder="1" />
                  <span className="input-suffix">m²</span>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Body temperature T₁</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={radT1} onChange={(e) => setRadT1(e.target.value)} placeholder="500" />
                  <span className="input-suffix">°C</span>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Surroundings T₂</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={radT2} onChange={(e) => setRadT2(e.target.value)} placeholder="25" />
                  <span className="input-suffix">°C</span>
                </div>
              </div>

              <div style={{ gridColumn: '1 / -1' }}>
                <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 700, textTransform: 'uppercase', marginBottom: '6px' }}>Emissivity presets</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {EMISS_PRESETS.map((p) => (
                    <button
                      key={p.key}
                      onClick={() => setEmiss(String(p.e))}
                      style={{
                        padding: '6px 12px',
                        border: '1px solid #e5e7eb',
                        borderRadius: '999px',
                        background: Number(emiss) === p.e ? '#4b5563' : '#f9fafb',
                        color: Number(emiss) === p.e ? '#fff' : '#374151',
                        cursor: 'pointer',
                        fontSize: '12px',
                        fontWeight: 600,
                      }}
                    >
                      {p.label} ({p.e})
                    </button>
                  ))}
                </div>
              </div>
            </>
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
              {/* Primary Q display */}
              <div style={{
                background: '#fff',
                border: '1px solid #e5e7eb',
                borderRadius: '12px',
                padding: '24px',
                textAlign: 'center',
              }}>
                <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>Heat Transfer Rate Q</div>
                <div style={{
                  fontSize: '32px',
                  fontWeight: 700,
                  color: result.Q >= 0 ? '#059669' : '#dc2626',
                  marginTop: '6px',
                }}>
                  {fmt(result.Q, 4)} W
                </div>
                <div style={{ fontSize: '13px', color: '#6b7280', marginTop: '2px' }}>
                  = {fmt(result.Q / 1000, 5)} kW
                </div>
              </div>

              {/* Extra metrics */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                gap: '12px',
                marginTop: '14px',
              }}>
                {result.dT != null && (
                  <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '14px', textAlign: 'center' }}>
                    <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>ΔT</div>
                    <div style={{ fontSize: '20px', fontWeight: 700, color: '#111827', marginTop: '2px' }}>{fmt(result.dT, 3)} °C / K</div>
                  </div>
                )}
                {result.T1K != null && (
                  <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '14px', textAlign: 'center' }}>
                    <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>T₁ (K)</div>
                    <div style={{ fontSize: '20px', fontWeight: 700, color: '#111827', marginTop: '2px' }}>{fmt(result.T1K, 2)}</div>
                  </div>
                )}
                {result.T2K != null && (
                  <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '14px', textAlign: 'center' }}>
                    <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>T₂ (K)</div>
                    <div style={{ fontSize: '20px', fontWeight: 700, color: '#111827', marginTop: '2px' }}>{fmt(result.T2K, 2)}</div>
                  </div>
                )}
              </div>

              {/* Explanation */}
              <div style={{
                background: '#f9fafb',
                border: '1px solid #e5e7eb',
                borderRadius: '12px',
                padding: '16px',
                marginTop: '14px',
              }}>
                <div style={{ fontSize: '13px', color: '#6b7280', fontWeight: 700, textTransform: 'uppercase', marginBottom: '8px' }}>
                  Formula & Substitution
                </div>
                <div style={{ fontFamily: 'monospace', fontSize: '15px', color: '#111827', marginBottom: '6px' }}>{result.formula}</div>
                <div style={{ fontFamily: 'monospace', fontSize: '13px', color: '#4b5563', marginBottom: '10px' }}>{result.substitution}</div>
                <div style={{ fontSize: '13px', color: '#6b7280', fontStyle: 'italic' }}>{result.explanation}</div>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="quick-examples">
        <p className="examples-title">Quick examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={() => loadExample({ mode: 'conduction', kVal: 50, condArea: 1, condT1: 70, condT2: 20, condL: 0.005 })}>Steel wall, 50 °C diff</button>
          <button className="example-button" onClick={() => loadExample({ mode: 'conduction', kVal: 0.04, condArea: 10, condT1: 22, condT2: -5, condL: 0.1 })}>Insulated wall (winter)</button>
          <button className="example-button" onClick={() => loadExample({ mode: 'conduction', kVal: 1, condArea: 2, condT1: 22, condT2: 5, condL: 0.006 })}>Glass window</button>
          <button className="example-button" onClick={() => loadExample({ mode: 'convection', hVal: 15, convArea: 1.8, tSurf: 33, tInf: 22 })}>Body cooling in air</button>
          <button className="example-button" onClick={() => loadExample({ mode: 'convection', hVal: 5000, convArea: 0.05, tSurf: 95, tInf: 20 })}>Forced water cooling</button>
          <button className="example-button" onClick={() => loadExample({ mode: 'radiation', emiss: 0.9, radArea: 1, radT1: 500, radT2: 25 })}>Hot plate radiation</button>
          <button className="example-button" onClick={() => loadExample({ mode: 'radiation', emiss: 1, radArea: 1, radT1: 5500, radT2: 25 })}>Black body (sun-like)</button>
        </div>
      </div>
    </div>
  );
};

export default HeatTransferCalculator;
