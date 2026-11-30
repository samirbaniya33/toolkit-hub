import { useMemo, useState } from 'react';
import './EducationCalculator.css';

// Base unit: Henries
const unitFactors = {
  nH: 1e-9,
  'μH': 1e-6,
  mH: 1e-3,
  H: 1,
};

const formatL = (l) => {
  if (!isFinite(l) || l === 0) return '0 H';
  const abs = Math.abs(l);
  if (abs >= 1) return l.toFixed(4) + ' H';
  if (abs >= 1e-3) return (l * 1e3).toFixed(4) + ' mH';
  if (abs >= 1e-6) return (l * 1e6).toFixed(4) + ' μH';
  return (l * 1e9).toFixed(4) + ' nH';
};

const SeriesParallelInductorCalculator = () => {
  const [mode, setMode] = useState('series'); // series | parallel
  const [unit, setUnit] = useState('mH');
  const [inds, setInds] = useState(['10', '10', '10']);

  const update = (i, v) => {
    const next = [...inds];
    next[i] = v;
    setInds(next);
  };
  const addItem = () => setInds([...inds, '10']);
  const remove = (i) => {
    if (inds.length <= 2) return;
    setInds(inds.filter((_, idx) => idx !== i));
  };

  const result = useMemo(() => {
    const factor = unitFactors[unit] || 1e-3;
    const vals = inds.map((x) => parseFloat(x) * factor).filter((x) => !isNaN(x) && x > 0);
    if (vals.length < 2) return null;
    let Ltot;
    if (mode === 'series') {
      Ltot = vals.reduce((a, b) => a + b, 0);
    } else {
      const invSum = vals.reduce((a, b) => a + 1 / b, 0);
      Ltot = 1 / invSum;
    }
    return { Ltot, values: vals };
  }, [mode, unit, inds]);

  const setExample = (m, u, ls) => {
    setMode(m);
    setUnit(u);
    setInds(ls.map(String));
  };

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Series / Parallel Inductor Calculator</h2>
        <p className="calculator-description">
          Combine inductors in series or parallel. Inductors combine like resistors — series adds,
          parallel gets smaller.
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
            <label className="input-label">Inductance unit</label>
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

          {inds.map((l, i) => (
            <div className="input-group" key={i}>
              <label className="input-label">Inductor L{i + 1}</label>
              <div className="input-wrapper" style={{ display: 'flex', gap: 8 }}>
                <input
                  className="calculator-input"
                  type="number"
                  value={l}
                  onChange={(e) => update(i, e.target.value)}
                />
                <span className="input-suffix">{unit}</span>
                <button
                  className="example-button"
                  onClick={() => remove(i)}
                  disabled={inds.length <= 2}
                  style={{ padding: '4px 10px' }}
                >
                  −
                </button>
              </div>
            </div>
          ))}
          <button className="example-button" onClick={addItem} style={{ marginTop: 4 }}>
            + Add inductor
          </button>
        </div>

        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Total Inductance</div>
              <div className="result-value primary-value">{formatL(result.Ltot)}</div>
            </div>
            <div className="result-card">
              <div className="result-label" style={{ marginBottom: 8 }}>Formula</div>
              <div style={{ fontSize: 13 }}>
                {mode === 'series'
                  ? 'L_total = L1 + L2 + ... + Ln'
                  : '1/L_total = 1/L1 + 1/L2 + ... + 1/Ln'}
              </div>
              <div style={{ fontSize: 11, opacity: 0.75, marginTop: 4 }}>
                (assumes no mutual inductance between coils)
              </div>
            </div>
            <div className="result-card" style={{ marginTop: 12 }}>
              <div className="result-label" style={{ marginBottom: 8 }}>Circuit Diagram</div>
              <svg viewBox="0 0 360 200" width="100%" style={{ maxWidth: 380 }}>
                {mode === 'series' && (
                  <>
                    <line x1="20" y1="100" x2="340" y2="100" stroke="currentColor" strokeWidth="2" />
                    {result.values.slice(0, 5).map((_, i) => {
                      const x = 40 + i * 60;
                      return (
                        <g key={i}>
                          {/* inductor: a few arcs */}
                          <path
                            d={`M ${x} 100 a 8 8 0 0 1 16 0 a 8 8 0 0 1 16 0 a 8 8 0 0 1 16 0`}
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          />
                          <text x={x + 24} y={85} fontSize="10" fill="currentColor" textAnchor="middle">
                            L{i + 1}
                          </text>
                        </g>
                      );
                    })}
                    <text x="20" y="140" fontSize="11" fill="currentColor">
                      L_total = ΣLi → {formatL(result.Ltot)}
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
                          <line x1="40" y1={y} x2="140" y2={y} stroke="currentColor" strokeWidth="2" />
                          <path
                            d={`M 140 ${y} a 8 8 0 0 1 16 0 a 8 8 0 0 1 16 0 a 8 8 0 0 1 16 0 a 8 8 0 0 1 16 0`}
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          />
                          <line x1="204" y1={y} x2="320" y2={y} stroke="currentColor" strokeWidth="2" />
                          <text x={250} y={y - 4} fontSize="10" fill="currentColor">
                            L{i + 1}
                          </text>
                        </g>
                      );
                    })}
                    <text x="20" y="195" fontSize="11" fill="currentColor">
                      1/L = Σ(1/Li) → {formatL(result.Ltot)}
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
          <button className="example-button" onClick={() => setExample('series', 'mH', [10, 10])}>
            2 × 10mH series
          </button>
          <button className="example-button" onClick={() => setExample('parallel', 'mH', [10, 10])}>
            2 × 10mH parallel
          </button>
          <button className="example-button" onClick={() => setExample('series', 'μH', [100, 220, 470])}>
            100+220+470 μH series
          </button>
          <button className="example-button" onClick={() => setExample('parallel', 'mH', [1, 2, 4])}>
            1+2+4 mH parallel
          </button>
          <button className="example-button" onClick={() => setExample('series', 'nH', [22, 47, 100])}>
            RF chain (nH)
          </button>
          <button className="example-button" onClick={() => setExample('parallel', 'H', [1, 1])}>
            2 × 1H parallel
          </button>
        </div>
      </div>
    </div>
  );
};

export default SeriesParallelInductorCalculator;
