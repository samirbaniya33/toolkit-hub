import { useEffect, useState } from 'react';
import './EducationCalculator.css';

const formatTime = (t) => {
  if (!isFinite(t) || t <= 0) return '-';
  if (t >= 1) return t.toFixed(4) + ' s';
  if (t >= 1e-3) return (t * 1e3).toFixed(4) + ' ms';
  if (t >= 1e-6) return (t * 1e6).toFixed(4) + ' μs';
  return (t * 1e9).toFixed(4) + ' ns';
};

const formatFreq = (f) => {
  if (!isFinite(f) || f <= 0) return '-';
  if (f >= 1e6) return (f / 1e6).toFixed(4) + ' MHz';
  if (f >= 1e3) return (f / 1e3).toFixed(4) + ' kHz';
  return f.toFixed(4) + ' Hz';
};

const formatR = (r) => {
  if (!isFinite(r) || r < 0) return '-';
  if (r >= 1e6) return (r / 1e6).toFixed(2) + ' MΩ';
  if (r >= 1e3) return (r / 1e3).toFixed(2) + ' kΩ';
  return r.toFixed(2) + ' Ω';
};

const formatC = (c) => {
  if (!isFinite(c) || c <= 0) return '-';
  if (c >= 1e-3) return (c * 1e3).toFixed(2) + ' mF';
  if (c >= 1e-6) return (c * 1e6).toFixed(2) + ' μF';
  if (c >= 1e-9) return (c * 1e9).toFixed(2) + ' nF';
  return (c * 1e12).toFixed(2) + ' pF';
};

const Timer555Calculator = () => {
  const [mode, setMode] = useState('astable'); // astable | monostable
  const [r1, setR1] = useState('1000');
  const [r2, setR2] = useState('68000');
  const [c, setC] = useState('10'); // μF
  const [cUnit, setCUnit] = useState('μF');
  const [rMono, setRMono] = useState('10000');
  const [cMono, setCMono] = useState('100');
  const [cMonoUnit, setCMonoUnit] = useState('μF');
  const [result, setResult] = useState(null);

  const toFarads = (val, unit) => {
    const v = parseFloat(val);
    if (isNaN(v)) return NaN;
    if (unit === 'F') return v;
    if (unit === 'mF') return v * 1e-3;
    if (unit === 'μF') return v * 1e-6;
    if (unit === 'nF') return v * 1e-9;
    if (unit === 'pF') return v * 1e-12;
    return v;
  };

  useEffect(() => {
    if (mode === 'astable') {
      const R1 = parseFloat(r1);
      const R2 = parseFloat(r2);
      const C = toFarads(c, cUnit);
      if (isNaN(R1) || isNaN(R2) || isNaN(C) || R1 <= 0 || R2 <= 0 || C <= 0) {
        setResult(null);
        return;
      }
      const f = 1.44 / ((R1 + 2 * R2) * C);
      const T = 1 / f;
      const tHigh = 0.693 * (R1 + R2) * C;
      const tLow = 0.693 * R2 * C;
      const duty = (R1 + R2) / (R1 + 2 * R2);
      setResult({ kind: 'astable', R1, R2, C, f, T, tHigh, tLow, duty });
    } else {
      const R = parseFloat(rMono);
      const C = toFarads(cMono, cMonoUnit);
      if (isNaN(R) || isNaN(C) || R <= 0 || C <= 0) {
        setResult(null);
        return;
      }
      const T = 1.1 * R * C;
      setResult({ kind: 'monostable', R, C, T });
    }
  }, [mode, r1, r2, c, cUnit, rMono, cMono, cMonoUnit]);

  const setAstableExample = (R1v, R2v, Cv, Cu) => {
    setMode('astable');
    setR1(String(R1v));
    setR2(String(R2v));
    setC(String(Cv));
    setCUnit(Cu);
  };

  const setMonoExample = (Rv, Cv, Cu) => {
    setMode('monostable');
    setRMono(String(Rv));
    setCMono(String(Cv));
    setCMonoUnit(Cu);
  };

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>NE555 Timer Calculator</h2>
        <p className="calculator-description">
          Calculate frequency, duty cycle and pulse widths for NE555 astable and monostable circuits
        </p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="mode-toggle" style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            <button
              className="example-button"
              onClick={() => setMode('astable')}
              style={mode === 'astable' ? { background: '#3b82f6', color: '#fff' } : {}}
            >
              Astable (Oscillator)
            </button>
            <button
              className="example-button"
              onClick={() => setMode('monostable')}
              style={mode === 'monostable' ? { background: '#3b82f6', color: '#fff' } : {}}
            >
              Monostable (One-shot)
            </button>
          </div>

          {mode === 'astable' ? (
            <>
              <div className="input-group">
                <label className="input-label">R1</label>
                <div className="input-wrapper">
                  <input
                    className="calculator-input"
                    type="number"
                    value={r1}
                    onChange={(e) => setR1(e.target.value)}
                  />
                  <span className="input-suffix">Ω</span>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">R2</label>
                <div className="input-wrapper">
                  <input
                    className="calculator-input"
                    type="number"
                    value={r2}
                    onChange={(e) => setR2(e.target.value)}
                  />
                  <span className="input-suffix">Ω</span>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Capacitor C</label>
                <div className="input-wrapper">
                  <input
                    className="calculator-input"
                    type="number"
                    value={c}
                    onChange={(e) => setC(e.target.value)}
                  />
                  <select
                    className="calculator-input"
                    value={cUnit}
                    onChange={(e) => setCUnit(e.target.value)}
                    style={{ maxWidth: 90, marginLeft: 8 }}
                  >
                    <option value="pF">pF</option>
                    <option value="nF">nF</option>
                    <option value="μF">μF</option>
                    <option value="mF">mF</option>
                  </select>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="input-group">
                <label className="input-label">Resistor R</label>
                <div className="input-wrapper">
                  <input
                    className="calculator-input"
                    type="number"
                    value={rMono}
                    onChange={(e) => setRMono(e.target.value)}
                  />
                  <span className="input-suffix">Ω</span>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Capacitor C</label>
                <div className="input-wrapper">
                  <input
                    className="calculator-input"
                    type="number"
                    value={cMono}
                    onChange={(e) => setCMono(e.target.value)}
                  />
                  <select
                    className="calculator-input"
                    value={cMonoUnit}
                    onChange={(e) => setCMonoUnit(e.target.value)}
                    style={{ maxWidth: 90, marginLeft: 8 }}
                  >
                    <option value="pF">pF</option>
                    <option value="nF">nF</option>
                    <option value="μF">μF</option>
                    <option value="mF">mF</option>
                  </select>
                </div>
              </div>
            </>
          )}
        </div>

        {result && result.kind === 'astable' && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Frequency</div>
              <div className="result-value primary-value">{formatFreq(result.f)}</div>
            </div>
            <div className="edu-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
              <div className="result-card">
                <div className="result-label">Period (T)</div>
                <div className="result-value">{formatTime(result.T)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Duty Cycle</div>
                <div className="result-value">{(result.duty * 100).toFixed(2)}%</div>
              </div>
              <div className="result-card">
                <div className="result-label">High Time</div>
                <div className="result-value">{formatTime(result.tHigh)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Low Time</div>
                <div className="result-value">{formatTime(result.tLow)}</div>
              </div>
            </div>
            <div className="result-card">
              <div className="result-label" style={{ marginBottom: 8 }}>555 Astable Schematic</div>
              <svg viewBox="0 0 340 240" width="100%" style={{ maxWidth: 360 }}>
                <rect x="110" y="60" width="120" height="120" fill="none" stroke="currentColor" strokeWidth="2" />
                <text x="155" y="125" fontSize="14" fill="currentColor">NE555</text>
                {/* Pins labels */}
                <text x="80" y="85" fontSize="10" fill="currentColor">GND 1</text>
                <text x="80" y="110" fontSize="10" fill="currentColor">TRG 2</text>
                <text x="80" y="135" fontSize="10" fill="currentColor">OUT 3</text>
                <text x="80" y="160" fontSize="10" fill="currentColor">RST 4</text>
                <text x="232" y="85" fontSize="10" fill="currentColor">8 VCC</text>
                <text x="232" y="110" fontSize="10" fill="currentColor">7 DIS</text>
                <text x="232" y="135" fontSize="10" fill="currentColor">6 THR</text>
                <text x="232" y="160" fontSize="10" fill="currentColor">5 CTL</text>
                {/* Vcc */}
                <line x1="230" y1="80" x2="300" y2="80" stroke="currentColor" strokeWidth="2" />
                <text x="305" y="84" fontSize="11" fill="currentColor">+Vcc</text>
                {/* R1 between Vcc and Pin 7 */}
                <line x1="230" y1="105" x2="270" y2="105" stroke="currentColor" strokeWidth="2" />
                <line x1="270" y1="105" x2="270" y2="80" stroke="currentColor" strokeWidth="2" />
                <rect x="262" y="85" width="16" height="15" fill="none" stroke="#3b82f6" strokeWidth="2" />
                <text x="283" y="96" fontSize="10" fill="#3b82f6">R1</text>
                {/* R2 between Pin 7 and Pin 6 */}
                <line x1="250" y1="105" x2="250" y2="130" stroke="currentColor" strokeWidth="2" />
                <rect x="242" y="108" width="16" height="18" fill="none" stroke="#10b981" strokeWidth="2" />
                <text x="263" y="120" fontSize="10" fill="#10b981">R2</text>
                {/* C between Pin 6 and GND */}
                <line x1="230" y1="130" x2="250" y2="130" stroke="currentColor" strokeWidth="2" />
                <line x1="230" y1="105" x2="230" y2="130" stroke="currentColor" strokeWidth="2" />
                <line x1="170" y1="180" x2="170" y2="210" stroke="currentColor" strokeWidth="2" />
                <line x1="158" y1="210" x2="182" y2="210" stroke="currentColor" strokeWidth="2" />
                <line x1="158" y1="215" x2="182" y2="215" stroke="#3b82f6" strokeWidth="2" />
                <text x="140" y="195" fontSize="10" fill="currentColor">C</text>
                {/* Output */}
                <line x1="110" y1="135" x2="60" y2="135" stroke="#f59e0b" strokeWidth="2" />
                <text x="20" y="138" fontSize="10" fill="#f59e0b">OUT</text>
              </svg>
            </div>
          </div>
        )}

        {result && result.kind === 'monostable' && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Pulse Width (T = 1.1 × R × C)</div>
              <div className="result-value primary-value">{formatTime(result.T)}</div>
            </div>
            <div className="edu-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
              <div className="result-card">
                <div className="result-label">R</div>
                <div className="result-value">{formatR(result.R)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">C</div>
                <div className="result-value">{formatC(result.C)}</div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="quick-examples">
        <p className="examples-title">Examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={() => setAstableExample(1000, 68000, 10, 'μF')}>
            ~1 Hz LED blinker
          </button>
          <button className="example-button" onClick={() => setAstableExample(1000, 10000, 100, 'nF')}>
            ~680 Hz
          </button>
          <button className="example-button" onClick={() => setAstableExample(1000, 6800, 100, 'nF')}>
            ~1 kHz audio
          </button>
          <button className="example-button" onClick={() => setAstableExample(4700, 4700, 10, 'nF')}>
            ~10 kHz
          </button>
          <button className="example-button" onClick={() => setMonoExample(10000, 100, 'μF')}>
            1 s one-shot
          </button>
          <button className="example-button" onClick={() => setMonoExample(100000, 10, 'μF')}>
            1.1 s delay
          </button>
        </div>
      </div>
    </div>
  );
};

export default Timer555Calculator;
