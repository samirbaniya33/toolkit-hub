import { useMemo, useState } from 'react';
import './EducationCalculator.css';

const formatTime = (t) => {
  if (!isFinite(t) || t === 0) return '0 s';
  const abs = Math.abs(t);
  if (abs >= 1) return t.toFixed(4) + ' s';
  if (abs >= 1e-3) return (t * 1e3).toFixed(4) + ' ms';
  if (abs >= 1e-6) return (t * 1e6).toFixed(4) + ' μs';
  return (t * 1e9).toFixed(4) + ' ns';
};

const formatI = (i) => {
  if (!isFinite(i)) return '-';
  const abs = Math.abs(i);
  if (abs >= 1) return i.toFixed(4) + ' A';
  if (abs >= 1e-3) return (i * 1e3).toFixed(4) + ' mA';
  return (i * 1e6).toFixed(4) + ' μA';
};

const RcRlTimeConstantCalculator = () => {
  const [mode, setMode] = useState('RC'); // RC | RL
  const [resistance, setResistance] = useState('1000'); // Ω
  const [capacitance, setCapacitance] = useState('10'); // μF
  const [inductance, setInductance] = useState('100'); // mH
  const [voltage, setVoltage] = useState('5');
  const [elapsed, setElapsed] = useState(''); // seconds; blank → default 5τ

  const result = useMemo(() => {
    const R = parseFloat(resistance);
    const V = parseFloat(voltage);
    if (isNaN(R) || R <= 0 || isNaN(V)) return null;
    let tau;
    if (mode === 'RC') {
      const C = parseFloat(capacitance) * 1e-6;
      if (isNaN(C) || C <= 0) return null;
      tau = R * C;
    } else {
      const L = parseFloat(inductance) * 1e-3;
      if (isNaN(L) || L <= 0) return null;
      tau = L / R;
    }
    let t = parseFloat(elapsed);
    if (isNaN(t) || t < 0) t = 5 * tau;

    const ratio = 1 - Math.exp(-t / tau);
    let charging, discharging, current;
    if (mode === 'RC') {
      charging = V * (1 - Math.exp(-t / tau)); // Vc(t) charging
      discharging = V * Math.exp(-t / tau); // Vc(t) discharging from V
      current = (V / R) * Math.exp(-t / tau); // charging current
    } else {
      charging = (V / R) * (1 - Math.exp(-t / tau)); // i(t) energising
      discharging = (V / R) * Math.exp(-t / tau); // i(t) de-energising
      current = charging; // for display
    }

    return {
      tau,
      t,
      ratio,
      charging,
      discharging,
      current,
      t63: tau,
      t95: 3 * tau,
      t99: 5 * tau,
      R,
      V,
    };
  }, [mode, resistance, capacitance, inductance, voltage, elapsed]);

  const setExample = (m, r, second, v) => {
    setMode(m);
    setResistance(String(r));
    if (m === 'RC') setCapacitance(String(second));
    else setInductance(String(second));
    setVoltage(String(v));
    setElapsed('');
  };

  // Build SVG charging curve: V(t)/Vmax vs t in units of τ, t=[0,5τ]
  const points = [];
  for (let i = 0; i <= 50; i++) {
    const x = i / 10; // in units of τ (0..5)
    const y = 1 - Math.exp(-x);
    points.push([x, y]);
  }
  const svgW = 360;
  const svgH = 180;
  const padL = 34;
  const padR = 12;
  const padT = 14;
  const padB = 26;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const xToSvg = (x) => padL + (x / 5) * plotW;
  const yToSvg = (y) => padT + (1 - y) * plotH;
  const path = points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${xToSvg(x).toFixed(1)} ${yToSvg(y).toFixed(1)}`).join(' ');

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>RC / RL Time Constant Calculator</h2>
        <p className="calculator-description">
          Compute the time constant τ for RC or RL circuits, plus voltage/current response and
          time to reach 63.2%, 95%, 99% of steady state.
        </p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="mode-toggle" style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            {['RC', 'RL'].map((m) => (
              <button
                key={m}
                className={`example-button ${mode === m ? 'active' : ''}`}
                onClick={() => setMode(m)}
                style={mode === m ? { background: '#3b82f6', color: '#fff' } : {}}
              >
                {m}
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

          {mode === 'RC' ? (
            <div className="input-group">
              <label className="input-label">Capacitance (C)</label>
              <div className="input-wrapper">
                <input
                  className="calculator-input"
                  type="number"
                  value={capacitance}
                  onChange={(e) => setCapacitance(e.target.value)}
                />
                <span className="input-suffix">μF</span>
              </div>
            </div>
          ) : (
            <div className="input-group">
              <label className="input-label">Inductance (L)</label>
              <div className="input-wrapper">
                <input
                  className="calculator-input"
                  type="number"
                  value={inductance}
                  onChange={(e) => setInductance(e.target.value)}
                />
                <span className="input-suffix">mH</span>
              </div>
            </div>
          )}

          <div className="input-group">
            <label className="input-label">Source Voltage</label>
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

          <div className="input-group">
            <label className="input-label">Elapsed Time (optional, default = 5τ)</label>
            <div className="input-wrapper">
              <input
                className="calculator-input"
                type="number"
                value={elapsed}
                onChange={(e) => setElapsed(e.target.value)}
                step="0.0001"
                placeholder="auto (5τ)"
              />
              <span className="input-suffix">s</span>
            </div>
          </div>
        </div>

        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Time Constant (τ)</div>
              <div className="result-value primary-value">{formatTime(result.tau)}</div>
            </div>

            <div
              className="edu-grid"
              style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}
            >
              <div className="result-card">
                <div className="result-label">63.2% (1τ)</div>
                <div className="result-value">{formatTime(result.t63)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">95% (3τ)</div>
                <div className="result-value">{formatTime(result.t95)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">99% (5τ)</div>
                <div className="result-value">{formatTime(result.t99)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">At t = {formatTime(result.t)}</div>
                <div className="result-value">{(result.ratio * 100).toFixed(2)}%</div>
              </div>
            </div>

            <div className="result-card" style={{ marginTop: 12 }}>
              <div className="result-label" style={{ marginBottom: 6 }}>
                {mode === 'RC' ? 'Capacitor Response' : 'Inductor Current Response'}
              </div>
              {mode === 'RC' ? (
                <div style={{ fontSize: 13, lineHeight: 1.6 }}>
                  <div>Charging V(t) = {result.charging.toFixed(4)} V</div>
                  <div>Discharging V(t) = {result.discharging.toFixed(4)} V</div>
                  <div>Current i(t) = {formatI(result.current)}</div>
                </div>
              ) : (
                <div style={{ fontSize: 13, lineHeight: 1.6 }}>
                  <div>Energising i(t) = {formatI(result.charging)}</div>
                  <div>De-energising i(t) = {formatI(result.discharging)}</div>
                  <div>Steady-state i = {formatI(result.V / result.R)}</div>
                </div>
              )}
            </div>

            <div className="result-card" style={{ marginTop: 12 }}>
              <div className="result-label" style={{ marginBottom: 8 }}>Charging curve (0 to 5τ)</div>
              <svg viewBox={`0 0 ${svgW} ${svgH}`} width="100%" style={{ maxWidth: svgW }}>
                {/* axes */}
                <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="currentColor" strokeWidth="1" />
                <line x1={padL} y1={padT + plotH} x2={padL + plotW} y2={padT + plotH} stroke="currentColor" strokeWidth="1" />
                {/* gridlines at 1τ..5τ */}
                {[1, 2, 3, 4, 5].map((k) => (
                  <g key={k}>
                    <line
                      x1={xToSvg(k)}
                      y1={padT}
                      x2={xToSvg(k)}
                      y2={padT + plotH}
                      stroke="currentColor"
                      strokeDasharray="2 3"
                      strokeWidth="0.5"
                      opacity="0.5"
                    />
                    <text x={xToSvg(k)} y={padT + plotH + 14} fontSize="10" fill="currentColor" textAnchor="middle">
                      {k}τ
                    </text>
                  </g>
                ))}
                {/* 63.2% reference */}
                <line
                  x1={padL}
                  y1={yToSvg(0.632)}
                  x2={padL + plotW}
                  y2={yToSvg(0.632)}
                  stroke="#10b981"
                  strokeDasharray="4 3"
                  strokeWidth="1"
                />
                <text x={padL + 4} y={yToSvg(0.632) - 2} fontSize="10" fill="#10b981">
                  63.2%
                </text>
                {/* curve */}
                <path d={path} fill="none" stroke="#3b82f6" strokeWidth="2" />
                <text x={svgW / 2} y={padT + plotH + 22} fontSize="10" fill="currentColor" textAnchor="middle">
                  time
                </text>
                <text x={6} y={padT + 10} fontSize="10" fill="currentColor">
                  V/Vmax
                </text>
              </svg>
            </div>
          </div>
        )}
      </div>

      <div className="quick-examples">
        <p className="examples-title">Examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={() => setExample('RC', 1000, 10, 5)}>
            1kΩ + 10μF @ 5V
          </button>
          <button className="example-button" onClick={() => setExample('RC', 10000, 1, 12)}>
            10kΩ + 1μF low-pass
          </button>
          <button className="example-button" onClick={() => setExample('RL', 100, 100, 12)}>
            100Ω + 100mH
          </button>
          <button className="example-button" onClick={() => setExample('RL', 10, 50, 5)}>
            10Ω + 50mH relay
          </button>
          <button className="example-button" onClick={() => setExample('RC', 4700, 47, 9)}>
            4.7kΩ + 47μF
          </button>
          <button className="example-button" onClick={() => setExample('RC', 220, 0.1, 3.3)}>
            Debounce filter
          </button>
        </div>
      </div>
    </div>
  );
};

export default RcRlTimeConstantCalculator;
