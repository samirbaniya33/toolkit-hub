import { useEffect, useState } from 'react';
import './EducationCalculator.css';

const TransformerCalculator = () => {
  const [mode, setMode] = useState('voltage'); // voltage | current | full
  const [vp, setVp] = useState('240');
  const [vs, setVs] = useState('12');
  const [np, setNp] = useState('');
  const [ns, setNs] = useState('');
  const [ip, setIp] = useState('0.5');
  const [is, setIs] = useState('');
  const [result, setResult] = useState(null);

  const parse = (v) => {
    const n = parseFloat(v);
    return isNaN(n) || !isFinite(n) ? null : n;
  };

  useEffect(() => {
    const Vp = parse(vp);
    const Vs = parse(vs);
    const Np = parse(np);
    const Ns = parse(ns);
    const Ip = parse(ip);
    const Is = parse(is);

    // Determine turns ratio a = Np/Ns = Vp/Vs = Is/Ip
    let a = null;
    if (Vp != null && Vs != null && Vs !== 0) a = Vp / Vs;
    else if (Np != null && Ns != null && Ns !== 0) a = Np / Ns;
    else if (Is != null && Ip != null && Ip !== 0) a = Is / Ip;

    if (a == null || !isFinite(a) || a <= 0) {
      setResult(null);
      return;
    }

    // Derive voltages
    let Vp2 = Vp, Vs2 = Vs;
    if (Vp2 == null && Vs2 != null) Vp2 = Vs2 * a;
    if (Vs2 == null && Vp2 != null) Vs2 = Vp2 / a;

    // Derive turns
    let Np2 = Np, Ns2 = Ns;
    if (Np2 == null && Ns2 != null) Np2 = Ns2 * a;
    if (Ns2 == null && Np2 != null) Ns2 = Np2 / a;

    // Derive currents
    let Ip2 = Ip, Is2 = Is;
    if (Ip2 == null && Is2 != null) Ip2 = Is2 * a;
    if (Is2 == null && Ip2 != null) Is2 = Ip2 * a;

    const powerP = Vp2 != null && Ip2 != null ? Vp2 * Ip2 : null;
    const powerS = Vs2 != null && Is2 != null ? Vs2 * Is2 : null;

    const type = a > 1 ? 'Step-down' : a < 1 ? 'Step-up' : 'Isolation (1:1)';

    setResult({
      a,
      Vp: Vp2, Vs: Vs2,
      Np: Np2, Ns: Ns2,
      Ip: Ip2, Is: Is2,
      powerP, powerS,
      type,
    });
  }, [mode, vp, vs, np, ns, ip, is]);

  const fmt = (x, unit = '') => (x == null || !isFinite(x) ? '-' : x.toFixed(3) + (unit ? ' ' + unit : ''));

  const fmtRatio = (a) => {
    if (a == null) return '-';
    if (a >= 1) return a.toFixed(2) + ' : 1';
    return '1 : ' + (1 / a).toFixed(2);
  };

  const setExample = (vpV, vsV, ipV) => {
    setMode('full');
    setVp(String(vpV));
    setVs(String(vsV));
    setIp(String(ipV));
    setIs('');
    setNp('');
    setNs('');
  };

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Transformer Calculator</h2>
        <p className="calculator-description">
          Ideal transformer: solve for voltages, currents and turns ratio (Vp/Vs = Np/Ns = Is/Ip)
        </p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="mode-toggle" style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
            <button
              className="example-button"
              onClick={() => setMode('voltage')}
              style={mode === 'voltage' ? { background: '#3b82f6', color: '#fff' } : {}}
            >
              Voltage
            </button>
            <button
              className="example-button"
              onClick={() => setMode('current')}
              style={mode === 'current' ? { background: '#3b82f6', color: '#fff' } : {}}
            >
              Current
            </button>
            <button
              className="example-button"
              onClick={() => setMode('full')}
              style={mode === 'full' ? { background: '#3b82f6', color: '#fff' } : {}}
            >
              Full calculation
            </button>
          </div>

          <div className="input-group">
            <label className="input-label">Primary Voltage (Vp)</label>
            <div className="input-wrapper">
              <input className="calculator-input" type="number" value={vp} onChange={(e) => setVp(e.target.value)} />
              <span className="input-suffix">V</span>
            </div>
          </div>
          <div className="input-group">
            <label className="input-label">Secondary Voltage (Vs)</label>
            <div className="input-wrapper">
              <input className="calculator-input" type="number" value={vs} onChange={(e) => setVs(e.target.value)} />
              <span className="input-suffix">V</span>
            </div>
          </div>

          {(mode === 'current' || mode === 'full') && (
            <>
              <div className="input-group">
                <label className="input-label">Primary Current (Ip)</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={ip} onChange={(e) => setIp(e.target.value)} />
                  <span className="input-suffix">A</span>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Secondary Current (Is)</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={is} onChange={(e) => setIs(e.target.value)} />
                  <span className="input-suffix">A</span>
                </div>
              </div>
            </>
          )}

          {mode === 'full' && (
            <>
              <div className="input-group">
                <label className="input-label">Primary Turns (Np) — optional</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={np} onChange={(e) => setNp(e.target.value)} />
                  <span className="input-suffix">turns</span>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Secondary Turns (Ns) — optional</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={ns} onChange={(e) => setNs(e.target.value)} />
                  <span className="input-suffix">turns</span>
                </div>
              </div>
            </>
          )}
        </div>

        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Turns Ratio (Np:Ns)</div>
              <div className="result-value primary-value">{fmtRatio(result.a)}</div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
              <div className="result-card">
                <div className="result-label">Primary Voltage</div>
                <div className="result-value">{fmt(result.Vp, 'V')}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Secondary Voltage</div>
                <div className="result-value">{fmt(result.Vs, 'V')}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Primary Current</div>
                <div className="result-value">{fmt(result.Ip, 'A')}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Secondary Current</div>
                <div className="result-value">{fmt(result.Is, 'A')}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Primary Power</div>
                <div className="result-value">{fmt(result.powerP, 'W')}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Secondary Power</div>
                <div className="result-value">{fmt(result.powerS, 'W')}</div>
              </div>
              {result.Np != null && (
                <div className="result-card">
                  <div className="result-label">Primary Turns</div>
                  <div className="result-value">{result.Np.toFixed(0)}</div>
                </div>
              )}
              {result.Ns != null && (
                <div className="result-card">
                  <div className="result-label">Secondary Turns</div>
                  <div className="result-value">{result.Ns.toFixed(0)}</div>
                </div>
              )}
              <div className="result-card" style={{ gridColumn: '1 / -1' }}>
                <div className="result-label">Transformer Type</div>
                <div className="result-value">{result.type}</div>
              </div>
            </div>

            <div className="result-card" style={{ marginTop: 12 }}>
              <div className="result-label" style={{ marginBottom: 8 }}>Transformer Diagram</div>
              <svg viewBox="0 0 340 180" width="100%" style={{ maxWidth: 340 }}>
                {/* Core */}
                <rect x="150" y="40" width="40" height="100" fill="none" stroke="currentColor" strokeWidth="2" />
                {/* Primary coil */}
                {[0,1,2,3,4,5].map((i) => (
                  <circle key={'p'+i} cx="140" cy={55 + i * 15} r="6" fill="none" stroke="#3b82f6" strokeWidth="2" />
                ))}
                {/* Secondary coil */}
                {[0,1,2,3,4,5].map((i) => (
                  <circle key={'s'+i} cx="200" cy={55 + i * 15} r="6" fill="none" stroke="#10b981" strokeWidth="2" />
                ))}
                {/* Primary wires */}
                <line x1="60" y1="60" x2="134" y2="60" stroke="#3b82f6" strokeWidth="2" />
                <line x1="60" y1="130" x2="134" y2="130" stroke="#3b82f6" strokeWidth="2" />
                <text x="20" y="64" fontSize="11" fill="#3b82f6">Vp</text>
                <text x="20" y="100" fontSize="11" fill="#3b82f6">{fmt(result.Vp, 'V')}</text>
                <text x="20" y="134" fontSize="11" fill="#3b82f6">Ip={fmt(result.Ip, 'A')}</text>
                {/* Secondary wires */}
                <line x1="206" y1="60" x2="290" y2="60" stroke="#10b981" strokeWidth="2" />
                <line x1="206" y1="130" x2="290" y2="130" stroke="#10b981" strokeWidth="2" />
                <text x="250" y="64" fontSize="11" fill="#10b981">Vs</text>
                <text x="250" y="100" fontSize="11" fill="#10b981">{fmt(result.Vs, 'V')}</text>
                <text x="250" y="134" fontSize="11" fill="#10b981">Is={fmt(result.Is, 'A')}</text>
                <text x="130" y="168" fontSize="11" fill="currentColor">Ratio {fmtRatio(result.a)}</text>
              </svg>
            </div>
          </div>
        )}
      </div>

      <div className="quick-examples">
        <p className="examples-title">Examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={() => setExample(240, 12, 0.5)}>240V → 12V PSU</button>
          <button className="example-button" onClick={() => setExample(120, 24, 1)}>120V → 24V</button>
          <button className="example-button" onClick={() => setExample(12, 120, 5)}>1:10 step-up</button>
          <button className="example-button" onClick={() => setExample(24, 5, 2)}>24V → 5V</button>
          <button className="example-button" onClick={() => setExample(230, 9, 0.3)}>230V → 9V adapter</button>
          <button className="example-button" onClick={() => setExample(11000, 400, 10)}>11kV → 400V distribution</button>
        </div>
      </div>
    </div>
  );
};

export default TransformerCalculator;
