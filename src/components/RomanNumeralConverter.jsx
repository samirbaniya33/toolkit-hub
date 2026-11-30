import { useState, useMemo } from 'react';
import './EducationCalculator.css';

const ROMAN_MAP = [
  { value: 1000, symbol: 'M' },
  { value: 900, symbol: 'CM' },
  { value: 500, symbol: 'D' },
  { value: 400, symbol: 'CD' },
  { value: 100, symbol: 'C' },
  { value: 90, symbol: 'XC' },
  { value: 50, symbol: 'L' },
  { value: 40, symbol: 'XL' },
  { value: 10, symbol: 'X' },
  { value: 9, symbol: 'IX' },
  { value: 5, symbol: 'V' },
  { value: 4, symbol: 'IV' },
  { value: 1, symbol: 'I' },
];

const decimalToRoman = (num) => {
  if (!Number.isInteger(num) || num < 1 || num > 3999) return null;
  let remaining = num;
  const parts = [];
  for (const { value, symbol } of ROMAN_MAP) {
    while (remaining >= value) {
      parts.push({ value, symbol });
      remaining -= value;
    }
  }
  return parts;
};

const romanToDecimal = (str) => {
  if (!str) return null;
  const s = str.toUpperCase().trim();
  if (!/^[IVXLCDM]+$/.test(s)) return null;
  const values = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  let total = 0;
  for (let i = 0; i < s.length; i++) {
    const cur = values[s[i]];
    const next = values[s[i + 1]];
    if (next && cur < next) {
      total += next - cur;
      i++;
    } else {
      total += cur;
    }
  }
  // Validate by converting back
  const parts = decimalToRoman(total);
  if (!parts) return null;
  const reconstructed = parts.map(p => p.symbol).join('');
  if (reconstructed !== s) return null;
  return total;
};

const RomanNumeralConverter = () => {
  const [mode, setMode] = useState('dec-to-rom');
  const [decimalInput, setDecimalInput] = useState('1994');
  const [romanInput, setRomanInput] = useState('MCMXCIV');

  const result = useMemo(() => {
    if (mode === 'dec-to-rom') {
      const n = parseInt(decimalInput, 10);
      if (isNaN(n)) return { error: 'Enter a valid number' };
      if (n < 1 || n > 3999) return { error: 'Number must be between 1 and 3999' };
      const parts = decimalToRoman(n);
      if (!parts) return { error: 'Unable to convert' };
      const roman = parts.map(p => p.symbol).join('');
      return {
        input: n,
        output: roman,
        parts,
      };
    } else {
      const dec = romanToDecimal(romanInput);
      if (dec === null) return { error: 'Enter a valid roman numeral (I, V, X, L, C, D, M)' };
      const parts = decimalToRoman(dec);
      return {
        input: romanInput.toUpperCase().trim(),
        output: dec,
        parts,
      };
    }
  }, [mode, decimalInput, romanInput]);

  const loadExample = (m, val) => {
    setMode(m);
    if (m === 'dec-to-rom') setDecimalInput(val);
    else setRomanInput(val);
  };

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Roman Numeral Converter</h2>
        <p className="calculator-description">Convert numbers between decimal and Roman numerals (1-3999)</p>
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
              onClick={() => setMode('dec-to-rom')}
              style={{
                padding: '10px 16px',
                border: 'none',
                background: mode === 'dec-to-rom' ? '#4b5563' : 'transparent',
                color: mode === 'dec-to-rom' ? '#fff' : '#6b7280',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '13px'
              }}
            >Decimal to Roman</button>
            <button
              onClick={() => setMode('rom-to-dec')}
              style={{
                padding: '10px 16px',
                border: 'none',
                background: mode === 'rom-to-dec' ? '#4b5563' : 'transparent',
                color: mode === 'rom-to-dec' ? '#fff' : '#6b7280',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '13px'
              }}
            >Roman to Decimal</button>
          </div>

          {mode === 'dec-to-rom' ? (
            <div className="input-group" style={{ gridColumn: '1 / -1' }}>
              <label className="input-label">Decimal Number (1 - 3999)</label>
              <div className="input-wrapper">
                <input
                  className="calculator-input"
                  type="number"
                  min="1"
                  max="3999"
                  value={decimalInput}
                  onChange={(e) => setDecimalInput(e.target.value)}
                  placeholder="1994"
                />
              </div>
            </div>
          ) : (
            <div className="input-group" style={{ gridColumn: '1 / -1' }}>
              <label className="input-label">Roman Numeral</label>
              <div className="input-wrapper">
                <input
                  className="calculator-input"
                  type="text"
                  value={romanInput}
                  onChange={(e) => setRomanInput(e.target.value.toUpperCase())}
                  placeholder="MCMXCIV"
                  style={{ fontFamily: 'monospace', textTransform: 'uppercase', letterSpacing: '2px' }}
                />
              </div>
            </div>
          )}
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
                <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>Result</div>
                <div style={{ fontSize: '42px', fontWeight: 700, color: '#111827', marginTop: '8px', letterSpacing: mode === 'dec-to-rom' ? '3px' : 'normal', fontFamily: mode === 'dec-to-rom' ? 'monospace' : 'inherit' }}>
                  {result.output}
                </div>
                <div style={{ fontSize: '14px', color: '#6b7280', marginTop: '8px' }}>
                  {mode === 'dec-to-rom' ? `${result.input} in Roman numerals` : `${result.input} in decimal`}
                </div>
              </div>

              {result.parts && (
                <div style={{
                  background: '#f9fafb',
                  border: '1px solid #e5e7eb',
                  borderRadius: '12px',
                  padding: '20px',
                  marginTop: '16px'
                }}>
                  <div style={{ fontSize: '13px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase', marginBottom: '12px' }}>Breakdown</div>
                  <div style={{ fontFamily: 'monospace', fontSize: '15px', color: '#111827', lineHeight: 1.8 }}>
                    <div>
                      {mode === 'dec-to-rom' ? result.input : result.output} ={' '}
                      {result.parts.map(p => p.value).join(' + ')}
                    </div>
                    <div>
                      ={' '}
                      {result.parts.map(p => p.symbol).join(' + ')}
                    </div>
                    <div style={{ fontWeight: 700, marginTop: '6px' }}>
                      ={' '}
                      {result.parts.map(p => p.symbol).join('')}
                    </div>
                  </div>
                </div>
              )}

              <div style={{
                background: '#fff',
                border: '1px solid #e5e7eb',
                borderRadius: '12px',
                padding: '16px',
                marginTop: '16px'
              }}>
                <div style={{ fontSize: '13px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase', marginBottom: '8px' }}>Roman Numeral Symbols</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(80px, 1fr))', gap: '8px', fontFamily: 'monospace', fontSize: '13px' }}>
                  {[['I', 1], ['V', 5], ['X', 10], ['L', 50], ['C', 100], ['D', 500], ['M', 1000]].map(([s, v]) => (
                    <div key={s} style={{ textAlign: 'center', padding: '8px', background: '#f9fafb', borderRadius: '6px' }}>
                      <div style={{ fontWeight: 700, color: '#111827' }}>{s}</div>
                      <div style={{ color: '#6b7280' }}>{v}</div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="quick-examples">
        <p className="examples-title">Quick examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={() => loadExample('dec-to-rom', '1994')}>1994</button>
          <button className="example-button" onClick={() => loadExample('dec-to-rom', '2024')}>2024</button>
          <button className="example-button" onClick={() => loadExample('dec-to-rom', '49')}>49</button>
          <button className="example-button" onClick={() => loadExample('dec-to-rom', '999')}>999</button>
          <button className="example-button" onClick={() => loadExample('rom-to-dec', 'MMXXIV')}>MMXXIV</button>
          <button className="example-button" onClick={() => loadExample('rom-to-dec', 'MCMXCIX')}>MCMXCIX</button>
        </div>
      </div>
    </div>
  );
};

export default RomanNumeralConverter;
