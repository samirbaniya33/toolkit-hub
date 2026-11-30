import { useMemo, useState } from 'react';
import './EducationCalculator.css';

const formatFreq = (f) => {
  if (!isFinite(f)) return '-';
  const abs = Math.abs(f);
  if (abs >= 1e9) return (f / 1e9).toFixed(4) + ' GHz';
  if (abs >= 1e6) return (f / 1e6).toFixed(4) + ' MHz';
  if (abs >= 1e3) return (f / 1e3).toFixed(4) + ' kHz';
  return f.toFixed(4) + ' Hz';
};

const formatR = (r) => {
  if (!isFinite(r)) return '-';
  if (Math.abs(r) >= 1e6) return (r / 1e6).toFixed(3) + ' MΩ';
  if (Math.abs(r) >= 1e3) return (r / 1e3).toFixed(3) + ' kΩ';
  return r.toFixed(3) + ' Ω';
};

const RlcResonanceCalculator = () => {
  const [mode, setMode] = useState('series'); // series | parallel
  const [resistance, setResistance] = useState('100'); // Ω
  const [inductance, setInductance] = useState('10'); // mH
  const [capacitance, setCapacitance] = useState('0.1'); // μF

  const result = useMemo(() => {
    const R = parseFloat(resistance);
    const L = parseFloat(inductance) * 1e-3;
    const C = parseFloat(capacitance) * 1e-6;
    if (isNaN(R) || isNaN(L) || isNaN(C) || R <= 0 || L <= 0 || C <= 0) return null;
    const fr = 1 / (2 * Math.PI * Math.sqrt(L * C));
    const omega0 = 2 * Math.PI * fr;
    let Q, Z;
    if (mode === 'series') {
      Q = (1 / R) * Math.sqrt(L / C);
      Z = R; // at resonance Z_series = R
    } else {
      Q = R * Math.sqrt(C / L);
      Z = R; // parallel tank: Z_peak ≈ R (assuming R is the parallel loss)
    }
    const BW = fr / Q;
    const f1 = fr - BW / 2;
    const f2 = fr + BW / 2;
    return { fr, omega0, Q, BW, f1, f2, Z, R, L, C };
  }, [mode, resistance, inductance, capacitance]);

  const setExample = (m, r, l, c) => {
    setMode(m);
    setResistance(String(r));
    setInductance(String(l));
    setCapacitance(String(c));
  };

  // Build frequency response curve: amplitude vs frequency (log scale)
  // Use normalised series response |H(jω)| = (ω/ω0)/Q divided by denom (but just for visual)
  // We'll show a generic Lorentzian centred at fr with width BW.
  const svgW = 360;
  const svgH = 180;
  const padL = 34;
  const padR = 12;
  const padT = 14;
  const padB = 26;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  let path = '';
  if (result) {
    const fr = result.fr;
    const Q = result.Q;
    const fMin = fr / 4;
    const fMax = fr * 4;
    const logMin = Math.log10(fMin);
    const logMax = Math.log10(fMax);
    const pts = [];
    const N = 80;
    for (let i = 0; i <= N; i++) {
      const lf = logMin + ((logMax - logMin) * i) / N;
      const f = Math.pow(10, lf);
      const x = f / fr;
      // Series RLC transfer function magnitude (bandpass centred at fr):
      // |H| = 1 / sqrt(1 + Q^2 * (x - 1/x)^2)
      const mag = 1 / Math.sqrt(1 + Q * Q * Math.pow(x - 1 / x, 2));
      pts.push([lf, mag]);
    }
    const lfToSvg = (lf) => padL + ((lf - logMin) / (logMax - logMin)) * plotW;
    const magToSvg = (m) => padT + (1 - m) * plotH;
    path = pts
      .map(([lf, m], i) => `${i === 0 ? 'M' : 'L'} ${lfToSvg(lf).toFixed(1)} ${magToSvg(m).toFixed(1)}`)
      .join(' ');
  }

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>RLC Resonance Calculator</h2>
        <p className="calculator-description">
          Compute resonant frequency, quality factor, bandwidth, and half-power frequencies for
          series or parallel RLC circuits.
        </p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="mode-toggle" style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            {[
              { k: 'series', label: 'Series RLC' },
              { k: 'parallel', label: 'Parallel RLC' },
            ].map(({ k, label }) => (
              <button
                key={k}
                className={`example-button ${mode === k ? 'active' : ''}`}
                onClick={() => setMode(k)}
                style={mode === k ? { background: '#3b82f6', color: '#fff' } : {}}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="input-group">
            <label className="input-label">Resistance (R)</label>
            <div className="input-wrapper">
              <input
                className="calculator-input"
                type="number"
                value={resistance}
                onChange={(e) => setResistance(e.target.value)}
              />
              <span className="input-suffix">Ω</span>
            </div>
          </div>
          <div className="input-group">
            <label className="input-label">Inductance (L)</label>
            <div className="input-wrapper">
              <input
                className="calculator-input"
                type="number"
                value={inductance}
                onChange={(e) => setInductance(e.target.value)}
                step="0.001"
              />
              <span className="input-suffix">mH</span>
            </div>
          </div>
          <div className="input-group">
            <label className="input-label">Capacitance (C)</label>
            <div className="input-wrapper">
              <input
                className="calculator-input"
                type="number"
                value={capacitance}
                onChange={(e) => setCapacitance(e.target.value)}
                step="0.0001"
              />
              <span className="input-suffix">μF</span>
            </div>
          </div>
        </div>

        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Resonant Frequency (fr)</div>
              <div className="result-value primary-value">{formatFreq(result.fr)}</div>
            </div>

            <div
              className="edu-grid"
              style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}
            >
              <div className="result-card">
                <div className="result-label">Quality Factor (Q)</div>
                <div className="result-value">{result.Q.toFixed(4)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Bandwidth (BW)</div>
                <div className="result-value">{formatFreq(result.BW)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Lower −3 dB (f1)</div>
                <div className="result-value">{formatFreq(result.f1)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Upper −3 dB (f2)</div>
                <div className="result-value">{formatFreq(result.f2)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Impedance at resonance</div>
                <div className="result-value">{formatR(result.Z)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">ω₀</div>
                <div className="result-value">{result.omega0.toFixed(2)} rad/s</div>
              </div>
            </div>

            <div className="result-card" style={{ marginTop: 12 }}>
              <div className="result-label" style={{ marginBottom: 8 }}>
                Frequency Response (log scale, fr/4 → fr×4)
              </div>
              <svg viewBox={`0 0 ${svgW} ${svgH}`} width="100%" style={{ maxWidth: svgW }}>
                <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="currentColor" strokeWidth="1" />
                <line x1={padL} y1={padT + plotH} x2={padL + plotW} y2={padT + plotH} stroke="currentColor" strokeWidth="1" />
                {/* −3 dB line at 1/sqrt(2) ≈ 0.707 */}
                <line
                  x1={padL}
                  y1={padT + (1 - 1 / Math.sqrt(2)) * plotH}
                  x2={padL + plotW}
                  y2={padT + (1 - 1 / Math.sqrt(2)) * plotH}
                  stroke="#10b981"
                  strokeDasharray="4 3"
                  strokeWidth="1"
                />
                <text
                  x={padL + 4}
                  y={padT + (1 - 1 / Math.sqrt(2)) * plotH - 2}
                  fontSize="10"
                  fill="#10b981"
                >
                  −3 dB
                </text>
                {/* resonance marker */}
                <line
                  x1={padL + plotW / 2}
                  y1={padT}
                  x2={padL + plotW / 2}
                  y2={padT + plotH}
                  stroke="#f59e0b"
                  strokeDasharray="2 3"
                  strokeWidth="1"
                />
                <text x={padL + plotW / 2 + 4} y={padT + 10} fontSize="10" fill="#f59e0b">
                  fr
                </text>
                <path d={path} fill="none" stroke="#3b82f6" strokeWidth="2" />
                <text x={6} y={padT + 10} fontSize="10" fill="currentColor">
                  |H|
                </text>
                <text x={svgW / 2} y={padT + plotH + 22} fontSize="10" fill="currentColor" textAnchor="middle">
                  frequency (log)
                </text>
              </svg>
            </div>
          </div>
        )}
      </div>

      <div className="quick-examples">
        <p className="examples-title">Examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={() => setExample('series', 100, 10, 0.1)}>
            100Ω + 10mH + 100nF
          </button>
          <button className="example-button" onClick={() => setExample('series', 50, 1, 0.01)}>
            Audio filter (high Q)
          </button>
          <button className="example-button" onClick={() => setExample('parallel', 10000, 0.1, 0.001)}>
            Parallel tank
          </button>
          <button className="example-button" onClick={() => setExample('series', 10, 100, 10)}>
            Low-frequency 159 Hz
          </button>
          <button className="example-button" onClick={() => setExample('parallel', 5000, 0.01, 0.0001)}>
            Radio tuner LC
          </button>
          <button className="example-button" onClick={() => setExample('series', 75, 2.2, 0.022)}>
            SW band filter
          </button>
        </div>
      </div>
    </div>
  );
};

export default RlcResonanceCalculator;
