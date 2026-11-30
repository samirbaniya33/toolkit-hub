import { useEffect, useState } from 'react';
import './EducationCalculator.css';

const formatR = (r) => {
  if (!isFinite(r) || r < 0) return '-';
  if (r >= 1e6) return (r / 1e6).toFixed(3) + ' MΩ';
  if (r >= 1e3) return (r / 1e3).toFixed(3) + ' kΩ';
  return r.toFixed(2) + ' Ω';
};

const toDb = (g) => {
  const abs = Math.abs(g);
  if (abs <= 0) return -Infinity;
  return 20 * Math.log10(abs);
};

const OpAmpGainCalculator = () => {
  const [mode, setMode] = useState('inverting');
  const [rf, setRf] = useState('100000');
  const [rin, setRin] = useState('10000');
  const [vin, setVin] = useState('0.5');
  // differential
  const [v1, setV1] = useState('1');
  const [v2, setV2] = useState('2');
  // summing
  const [sumR1, setSumR1] = useState('10000');
  const [sumR2, setSumR2] = useState('10000');
  const [sumR3, setSumR3] = useState('10000');
  const [sumV1, setSumV1] = useState('1');
  const [sumV2, setSumV2] = useState('1');
  const [sumV3, setSumV3] = useState('0');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const Rf = parseFloat(rf);
    const Rin = parseFloat(rin);
    const Vin = parseFloat(vin);

    if (mode === 'inverting') {
      if (isNaN(Rf) || isNaN(Rin) || Rin <= 0) {
        setResult(null);
        return;
      }
      const gain = -Rf / Rin;
      const vout = !isNaN(Vin) ? Vin * gain : null;
      setResult({ kind: 'inverting', gain, vout, Rf, Rin, Vin });
    } else if (mode === 'non-inverting') {
      if (isNaN(Rf) || isNaN(Rin) || Rin <= 0) {
        setResult(null);
        return;
      }
      const gain = 1 + Rf / Rin;
      const vout = !isNaN(Vin) ? Vin * gain : null;
      setResult({ kind: 'non-inverting', gain, vout, Rf, Rin, Vin });
    } else if (mode === 'follower') {
      setResult({ kind: 'follower', gain: 1, vout: !isNaN(Vin) ? Vin : null, Vin });
    } else if (mode === 'differential') {
      if (isNaN(Rf) || isNaN(Rin) || Rin <= 0) {
        setResult(null);
        return;
      }
      const V1 = parseFloat(v1);
      const V2 = parseFloat(v2);
      if (isNaN(V1) || isNaN(V2)) {
        setResult(null);
        return;
      }
      const gain = Rf / Rin;
      const vout = (V2 - V1) * gain;
      setResult({ kind: 'differential', gain, vout, Rf, Rin, V1, V2 });
    } else if (mode === 'summing') {
      const R1 = parseFloat(sumR1);
      const R2 = parseFloat(sumR2);
      const R3 = parseFloat(sumR3);
      const V1 = parseFloat(sumV1);
      const V2 = parseFloat(sumV2);
      const V3 = parseFloat(sumV3);
      if (isNaN(Rf) || [R1, R2, R3].some((x) => isNaN(x) || x <= 0)) {
        setResult(null);
        return;
      }
      const v1t = !isNaN(V1) ? V1 / R1 : 0;
      const v2t = !isNaN(V2) ? V2 / R2 : 0;
      const v3t = !isNaN(V3) ? V3 / R3 : 0;
      const vout = -Rf * (v1t + v2t + v3t);
      setResult({ kind: 'summing', Rf, R1, R2, R3, V1, V2, V3, vout });
    }
  }, [mode, rf, rin, vin, v1, v2, sumR1, sumR2, sumR3, sumV1, sumV2, sumV3]);

  const setExample = (m, values) => {
    setMode(m);
    if (values.rf != null) setRf(String(values.rf));
    if (values.rin != null) setRin(String(values.rin));
    if (values.vin != null) setVin(String(values.vin));
    if (values.v1 != null) setV1(String(values.v1));
    if (values.v2 != null) setV2(String(values.v2));
  };

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Op-Amp Gain Calculator</h2>
        <p className="calculator-description">
          Calculate gain and output voltage for common operational amplifier configurations
        </p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="mode-toggle" style={{ display: 'flex', gap: 6, marginBottom: 12, flexWrap: 'wrap' }}>
            {[
              ['inverting', 'Inverting'],
              ['non-inverting', 'Non-Inverting'],
              ['differential', 'Differential'],
              ['summing', 'Summing'],
              ['follower', 'Follower'],
            ].map(([k, label]) => (
              <button
                key={k}
                className="example-button"
                onClick={() => setMode(k)}
                style={mode === k ? { background: '#3b82f6', color: '#fff' } : {}}
              >
                {label}
              </button>
            ))}
          </div>

          {(mode === 'inverting' || mode === 'non-inverting') && (
            <>
              <div className="input-group">
                <label className="input-label">Feedback Resistor (Rf)</label>
                <div className="input-wrapper">
                  <input
                    className="calculator-input"
                    type="number"
                    value={rf}
                    onChange={(e) => setRf(e.target.value)}
                  />
                  <span className="input-suffix">Ω</span>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Input Resistor (Rin)</label>
                <div className="input-wrapper">
                  <input
                    className="calculator-input"
                    type="number"
                    value={rin}
                    onChange={(e) => setRin(e.target.value)}
                  />
                  <span className="input-suffix">Ω</span>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Input Voltage (Vin)</label>
                <div className="input-wrapper">
                  <input
                    className="calculator-input"
                    type="number"
                    value={vin}
                    onChange={(e) => setVin(e.target.value)}
                    step="0.1"
                  />
                  <span className="input-suffix">V</span>
                </div>
              </div>
            </>
          )}

          {mode === 'follower' && (
            <div className="input-group">
              <label className="input-label">Input Voltage (Vin)</label>
              <div className="input-wrapper">
                <input
                  className="calculator-input"
                  type="number"
                  value={vin}
                  onChange={(e) => setVin(e.target.value)}
                  step="0.1"
                />
                <span className="input-suffix">V</span>
              </div>
            </div>
          )}

          {mode === 'differential' && (
            <>
              <div className="input-group">
                <label className="input-label">Rf</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={rf} onChange={(e) => setRf(e.target.value)} />
                  <span className="input-suffix">Ω</span>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Rin</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={rin} onChange={(e) => setRin(e.target.value)} />
                  <span className="input-suffix">Ω</span>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">V1 (inverting side)</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={v1} onChange={(e) => setV1(e.target.value)} step="0.1" />
                  <span className="input-suffix">V</span>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">V2 (non-inverting side)</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={v2} onChange={(e) => setV2(e.target.value)} step="0.1" />
                  <span className="input-suffix">V</span>
                </div>
              </div>
            </>
          )}

          {mode === 'summing' && (
            <>
              <div className="input-group">
                <label className="input-label">Feedback Rf</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={rf} onChange={(e) => setRf(e.target.value)} />
                  <span className="input-suffix">Ω</span>
                </div>
              </div>
              {[
                ['V1', sumV1, setSumV1, 'R1', sumR1, setSumR1],
                ['V2', sumV2, setSumV2, 'R2', sumR2, setSumR2],
                ['V3', sumV3, setSumV3, 'R3', sumR3, setSumR3],
              ].map(([vl, vv, svf, rl, rv, srf]) => (
                <div key={vl} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <div className="input-group">
                    <label className="input-label">{vl}</label>
                    <div className="input-wrapper">
                      <input className="calculator-input" type="number" value={vv} onChange={(e) => svf(e.target.value)} step="0.1" />
                      <span className="input-suffix">V</span>
                    </div>
                  </div>
                  <div className="input-group">
                    <label className="input-label">{rl}</label>
                    <div className="input-wrapper">
                      <input className="calculator-input" type="number" value={rv} onChange={(e) => srf(e.target.value)} />
                      <span className="input-suffix">Ω</span>
                    </div>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>

        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Gain (V/V)</div>
              <div className="result-value primary-value">
                {result.gain != null ? result.gain.toFixed(4) : '-'}
              </div>
            </div>
            <div className="edu-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
              <div className="result-card">
                <div className="result-label">Gain (dB)</div>
                <div className="result-value">
                  {result.gain != null ? toDb(result.gain).toFixed(3) + ' dB' : '-'}
                </div>
              </div>
              <div className="result-card">
                <div className="result-label">Vout</div>
                <div className="result-value">
                  {result.vout != null && isFinite(result.vout) ? result.vout.toFixed(4) + ' V' : '-'}
                </div>
              </div>
            </div>

            <div className="result-card" style={{ marginTop: 12 }}>
              <div className="result-label" style={{ marginBottom: 8 }}>Op-Amp Circuit</div>
              <svg viewBox="0 0 340 200" width="100%" style={{ maxWidth: 360 }}>
                {/* Triangle op-amp body */}
                <polygon points="140,60 140,140 220,100" fill="none" stroke="currentColor" strokeWidth="2" />
                <text x="148" y="88" fontSize="12" fill="currentColor">-</text>
                <text x="148" y="128" fontSize="12" fill="currentColor">+</text>
                {/* Output */}
                <line x1="220" y1="100" x2="290" y2="100" stroke="#f59e0b" strokeWidth="2" />
                <text x="250" y="94" fontSize="11" fill="#f59e0b">Vout</text>
                {/* Inputs */}
                <line x1="60" y1="80" x2="140" y2="80" stroke="currentColor" strokeWidth="2" />
                <line x1="60" y1="120" x2="140" y2="120" stroke="currentColor" strokeWidth="2" />
                {/* Feedback */}
                <line x1="140" y1="80" x2="140" y2="40" stroke="currentColor" strokeWidth="2" />
                <line x1="140" y1="40" x2="240" y2="40" stroke="currentColor" strokeWidth="2" />
                <line x1="240" y1="40" x2="240" y2="100" stroke="currentColor" strokeWidth="2" />
                <rect x="170" y="32" width="30" height="16" fill="none" stroke="#3b82f6" strokeWidth="2" />
                <text x="205" y="28" fontSize="10" fill="#3b82f6">
                  Rf = {result.Rf != null ? formatR(result.Rf) : '-'}
                </text>
                {/* Rin */}
                <rect x="75" y="72" width="30" height="16" fill="none" stroke="#10b981" strokeWidth="2" />
                <text x="70" y="68" fontSize="10" fill="#10b981">
                  Rin = {result.Rin != null ? formatR(result.Rin) : '-'}
                </text>
                {/* Ground on non-inverting for inverting config */}
                <line x1="60" y1="120" x2="60" y2="150" stroke="currentColor" strokeWidth="2" />
                <line x1="52" y1="150" x2="68" y2="150" stroke="currentColor" strokeWidth="2" />
                <line x1="55" y1="155" x2="65" y2="155" stroke="currentColor" strokeWidth="2" />
              </svg>
            </div>
          </div>
        )}
      </div>

      <div className="quick-examples">
        <p className="examples-title">Examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={() => setExample('inverting', { rf: 100000, rin: 10000, vin: 0.5 })}>
            Inverting -10x
          </button>
          <button className="example-button" onClick={() => setExample('non-inverting', { rf: 100000, rin: 10000, vin: 0.5 })}>
            Non-inv +11x
          </button>
          <button className="example-button" onClick={() => setExample('inverting', { rf: 47000, rin: 4700, vin: 0.1 })}>
            Inverting -10x (4k7/47k)
          </button>
          <button className="example-button" onClick={() => setExample('differential', { rf: 100000, rin: 10000, v1: 1, v2: 2 })}>
            Differential amp
          </button>
          <button className="example-button" onClick={() => setExample('follower', { vin: 3.3 })}>
            Voltage follower
          </button>
          <button className="example-button" onClick={() => setMode('summing')}>
            Summing 3 inputs
          </button>
        </div>
      </div>
    </div>
  );
};

export default OpAmpGainCalculator;
