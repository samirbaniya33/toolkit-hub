import { useEffect, useState } from 'react';
import './EducationCalculator.css';

const PowerFactorCalculator = () => {
  const [mode, setMode] = useState('solve'); // solve | improve
  // Solve mode inputs (leave empty for unknowns)
  const [voltage, setVoltage] = useState('230');
  const [currentA, setCurrentA] = useState('10');
  const [pf, setPf] = useState('0.85');
  const [freq, setFreq] = useState('50');
  // Improve mode
  const [currentPf, setCurrentPf] = useState('0.7');
  const [targetPf, setTargetPf] = useState('0.95');
  const [realPower, setRealPower] = useState('5');
  const [impVolt, setImpVolt] = useState('230');
  const [impFreq, setImpFreq] = useState('50');

  const [result, setResult] = useState(null);

  useEffect(() => {
    if (mode === 'solve') {
      const V = parseFloat(voltage);
      const I = parseFloat(currentA);
      const PFv = parseFloat(pf);
      if (isNaN(V) || isNaN(I) || isNaN(PFv) || V <= 0 || I <= 0 || PFv < -1 || PFv > 1) {
        setResult(null);
        return;
      }
      const S = V * I;
      const phi = Math.acos(PFv);
      const P = S * PFv;
      const Q = S * Math.sin(phi);
      setResult({
        kind: 'solve',
        V, I, PF: PFv,
        phiDeg: (phi * 180) / Math.PI,
        P, Q, S,
        type: PFv >= 0.999 ? 'Unity (resistive)' : 'Lagging (inductive)',
      });
    } else {
      const pf1 = parseFloat(currentPf);
      const pf2 = parseFloat(targetPf);
      const Pkw = parseFloat(realPower);
      const V = parseFloat(impVolt);
      const f = parseFloat(impFreq);
      if (isNaN(pf1) || isNaN(pf2) || isNaN(Pkw) || isNaN(V) || isNaN(f) ||
          pf1 <= 0 || pf1 > 1 || pf2 <= 0 || pf2 > 1 || Pkw <= 0 || V <= 0 || f <= 0) {
        setResult(null);
        return;
      }
      const phi1 = Math.acos(pf1);
      const phi2 = Math.acos(pf2);
      const Q1 = Pkw * Math.tan(phi1);
      const Q2 = Pkw * Math.tan(phi2);
      const Qc = Q1 - Q2; // kVAR to add
      const C = (Qc * 1000) / (2 * Math.PI * f * V * V); // Farads
      setResult({
        kind: 'improve',
        phi1Deg: (phi1 * 180) / Math.PI,
        phi2Deg: (phi2 * 180) / Math.PI,
        Q1, Q2, Qc,
        Cuf: C * 1e6,
      });
    }
  }, [mode, voltage, currentA, pf, freq, currentPf, targetPf, realPower, impVolt, impFreq]);

  const fmtPower = (w) => {
    if (!isFinite(w)) return '-';
    if (Math.abs(w) >= 1e6) return (w / 1e6).toFixed(3) + ' M';
    if (Math.abs(w) >= 1e3) return (w / 1e3).toFixed(3) + ' k';
    return w.toFixed(2) + ' ';
  };

  const triangleSvg = () => {
    if (!result || result.kind !== 'solve') return null;
    const w = 280, h = 180;
    const maxDim = Math.max(result.P, Math.abs(result.Q), result.S);
    if (maxDim === 0) return null;
    const scale = 120 / maxDim;
    const ox = 40;
    const oy = h - 30;
    const px = ox + result.P * scale;
    const py = oy - Math.abs(result.Q) * scale;
    return (
      <svg viewBox={`0 0 ${w} ${h}`} width="100%" style={{ maxWidth: w }}>
        <line x1={ox} y1={oy} x2={px} y2={oy} stroke="#3b82f6" strokeWidth="2" />
        <line x1={px} y1={oy} x2={px} y2={py} stroke="#ef4444" strokeWidth="2" />
        <line x1={ox} y1={oy} x2={px} y2={py} stroke="#10b981" strokeWidth="2" />
        <text x={(ox + px) / 2} y={oy + 16} fontSize="11" fill="#3b82f6" textAnchor="middle">P = {fmtPower(result.P)}W</text>
        <text x={px + 6} y={(oy + py) / 2} fontSize="11" fill="#ef4444">Q = {fmtPower(result.Q)}VAR</text>
        <text x={(ox + px) / 2 - 30} y={(oy + py) / 2 - 6} fontSize="11" fill="#10b981">S = {fmtPower(result.S)}VA</text>
        <text x={ox + 6} y={oy - 6} fontSize="11" fill="currentColor">φ = {result.phiDeg.toFixed(1)}°</text>
      </svg>
    );
  };

  const setExample = (v, i, pfv) => {
    setMode('solve');
    setVoltage(String(v));
    setCurrentA(String(i));
    setPf(String(pfv));
  };

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Power Factor Calculator</h2>
        <p className="calculator-description">
          Calculate real, reactive and apparent power plus power factor correction
        </p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="mode-toggle" style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            <button
              className="example-button"
              onClick={() => setMode('solve')}
              style={mode === 'solve' ? { background: '#3b82f6', color: '#fff' } : {}}
            >
              Solve P, Q, S
            </button>
            <button
              className="example-button"
              onClick={() => setMode('improve')}
              style={mode === 'improve' ? { background: '#3b82f6', color: '#fff' } : {}}
            >
              PF Correction
            </button>
          </div>

          {mode === 'solve' ? (
            <>
              <div className="input-group">
                <label className="input-label">Voltage (V)</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={voltage} onChange={(e) => setVoltage(e.target.value)} />
                  <span className="input-suffix">V</span>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Current (I)</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={currentA} onChange={(e) => setCurrentA(e.target.value)} />
                  <span className="input-suffix">A</span>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Power Factor (cos φ)</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" step="0.01" min="0" max="1" value={pf} onChange={(e) => setPf(e.target.value)} />
                  <span className="input-suffix"></span>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="input-group">
                <label className="input-label">Real Power (P)</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={realPower} onChange={(e) => setRealPower(e.target.value)} />
                  <span className="input-suffix">kW</span>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Current Power Factor</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" step="0.01" min="0" max="1" value={currentPf} onChange={(e) => setCurrentPf(e.target.value)} />
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Target Power Factor</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" step="0.01" min="0" max="1" value={targetPf} onChange={(e) => setTargetPf(e.target.value)} />
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Voltage</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={impVolt} onChange={(e) => setImpVolt(e.target.value)} />
                  <span className="input-suffix">V</span>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Frequency</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={impFreq} onChange={(e) => setImpFreq(e.target.value)} />
                  <span className="input-suffix">Hz</span>
                </div>
              </div>
            </>
          )}
        </div>

        {result && result.kind === 'solve' && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Real Power (P)</div>
              <div className="result-value primary-value">{fmtPower(result.P)}W</div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
              <div className="result-card">
                <div className="result-label">Reactive Power (Q)</div>
                <div className="result-value">{fmtPower(result.Q)}VAR</div>
              </div>
              <div className="result-card">
                <div className="result-label">Apparent Power (S)</div>
                <div className="result-value">{fmtPower(result.S)}VA</div>
              </div>
              <div className="result-card">
                <div className="result-label">Power Factor</div>
                <div className="result-value">{result.PF.toFixed(3)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Phase Angle φ</div>
                <div className="result-value">{result.phiDeg.toFixed(2)}°</div>
              </div>
              <div className="result-card" style={{ gridColumn: '1 / -1' }}>
                <div className="result-label">Load Type</div>
                <div className="result-value">{result.type}</div>
              </div>
            </div>
            <div className="result-card" style={{ marginTop: 12 }}>
              <div className="result-label" style={{ marginBottom: 8 }}>Power Triangle</div>
              {triangleSvg()}
            </div>
          </div>
        )}

        {result && result.kind === 'improve' && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Capacitor Reactive Power Required</div>
              <div className="result-value primary-value">{result.Qc.toFixed(3)} kVAR</div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
              <div className="result-card">
                <div className="result-label">Q before</div>
                <div className="result-value">{result.Q1.toFixed(3)} kVAR</div>
              </div>
              <div className="result-card">
                <div className="result-label">Q after</div>
                <div className="result-value">{result.Q2.toFixed(3)} kVAR</div>
              </div>
              <div className="result-card">
                <div className="result-label">φ before</div>
                <div className="result-value">{result.phi1Deg.toFixed(2)}°</div>
              </div>
              <div className="result-card">
                <div className="result-label">φ after</div>
                <div className="result-value">{result.phi2Deg.toFixed(2)}°</div>
              </div>
              <div className="result-card" style={{ gridColumn: '1 / -1' }}>
                <div className="result-label">Capacitance (single-phase)</div>
                <div className="result-value">{result.Cuf.toFixed(2)} µF</div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="quick-examples">
        <p className="examples-title">Examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={() => setExample(230, 10, 0.85)}>230V × 10A @ 0.85</button>
          <button className="example-button" onClick={() => setExample(230, 15, 0.7)}>Motor @ 0.7 PF</button>
          <button className="example-button" onClick={() => setExample(120, 5, 1.0)}>Resistive PF=1</button>
          <button className="example-button" onClick={() => setExample(400, 50, 0.9)}>3-phase 400V 50A</button>
          <button className="example-button" onClick={() => { setMode('improve'); setRealPower('10'); setCurrentPf('0.7'); setTargetPf('0.95'); setImpVolt('230'); setImpFreq('50'); }}>
            Correct 10kW 0.7→0.95
          </button>
          <button className="example-button" onClick={() => setExample(230, 8, 0.6)}>Fluorescent 0.6 PF</button>
        </div>
      </div>
    </div>
  );
};

export default PowerFactorCalculator;
