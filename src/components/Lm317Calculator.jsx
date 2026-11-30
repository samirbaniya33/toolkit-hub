import { useEffect, useState } from 'react';
import './EducationCalculator.css';

const VREF = 1.25;
const IADJ = 50e-6; // 50 μA typical

const E12 = [1.0, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2];
const E24 = [
  1.0, 1.1, 1.2, 1.3, 1.5, 1.6, 1.8, 2.0, 2.2, 2.4, 2.7, 3.0,
  3.3, 3.6, 3.9, 4.3, 4.7, 5.1, 5.6, 6.2, 6.8, 7.5, 8.2, 9.1,
];

const closestStandard = (value, series) => {
  if (!isFinite(value) || value <= 0) return null;
  const decade = Math.floor(Math.log10(value));
  const candidates = [];
  [-1, 0, 1].forEach((d) => {
    const mult = Math.pow(10, decade + d);
    series.forEach((s) => candidates.push(s * mult));
  });
  let best = candidates[0];
  let bestDiff = Math.abs(candidates[0] - value);
  candidates.forEach((c) => {
    const diff = Math.abs(c - value);
    if (diff < bestDiff) {
      best = c;
      bestDiff = diff;
    }
  });
  return best;
};

const formatR = (r) => {
  if (!isFinite(r) || r < 0) return '-';
  if (r >= 1e6) return (r / 1e6).toFixed(3) + ' MΩ';
  if (r >= 1e3) return (r / 1e3).toFixed(3) + ' kΩ';
  return r.toFixed(2) + ' Ω';
};

const formatP = (p) => {
  if (!isFinite(p) || p < 0) return '-';
  if (p >= 1) return p.toFixed(4) + ' W';
  if (p >= 1e-3) return (p * 1e3).toFixed(4) + ' mW';
  return (p * 1e6).toFixed(4) + ' μW';
};

const Lm317Calculator = () => {
  const [mode, setMode] = useState('vout'); // vout | r2 | r1
  const [r1, setR1] = useState('240');
  const [r2, setR2] = useState('720');
  const [vout, setVout] = useState('5');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const R1 = parseFloat(r1);
    const R2 = parseFloat(r2);
    const Vo = parseFloat(vout);

    if (mode === 'vout') {
      if (isNaN(R1) || isNaN(R2) || R1 <= 0) {
        setResult(null);
        return;
      }
      const v = VREF * (1 + R2 / R1) + IADJ * R2;
      const iProg = VREF / R1 + IADJ;
      const P1 = iProg * iProg * R1;
      const P2 = iProg * iProg * R2;
      setResult({ kind: 'vout', Vo: v, R1, R2, iProg, P1, P2 });
    } else if (mode === 'r2') {
      if (isNaN(Vo) || isNaN(R1) || R1 <= 0 || Vo <= VREF) {
        setResult(null);
        return;
      }
      // Vo = Vref*(1 + R2/R1) + Iadj*R2  =>  R2 = (Vo - Vref) / (Vref/R1 + Iadj)
      const R2v = (Vo - VREF) / (VREF / R1 + IADJ);
      const e12 = closestStandard(R2v, E12);
      const e24 = closestStandard(R2v, E24);
      const iProg = VREF / R1 + IADJ;
      const P1 = iProg * iProg * R1;
      const P2 = iProg * iProg * R2v;
      setResult({ kind: 'r2', R1, R2: R2v, Vo, e12, e24, iProg, P1, P2 });
    } else {
      if (isNaN(Vo) || isNaN(R2) || R2 <= 0 || Vo <= VREF) {
        setResult(null);
        return;
      }
      // Vo = Vref*(1 + R2/R1) + Iadj*R2 => simplified: R1 = Vref*R2 / (Vo - Vref - Iadj*R2)
      const denom = Vo - VREF - IADJ * R2;
      if (denom <= 0) {
        setResult(null);
        return;
      }
      const R1v = (VREF * R2) / denom;
      const e12 = closestStandard(R1v, E12);
      const e24 = closestStandard(R1v, E24);
      const iProg = VREF / R1v + IADJ;
      const P1 = iProg * iProg * R1v;
      const P2 = iProg * iProg * R2;
      setResult({ kind: 'r1', R1: R1v, R2, Vo, e12, e24, iProg, P1, P2 });
    }
  }, [mode, r1, r2, vout]);

  const setVoutExample = (R1v, R2v) => {
    setMode('vout');
    setR1(String(R1v));
    setR2(String(R2v));
  };

  const setR2Example = (Vv) => {
    setMode('r2');
    setVout(String(Vv));
    setR1('240');
  };

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>LM317 Voltage Regulator Calculator</h2>
        <p className="calculator-description">
          Calculate output voltage and programming resistors for the LM317 adjustable regulator
        </p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="mode-toggle" style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
            <button
              className="example-button"
              onClick={() => setMode('vout')}
              style={mode === 'vout' ? { background: '#3b82f6', color: '#fff' } : {}}
            >
              Find Vout
            </button>
            <button
              className="example-button"
              onClick={() => setMode('r2')}
              style={mode === 'r2' ? { background: '#3b82f6', color: '#fff' } : {}}
            >
              Find R2
            </button>
            <button
              className="example-button"
              onClick={() => setMode('r1')}
              style={mode === 'r1' ? { background: '#3b82f6', color: '#fff' } : {}}
            >
              Find R1
            </button>
          </div>

          {mode === 'vout' && (
            <>
              <div className="input-group">
                <label className="input-label">R1 (typically 240 Ω)</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={r1} onChange={(e) => setR1(e.target.value)} />
                  <span className="input-suffix">Ω</span>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">R2</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={r2} onChange={(e) => setR2(e.target.value)} />
                  <span className="input-suffix">Ω</span>
                </div>
              </div>
            </>
          )}

          {mode === 'r2' && (
            <>
              <div className="input-group">
                <label className="input-label">Desired Vout</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={vout} onChange={(e) => setVout(e.target.value)} step="0.1" />
                  <span className="input-suffix">V</span>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">R1 (typically 240 Ω)</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={r1} onChange={(e) => setR1(e.target.value)} />
                  <span className="input-suffix">Ω</span>
                </div>
              </div>
            </>
          )}

          {mode === 'r1' && (
            <>
              <div className="input-group">
                <label className="input-label">Desired Vout</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={vout} onChange={(e) => setVout(e.target.value)} step="0.1" />
                  <span className="input-suffix">V</span>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">R2</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={r2} onChange={(e) => setR2(e.target.value)} />
                  <span className="input-suffix">Ω</span>
                </div>
              </div>
            </>
          )}
        </div>

        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">
                {result.kind === 'vout' ? 'Output Voltage' : result.kind === 'r2' ? 'Required R2' : 'Required R1'}
              </div>
              <div className="result-value primary-value">
                {result.kind === 'vout'
                  ? result.Vo.toFixed(4) + ' V'
                  : result.kind === 'r2'
                  ? formatR(result.R2)
                  : formatR(result.R1)}
              </div>
            </div>

            {(result.kind === 'r2' || result.kind === 'r1') && (
              <div className="edu-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
                <div className="result-card">
                  <div className="result-label">Closest E12</div>
                  <div className="result-value">{formatR(result.e12)}</div>
                </div>
                <div className="result-card">
                  <div className="result-label">Closest E24</div>
                  <div className="result-value">{formatR(result.e24)}</div>
                </div>
              </div>
            )}

            <div className="edu-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
              <div className="result-card">
                <div className="result-label">R1</div>
                <div className="result-value">{formatR(result.R1)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">R2</div>
                <div className="result-value">{formatR(result.R2)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Programming current</div>
                <div className="result-value">{(result.iProg * 1e3).toFixed(3)} mA</div>
              </div>
              <div className="result-card">
                <div className="result-label">Power R1 / R2</div>
                <div className="result-value">{formatP(result.P1)} / {formatP(result.P2)}</div>
              </div>
            </div>

            <div className="result-card">
              <div className="result-label" style={{ marginBottom: 8 }}>LM317 Wiring Diagram</div>
              <svg viewBox="0 0 340 220" width="100%" style={{ maxWidth: 360 }}>
                {/* Vin */}
                <text x="10" y="50" fontSize="11" fill="currentColor">Vin</text>
                <line x1="30" y1="46" x2="110" y2="46" stroke="currentColor" strokeWidth="2" />
                {/* LM317 body */}
                <rect x="110" y="30" width="100" height="60" fill="none" stroke="currentColor" strokeWidth="2" />
                <text x="130" y="65" fontSize="13" fill="currentColor">LM317</text>
                <text x="85" y="50" fontSize="9" fill="currentColor">IN</text>
                <text x="215" y="50" fontSize="9" fill="currentColor">OUT</text>
                <text x="155" y="105" fontSize="9" fill="currentColor">ADJ</text>
                {/* Output */}
                <line x1="210" y1="46" x2="290" y2="46" stroke="#f59e0b" strokeWidth="2" />
                <text x="250" y="40" fontSize="11" fill="#f59e0b">Vout</text>
                {/* R1 between OUT and ADJ */}
                <line x1="250" y1="46" x2="250" y2="90" stroke="currentColor" strokeWidth="2" />
                <rect x="240" y="90" width="20" height="30" fill="none" stroke="#3b82f6" strokeWidth="2" />
                <text x="265" y="110" fontSize="10" fill="#3b82f6">R1 = {formatR(result.R1)}</text>
                {/* ADJ pin to R1 */}
                <line x1="160" y1="90" x2="160" y2="120" stroke="currentColor" strokeWidth="2" />
                <line x1="160" y1="120" x2="250" y2="120" stroke="currentColor" strokeWidth="2" />
                {/* R2 between ADJ and GND */}
                <rect x="150" y="130" width="20" height="30" fill="none" stroke="#10b981" strokeWidth="2" />
                <text x="175" y="150" fontSize="10" fill="#10b981">R2 = {formatR(result.R2)}</text>
                <line x1="160" y1="160" x2="160" y2="190" stroke="currentColor" strokeWidth="2" />
                {/* Ground */}
                <line x1="148" y1="190" x2="172" y2="190" stroke="currentColor" strokeWidth="2" />
                <line x1="152" y1="195" x2="168" y2="195" stroke="currentColor" strokeWidth="2" />
                <line x1="156" y1="200" x2="164" y2="200" stroke="currentColor" strokeWidth="2" />
              </svg>
            </div>
          </div>
        )}
      </div>

      <div className="quick-examples">
        <p className="examples-title">Examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={() => setR2Example(5)}>
            5 V output
          </button>
          <button className="example-button" onClick={() => setR2Example(9)}>
            9 V output
          </button>
          <button className="example-button" onClick={() => setR2Example(12)}>
            12 V output
          </button>
          <button className="example-button" onClick={() => setR2Example(3.3)}>
            3.3 V output
          </button>
          <button className="example-button" onClick={() => setVoutExample(240, 720)}>
            240 Ω / 720 Ω
          </button>
          <button className="example-button" onClick={() => setVoutExample(240, 2200)}>
            240 Ω / 2.2 kΩ
          </button>
        </div>
      </div>
    </div>
  );
};

export default Lm317Calculator;
