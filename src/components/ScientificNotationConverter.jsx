import { useState, useMemo } from 'react';
import './EducationCalculator.css';

const parseNumber = (str) => {
  if (str === null || str === undefined || str === '') return NaN;
  // Accept forms like "1.23e-4", "1.23 x 10^-4", "1.23 * 10^-4"
  const cleaned = String(str).trim()
    .replace(/\s+/g, '')
    .replace(/[×x*]10\^?/i, 'e')
    .replace(/[×x]10/i, 'e');
  return Number(cleaned);
};

const toScientific = (n) => {
  if (n === 0) return { coefficient: 0, exponent: 0, formatted: '0 × 10^0' };
  const exp = Math.floor(Math.log10(Math.abs(n)));
  const coeff = n / Math.pow(10, exp);
  // Clean up floating point
  const coeffRounded = parseFloat(coeff.toPrecision(12));
  return {
    coefficient: coeffRounded,
    exponent: exp,
    formatted: `${coeffRounded} × 10^${exp}`,
  };
};

const toEngineering = (n) => {
  if (n === 0) return { coefficient: 0, exponent: 0, formatted: '0 × 10^0' };
  const rawExp = Math.floor(Math.log10(Math.abs(n)));
  const engExp = Math.floor(rawExp / 3) * 3;
  const coeff = n / Math.pow(10, engExp);
  const coeffRounded = parseFloat(coeff.toPrecision(12));
  return {
    coefficient: coeffRounded,
    exponent: engExp,
    formatted: `${coeffRounded} × 10^${engExp}`,
  };
};

const toStandard = (n) => {
  if (!isFinite(n)) return 'N/A';
  if (n === 0) return '0';
  const abs = Math.abs(n);
  if (abs >= 1e-6 && abs < 1e21) {
    // Use plain string
    const str = n.toString();
    if (str.includes('e')) {
      // Still in scientific: fallback to toFixed
      const exp = Math.floor(Math.log10(abs));
      if (exp < 0) return n.toFixed(Math.max(0, -exp + 6));
      return n.toFixed(6).replace(/\.?0+$/, '');
    }
    return str;
  }
  return n.toString();
};

const orderOfMagnitude = (n) => {
  if (n === 0) return 0;
  return Math.floor(Math.log10(Math.abs(n)));
};

const ScientificNotationConverter = () => {
  const [mode, setMode] = useState('std-to-sci');
  const [input, setInput] = useState('299792458');

  const result = useMemo(() => {
    const n = parseNumber(input);
    if (isNaN(n) || !isFinite(n)) {
      return { error: 'Enter a valid number' };
    }
    const sci = toScientific(n);
    const eng = toEngineering(n);
    const std = toStandard(n);
    const om = orderOfMagnitude(n);
    return { n, sci, eng, std, om };
  }, [input]);

  const loadExample = (m, val) => {
    setMode(m);
    setInput(val);
  };

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Scientific Notation Converter</h2>
        <p className="calculator-description">Convert between standard numbers and scientific/engineering notation</p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div style={{
            display: 'inline-flex',
            border: '1px solid #e5e7eb',
            borderRadius: '10px',
            overflow: 'hidden',
            gridColumn: '1 / -1',
            alignSelf: 'flex-start'
          }}>
            <button
              onClick={() => setMode('std-to-sci')}
              style={{
                padding: '10px 16px',
                border: 'none',
                background: mode === 'std-to-sci' ? '#4b5563' : 'transparent',
                color: mode === 'std-to-sci' ? '#fff' : '#6b7280',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '13px'
              }}
            >Standard to Scientific</button>
            <button
              onClick={() => setMode('sci-to-std')}
              style={{
                padding: '10px 16px',
                border: 'none',
                background: mode === 'sci-to-std' ? '#4b5563' : 'transparent',
                color: mode === 'sci-to-std' ? '#fff' : '#6b7280',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '13px'
              }}
            >Scientific to Standard</button>
          </div>

          <div className="input-group" style={{ gridColumn: '1 / -1' }}>
            <label className="input-label">
              {mode === 'std-to-sci' ? 'Number (e.g. 0.000123)' : 'Scientific (e.g. 1.23e-4)'}
            </label>
            <div className="input-wrapper">
              <input
                className="calculator-input"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={mode === 'std-to-sci' ? '299792458' : '6.022e23'}
                style={{ fontFamily: 'monospace' }}
              />
            </div>
          </div>
        </div>

        <div className="calculator-results">
          {result.error ? (
            <div style={{
              background: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#ef4444',
              padding: '20px',
              borderRadius: '12px',
              textAlign: 'center',
              fontWeight: 600
            }}>
              {result.error}
            </div>
          ) : (
            <>
              <div style={{
                background: '#fff',
                border: '1px solid #e5e7eb',
                borderRadius: '12px',
                padding: '24px',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>
                  {mode === 'std-to-sci' ? 'Scientific Notation' : 'Standard Form'}
                </div>
                <div style={{ fontSize: '32px', fontWeight: 700, color: '#111827', marginTop: '8px', fontFamily: 'monospace', wordBreak: 'break-all' }}>
                  {mode === 'std-to-sci'
                    ? `${result.sci.coefficient} × 10`
                    : result.std}
                  {mode === 'std-to-sci' && (
                    <sup style={{ fontSize: '20px' }}>{result.sci.exponent}</sup>
                  )}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', marginTop: '16px' }}>
                <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '10px', padding: '16px', textAlign: 'center' }}>
                  <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>Coefficient</div>
                  <div style={{ fontSize: '20px', fontWeight: 700, color: '#111827', fontFamily: 'monospace' }}>{result.sci.coefficient}</div>
                </div>
                <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '10px', padding: '16px', textAlign: 'center' }}>
                  <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>Exponent</div>
                  <div style={{ fontSize: '20px', fontWeight: 700, color: '#111827', fontFamily: 'monospace' }}>{result.sci.exponent}</div>
                </div>
                <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '10px', padding: '16px', textAlign: 'center' }}>
                  <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>Order of Magnitude</div>
                  <div style={{ fontSize: '20px', fontWeight: 700, color: '#111827', fontFamily: 'monospace' }}>10^{result.om}</div>
                </div>
              </div>

              <div style={{
                background: '#f9fafb',
                border: '1px solid #e5e7eb',
                borderRadius: '12px',
                padding: '20px',
                marginTop: '16px'
              }}>
                <div style={{ fontSize: '13px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase', marginBottom: '12px' }}>All Forms</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontFamily: 'monospace', fontSize: '14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #e5e7eb' }}>
                    <span style={{ color: '#6b7280' }}>Standard:</span>
                    <span style={{ color: '#111827', fontWeight: 600, wordBreak: 'break-all', textAlign: 'right' }}>{result.std}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #e5e7eb' }}>
                    <span style={{ color: '#6b7280' }}>Scientific:</span>
                    <span style={{ color: '#111827', fontWeight: 600, textAlign: 'right' }}>{result.sci.formatted}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #e5e7eb' }}>
                    <span style={{ color: '#6b7280' }}>Engineering:</span>
                    <span style={{ color: '#111827', fontWeight: 600, textAlign: 'right' }}>{result.eng.formatted}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}>
                    <span style={{ color: '#6b7280' }}>E-notation:</span>
                    <span style={{ color: '#111827', fontWeight: 600, textAlign: 'right' }}>{result.sci.coefficient}e{result.sci.exponent}</span>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="quick-examples">
        <p className="examples-title">Quick examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={() => loadExample('sci-to-std', '6.022e23')}>Avogadro 6.022e23</button>
          <button className="example-button" onClick={() => loadExample('std-to-sci', '0.0000001')}>0.0000001</button>
          <button className="example-button" onClick={() => loadExample('std-to-sci', '299792458')}>Speed of Light</button>
          <button className="example-button" onClick={() => loadExample('sci-to-std', '6.67e-11')}>G 6.67e-11</button>
        </div>
      </div>
    </div>
  );
};

export default ScientificNotationConverter;
