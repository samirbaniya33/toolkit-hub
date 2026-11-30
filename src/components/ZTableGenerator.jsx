import { useState, useMemo } from 'react';
import './EducationCalculator.css';

const ZTableGenerator = () => {
  const [mode, setMode] = useState('z'); // 'z' or 't'
  const [lookupZ, setLookupZ] = useState('1.96');
  const [highlightEnabled, setHighlightEnabled] = useState(false);
  const [highlightMin, setHighlightMin] = useState('1.00');
  const [highlightMax, setHighlightMax] = useState('2.00');

  // Abramowitz & Stegun erf approximation (formula 7.1.26), ~7 decimals
  const erf = (x) => {
    const a1 = 0.254829592;
    const a2 = -0.284496736;
    const a3 = 1.421413741;
    const a4 = -1.453152027;
    const a5 = 1.061405429;
    const p = 0.3275911;

    const sign = x < 0 ? -1 : 1;
    const ax = Math.abs(x);
    const t = 1.0 / (1.0 + p * ax);
    const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-ax * ax);
    return sign * y;
  };

  // Standard normal CDF
  const normCdf = (z) => 0.5 * (1 + erf(z / Math.sqrt(2)));

  // Build Z-table rows (-3.4 to 3.4 step 0.1) and columns (0.00 to 0.09 step 0.01)
  const zRows = useMemo(() => {
    const rows = [];
    for (let i = -34; i <= 34; i++) {
      const zBase = i / 10;
      const cells = [];
      for (let j = 0; j <= 9; j++) {
        const z = zBase >= 0 ? zBase + j / 100 : zBase - j / 100;
        cells.push({ z, p: normCdf(z) });
      }
      rows.push({ zBase, cells });
    }
    return rows;
  }, []);

  // Pre-computed t-critical values (one-tailed alpha)
  // df: 1-30, 40, 60, 120, ∞ × alpha: 0.10, 0.05, 0.025, 0.01, 0.005
  const tAlphas = [0.10, 0.05, 0.025, 0.01, 0.005];
  const tTable = [
    { df: 1,   vals: [3.078, 6.314, 12.706, 31.821, 63.657] },
    { df: 2,   vals: [1.886, 2.920, 4.303, 6.965, 9.925] },
    { df: 3,   vals: [1.638, 2.353, 3.182, 4.541, 5.841] },
    { df: 4,   vals: [1.533, 2.132, 2.776, 3.747, 4.604] },
    { df: 5,   vals: [1.476, 2.015, 2.571, 3.365, 4.032] },
    { df: 6,   vals: [1.440, 1.943, 2.447, 3.143, 3.707] },
    { df: 7,   vals: [1.415, 1.895, 2.365, 2.998, 3.499] },
    { df: 8,   vals: [1.397, 1.860, 2.306, 2.896, 3.355] },
    { df: 9,   vals: [1.383, 1.833, 2.262, 2.821, 3.250] },
    { df: 10,  vals: [1.372, 1.812, 2.228, 2.764, 3.169] },
    { df: 11,  vals: [1.363, 1.796, 2.201, 2.718, 3.106] },
    { df: 12,  vals: [1.356, 1.782, 2.179, 2.681, 3.055] },
    { df: 13,  vals: [1.350, 1.771, 2.160, 2.650, 3.012] },
    { df: 14,  vals: [1.345, 1.761, 2.145, 2.624, 2.977] },
    { df: 15,  vals: [1.341, 1.753, 2.131, 2.602, 2.947] },
    { df: 16,  vals: [1.337, 1.746, 2.120, 2.583, 2.921] },
    { df: 17,  vals: [1.333, 1.740, 2.110, 2.567, 2.898] },
    { df: 18,  vals: [1.330, 1.734, 2.101, 2.552, 2.878] },
    { df: 19,  vals: [1.328, 1.729, 2.093, 2.539, 2.861] },
    { df: 20,  vals: [1.325, 1.725, 2.086, 2.528, 2.845] },
    { df: 21,  vals: [1.323, 1.721, 2.080, 2.518, 2.831] },
    { df: 22,  vals: [1.321, 1.717, 2.074, 2.508, 2.819] },
    { df: 23,  vals: [1.319, 1.714, 2.069, 2.500, 2.807] },
    { df: 24,  vals: [1.318, 1.711, 2.064, 2.492, 2.797] },
    { df: 25,  vals: [1.316, 1.708, 2.060, 2.485, 2.787] },
    { df: 26,  vals: [1.315, 1.706, 2.056, 2.479, 2.779] },
    { df: 27,  vals: [1.314, 1.703, 2.052, 2.473, 2.771] },
    { df: 28,  vals: [1.313, 1.701, 2.048, 2.467, 2.763] },
    { df: 29,  vals: [1.311, 1.699, 2.045, 2.462, 2.756] },
    { df: 30,  vals: [1.310, 1.697, 2.042, 2.457, 2.750] },
    { df: 40,  vals: [1.303, 1.684, 2.021, 2.423, 2.704] },
    { df: 60,  vals: [1.296, 1.671, 2.000, 2.390, 2.660] },
    { df: 120, vals: [1.289, 1.658, 1.980, 2.358, 2.617] },
    { df: '∞', vals: [1.282, 1.645, 1.960, 2.326, 2.576] },
  ];

  // Quick lookup result
  const lookupResult = useMemo(() => {
    const z = parseFloat(lookupZ);
    if (isNaN(z)) return null;
    const p = normCdf(z);
    return {
      z,
      p,
      pGt: 1 - p,
      pTwoTail: 2 * (1 - normCdf(Math.abs(z)))
    };
  }, [lookupZ]);

  const hMin = parseFloat(highlightMin);
  const hMax = parseFloat(highlightMax);
  const isHighlighted = (z) => {
    if (!highlightEnabled || isNaN(hMin) || isNaN(hMax)) return false;
    return z >= Math.min(hMin, hMax) && z <= Math.max(hMin, hMax);
  };

  const formatZBase = (z) => {
    const s = z.toFixed(1);
    return z >= 0 && !s.startsWith('-') ? (s.startsWith('0') ? '0.0' : s) : s;
  };

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Z-Table / T-Table Generator</h2>
        <p className="calculator-description">
          Standard normal and Student's t-distribution reference tables
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="edu-row">
            <div className="input-group">
              <label className="input-label">Table Type</label>
              <div className="input-wrapper">
                <select
                  className="calculator-input"
                  value={mode}
                  onChange={(e) => setMode(e.target.value)}
                >
                  <option value="z">Z-Table (Standard Normal)</option>
                  <option value="t">T-Table (Student's T)</option>
                </select>
              </div>
            </div>
          </div>

          {mode === 'z' && (
            <>
              <div className="input-group" style={{ marginTop: '16px' }}>
                <label className="input-label">Quick Lookup: Enter z-score</label>
                <div className="input-wrapper" style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <input
                    type="number"
                    className="calculator-input"
                    value={lookupZ}
                    onChange={(e) => setLookupZ(e.target.value)}
                    placeholder="e.g., 1.96"
                    step="0.01"
                    style={{ flex: 1 }}
                  />
                  {lookupResult && (
                    <div style={{
                      padding: '10px 16px',
                      background: 'linear-gradient(135deg, #4CAF50, #45a049)',
                      color: 'white',
                      borderRadius: '8px',
                      fontWeight: 600,
                      fontSize: '13px',
                      whiteSpace: 'nowrap'
                    }}>
                      P(Z ≤ {lookupResult.z}) = {lookupResult.p.toFixed(5)}
                    </div>
                  )}
                </div>
              </div>

              <div style={{
                display: 'flex',
                gap: '16px',
                marginTop: '16px',
                alignItems: 'center',
                flexWrap: 'wrap'
              }}>
                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  color: '#475569'
                }}>
                  <input
                    type="checkbox"
                    checked={highlightEnabled}
                    onChange={(e) => setHighlightEnabled(e.target.checked)}
                    style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                  />
                  Highlight z range
                </label>
                {highlightEnabled && (
                  <>
                    <input
                      type="number"
                      className="calculator-input"
                      value={highlightMin}
                      onChange={(e) => setHighlightMin(e.target.value)}
                      step="0.01"
                      style={{ width: '100px' }}
                      placeholder="min"
                    />
                    <span style={{ color: '#64748b' }}>to</span>
                    <input
                      type="number"
                      className="calculator-input"
                      value={highlightMax}
                      onChange={(e) => setHighlightMax(e.target.value)}
                      step="0.01"
                      style={{ width: '100px' }}
                      placeholder="max"
                    />
                  </>
                )}
              </div>
            </>
          )}
        </div>

        <div className="calculator-results" style={{ marginTop: '24px' }}>
          {mode === 'z' ? (
            <>
              {lookupResult && (
                <div className="edu-grid" style={{ marginBottom: '20px' }}>
                  <div className="result-card">
                    <div className="result-label">P(Z ≤ {lookupResult.z})</div>
                    <div className="result-value">{lookupResult.p.toFixed(5)}</div>
                    <div className="result-meta">{(lookupResult.p * 100).toFixed(3)}%</div>
                  </div>
                  <div className="result-card">
                    <div className="result-label">P(Z &gt; {lookupResult.z})</div>
                    <div className="result-value">{lookupResult.pGt.toFixed(5)}</div>
                    <div className="result-meta">{(lookupResult.pGt * 100).toFixed(3)}%</div>
                  </div>
                  <div className="result-card">
                    <div className="result-label">Two-tailed P</div>
                    <div className="result-value">{lookupResult.pTwoTail.toFixed(5)}</div>
                    <div className="result-meta">{(lookupResult.pTwoTail * 100).toFixed(3)}%</div>
                  </div>
                </div>
              )}

              <div style={{
                background: '#f8fafc',
                borderRadius: '12px',
                overflow: 'hidden',
                border: '1px solid #e2e8f0'
              }}>
                <div style={{
                  padding: '12px 16px',
                  background: 'linear-gradient(135deg, #1e293b, #334155)',
                  color: 'white',
                  fontWeight: 600,
                  fontSize: '14px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <span>STANDARD NORMAL (Z) TABLE — P(Z ≤ z)</span>
                  <span style={{ fontSize: '12px', opacity: 0.8 }}>z = -3.4 to 3.4</span>
                </div>
                <div style={{ overflowX: 'auto', maxHeight: '520px', overflowY: 'auto' }}>
                  <table style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    fontSize: '12px',
                    fontFamily: "'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace"
                  }}>
                    <thead>
                      <tr style={{ background: '#e2e8f0', position: 'sticky', top: 0, zIndex: 1 }}>
                        <th style={{
                          padding: '10px 8px',
                          textAlign: 'center',
                          fontWeight: 700,
                          borderRight: '2px solid #cbd5e1',
                          background: '#cbd5e1',
                          minWidth: '55px'
                        }}>
                          z
                        </th>
                        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => (
                          <th key={n} style={{
                            padding: '10px 4px',
                            textAlign: 'center',
                            fontWeight: 600,
                            minWidth: '58px',
                            background: '#e2e8f0'
                          }}>
                            0.0{n}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {zRows.map((row, idx) => (
                        <tr
                          key={idx}
                          style={{ background: idx % 2 === 0 ? 'white' : '#f8fafc' }}
                        >
                          <td style={{
                            padding: '6px 8px',
                            textAlign: 'center',
                            fontWeight: 700,
                            borderRight: '2px solid #cbd5e1',
                            background: '#f1f5f9',
                            color: '#1e293b'
                          }}>
                            {formatZBase(row.zBase)}
                          </td>
                          {row.cells.map((cell, cIdx) => {
                            const hl = isHighlighted(cell.z);
                            return (
                              <td key={cIdx} style={{
                                padding: '6px 4px',
                                textAlign: 'center',
                                color: hl ? '#92400e' : '#334155',
                                background: hl ? '#fde68a' : 'transparent',
                                fontWeight: hl ? 700 : 400
                              }}>
                                {cell.p.toFixed(4)}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : (
            <div style={{
              background: '#f8fafc',
              borderRadius: '12px',
              overflow: 'hidden',
              border: '1px solid #e2e8f0'
            }}>
              <div style={{
                padding: '12px 16px',
                background: 'linear-gradient(135deg, #1e293b, #334155)',
                color: 'white',
                fontWeight: 600,
                fontSize: '14px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <span>STUDENT'S T DISTRIBUTION — CRITICAL VALUES</span>
                <span style={{ fontSize: '12px', opacity: 0.8 }}>One-tailed α</span>
              </div>
              <div style={{ overflowX: 'auto', maxHeight: '520px', overflowY: 'auto' }}>
                <table style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  fontSize: '13px',
                  fontFamily: "'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace"
                }}>
                  <thead>
                    <tr style={{ background: '#e2e8f0', position: 'sticky', top: 0, zIndex: 1 }}>
                      <th style={{
                        padding: '12px 10px',
                        textAlign: 'center',
                        fontWeight: 700,
                        borderRight: '2px solid #cbd5e1',
                        background: '#cbd5e1',
                        minWidth: '60px'
                      }}>
                        df
                      </th>
                      {tAlphas.map(a => (
                        <th key={a} style={{
                          padding: '12px 10px',
                          textAlign: 'center',
                          fontWeight: 600,
                          background: '#e2e8f0'
                        }}>
                          α = {a}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {tTable.map((row, idx) => (
                      <tr key={idx} style={{ background: idx % 2 === 0 ? 'white' : '#f8fafc' }}>
                        <td style={{
                          padding: '8px 10px',
                          textAlign: 'center',
                          fontWeight: 700,
                          borderRight: '2px solid #cbd5e1',
                          background: '#f1f5f9',
                          color: '#1e293b'
                        }}>
                          {row.df}
                        </td>
                        {row.vals.map((v, vIdx) => (
                          <td key={vIdx} style={{
                            padding: '8px 10px',
                            textAlign: 'center',
                            color: '#334155'
                          }}>
                            {v.toFixed(3)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="formula-section" style={{ marginTop: '16px' }}>
            <h3 className="formula-title">Formula</h3>
            <div className="formula-description">
              {mode === 'z' ? (
                <>
                  <div style={{ fontFamily: 'monospace' }}>Φ(z) = 0.5 × (1 + erf(z / √2))</div>
                  <div style={{ marginTop: '6px', fontSize: '13px', color: '#64748b' }}>
                    Uses Abramowitz &amp; Stegun 7.1.26 erf approximation (~7 decimal accuracy).
                  </div>
                </>
              ) : (
                <div style={{ fontSize: '13px', color: '#475569' }}>
                  Critical values t such that P(T &gt; t) = α, where T ~ t-distribution with df degrees of freedom.
                  As df → ∞, t converges to the standard normal z-critical values.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="quick-examples">
        <p className="examples-title">Common Critical Values:</p>
        <div className="examples-grid">
          <button
            className="example-button"
            onClick={() => { setMode('z'); setLookupZ('1.96'); }}
          >
            z = 1.96 (95%)
          </button>
          <button
            className="example-button"
            onClick={() => { setMode('z'); setLookupZ('2.58'); }}
          >
            z = 2.58 (99%)
          </button>
          <button
            className="example-button"
            onClick={() => { setMode('z'); setLookupZ('1.645'); }}
          >
            z = 1.645 (90%)
          </button>
          <button
            className="example-button"
            onClick={() => { setMode('z'); setLookupZ('0'); }}
          >
            z = 0
          </button>
        </div>
      </div>
    </div>
  );
};

export default ZTableGenerator;
