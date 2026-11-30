import { useEffect, useState } from 'react';
import './EducationCalculator.css';

const LowHighPassFilterCalculator = () => {
  const [filterType, setFilterType] = useState('rc-lp'); // rc-lp | rc-hp | rl-lp | rl-hp
  const [resistance, setResistance] = useState('1000');
  const [capacitance, setCapacitance] = useState('100'); // nF
  const [inductance, setInductance] = useState('10'); // mH
  const [fc, setFc] = useState('');
  const [solveFor, setSolveFor] = useState('fc'); // fc | R | C | L
  const [testFreq, setTestFreq] = useState('1000');
  const [result, setResult] = useState(null);

  const isRC = filterType.startsWith('rc');
  const isHP = filterType.endsWith('hp');

  const parse = (v) => {
    const n = parseFloat(v);
    return isNaN(n) ? null : n;
  };

  useEffect(() => {
    const R = parse(resistance);
    const Cnf = parse(capacitance);
    const Lmh = parse(inductance);
    const FC = parse(fc);

    let Rv = R;
    let Cv = Cnf != null ? Cnf * 1e-9 : null; // F
    let Lv = Lmh != null ? Lmh * 1e-3 : null; // H
    let FCv = FC;

    if (isRC) {
      // fc = 1/(2πRC)
      if (solveFor === 'fc') {
        if (Rv == null || Cv == null || Rv <= 0 || Cv <= 0) { setResult(null); return; }
        FCv = 1 / (2 * Math.PI * Rv * Cv);
      } else if (solveFor === 'R') {
        if (Cv == null || FCv == null || Cv <= 0 || FCv <= 0) { setResult(null); return; }
        Rv = 1 / (2 * Math.PI * Cv * FCv);
      } else if (solveFor === 'C') {
        if (Rv == null || FCv == null || Rv <= 0 || FCv <= 0) { setResult(null); return; }
        Cv = 1 / (2 * Math.PI * Rv * FCv);
      }
    } else {
      // fc = R/(2πL)
      if (solveFor === 'fc') {
        if (Rv == null || Lv == null || Rv <= 0 || Lv <= 0) { setResult(null); return; }
        FCv = Rv / (2 * Math.PI * Lv);
      } else if (solveFor === 'R') {
        if (Lv == null || FCv == null || Lv <= 0 || FCv <= 0) { setResult(null); return; }
        Rv = 2 * Math.PI * Lv * FCv;
      } else if (solveFor === 'L') {
        if (Rv == null || FCv == null || Rv <= 0 || FCv <= 0) { setResult(null); return; }
        Lv = Rv / (2 * Math.PI * FCv);
      }
    }

    if (FCv == null || !isFinite(FCv) || FCv <= 0) { setResult(null); return; }

    const tau = isRC ? (Rv * Cv) : (Lv / Rv);
    // Attenuation at test freq
    const f = parse(testFreq);
    let attenDb = null;
    let gain = null;
    if (f != null && f > 0) {
      const ratio = f / FCv;
      if (!isHP) {
        gain = 1 / Math.sqrt(1 + ratio * ratio);
      } else {
        gain = ratio / Math.sqrt(1 + ratio * ratio);
      }
      attenDb = 20 * Math.log10(gain);
    }

    setResult({ R: Rv, C: Cv, L: Lv, fc: FCv, tau, attenDb, gain, testF: f });
  }, [filterType, resistance, capacitance, inductance, fc, solveFor, testFreq]);

  const fmtFreq = (f) => {
    if (!isFinite(f)) return '-';
    if (f >= 1e9) return (f / 1e9).toFixed(3) + ' GHz';
    if (f >= 1e6) return (f / 1e6).toFixed(3) + ' MHz';
    if (f >= 1e3) return (f / 1e3).toFixed(3) + ' kHz';
    return f.toFixed(3) + ' Hz';
  };
  const fmtR = (r) => {
    if (!isFinite(r)) return '-';
    if (r >= 1e6) return (r / 1e6).toFixed(3) + ' MΩ';
    if (r >= 1e3) return (r / 1e3).toFixed(3) + ' kΩ';
    return r.toFixed(2) + ' Ω';
  };
  const fmtC = (c) => {
    if (!isFinite(c)) return '-';
    if (c >= 1e-3) return (c * 1e3).toFixed(3) + ' mF';
    if (c >= 1e-6) return (c * 1e6).toFixed(3) + ' µF';
    if (c >= 1e-9) return (c * 1e9).toFixed(3) + ' nF';
    return (c * 1e12).toFixed(3) + ' pF';
  };
  const fmtL = (l) => {
    if (!isFinite(l)) return '-';
    if (l >= 1) return l.toFixed(3) + ' H';
    if (l >= 1e-3) return (l * 1e3).toFixed(3) + ' mH';
    return (l * 1e6).toFixed(3) + ' µH';
  };
  const fmtTau = (t) => {
    if (!isFinite(t)) return '-';
    if (t >= 1) return t.toFixed(4) + ' s';
    if (t >= 1e-3) return (t * 1e3).toFixed(4) + ' ms';
    if (t >= 1e-6) return (t * 1e6).toFixed(4) + ' µs';
    return (t * 1e9).toFixed(4) + ' ns';
  };

  const responseSvg = () => {
    if (!result) return null;
    const w = 320, h = 180;
    const ml = 40, mr = 10, mt = 15, mb = 25;
    const plotW = w - ml - mr;
    const plotH = h - mt - mb;
    // Log x axis: from fc/1000 to fc*1000 (6 decades)
    const fcv = result.fc;
    const fMin = fcv / 1000;
    const fMax = fcv * 1000;
    const logMin = Math.log10(fMin);
    const logMax = Math.log10(fMax);
    const dbMin = -60, dbMax = 5;
    const points = [];
    const N = 200;
    for (let i = 0; i <= N; i++) {
      const lf = logMin + (i / N) * (logMax - logMin);
      const f = Math.pow(10, lf);
      const ratio = f / fcv;
      const g = isHP
        ? ratio / Math.sqrt(1 + ratio * ratio)
        : 1 / Math.sqrt(1 + ratio * ratio);
      const db = 20 * Math.log10(g);
      const x = ml + ((lf - logMin) / (logMax - logMin)) * plotW;
      const y = mt + ((dbMax - db) / (dbMax - dbMin)) * plotH;
      points.push(x.toFixed(1) + ',' + Math.max(mt, Math.min(mt + plotH, y)).toFixed(1));
    }
    const fcX = ml + ((Math.log10(fcv) - logMin) / (logMax - logMin)) * plotW;
    return (
      <svg viewBox={`0 0 ${w} ${h}`} width="100%" style={{ maxWidth: w }}>
        <rect x={ml} y={mt} width={plotW} height={plotH} fill="none" stroke="#9ca3af" />
        {/* 0 dB line */}
        <line x1={ml} y1={mt + (dbMax / (dbMax - dbMin)) * plotH} x2={ml + plotW} y2={mt + (dbMax / (dbMax - dbMin)) * plotH} stroke="#d1d5db" strokeDasharray="2 3" />
        {/* -3 dB line */}
        <line x1={ml} y1={mt + ((dbMax + 3) / (dbMax - dbMin)) * plotH} x2={ml + plotW} y2={mt + ((dbMax + 3) / (dbMax - dbMin)) * plotH} stroke="#ef4444" strokeDasharray="2 3" />
        <text x={ml - 4} y={mt + ((dbMax + 3) / (dbMax - dbMin)) * plotH + 3} fontSize="9" fill="#ef4444" textAnchor="end">-3dB</text>
        {/* fc line */}
        <line x1={fcX} y1={mt} x2={fcX} y2={mt + plotH} stroke="#3b82f6" strokeDasharray="2 3" />
        <text x={fcX + 3} y={mt + 10} fontSize="9" fill="#3b82f6">fc</text>
        <polyline points={points.join(' ')} fill="none" stroke="#10b981" strokeWidth="2" />
        <text x={ml - 4} y={mt + 6} fontSize="9" fill="currentColor" textAnchor="end">0 dB</text>
        <text x={ml - 4} y={mt + plotH + 3} fontSize="9" fill="currentColor" textAnchor="end">-60</text>
        <text x={ml + plotW / 2} y={h - 6} fontSize="10" fill="currentColor" textAnchor="middle">frequency (log)</text>
      </svg>
    );
  };

  const schematicSvg = () => {
    const w = 260, h = 110;
    if (filterType === 'rc-lp') {
      return (
        <svg viewBox={`0 0 ${w} ${h}`} width="100%" style={{ maxWidth: w }}>
          <line x1="10" y1="30" x2="60" y2="30" stroke="currentColor" strokeWidth="2" />
          <rect x="60" y="20" width="50" height="20" fill="none" stroke="currentColor" strokeWidth="2" />
          <text x="75" y="15" fontSize="11" fill="currentColor">R</text>
          <line x1="110" y1="30" x2="170" y2="30" stroke="currentColor" strokeWidth="2" />
          <line x1="170" y1="30" x2="170" y2="60" stroke="currentColor" strokeWidth="2" />
          <line x1="160" y1="60" x2="180" y2="60" stroke="currentColor" strokeWidth="2" />
          <line x1="160" y1="66" x2="180" y2="66" stroke="currentColor" strokeWidth="2" />
          <text x="185" y="66" fontSize="11" fill="currentColor">C</text>
          <line x1="170" y1="66" x2="170" y2="90" stroke="currentColor" strokeWidth="2" />
          <line x1="10" y1="90" x2="230" y2="90" stroke="currentColor" strokeWidth="2" />
          <line x1="170" y1="30" x2="230" y2="30" stroke="currentColor" strokeWidth="2" />
          <text x="5" y="24" fontSize="10" fill="currentColor">Vin</text>
          <text x="215" y="24" fontSize="10" fill="#10b981">Vout</text>
        </svg>
      );
    }
    if (filterType === 'rc-hp') {
      return (
        <svg viewBox={`0 0 ${w} ${h}`} width="100%" style={{ maxWidth: w }}>
          <line x1="10" y1="30" x2="70" y2="30" stroke="currentColor" strokeWidth="2" />
          <line x1="70" y1="20" x2="70" y2="40" stroke="currentColor" strokeWidth="2" />
          <line x1="76" y1="20" x2="76" y2="40" stroke="currentColor" strokeWidth="2" />
          <text x="65" y="15" fontSize="11" fill="currentColor">C</text>
          <line x1="76" y1="30" x2="170" y2="30" stroke="currentColor" strokeWidth="2" />
          <line x1="170" y1="30" x2="170" y2="55" stroke="currentColor" strokeWidth="2" />
          <rect x="160" y="55" width="20" height="30" fill="none" stroke="currentColor" strokeWidth="2" />
          <text x="185" y="72" fontSize="11" fill="currentColor">R</text>
          <line x1="170" y1="85" x2="170" y2="95" stroke="currentColor" strokeWidth="2" />
          <line x1="10" y1="95" x2="230" y2="95" stroke="currentColor" strokeWidth="2" />
          <line x1="170" y1="30" x2="230" y2="30" stroke="currentColor" strokeWidth="2" />
          <text x="5" y="24" fontSize="10" fill="currentColor">Vin</text>
          <text x="215" y="24" fontSize="10" fill="#10b981">Vout</text>
        </svg>
      );
    }
    if (filterType === 'rl-lp') {
      return (
        <svg viewBox={`0 0 ${w} ${h}`} width="100%" style={{ maxWidth: w }}>
          <line x1="10" y1="30" x2="60" y2="30" stroke="currentColor" strokeWidth="2" />
          <path d="M60 30 q5 -10 10 0 t10 0 t10 0 t10 0" fill="none" stroke="currentColor" strokeWidth="2" />
          <text x="75" y="15" fontSize="11" fill="currentColor">L</text>
          <line x1="100" y1="30" x2="170" y2="30" stroke="currentColor" strokeWidth="2" />
          <line x1="170" y1="30" x2="170" y2="55" stroke="currentColor" strokeWidth="2" />
          <rect x="160" y="55" width="20" height="30" fill="none" stroke="currentColor" strokeWidth="2" />
          <text x="185" y="72" fontSize="11" fill="currentColor">R</text>
          <line x1="170" y1="85" x2="170" y2="95" stroke="currentColor" strokeWidth="2" />
          <line x1="10" y1="95" x2="230" y2="95" stroke="currentColor" strokeWidth="2" />
          <line x1="170" y1="30" x2="230" y2="30" stroke="currentColor" strokeWidth="2" />
          <text x="5" y="24" fontSize="10" fill="currentColor">Vin</text>
          <text x="215" y="24" fontSize="10" fill="#10b981">Vout</text>
        </svg>
      );
    }
    // rl-hp
    return (
      <svg viewBox={`0 0 ${w} ${h}`} width="100%" style={{ maxWidth: w }}>
        <line x1="10" y1="30" x2="60" y2="30" stroke="currentColor" strokeWidth="2" />
        <rect x="60" y="20" width="50" height="20" fill="none" stroke="currentColor" strokeWidth="2" />
        <text x="75" y="15" fontSize="11" fill="currentColor">R</text>
        <line x1="110" y1="30" x2="170" y2="30" stroke="currentColor" strokeWidth="2" />
        <line x1="170" y1="30" x2="170" y2="50" stroke="currentColor" strokeWidth="2" />
        <path d="M170 50 q-10 5 0 10 t0 10 t0 10 t0 10" fill="none" stroke="currentColor" strokeWidth="2" />
        <text x="180" y="75" fontSize="11" fill="currentColor">L</text>
        <line x1="170" y1="90" x2="170" y2="95" stroke="currentColor" strokeWidth="2" />
        <line x1="10" y1="95" x2="230" y2="95" stroke="currentColor" strokeWidth="2" />
        <line x1="170" y1="30" x2="230" y2="30" stroke="currentColor" strokeWidth="2" />
        <text x="5" y="24" fontSize="10" fill="currentColor">Vin</text>
        <text x="215" y="24" fontSize="10" fill="#10b981">Vout</text>
      </svg>
    );
  };

  const setExample = (type, R, reactiveVal, solve) => {
    setFilterType(type);
    setResistance(String(R));
    if (type.startsWith('rc')) setCapacitance(String(reactiveVal));
    else setInductance(String(reactiveVal));
    setSolveFor(solve || 'fc');
    setFc('');
  };

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Low/High-Pass Filter Calculator</h2>
        <p className="calculator-description">
          Passive first-order RC and RL low-pass and high-pass filters (-20 dB/decade roll-off)
        </p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="mode-toggle" style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
            {[
              ['rc-lp', 'RC Low-pass'],
              ['rc-hp', 'RC High-pass'],
              ['rl-lp', 'RL Low-pass'],
              ['rl-hp', 'RL High-pass'],
            ].map(([k, label]) => (
              <button
                key={k}
                className="example-button"
                onClick={() => setFilterType(k)}
                style={filterType === k ? { background: '#3b82f6', color: '#fff' } : {}}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="input-group">
            <label className="input-label">Solve for</label>
            <select className="calculator-input" value={solveFor} onChange={(e) => setSolveFor(e.target.value)}>
              <option value="fc">Cutoff frequency fc</option>
              <option value="R">Resistance R</option>
              {isRC ? (
                <option value="C">Capacitance C</option>
              ) : (
                <option value="L">Inductance L</option>
              )}
            </select>
          </div>

          <div className="input-group">
            <label className="input-label">Resistance R</label>
            <div className="input-wrapper">
              <input
                className="calculator-input"
                type="number"
                value={resistance}
                onChange={(e) => setResistance(e.target.value)}
                disabled={solveFor === 'R'}
              />
              <span className="input-suffix">Ω</span>
            </div>
          </div>

          {isRC ? (
            <div className="input-group">
              <label className="input-label">Capacitance C</label>
              <div className="input-wrapper">
                <input
                  className="calculator-input"
                  type="number"
                  value={capacitance}
                  onChange={(e) => setCapacitance(e.target.value)}
                  disabled={solveFor === 'C'}
                />
                <span className="input-suffix">nF</span>
              </div>
            </div>
          ) : (
            <div className="input-group">
              <label className="input-label">Inductance L</label>
              <div className="input-wrapper">
                <input
                  className="calculator-input"
                  type="number"
                  value={inductance}
                  onChange={(e) => setInductance(e.target.value)}
                  disabled={solveFor === 'L'}
                />
                <span className="input-suffix">mH</span>
              </div>
            </div>
          )}

          <div className="input-group">
            <label className="input-label">Cutoff Frequency fc</label>
            <div className="input-wrapper">
              <input
                className="calculator-input"
                type="number"
                value={fc}
                onChange={(e) => setFc(e.target.value)}
                disabled={solveFor === 'fc'}
              />
              <span className="input-suffix">Hz</span>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Test Frequency (for attenuation)</label>
            <div className="input-wrapper">
              <input
                className="calculator-input"
                type="number"
                value={testFreq}
                onChange={(e) => setTestFreq(e.target.value)}
              />
              <span className="input-suffix">Hz</span>
            </div>
          </div>
        </div>

        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Cutoff Frequency (fc, -3 dB)</div>
              <div className="result-value primary-value">{fmtFreq(result.fc)}</div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
              <div className="result-card">
                <div className="result-label">Resistance R</div>
                <div className="result-value">{fmtR(result.R)}</div>
              </div>
              {isRC ? (
                <div className="result-card">
                  <div className="result-label">Capacitance C</div>
                  <div className="result-value">{fmtC(result.C)}</div>
                </div>
              ) : (
                <div className="result-card">
                  <div className="result-label">Inductance L</div>
                  <div className="result-value">{fmtL(result.L)}</div>
                </div>
              )}
              <div className="result-card">
                <div className="result-label">Time Constant τ</div>
                <div className="result-value">{fmtTau(result.tau)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Roll-off</div>
                <div className="result-value">-20 dB/decade</div>
              </div>
              {result.attenDb != null && (
                <div className="result-card" style={{ gridColumn: '1 / -1' }}>
                  <div className="result-label">Attenuation at {fmtFreq(result.testF)}</div>
                  <div className="result-value">{result.attenDb.toFixed(2)} dB (gain {result.gain.toFixed(4)})</div>
                </div>
              )}
            </div>

            <div className="result-card" style={{ marginTop: 12 }}>
              <div className="result-label" style={{ marginBottom: 8 }}>Schematic</div>
              {schematicSvg()}
            </div>

            <div className="result-card" style={{ marginTop: 12 }}>
              <div className="result-label" style={{ marginBottom: 8 }}>Frequency Response</div>
              {responseSvg()}
            </div>
          </div>
        )}
      </div>

      <div className="quick-examples">
        <p className="examples-title">Examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={() => setExample('rc-lp', 8000, 1, 'fc')}>Audio LP 20kHz</button>
          <button className="example-button" onClick={() => setExample('rc-hp', 160, 1, 'fc')}>RF HP ~1MHz</button>
          <button className="example-button" onClick={() => setExample('rc-lp', 1000, 2650, 'fc')}>60Hz hum filter</button>
          <button className="example-button" onClick={() => setExample('rl-lp', 100, 10, 'fc')}>RL LP crossover</button>
          <button className="example-button" onClick={() => setExample('rc-hp', 10000, 10, 'fc')}>DC block HP</button>
          <button className="example-button" onClick={() => setExample('rc-lp', 10000, 100, 'fc')}>Anti-alias LP</button>
        </div>
      </div>
    </div>
  );
};

export default LowHighPassFilterCalculator;
