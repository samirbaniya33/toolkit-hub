import { Fragment, useEffect, useMemo, useState } from 'react';
import './EducationCalculator.css';

const formatR = (r) => {
  if (!isFinite(r)) return '-';
  if (Math.abs(r) >= 1e6) return (r / 1e6).toFixed(3) + ' MΩ';
  if (Math.abs(r) >= 1e3) return (r / 1e3).toFixed(3) + ' kΩ';
  return r.toFixed(3) + ' Ω';
};

const formatP = (p) => {
  if (!isFinite(p)) return '-';
  if (Math.abs(p) >= 1) return p.toFixed(4) + ' W';
  if (Math.abs(p) >= 1e-3) return (p * 1e3).toFixed(4) + ' mW';
  return (p * 1e6).toFixed(4) + ' µW';
};

const formatI = (i) => {
  if (!isFinite(i)) return '-';
  if (Math.abs(i) >= 1) return i.toFixed(4) + ' A';
  if (Math.abs(i) >= 1e-3) return (i * 1e3).toFixed(4) + ' mA';
  return (i * 1e6).toFixed(4) + ' µA';
};

const SeriesParallelResistorCalculator = () => {
  const [mode, setMode] = useState('series'); // series | parallel | mixed
  const [resistors, setResistors] = useState(['100', '100', '100']);
  const [voltage, setVoltage] = useState('12');
  // For mixed: groups of series chains to combine in parallel
  const [groups, setGroups] = useState([['100', '100'], ['220']]);

  const updateResistor = (i, v) => {
    const next = [...resistors];
    next[i] = v;
    setResistors(next);
  };
  const addResistor = () => setResistors([...resistors, '100']);
  const removeResistor = (i) => {
    if (resistors.length <= 2) return;
    setResistors(resistors.filter((_, idx) => idx !== i));
  };

  const updateGroup = (gi, ri, v) => {
    const next = groups.map((g) => [...g]);
    next[gi][ri] = v;
    setGroups(next);
  };
  const addGroup = () => setGroups([...groups, ['100']]);
  const removeGroup = (gi) => {
    if (groups.length <= 1) return;
    setGroups(groups.filter((_, i) => i !== gi));
  };
  const addToGroup = (gi) => {
    const next = groups.map((g) => [...g]);
    next[gi].push('100');
    setGroups(next);
  };
  const removeFromGroup = (gi, ri) => {
    const next = groups.map((g) => [...g]);
    if (next[gi].length <= 1) return;
    next[gi] = next[gi].filter((_, i) => i !== ri);
    setGroups(next);
  };

  const result = useMemo(() => {
    const V = parseFloat(voltage);
    if (mode === 'series') {
      const vals = resistors.map((r) => parseFloat(r)).filter((r) => !isNaN(r) && r > 0);
      if (vals.length < 2) return null;
      const Rtot = vals.reduce((a, b) => a + b, 0);
      const I = !isNaN(V) ? V / Rtot : null;
      const Ptot = I !== null ? V * I : null;
      const perResistor = vals.map((r) => ({
        R: r,
        I,
        Vdrop: I !== null ? I * r : null,
        P: I !== null ? I * I * r : null,
      }));
      return { mode, Rtot, I, Ptot, perResistor, values: vals };
    }
    if (mode === 'parallel') {
      const vals = resistors.map((r) => parseFloat(r)).filter((r) => !isNaN(r) && r > 0);
      if (vals.length < 2) return null;
      const invSum = vals.reduce((a, b) => a + 1 / b, 0);
      const Rtot = 1 / invSum;
      const I = !isNaN(V) ? V / Rtot : null;
      const Ptot = I !== null ? V * I : null;
      const perResistor = vals.map((r) => ({
        R: r,
        I: !isNaN(V) ? V / r : null,
        Vdrop: !isNaN(V) ? V : null,
        P: !isNaN(V) ? (V * V) / r : null,
      }));
      return { mode, Rtot, I, Ptot, perResistor, values: vals };
    }
    // mixed: series inside each group, groups combined in parallel
    const groupSums = groups.map((g) =>
      g.map((r) => parseFloat(r)).filter((r) => !isNaN(r) && r > 0)
    );
    if (!groupSums.every((g) => g.length >= 1) || groupSums.length < 1) return null;
    const groupR = groupSums.map((g) => g.reduce((a, b) => a + b, 0));
    if (groupR.some((r) => r <= 0)) return null;
    const invSum = groupR.reduce((a, b) => a + 1 / b, 0);
    const Rtot = 1 / invSum;
    const I = !isNaN(V) ? V / Rtot : null;
    const Ptot = I !== null ? V * I : null;
    const branchInfo = groupR.map((r, gi) => ({
      R: r,
      I: !isNaN(V) ? V / r : null,
      P: !isNaN(V) ? (V * V) / r : null,
      resistors: groupSums[gi],
    }));
    return { mode, Rtot, I, Ptot, branchInfo };
  }, [mode, resistors, voltage, groups]);

  useEffect(() => {}, [result]);

  const setExample = (m, rs, v) => {
    setMode(m);
    setResistors(rs.map(String));
    if (v !== undefined) setVoltage(String(v));
  };

  const setMixedExample = (gs, v) => {
    setMode('mixed');
    setGroups(gs.map((g) => g.map(String)));
    if (v !== undefined) setVoltage(String(v));
  };

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Series / Parallel Resistor Calculator</h2>
        <p className="calculator-description">
          Combine resistors in series, parallel, or mixed configurations. Compute total
          resistance, current, and power dissipation.
        </p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="mode-toggle" style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
            {['series', 'parallel', 'mixed'].map((m) => (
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
            <label className="input-label">Source Voltage (optional)</label>
            <div className="input-wrapper">
              <input
                className="calculator-input"
                type="number"
                value={voltage}
                onChange={(e) => setVoltage(e.target.value)}
                step="0.1"
              />
              <span className="input-suffix">V</span>
            </div>
          </div>

          {mode !== 'mixed' &&
            resistors.map((r, i) => (
              <div className="input-group" key={i}>
                <label className="input-label">Resistor R{i + 1}</label>
                <div className="input-wrapper" style={{ display: 'flex', gap: 8 }}>
                  <input
                    className="calculator-input"
                    type="number"
                    value={r}
                    onChange={(e) => updateResistor(i, e.target.value)}
                  />
                  <span className="input-suffix">Ω</span>
                  <button
                    className="example-button"
                    onClick={() => removeResistor(i)}
                    disabled={resistors.length <= 2}
                    style={{ padding: '4px 10px' }}
                  >
                    −
                  </button>
                </div>
              </div>
            ))}
          {mode !== 'mixed' && (
            <button className="example-button" onClick={addResistor} style={{ marginTop: 4 }}>
              + Add resistor
            </button>
          )}

          {mode === 'mixed' && (
            <div>
              <p style={{ fontSize: 12, opacity: 0.8, marginBottom: 8 }}>
                Each group is a series chain. The groups are combined in parallel.
              </p>
              {groups.map((g, gi) => (
                <div
                  key={gi}
                  style={{
                    border: '1px solid rgba(128,128,128,0.3)',
                    borderRadius: 8,
                    padding: 8,
                    marginBottom: 8,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <strong style={{ fontSize: 13 }}>Branch {gi + 1} (series)</strong>
                    <button
                      className="example-button"
                      onClick={() => removeGroup(gi)}
                      disabled={groups.length <= 1}
                      style={{ padding: '2px 8px', fontSize: 12 }}
                    >
                      Remove branch
                    </button>
                  </div>
                  {g.map((r, ri) => (
                    <div className="input-wrapper" key={ri} style={{ display: 'flex', gap: 6, marginBottom: 6 }}>
                      <input
                        className="calculator-input"
                        type="number"
                        value={r}
                        onChange={(e) => updateGroup(gi, ri, e.target.value)}
                      />
                      <span className="input-suffix">Ω</span>
                      <button
                        className="example-button"
                        onClick={() => removeFromGroup(gi, ri)}
                        disabled={g.length <= 1}
                        style={{ padding: '2px 8px', fontSize: 12 }}
                      >
                        −
                      </button>
                    </div>
                  ))}
                  <button
                    className="example-button"
                    onClick={() => addToGroup(gi)}
                    style={{ padding: '4px 10px', fontSize: 12 }}
                  >
                    + R in series
                  </button>
                </div>
              ))}
              <button className="example-button" onClick={addGroup}>
                + Add parallel branch
              </button>
            </div>
          )}
        </div>

        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Total Resistance</div>
              <div className="result-value primary-value">{formatR(result.Rtot)}</div>
            </div>

            {result.I !== null && (
              <div
                className="edu-grid"
                style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}
              >
                <div className="result-card">
                  <div className="result-label">Total Current</div>
                  <div className="result-value">{formatI(result.I)}</div>
                </div>
                <div className="result-card">
                  <div className="result-label">Total Power</div>
                  <div className="result-value">{formatP(result.Ptot)}</div>
                </div>
              </div>
            )}

            {result.perResistor && (
              <div className="result-card" style={{ marginTop: 12 }}>
                <div className="result-label" style={{ marginBottom: 8 }}>Per-resistor breakdown</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, fontSize: 12 }}>
                  <strong>R</strong>
                  <strong>I</strong>
                  <strong>V drop</strong>
                  <strong>P</strong>
                  {result.perResistor.map((p, i) => (
                    <Fragment key={i}>
                      <span>{formatR(p.R)}</span>
                      <span>{p.I !== null ? formatI(p.I) : '-'}</span>
                      <span>{p.Vdrop !== null ? p.Vdrop.toFixed(3) + ' V' : '-'}</span>
                      <span>{p.P !== null ? formatP(p.P) : '-'}</span>
                    </Fragment>
                  ))}
                </div>
              </div>
            )}

            {result.branchInfo && (
              <div className="result-card" style={{ marginTop: 12 }}>
                <div className="result-label" style={{ marginBottom: 8 }}>Branches</div>
                {result.branchInfo.map((b, i) => (
                  <div key={i} style={{ fontSize: 12, marginBottom: 4 }}>
                    Branch {i + 1}: {formatR(b.R)} | I = {b.I !== null ? formatI(b.I) : '-'} | P ={' '}
                    {b.P !== null ? formatP(b.P) : '-'}
                  </div>
                ))}
              </div>
            )}

            <div className="result-card" style={{ marginTop: 12 }}>
              <div className="result-label" style={{ marginBottom: 8 }}>Circuit Diagram</div>
              <svg viewBox="0 0 360 200" width="100%" style={{ maxWidth: 380 }}>
                {mode === 'series' && (
                  <>
                    <line x1="20" y1="100" x2="340" y2="100" stroke="currentColor" strokeWidth="2" />
                    {(result.values || []).slice(0, 5).map((_, i) => {
                      const x = 40 + i * 60;
                      return (
                        <g key={i}>
                          <rect
                            x={x}
                            y={85}
                            width={40}
                            height={30}
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          />
                          <text x={x + 20} y={75} fontSize="10" fill="currentColor" textAnchor="middle">
                            R{i + 1}
                          </text>
                        </g>
                      );
                    })}
                    <text x="20" y="140" fontSize="11" fill="currentColor">
                      R_total = R1 + R2 + ... = {formatR(result.Rtot)}
                    </text>
                  </>
                )}
                {mode === 'parallel' && (
                  <>
                    <line x1="40" y1="30" x2="40" y2="170" stroke="currentColor" strokeWidth="2" />
                    <line x1="320" y1="30" x2="320" y2="170" stroke="currentColor" strokeWidth="2" />
                    {(result.values || []).slice(0, 5).map((_, i) => {
                      const y = 40 + i * 30;
                      return (
                        <g key={i}>
                          <line x1="40" y1={y} x2="140" y2={y} stroke="currentColor" strokeWidth="2" />
                          <rect
                            x={140}
                            y={y - 10}
                            width={80}
                            height={20}
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          />
                          <line x1="220" y1={y} x2="320" y2={y} stroke="currentColor" strokeWidth="2" />
                          <text x={180} y={y + 4} fontSize="10" fill="currentColor" textAnchor="middle">
                            R{i + 1}
                          </text>
                        </g>
                      );
                    })}
                    <text x="20" y="195" fontSize="11" fill="currentColor">
                      1/R = 1/R1 + 1/R2 + ... → {formatR(result.Rtot)}
                    </text>
                  </>
                )}
                {mode === 'mixed' && (
                  <>
                    <line x1="40" y1="30" x2="40" y2="170" stroke="currentColor" strokeWidth="2" />
                    <line x1="320" y1="30" x2="320" y2="170" stroke="currentColor" strokeWidth="2" />
                    {groups.slice(0, 4).map((g, gi) => {
                      const y = 40 + gi * 35;
                      return (
                        <g key={gi}>
                          <line x1="40" y1={y} x2="70" y2={y} stroke="currentColor" strokeWidth="2" />
                          {g.slice(0, 3).map((_, ri) => {
                            const x = 70 + ri * 60;
                            return (
                              <g key={ri}>
                                <rect x={x} y={y - 8} width={40} height={16} fill="none" stroke="currentColor" strokeWidth="2" />
                              </g>
                            );
                          })}
                          <line x1={70 + Math.min(g.length, 3) * 60} y1={y} x2="320" y2={y} stroke="currentColor" strokeWidth="2" />
                        </g>
                      );
                    })}
                    <text x="20" y="195" fontSize="11" fill="currentColor">
                      R_total ≈ {formatR(result.Rtot)}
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
          <button className="example-button" onClick={() => setExample('series', [100, 100, 100], 12)}>
            3 × 100Ω series
          </button>
          <button className="example-button" onClick={() => setExample('parallel', [1000, 1000], 5)}>
            2 × 1kΩ parallel
          </button>
          <button className="example-button" onClick={() => setExample('series', [220, 330, 470], 9)}>
            220+330+470 series
          </button>
          <button className="example-button" onClick={() => setExample('parallel', [4700, 10000, 22000], 12)}>
            3R parallel
          </button>
          <button
            className="example-button"
            onClick={() => setMixedExample([[100, 100], [220]], 5)}
          >
            Mixed: (100+100)‖220
          </button>
          <button
            className="example-button"
            onClick={() => setMixedExample([[1000], [1000], [2200]], 12)}
          >
            Mixed: 3 branches
          </button>
        </div>
      </div>
    </div>
  );
};

export default SeriesParallelResistorCalculator;
