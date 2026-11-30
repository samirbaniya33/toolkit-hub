import { useState, useMemo } from 'react';
import './EducationCalculator.css';

/*
 * StressStrainCalculator
 * ----------------------
 * Calculates stress (σ = F/A), strain (ε = ΔL/L), Young's modulus (E = σ/ε),
 * or solves for a missing variable given the others. Includes a reference
 * table of common engineering materials.
 */

const fmt = (n, d = 4) => {
  if (n == null || !Number.isFinite(n)) return '—';
  if (Math.abs(n) < 1e-12) return '0';
  const abs = Math.abs(n);
  if (abs >= 1e7 || (abs > 0 && abs < 1e-4)) return n.toExponential(d);
  return Number(n.toFixed(d)).toString();
};

const numOrNull = (v) => {
  const n = Number(v);
  if (v === '' || v == null) return null;
  return Number.isFinite(n) ? n : null;
};

const MODES = [
  { key: 'stress', label: 'Stress' },
  { key: 'strain', label: 'Strain' },
  { key: 'young', label: "Young's Modulus" },
  { key: 'solve', label: 'Solve any' },
];

// E in GPa, tensile strength σ_u in MPa
const MATERIALS = [
  { key: 'steel', label: 'Steel (mild)', E: 200, tensile: 400 },
  { key: 'stainless', label: 'Stainless Steel', E: 193, tensile: 520 },
  { key: 'aluminum', label: 'Aluminum', E: 70, tensile: 310 },
  { key: 'copper', label: 'Copper', E: 117, tensile: 220 },
  { key: 'brass', label: 'Brass', E: 110, tensile: 330 },
  { key: 'titanium', label: 'Titanium', E: 116, tensile: 434 },
  { key: 'wood', label: 'Wood (Pine)', E: 12, tensile: 40 },
  { key: 'concrete', label: 'Concrete', E: 30, tensile: 3 },
  { key: 'glass', label: 'Glass', E: 70, tensile: 50 },
  { key: 'rubber', label: 'Rubber', E: 0.01, tensile: 16 },
  { key: 'diamond', label: 'Diamond', E: 1220, tensile: 2800 },
  { key: 'nylon', label: 'Nylon', E: 3, tensile: 75 },
];

const StressStrainCalculator = () => {
  const [mode, setMode] = useState('stress');
  const [material, setMaterial] = useState('steel');

  // Shared inputs across modes
  const [force, setForce] = useState('10000'); // N
  const [area, setArea] = useState('0.0001'); // m² (1 cm²)
  const [length, setLength] = useState('1'); // m
  const [deltaL, setDeltaL] = useState('0.0005'); // m
  const [stressVal, setStressVal] = useState('100'); // MPa (for Young's mode)
  const [strainVal, setStrainVal] = useState('0.0005'); // dimensionless (for Young's mode)

  const mat = MATERIALS.find((m) => m.key === material);

  const result = useMemo(() => {
    switch (mode) {
      case 'stress': {
        const F = numOrNull(force);
        const A = numOrNull(area);
        if (F == null) return { error: 'Enter force F' };
        if (A == null || A <= 0) return { error: 'Enter positive area A' };
        const sigma = F / A; // Pa
        return {
          sigmaPa: sigma,
          formula: 'σ = F / A',
          primary: { label: 'Stress σ', value: sigma, unit: 'Pa' },
        };
      }
      case 'strain': {
        const L = numOrNull(length);
        const dL = numOrNull(deltaL);
        if (L == null || L <= 0) return { error: 'Enter positive length L' };
        if (dL == null) return { error: 'Enter ΔL' };
        const eps = dL / L;
        return {
          epsilon: eps,
          formula: 'ε = ΔL / L',
          primary: { label: 'Strain ε', value: eps, unit: '(dimensionless)' },
        };
      }
      case 'young': {
        const sMpa = numOrNull(stressVal);
        const eps = numOrNull(strainVal);
        if (sMpa == null) return { error: 'Enter stress σ' };
        if (eps == null || eps === 0) return { error: 'Enter non-zero strain ε' };
        const E = (sMpa * 1e6) / eps; // Pa
        return {
          sigmaPa: sMpa * 1e6,
          epsilon: eps,
          EPa: E,
          formula: 'E = σ / ε',
          primary: { label: "Young's Modulus E", value: E, unit: 'Pa' },
        };
      }
      case 'solve': {
        // Given any 3 of {F, A, L, ΔL, E} find the missing one(s)
        const F = numOrNull(force);
        const A = numOrNull(area);
        const L = numOrNull(length);
        const dL = numOrNull(deltaL);
        const EGpa = numOrNull(stressVal); // reuse stressVal as E (GPa) input here
        const provided = [F, A, L, dL, EGpa].filter((v) => v != null).length;
        if (provided < 4) return { error: 'Provide at least 4 of {F, A, L, ΔL, E} to solve' };

        // Relationship: F/A = E * ΔL / L  →  F L = E A ΔL
        let fS = F, aS = A, lS = L, dS = dL, eS = EGpa != null ? EGpa * 1e9 : null;
        const missing = [];
        if (fS == null) {
          if ([aS, lS, dS, eS].some((v) => v == null)) return { error: 'Need 4 known values' };
          fS = (eS * aS * dS) / lS;
          missing.push('F');
        } else if (aS == null) {
          aS = (fS * lS) / (eS * dS);
          missing.push('A');
        } else if (lS == null) {
          lS = (eS * aS * dS) / fS;
          missing.push('L');
        } else if (dS == null) {
          dS = (fS * lS) / (eS * aS);
          missing.push('ΔL');
        } else if (eS == null) {
          eS = (fS * lS) / (aS * dS);
          missing.push('E');
        }
        const sigma = fS / aS;
        const eps = dS / lS;
        return {
          sigmaPa: sigma,
          epsilon: eps,
          EPa: eS,
          solved: { F: fS, A: aS, L: lS, dL: dS, E: eS },
          missing: missing[0],
          formula: 'σ = F/A, ε = ΔL/L, E = σ/ε',
          primary: { label: `Solved: ${missing[0]}`, value: null, unit: '' },
        };
      }
      default:
        return { error: 'Select a mode' };
    }
  }, [mode, force, area, length, deltaL, stressVal, strainVal]);

  // Warning if stress exceeds tensile strength
  const overStress = !result.error && result.sigmaPa != null && mat && result.sigmaPa > mat.tensile * 1e6;

  const loadExample = (cfg) => {
    if (cfg.mode) setMode(cfg.mode);
    if (cfg.material) setMaterial(cfg.material);
    if (cfg.force != null) setForce(String(cfg.force));
    if (cfg.area != null) setArea(String(cfg.area));
    if (cfg.length != null) setLength(String(cfg.length));
    if (cfg.deltaL != null) setDeltaL(String(cfg.deltaL));
    if (cfg.stressVal != null) setStressVal(String(cfg.stressVal));
    if (cfg.strainVal != null) setStrainVal(String(cfg.strainVal));
  };

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Stress & Strain Calculator</h2>
        <p className="calculator-description">
          Compute stress, strain, and Young's modulus with material reference data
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
            Formula: {mode === 'stress' && 'σ = F / A'}
            {mode === 'strain' && 'ε = ΔL / L'}
            {mode === 'young' && 'E = σ / ε'}
            {mode === 'solve' && 'σ = F/A,   ε = ΔL/L,   E = σ/ε   →   F·L = E·A·ΔL'}
          </div>

          {/* Inputs per mode */}
          {(mode === 'stress' || mode === 'solve') && (
            <>
              <div className="input-group">
                <label className="input-label">Force F</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={force} onChange={(e) => setForce(e.target.value)} placeholder="10000" />
                  <span className="input-suffix">N</span>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Cross-section Area A</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={area} onChange={(e) => setArea(e.target.value)} placeholder="0.0001" />
                  <span className="input-suffix">m²</span>
                </div>
              </div>
            </>
          )}

          {(mode === 'strain' || mode === 'solve') && (
            <>
              <div className="input-group">
                <label className="input-label">Original Length L</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={length} onChange={(e) => setLength(e.target.value)} placeholder="1" />
                  <span className="input-suffix">m</span>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Change in length ΔL</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={deltaL} onChange={(e) => setDeltaL(e.target.value)} placeholder="0.0005" />
                  <span className="input-suffix">m</span>
                </div>
              </div>
            </>
          )}

          {mode === 'young' && (
            <>
              <div className="input-group">
                <label className="input-label">Stress σ</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={stressVal} onChange={(e) => setStressVal(e.target.value)} placeholder="100" />
                  <span className="input-suffix">MPa</span>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Strain ε</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={strainVal} onChange={(e) => setStrainVal(e.target.value)} placeholder="0.0005" />
                  <span className="input-suffix">—</span>
                </div>
              </div>
            </>
          )}

          {mode === 'solve' && (
            <div className="input-group">
              <label className="input-label">Young's Modulus E (leave blank if unknown)</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={stressVal} onChange={(e) => setStressVal(e.target.value)} placeholder="200" />
                <span className="input-suffix">GPa</span>
              </div>
            </div>
          )}

          {/* Material selector */}
          <div style={{ gridColumn: '1 / -1' }}>
            <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 700, textTransform: 'uppercase', marginBottom: '6px' }}>Material reference</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {MATERIALS.map((m) => (
                <button
                  key={m.key}
                  onClick={() => setMaterial(m.key)}
                  style={{
                    padding: '6px 12px',
                    border: '1px solid #e5e7eb',
                    borderRadius: '999px',
                    background: material === m.key ? '#4b5563' : '#f9fafb',
                    color: material === m.key ? '#fff' : '#374151',
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontWeight: 600,
                  }}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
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
              {/* Stats */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                gap: '12px',
              }}>
                {result.sigmaPa != null && (
                  <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '16px', textAlign: 'center' }}>
                    <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>Stress σ</div>
                    <div style={{ fontSize: '22px', fontWeight: 700, color: overStress ? '#ef4444' : '#111827', marginTop: '4px' }}>
                      {fmt(result.sigmaPa / 1e6, 4)} MPa
                    </div>
                    <div style={{ fontSize: '11px', color: '#6b7280' }}>{fmt(result.sigmaPa, 4)} Pa</div>
                    <div style={{ fontSize: '11px', color: '#6b7280' }}>{fmt(result.sigmaPa / 1e9, 5)} GPa</div>
                  </div>
                )}
                {result.epsilon != null && (
                  <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '16px', textAlign: 'center' }}>
                    <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>Strain ε</div>
                    <div style={{ fontSize: '22px', fontWeight: 700, color: '#111827', marginTop: '4px' }}>{fmt(result.epsilon, 6)}</div>
                    <div style={{ fontSize: '11px', color: '#6b7280' }}>{fmt(result.epsilon * 100, 4)} %</div>
                  </div>
                )}
                {result.EPa != null && (
                  <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '16px', textAlign: 'center' }}>
                    <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>Young's Modulus E</div>
                    <div style={{ fontSize: '22px', fontWeight: 700, color: '#111827', marginTop: '4px' }}>{fmt(result.EPa / 1e9, 4)} GPa</div>
                    <div style={{ fontSize: '11px', color: '#6b7280' }}>{fmt(result.EPa, 4)} Pa</div>
                  </div>
                )}
                {mode === 'solve' && result.solved && (
                  <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '16px', textAlign: 'center' }}>
                    <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>Solved {result.missing}</div>
                    <div style={{ fontSize: '18px', fontWeight: 700, color: '#111827', marginTop: '4px' }}>
                      {result.missing === 'F' && `${fmt(result.solved.F, 4)} N`}
                      {result.missing === 'A' && `${fmt(result.solved.A, 6)} m²`}
                      {result.missing === 'L' && `${fmt(result.solved.L, 4)} m`}
                      {result.missing === 'ΔL' && `${fmt(result.solved.dL, 6)} m`}
                      {result.missing === 'E' && `${fmt(result.solved.E / 1e9, 4)} GPa`}
                    </div>
                  </div>
                )}
              </div>

              {overStress && (
                <div style={{
                  background: '#fef2f2',
                  border: '1px solid #fecaca',
                  color: '#b91c1c',
                  padding: '12px 14px',
                  borderRadius: '12px',
                  marginTop: '12px',
                  fontWeight: 600,
                  fontSize: '13px',
                }}>
                  Warning: Stress exceeds typical tensile strength of {mat.label} (~{mat.tensile} MPa). Material would fail.
                </div>
              )}

              {/* Material reference card */}
              <div style={{
                background: '#f9fafb',
                border: '1px solid #e5e7eb',
                borderRadius: '12px',
                padding: '14px 16px',
                marginTop: '14px',
              }}>
                <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 700, textTransform: 'uppercase', marginBottom: '6px' }}>
                  Reference: {mat.label}
                </div>
                <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', fontSize: '13px', color: '#374151' }}>
                  <div>E ≈ <strong>{mat.E} GPa</strong></div>
                  <div>Tensile strength σ_u ≈ <strong>{mat.tensile} MPa</strong></div>
                </div>
              </div>

              {/* Formula */}
              <div style={{
                background: '#f9fafb',
                border: '1px solid #e5e7eb',
                borderRadius: '12px',
                padding: '16px',
                marginTop: '14px',
              }}>
                <div style={{ fontSize: '13px', color: '#6b7280', fontWeight: 700, textTransform: 'uppercase', marginBottom: '8px' }}>
                  Formula
                </div>
                <div style={{ fontFamily: 'monospace', fontSize: '15px', color: '#111827' }}>{result.formula}</div>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="quick-examples">
        <p className="examples-title">Quick examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={() => loadExample({ mode: 'stress', material: 'steel', force: 10000, area: 0.0001 })}>Steel rod 1cm², 10 kN</button>
          <button className="example-button" onClick={() => loadExample({ mode: 'strain', length: 2, deltaL: 0.001 })}>2m bar, 1mm stretch</button>
          <button className="example-button" onClick={() => loadExample({ mode: 'young', stressVal: 100, strainVal: 0.0005 })}>σ=100 MPa, ε=5×10⁻⁴</button>
          <button className="example-button" onClick={() => loadExample({ mode: 'stress', material: 'concrete', force: 50000, area: 0.01 })}>Concrete column 50 kN</button>
          <button className="example-button" onClick={() => loadExample({ mode: 'strain', material: 'rubber', length: 0.1, deltaL: 0.05 })}>Rubber band 50% stretch</button>
          <button className="example-button" onClick={() => loadExample({ mode: 'solve', material: 'steel', force: 10000, area: 0.0001, length: 2, deltaL: 0.001, stressVal: '' })}>Solve for E (steel wire)</button>
        </div>
      </div>
    </div>
  );
};

export default StressStrainCalculator;
