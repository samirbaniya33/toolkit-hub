import { useState } from 'react';
import './EducationCalculator.css';

const DbmConverter = () => {
  // All values kept in sync via last-edited source
  const [dbm, setDbm] = useState('0');
  const [dbw, setDbw] = useState('-30');
  const [mw, setMw] = useState('1');
  const [w, setW] = useState('0.001');

  const syncFromDbm = (val) => {
    const d = parseFloat(val);
    if (isNaN(d)) return;
    const pmw = Math.pow(10, d / 10);
    const pw = pmw / 1000;
    setDbm(val);
    setDbw((d - 30).toString());
    setMw(formatSci(pmw));
    setW(formatSci(pw));
  };

  const syncFromDbw = (val) => {
    const d = parseFloat(val);
    if (isNaN(d)) return;
    const pw = Math.pow(10, d / 10);
    const pmw = pw * 1000;
    setDbw(val);
    setDbm((d + 30).toString());
    setMw(formatSci(pmw));
    setW(formatSci(pw));
  };

  const syncFromMw = (val) => {
    const p = parseFloat(val);
    if (isNaN(p) || p <= 0) return;
    const d = 10 * Math.log10(p);
    const pw = p / 1000;
    setMw(val);
    setDbm(d.toFixed(4));
    setDbw((d - 30).toFixed(4));
    setW(formatSci(pw));
  };

  const syncFromW = (val) => {
    const p = parseFloat(val);
    if (isNaN(p) || p <= 0) return;
    const pmw = p * 1000;
    const d = 10 * Math.log10(pmw);
    setW(val);
    setDbm(d.toFixed(4));
    setDbw((d - 30).toFixed(4));
    setMw(formatSci(pmw));
  };

  const formatSci = (n) => {
    if (!isFinite(n)) return '-';
    if (n === 0) return '0';
    const abs = Math.abs(n);
    if (abs >= 0.001 && abs < 1e6) return parseFloat(n.toPrecision(6)).toString();
    return n.toExponential(4);
  };

  const dbmNum = parseFloat(dbm);
  const pmwNum = parseFloat(mw);
  const pwNum = parseFloat(w);
  const valid = !isNaN(dbmNum) && isFinite(pmwNum) && pmwNum > 0;

  // Voltage across impedance Z from power: V = sqrt(P*Z)
  const v50 = valid ? Math.sqrt(pwNum * 50) : null;
  const v75 = valid ? Math.sqrt(pwNum * 75) : null;

  // Peak-to-peak (for sine wave): 2*sqrt(2)*Vrms
  const vpp50 = v50 !== null ? v50 * 2 * Math.sqrt(2) : null;
  const vpp75 = v75 !== null ? v75 * 2 * Math.sqrt(2) : null;

  const formatV = (v) => {
    if (v === null || !isFinite(v)) return '-';
    if (v >= 1) return v.toFixed(4) + ' V';
    if (v >= 1e-3) return (v * 1e3).toFixed(4) + ' mV';
    return (v * 1e6).toFixed(4) + ' µV';
  };

  const setExample = (d) => syncFromDbm(d.toString());

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>dBm / dBW / Watt Converter</h2>
        <p className="calculator-description">
          Convert between RF/audio power levels. Change any field to auto-update the others.
        </p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">dBm</label>
            <div className="input-wrapper">
              <input
                className="calculator-input"
                type="number"
                value={dbm}
                onChange={(e) => syncFromDbm(e.target.value)}
                step="1"
              />
              <span className="input-suffix">dBm</span>
            </div>
          </div>
          <div className="input-group">
            <label className="input-label">dBW</label>
            <div className="input-wrapper">
              <input
                className="calculator-input"
                type="number"
                value={dbw}
                onChange={(e) => syncFromDbw(e.target.value)}
                step="1"
              />
              <span className="input-suffix">dBW</span>
            </div>
          </div>
          <div className="input-group">
            <label className="input-label">Milliwatts</label>
            <div className="input-wrapper">
              <input
                className="calculator-input"
                type="number"
                value={mw}
                onChange={(e) => syncFromMw(e.target.value)}
              />
              <span className="input-suffix">mW</span>
            </div>
          </div>
          <div className="input-group">
            <label className="input-label">Watts</label>
            <div className="input-wrapper">
              <input
                className="calculator-input"
                type="number"
                value={w}
                onChange={(e) => syncFromW(e.target.value)}
              />
              <span className="input-suffix">W</span>
            </div>
          </div>
        </div>

        {valid && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Power Level</div>
              <div className="result-value primary-value">{dbmNum.toFixed(3)} dBm</div>
            </div>

            <div className="edu-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
              <div className="result-card">
                <div className="result-label">Voltage RMS @ 50 Ω</div>
                <div className="result-value">{formatV(v50)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Voltage RMS @ 75 Ω</div>
                <div className="result-value">{formatV(v75)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Vpp @ 50 Ω (sine)</div>
                <div className="result-value">{formatV(vpp50)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Vpp @ 75 Ω (sine)</div>
                <div className="result-value">{formatV(vpp75)}</div>
              </div>
            </div>

            <div className="result-card" style={{ marginTop: 12 }}>
              <div className="result-label" style={{ marginBottom: 8 }}>Reference dBm Levels</div>
              <div style={{ fontSize: 12, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                <span>-90 dBm = 1 pW (weak cell signal)</span>
                <span>-60 dBm = 1 nW</span>
                <span>-30 dBm = 1 µW</span>
                <span>0 dBm = 1 mW</span>
                <span>+10 dBm = 10 mW</span>
                <span>+20 dBm = 100 mW</span>
                <span>+30 dBm = 1 W</span>
                <span>+40 dBm = 10 W</span>
                <span>+50 dBm = 100 W</span>
                <span>+60 dBm = 1 kW</span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="quick-examples">
        <p className="examples-title">Examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={() => setExample(0)}>
            0 dBm (1 mW)
          </button>
          <button className="example-button" onClick={() => setExample(30)}>
            30 dBm (1 W)
          </button>
          <button className="example-button" onClick={() => setExample(-90)}>
            -90 dBm (cell signal)
          </button>
          <button className="example-button" onClick={() => setExample(50)}>
            50 dBm (100 W)
          </button>
          <button className="example-button" onClick={() => setExample(-30)}>
            -30 dBm (1 µW)
          </button>
          <button className="example-button" onClick={() => setExample(20)}>
            20 dBm (100 mW WiFi)
          </button>
        </div>
      </div>
    </div>
  );
};

export default DbmConverter;
