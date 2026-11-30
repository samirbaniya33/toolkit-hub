import { useMemo, useState } from 'react';
import './EducationCalculator.css';

// Base unit: Farads
const unitFactors = {
  pF: 1e-12,
  nF: 1e-9,
  'μF': 1e-6,
  mF: 1e-3,
  F: 1,
};

const formatC = (c) => {
  if (!isFinite(c) || c === 0) return '0 F';
  const abs = Math.abs(c);
  if (abs >= 1) return c.toFixed(4) + ' F';
  if (abs >= 1e-3) return (c * 1e3).toFixed(4) + ' mF';
  if (abs >= 1e-6) return (c * 1e6).toFixed(4) + ' μF';
  if (abs >= 1e-9) return (c * 1e9).toFixed(4) + ' nF';
  return (c * 1e12).toFixed(4) + ' pF';
};

const SeriesParallelCapacitorCalculator = () => {
  const [mode, setMode] = useState('parallel'); // series | parallel
  const [unit, setUnit] = useState('μF');
  const [caps, setCaps] = useState(['10', '10', '10']);

  const updateCap = (i, v) => {
    const next = [...caps];
    next[i] = v;
    setCaps(next);
  };
  const addCap = () => setCaps([...caps, '10']);
  const removeCap = (i) => {
    if (caps.length <= 2) return;
    setCaps(caps.filter((_, idx) => idx !== i));
  };

  const result = useMemo(() => {
    const factor = unitFactors[unit] || 1e-6;
    const vals = caps.map((c) => parseFloat(c) * factor).filter((c) => !isNaN(c) && c > 0);
    if (vals.length < 2) return null;
    let Ctot;
    if (mode === 'parallel') {
      Ctot = vals.reduce((a, b) => a + b, 0);
    } else {
      const invSum = vals.reduce((a, b) => a + 1 / b, 0);
      Ctot = 1 / invSum;
    }
    return { Ctot, values: vals, count: vals.length };
  }, [mode, unit, caps]);

  const setExample = (m, u, cs) => {
    setMode(m);
    setUnit(u);
    setCaps(cs.map(String));
  };

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Series / Parallel Capacitor Calculator</h2>
        <p className="calculator-description">
          Combine capacitors in series or parallel. Note: capacitors combine opposite to resistors
          — parallel adds, series gets smaller.
        </p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="mode-toggle" style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            {['series', 'parallel'].map((m) => (
              <button
                key={m}
                className={`example-button ${mode === m ? 'active' : ''}`}
                onClick={() => setMode(m)}
                style={mode === m ? { background: '#3b82f6', color: '#fff' } : {}}
              >
                {m[0].toUpperCase() + m.slice(1)}
              </button>
            ))}
          </div>

          <div className="input-group">
            <label className="input-label">Capacitance unit</label>
            <div className="input-wrapper" style={{ gap: 6, flexWrap: 'wrap' }}>
              {Object.keys(unitFactors).map((u) => (
                <button
                  key={u}
                  className={`example-button ${unit === u ? 'active' : ''}`}
                  onClick={() => setUnit(u)}
                  style={unit === u ? { background: '#3b82f6', color: '#fff' } : {}}
                >
                  {u}
                </button>
              ))}
            </div>
          </div>

          {caps.map((c, i) => (
            <div className="input-group" key={i}>
              <label className="input-label">Capacitor C{i + 1}</label>
              <div className="input-wrapper" style={{ display: 'flex', gap: 8 }}>
                <input
                  className="calculator-input"
                  type="number"
                  value={c}
                  onChange={(e) => updateCap(i, e.target.value)}
                />
                <span className="input-suffix">{unit}</span>
                <button
                  className="example-button"
                  onClick={() => removeCap(i)}
                  disabled={caps.length <= 2}
                  style={{ padding: '4px 10px' }}
                >
                  −
                </button>
              </div>
            </div>
          ))}
          <button className="example-button" onClick={addCap} style={{ marginTop: 4 }}>
            + Add capacitor
          </button>
        </div>

        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Total Capacitance</div>
              <div className="result-value primary-value">{formatC(result.Ctot)}</div>
            </div>
            <div className="result-card">
              <div className="result-label" style={{ marginBottom: 8 }}>Formula</div>
              <div style={{ fontSize: 13 }}>
                {mode === 'parallel'
                  ? 'C_total = C1 + C2 + ... + Cn'
                  : '1/C_total = 1/C1 + 1/C2 + ... + 1/Cn'}
              </div>
            </div>
            <div className="result-card" style={{ marginTop: 12 }}>
              <div className="result-label" style={{ marginBottom: 8 }}>Circuit Diagram</div>
              <svg viewBox="0 0 360 200" width="100%" style={{ maxWidth: 380 }}>
                {mode === 'series' && (
                  <>
                    <line x1="20" y1="100" x2="340" y2="100" stroke="currentColor" strokeWidth="2" />
                    {result.values.slice(0, 5).map((_, i) => {
                      const x = 50 + i * 60;
                      return (
                        <g key={i}>
                          {/* capacitor symbol: two parallel plates */}
                          <line x1={x} y1={85} x2={x} y2={115} stroke="currentColor" strokeWidth="3" />
                          <line x1={x + 8} y1={85} x2={x + 8} y2={115} stroke="currentColor" strokeWidth="3" />
                          <text x={x + 4} y={75} fontSize="10" fill="currentColor" textAnchor="middle">
                            C{i + 1}
                          </text>
                        </g>
                      );
                    })}
                    <text x="20" y="140" fontSize="11" fill="currentColor">
                      1/C = Σ(1/Ci) → {formatC(result.Ctot)}
                    </text>
                  </>
                )}
                {mode === 'parallel' && (
                  <>
                    <line x1="40" y1="30" x2="40" y2="170" stroke="currentColor" strokeWidth="2" />
                    <line x1="320" y1="30" x2="320" y2="170" stroke="currentColor" strokeWidth="2" />
                    {result.values.slice(0, 5).map((_, i) => {
                      const y = 40 + i * 30;
                      return (
                        <g key={i}>
                          <line x1="40" y1={y} x2="170" y2={y} stroke="currentColor" strokeWidth="2" />
                          <line x1="170" y1={y - 10} x2="170" y2={y + 10} stroke="currentColor" strokeWidth="3" />
                          <line x1="180" y1={y - 10} x2="180" y2={y + 10} stroke="currentColor" strokeWidth="3" />
                          <line x1="180" y1={y} x2="320" y2={y} stroke="currentColor" strokeWidth="2" />
                          <text x={200} y={y + 4} fontSize="10" fill="currentColor">
                            C{i + 1}
                          </text>
                        </g>
                      );
                    })}
                    <text x="20" y="195" fontSize="11" fill="currentColor">
                      C = ΣCi → {formatC(result.Ctot)}
                    </text>
                  </>
                )}
              </svg>
            </div>
          </div>
        )}
      </div>

      <div className="quick-examples">
        <p className="examples-title">Examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={() => setExample('parallel', 'μF', [10, 10])}>
            2 × 10μF parallel = 20μF
          </button>
          <button className="example-button" onClick={() => setExample('series', 'μF', [1, 1, 1])}>
            3 × 1μF series
          </button>
          <button className="example-button" onClick={() => setExample('parallel', 'nF', [100, 100, 100])}>
            3 × 100nF parallel
          </button>
          <button className="example-button" onClick={() => setExample('series', 'pF', [22, 22])}>
            2 × 22pF series
          </button>
          <button className="example-button" onClick={() => setExample('parallel', 'μF', [4.7, 10, 22])}>
            Mixed values parallel
          </button>
          <button className="example-button" onClick={() => setExample('series', 'mF', [1, 2])}>
            1mF + 2mF series
          </button>
        </div>
      </div>
    </div>
  );
};

export default SeriesParallelCapacitorCalculator;
