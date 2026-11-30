import { useState, useMemo } from 'react';
import './EducationCalculator.css';

const parseBigInt = (str) => {
  if (str === null || str === undefined) return null;
  const s = String(str).trim();
  if (s === '') return null;
  // Allow optional leading minus
  if (!/^-?\d+$/.test(s)) return null;
  try {
    return BigInt(s);
  } catch {
    return null;
  }
};

const absBI = (n) => (n < 0n ? -n : n);

const gcdBI = (a, b) => {
  a = absBI(a);
  b = absBI(b);
  while (b !== 0n) {
    [a, b] = [b, a % b];
  }
  return a;
};

const lcmBI = (a, b) => {
  if (a === 0n || b === 0n) return 0n;
  return absBI(a * b) / gcdBI(a, b);
};

const formatWithCommas = (s) => {
  const neg = s.startsWith('-');
  const body = neg ? s.slice(1) : s;
  const withCommas = body.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return neg ? '-' + withCommas : withCommas;
};

const factorial = (n) => {
  if (n < 0n) return null;
  let result = 1n;
  for (let i = 2n; i <= n; i++) {
    result *= i;
  }
  return result;
};

const BigNumberCalculator = () => {
  const [a, setA] = useState('12345');
  const [b, setB] = useState('67890');
  const [op, setOp] = useState('*');

  const result = useMemo(() => {
    const aBI = parseBigInt(a);
    const bBI = parseBigInt(b);
    if (aBI === null) return { error: 'First number is invalid (integers only)' };

    try {
      switch (op) {
        case '+':
          if (bBI === null) return { error: 'Second number is invalid' };
          return { value: aBI + bBI };
        case '-':
          if (bBI === null) return { error: 'Second number is invalid' };
          return { value: aBI - bBI };
        case '*':
          if (bBI === null) return { error: 'Second number is invalid' };
          return { value: aBI * bBI };
        case '/':
          if (bBI === null) return { error: 'Second number is invalid' };
          if (bBI === 0n) return { error: 'Division by zero' };
          return {
            value: aBI / bBI,
            remainder: aBI % bBI,
            isDivision: true,
          };
        case '%':
          if (bBI === null) return { error: 'Second number is invalid' };
          if (bBI === 0n) return { error: 'Modulo by zero' };
          return { value: aBI % bBI };
        case '^': {
          if (bBI === null) return { error: 'Exponent is invalid' };
          if (bBI < 0n) return { error: 'Negative exponents not supported for BigInt' };
          if (bBI > 1000n) return { error: 'Exponent limited to 1000 to prevent hangs' };
          return { value: aBI ** bBI };
        }
        case 'gcd':
          if (bBI === null) return { error: 'Second number is invalid' };
          return { value: gcdBI(aBI, bBI) };
        case 'lcm':
          if (bBI === null) return { error: 'Second number is invalid' };
          return { value: lcmBI(aBI, bBI) };
        case 'factorial':
          if (aBI < 0n) return { error: 'Factorial not defined for negatives' };
          if (aBI > 10000n) return { error: 'Factorial limited to n ≤ 10000' };
          return { value: factorial(aBI) };
        default:
          return { error: 'Unknown operation' };
      }
    } catch (e) {
      return { error: 'Calculation error: ' + e.message };
    }
  }, [a, b, op]);

  const resultStr = result.value !== undefined ? result.value.toString() : '';
  const digitCount = resultStr.startsWith('-') ? resultStr.length - 1 : resultStr.length;
  const remainderStr = result.remainder !== undefined ? result.remainder.toString() : null;

  const loadExample = (type) => {
    if (type === 'factorial100') {
      setA('100');
      setB('0');
      setOp('factorial');
    } else if (type === 'pow') {
      setA('2');
      setB('100');
      setOp('^');
    } else if (type === 'mul') {
      setA('12345');
      setB('67890');
      setOp('*');
    } else if (type === 'primes') {
      setA('179424673');
      setB('15485863');
      setOp('*');
    }
  };

  const isUnary = op === 'factorial';

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Big Number Calculator</h2>
        <p className="calculator-description">Arbitrary precision integer math using BigInt</p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group" style={{ gridColumn: isUnary ? '1 / -1' : 'auto' }}>
            <label className="input-label">{isUnary ? 'Number n (for n!)' : 'First Number (a)'}</label>
            <div className="input-wrapper">
              <input
                className="calculator-input"
                type="text"
                value={a}
                onChange={(e) => setA(e.target.value)}
                placeholder="12345"
                style={{ fontFamily: 'monospace' }}
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Operation</label>
            <div className="input-wrapper">
              <select className="calculator-input" value={op} onChange={(e) => setOp(e.target.value)}>
                <option value="+">+  Add</option>
                <option value="-">−  Subtract</option>
                <option value="*">×  Multiply</option>
                <option value="/">÷  Divide (quotient + remainder)</option>
                <option value="%">%  Modulo</option>
                <option value="^">^  Power (b ≤ 1000)</option>
                <option value="gcd">gcd  Greatest Common Divisor</option>
                <option value="lcm">lcm  Least Common Multiple</option>
                <option value="factorial">n!  Factorial</option>
              </select>
            </div>
          </div>

          {!isUnary && (
            <div className="input-group">
              <label className="input-label">{op === '^' ? 'Exponent (b)' : 'Second Number (b)'}</label>
              <div className="input-wrapper">
                <input
                  className="calculator-input"
                  type="text"
                  value={b}
                  onChange={(e) => setB(e.target.value)}
                  placeholder="67890"
                  style={{ fontFamily: 'monospace' }}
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
                padding: '20px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>
                    {result.isDivision ? 'Quotient' : 'Result'}
                  </div>
                  <button
                    onClick={() => navigator.clipboard.writeText(resultStr)}
                    style={{
                      padding: '6px 12px',
                      border: '1px solid #e5e7eb',
                      borderRadius: '6px',
                      background: '#f9fafb',
                      cursor: 'pointer',
                      fontSize: '12px',
                      color: '#6b7280',
                      fontWeight: 600
                    }}
                  >Copy</button>
                </div>
                <div style={{
                  fontSize: '16px',
                  fontWeight: 600,
                  color: '#111827',
                  fontFamily: 'monospace',
                  wordBreak: 'break-all',
                  background: '#f9fafb',
                  padding: '14px',
                  borderRadius: '8px',
                  maxHeight: '240px',
                  overflowY: 'auto',
                  lineHeight: 1.5
                }}>
                  {resultStr}
                </div>
              </div>

              {result.isDivision && remainderStr && (
                <div style={{
                  background: '#fff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '12px',
                  padding: '20px',
                  marginTop: '12px'
                }}>
                  <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase', marginBottom: '12px' }}>Remainder</div>
                  <div style={{
                    fontSize: '16px',
                    fontWeight: 600,
                    color: '#111827',
                    fontFamily: 'monospace',
                    wordBreak: 'break-all',
                    background: '#f9fafb',
                    padding: '14px',
                    borderRadius: '8px'
                  }}>
                    {remainderStr}
                  </div>
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px', marginTop: '16px' }}>
                <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '10px', padding: '16px', textAlign: 'center' }}>
                  <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>Digit Count</div>
                  <div style={{ fontSize: '22px', fontWeight: 700, color: '#111827' }}>{digitCount.toLocaleString()}</div>
                </div>
                <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '10px', padding: '16px', textAlign: 'center' }}>
                  <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>Sign</div>
                  <div style={{ fontSize: '22px', fontWeight: 700, color: '#111827' }}>
                    {result.value === 0n ? 'Zero' : result.value < 0n ? 'Negative' : 'Positive'}
                  </div>
                </div>
                <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '10px', padding: '16px', textAlign: 'center' }}>
                  <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>Parity</div>
                  <div style={{ fontSize: '22px', fontWeight: 700, color: '#111827' }}>
                    {result.value % 2n === 0n ? 'Even' : 'Odd'}
                  </div>
                </div>
              </div>

              {digitCount <= 40 && result.value !== undefined && (
                <div style={{
                  background: '#f9fafb',
                  border: '1px solid #e5e7eb',
                  borderRadius: '10px',
                  padding: '14px',
                  marginTop: '12px',
                  textAlign: 'center',
                  fontFamily: 'monospace',
                  fontSize: '14px',
                  color: '#374151'
                }}>
                  With commas: {formatWithCommas(resultStr)}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <div className="quick-examples">
        <p className="examples-title">Quick examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={() => loadExample('factorial100')}>100!</button>
          <button className="example-button" onClick={() => loadExample('pow')}>2^100</button>
          <button className="example-button" onClick={() => loadExample('mul')}>12345 × 67890</button>
          <button className="example-button" onClick={() => loadExample('primes')}>Large Primes ×</button>
        </div>
      </div>
    </div>
  );
};

export default BigNumberCalculator;
