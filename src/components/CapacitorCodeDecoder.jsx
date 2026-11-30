import { useEffect, useState } from 'react';
import './EducationCalculator.css';

const TOLERANCE_LETTERS = {
  B: '±0.10 pF',
  C: '±0.25 pF',
  D: '±0.5 pF',
  F: '±1%',
  G: '±2%',
  J: '±5%',
  K: '±10%',
  M: '±20%',
  Z: '+80% / -20%',
};

const COMMON_CODES = [
  { code: '101', pf: 100 },
  { code: '102', pf: 1000 },
  { code: '103', pf: 10000 },
  { code: '104', pf: 100000 },
  { code: '105', pf: 1000000 },
  { code: '222', pf: 2200 },
  { code: '333', pf: 33000 },
  { code: '472', pf: 4700 },
  { code: '473', pf: 47000 },
  { code: '474', pf: 470000 },
  { code: '683', pf: 68000 },
  { code: '224', pf: 220000 },
];

const formatCap = (pf) => {
  if (!isFinite(pf) || pf <= 0) return '-';
  if (pf >= 1e6) return (pf / 1e6).toFixed(4) + ' μF';
  if (pf >= 1e3) return (pf / 1e3).toFixed(4) + ' nF';
  return pf.toFixed(2) + ' pF';
};

const CapacitorCodeDecoder = () => {
  const [mode, setMode] = useState('decode'); // decode | reverse | tolerance
  const [codeInput, setCodeInput] = useState('104');
  const [valueInput, setValueInput] = useState('100');
  const [valueUnit, setValueUnit] = useState('nF');
  const [tolInput, setTolInput] = useState('K');
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (mode === 'decode') {
      const raw = (codeInput || '').trim().toUpperCase();
      const match = raw.match(/^(\d{2})(\d)([A-Z])?$/);
      if (!match) {
        setResult(null);
        return;
      }
      const sig = parseInt(match[1], 10);
      const mult = parseInt(match[2], 10);
      const tolLetter = match[3] || null;
      const pf = sig * Math.pow(10, mult);
      setResult({
        kind: 'decode',
        code: raw,
        sig,
        mult,
        pf,
        tolLetter,
        tol: tolLetter ? TOLERANCE_LETTERS[tolLetter] || 'Unknown' : null,
      });
    } else if (mode === 'reverse') {
      const v = parseFloat(valueInput);
      if (isNaN(v) || v <= 0) {
        setResult(null);
        return;
      }
      let pf = v;
      if (valueUnit === 'nF') pf = v * 1e3;
      if (valueUnit === 'μF') pf = v * 1e6;
      // Encode as 3-digit: find sig figures (10..99) and multiplier
      let sig = pf;
      let mult = 0;
      while (sig >= 100) {
        sig = sig / 10;
        mult += 1;
      }
      while (sig > 0 && sig < 10 && mult > 0) {
        sig = sig * 10;
        mult -= 1;
      }
      const sigRounded = Math.round(sig);
      const code = sigRounded >= 10 && mult >= 0 && mult <= 9
        ? `${sigRounded}${mult}`
        : 'N/A';
      const actual = sigRounded * Math.pow(10, mult);
      setResult({ kind: 'reverse', pf, code, actual });
    } else {
      const letter = (tolInput || '').trim().toUpperCase();
      setResult({
        kind: 'tolerance',
        letter,
        tol: TOLERANCE_LETTERS[letter] || 'Unknown letter',
      });
    }
  }, [mode, codeInput, valueInput, valueUnit, tolInput]);

  const setExample = (code) => {
    setMode('decode');
    setCodeInput(code);
  };

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Capacitor Code Decoder</h2>
        <p className="calculator-description">
          Decode 3-digit ceramic capacitor markings and tolerance letters to capacitance values
        </p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="mode-toggle" style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
            <button
              className="example-button"
              onClick={() => setMode('decode')}
              style={mode === 'decode' ? { background: '#3b82f6', color: '#fff' } : {}}
            >
              3-digit Code
            </button>
            <button
              className="example-button"
              onClick={() => setMode('reverse')}
              style={mode === 'reverse' ? { background: '#3b82f6', color: '#fff' } : {}}
            >
              Reverse (Value → Code)
            </button>
            <button
              className="example-button"
              onClick={() => setMode('tolerance')}
              style={mode === 'tolerance' ? { background: '#3b82f6', color: '#fff' } : {}}
            >
              Tolerance Letter
            </button>
          </div>

          {mode === 'decode' && (
            <div className="input-group">
              <label className="input-label">Capacitor Code (e.g. 104, 105K)</label>
              <div className="input-wrapper">
                <input
                  className="calculator-input"
                  type="text"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  placeholder="104"
                />
              </div>
            </div>
          )}

          {mode === 'reverse' && (
            <>
              <div className="input-group">
                <label className="input-label">Capacitance Value</label>
                <div className="input-wrapper">
                  <input
                    className="calculator-input"
                    type="number"
                    value={valueInput}
                    onChange={(e) => setValueInput(e.target.value)}
                  />
                  <span className="input-suffix">{valueUnit}</span>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Unit</label>
                <select
                  className="calculator-input"
                  value={valueUnit}
                  onChange={(e) => setValueUnit(e.target.value)}
                >
                  <option value="pF">pF</option>
                  <option value="nF">nF</option>
                  <option value="μF">μF</option>
                </select>
              </div>
            </>
          )}

          {mode === 'tolerance' && (
            <div className="input-group">
              <label className="input-label">Tolerance Letter</label>
              <div className="input-wrapper">
                <input
                  className="calculator-input"
                  type="text"
                  value={tolInput}
                  onChange={(e) => setTolInput(e.target.value)}
                  maxLength={1}
                  placeholder="K"
                />
              </div>
            </div>
          )}
        </div>

        {result && result.kind === 'decode' && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Decoded Capacitance</div>
              <div className="result-value primary-value">{formatCap(result.pf)}</div>
            </div>
            <div className="edu-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
              <div className="result-card">
                <div className="result-label">In pF</div>
                <div className="result-value">{result.pf.toLocaleString()} pF</div>
              </div>
              <div className="result-card">
                <div className="result-label">In nF</div>
                <div className="result-value">{(result.pf / 1e3).toLocaleString()} nF</div>
              </div>
              <div className="result-card">
                <div className="result-label">In μF</div>
                <div className="result-value">{(result.pf / 1e6).toLocaleString()} μF</div>
              </div>
            </div>
            <div className="result-card">
              <div className="result-label">Formula</div>
              <div className="result-value" style={{ fontSize: 14 }}>
                {result.sig} × 10^{result.mult} = {result.pf.toLocaleString()} pF
              </div>
            </div>
            {result.tol && (
              <div className="result-card">
                <div className="result-label">Tolerance ({result.tolLetter})</div>
                <div className="result-value">{result.tol}</div>
              </div>
            )}
          </div>
        )}

        {result && result.kind === 'reverse' && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Encoded Code</div>
              <div className="result-value primary-value">{result.code}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Actual encoded value</div>
              <div className="result-value">{formatCap(result.actual)}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Input value</div>
              <div className="result-value">{formatCap(result.pf)}</div>
            </div>
          </div>
        )}

        {result && result.kind === 'tolerance' && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Tolerance for "{result.letter}"</div>
              <div className="result-value primary-value">{result.tol}</div>
            </div>
            <div className="result-card">
              <div className="result-label" style={{ marginBottom: 8 }}>All tolerance letters</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, fontSize: 13 }}>
                {Object.entries(TOLERANCE_LETTERS).map(([l, v]) => (
                  <div key={l}>
                    <strong>{l}</strong> = {v}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="result-card" style={{ marginTop: 12 }}>
          <div className="result-label" style={{ marginBottom: 8 }}>Common capacitor codes</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, fontSize: 12 }}>
            {COMMON_CODES.map((c) => (
              <div key={c.code}>
                <strong>{c.code}</strong> → {formatCap(c.pf)}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="quick-examples">
        <p className="examples-title">Examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={() => setExample('104')}>
            104 (100 nF)
          </button>
          <button className="example-button" onClick={() => setExample('103')}>
            103 (10 nF)
          </button>
          <button className="example-button" onClick={() => setExample('224')}>
            224 (220 nF)
          </button>
          <button className="example-button" onClick={() => setExample('105K')}>
            105K (1 μF ±10%)
          </button>
          <button className="example-button" onClick={() => setExample('472')}>
            472 (4.7 nF)
          </button>
          <button className="example-button" onClick={() => setExample('101J')}>
            101J (100 pF ±5%)
          </button>
        </div>
      </div>
    </div>
  );
};

export default CapacitorCodeDecoder;
