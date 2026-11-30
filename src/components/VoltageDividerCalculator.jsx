import { Fragment, useEffect, useState } from 'react';
import './EducationCalculator.css';

const VoltageDividerCalculator = () => {
  const [mode, setMode] = useState('forward'); // forward | reverse
  const [vin, setVin] = useState('5');
  const [r1, setR1] = useState('10000');
  const [r2, setR2] = useState('10000');
  const [vout, setVout] = useState('2.5');
  const [result, setResult] = useState(null);

  const formatR = (r) => {
    if (!isFinite(r)) return '-';
    if (Math.abs(r) >= 1e6) return (r / 1e6).toFixed(3) + ' MΩ';
    if (Math.abs(r) >= 1e3) return (r / 1e3).toFixed(3) + ' kΩ';
    return r.toFixed(2) + ' Ω';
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

  useEffect(() => {
    const Vin = parseFloat(vin);
    const R1 = parseFloat(r1);
    const R2 = parseFloat(r2);
    const Vout = parseFloat(vout);

    if (mode === 'forward') {
      if (isNaN(Vin) || isNaN(R1) || isNaN(R2) || R1 + R2 <= 0) {
        setResult(null);
        return;
      }
      const Vo = (Vin * R2) / (R1 + R2);
      const I = Vin / (R1 + R2);
      const P1 = I * I * R1;
      const P2 = I * I * R2;
      const Ptot = P1 + P2;
      setResult({ kind: 'forward', Vo, I, P1, P2, Ptot, R1, R2 });
    } else {
      if (isNaN(Vin) || isNaN(Vout) || Vin <= 0 || Vout <= 0 || Vout >= Vin) {
        setResult(null);
        return;
      }
      // Vout = Vin * R2 / (R1 + R2)  =>  R2/R1 = Vout/(Vin-Vout)
      const ratio = Vout / (Vin - Vout);
      // Suggest common R1 then compute exact R2
      const suggestR1 = [1000, 4700, 10000, 47000, 100000];
      const suggestions = suggestR1.map((R1v) => {
        const R2v = R1v * ratio;
        const I = Vin / (R1v + R2v);
        const P = Vin * I;
        return { R1: R1v, R2: R2v, I, P };
      });
      setResult({ kind: 'reverse', ratio, suggestions });
    }
  }, [mode, vin, r1, r2, vout]);

  const setExample = (vinV, r1V, r2V) => {
    setMode('forward');
    setVin(String(vinV));
    setR1(String(r1V));
    setR2(String(r2V));
  };

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Voltage Divider Calculator</h2>
        <p className="calculator-description">
          Calculate output voltage, current and power dissipation for a resistive voltage divider
        </p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="mode-toggle" style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            <button
              className={`example-button ${mode === 'forward' ? 'active' : ''}`}
              onClick={() => setMode('forward')}
              style={mode === 'forward' ? { background: '#3b82f6', color: '#fff' } : {}}
            >
              Find Vout
            </button>
            <button
              className={`example-button ${mode === 'reverse' ? 'active' : ''}`}
              onClick={() => setMode('reverse')}
              style={mode === 'reverse' ? { background: '#3b82f6', color: '#fff' } : {}}
            >
              Find R2 (given Vout)
            </button>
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

          {mode === 'forward' ? (
            <>
              <div className="input-group">
                <label className="input-label">Resistor R1 (top)</label>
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
                <label className="input-label">Resistor R2 (bottom)</label>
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
            </>
          ) : (
            <div className="input-group">
              <label className="input-label">Desired Output Voltage (Vout)</label>
              <div className="input-wrapper">
                <input
                  className="calculator-input"
                  type="number"
                  value={vout}
                  onChange={(e) => setVout(e.target.value)}
                  step="0.1"
                />
                <span className="input-suffix">V</span>
              </div>
            </div>
          )}
        </div>

        {result && result.kind === 'forward' && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Output Voltage (Vout)</div>
              <div className="result-value primary-value">{result.Vo.toFixed(4)} V</div>
            </div>
            <div className="edu-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
              <div className="result-card">
                <div className="result-label">Current (I)</div>
                <div className="result-value">{formatI(result.I)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Total Power</div>
                <div className="result-value">{formatP(result.Ptot)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Power in R1</div>
                <div className="result-value">{formatP(result.P1)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Power in R2</div>
                <div className="result-value">{formatP(result.P2)}</div>
              </div>
            </div>

            <div className="result-card" style={{ marginTop: 12 }}>
              <div className="result-label" style={{ marginBottom: 8 }}>Circuit Diagram</div>
              <svg viewBox="0 0 320 220" width="100%" style={{ maxWidth: 320 }}>
                {/* Vin label */}
                <text x="10" y="30" fontSize="13" fill="currentColor">Vin = {parseFloat(vin).toFixed(2)}V</text>
                {/* Top wire */}
                <line x1="160" y1="20" x2="160" y2="50" stroke="currentColor" strokeWidth="2" />
                {/* R1 */}
                <rect x="145" y="50" width="30" height="50" fill="none" stroke="currentColor" strokeWidth="2" />
                <text x="185" y="80" fontSize="12" fill="currentColor">R1 = {formatR(result.R1)}</text>
                {/* Middle wire (Vout tap) */}
                <line x1="160" y1="100" x2="160" y2="130" stroke="currentColor" strokeWidth="2" />
                <line x1="160" y1="115" x2="240" y2="115" stroke="#10b981" strokeWidth="2" />
                <circle cx="160" cy="115" r="3" fill="#10b981" />
                <text x="245" y="119" fontSize="12" fill="#10b981">Vout = {result.Vo.toFixed(3)}V</text>
                {/* R2 */}
                <rect x="145" y="130" width="30" height="50" fill="none" stroke="currentColor" strokeWidth="2" />
                <text x="185" y="160" fontSize="12" fill="currentColor">R2 = {formatR(result.R2)}</text>
                {/* Ground */}
                <line x1="160" y1="180" x2="160" y2="200" stroke="currentColor" strokeWidth="2" />
                <line x1="145" y1="200" x2="175" y2="200" stroke="currentColor" strokeWidth="2" />
                <line x1="150" y1="205" x2="170" y2="205" stroke="currentColor" strokeWidth="2" />
                <line x1="155" y1="210" x2="165" y2="210" stroke="currentColor" strokeWidth="2" />
                {/* Vin source indicator */}
                <line x1="160" y1="20" x2="140" y2="20" stroke="currentColor" strokeWidth="2" />
                <text x="115" y="24" fontSize="14" fill="currentColor">+</text>
              </svg>
            </div>
          </div>
        )}

        {result && result.kind === 'reverse' && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Required R2 / R1 Ratio</div>
              <div className="result-value primary-value">{result.ratio.toFixed(4)}</div>
            </div>
            <div className="result-card">
              <div className="result-label" style={{ marginBottom: 8 }}>Suggested R1 / R2 pairs</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 8, fontSize: 12 }}>
                <strong>R1</strong>
                <strong>R2</strong>
                <strong>I</strong>
                <strong>P</strong>
                {result.suggestions.map((s, i) => (
                  <Fragment key={i}>
                    <span>{formatR(s.R1)}</span>
                    <span>{formatR(s.R2)}</span>
                    <span>{formatI(s.I)}</span>
                    <span>{formatP(s.P)}</span>
                  </Fragment>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="quick-examples">
        <p className="examples-title">Examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={() => setExample(5, 10000, 10000)}>
            5V → 2.5V (10k/10k)
          </button>
          <button className="example-button" onClick={() => setExample(12, 14000, 10000)}>
            12V → 5V (14k/10k)
          </button>
          <button className="example-button" onClick={() => setExample(9, 22000, 10000)}>
            9V battery scaling
          </button>
          <button className="example-button" onClick={() => setExample(3.3, 1000, 2200)}>
            3.3V sensor divider
          </button>
          <button className="example-button" onClick={() => setExample(24, 100000, 10000)}>
            24V → 2.18V (high Z)
          </button>
          <button className="example-button" onClick={() => setExample(5, 1000, 1000)}>
            5V → 2.5V (1k/1k)
          </button>
        </div>
      </div>
    </div>
  );
};

export default VoltageDividerCalculator;
