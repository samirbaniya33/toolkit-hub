import { useState, useMemo } from 'react';
import './EducationCalculator.css';

// Decimal -> continued fraction coefficients + convergents
const decimalToCF = (value, maxTerms = 15) => {
  const terms = [];
  const convergents = [];
  let x = Number(value);
  if (!Number.isFinite(x)) return { terms, convergents, error: 'Invalid number' };

  let hPrev2 = 0n, hPrev1 = 1n;
  let kPrev2 = 1n, kPrev1 = 0n;

  for (let i = 0; i < maxTerms; i++) {
    const a = Math.floor(x);
    if (!Number.isFinite(a)) break;
    const aBI = BigInt(a);
    terms.push(a);

    const hCur = aBI * hPrev1 + hPrev2;
    const kCur = aBI * kPrev1 + kPrev2;
    const approx = Number(hCur) / Number(kCur);
    convergents.push({
      a,
      p: hCur.toString(),
      q: kCur.toString(),
      decimal: approx,
      error: Math.abs(approx - Number(value)),
    });
    hPrev2 = hPrev1;
    hPrev1 = hCur;
    kPrev2 = kPrev1;
    kPrev1 = kCur;

    const frac = x - a;
    if (frac < 1e-14) break;
    x = 1 / frac;
  }

  return { terms, convergents };
};

// Evaluate [a0; a1, a2, ...] -> p/q exactly via BigInt, decimal as number
const cfToDecimal = (terms) => {
  if (!terms.length) return { error: 'Empty' };
  let p = BigInt(terms[terms.length - 1]);
  let q = 1n;
  for (let i = terms.length - 2; i >= 0; i--) {
    const a = BigInt(terms[i]);
    const newP = a * p + q;
    const newQ = p;
    p = newP;
    q = newQ;
  }
  // Reduce
  const gcd = (a, b) => (b === 0n ? a : gcd(b, a % b));
  const g = gcd(p < 0n ? -p : p, q < 0n ? -q : q);
  if (g > 0n) { p = p / g; q = q / g; }
  const decimal = Number(p) / Number(q);
  return { p: p.toString(), q: q.toString(), decimal };
};

// Periodic continued fraction of sqrt(N) using standard integer algorithm
const sqrtCF = (N) => {
  const n = Math.floor(N);
  if (n < 0) return { error: 'N must be non-negative' };
  const a0 = Math.floor(Math.sqrt(n));
  if (a0 * a0 === n) {
    return { terms: [a0], periodStart: 1, periodLength: 0, perfectSquare: true };
  }
  const terms = [a0];
  let m = 0;
  let d = 1;
  let a = a0;
  const seen = new Map();
  while (true) {
    m = d * a - m;
    d = Math.floor((n - m * m) / d);
    if (d === 0) break;
    a = Math.floor((a0 + m) / d);
    const key = `${m},${d},${a}`;
    if (seen.has(key)) {
      const start = seen.get(key);
      return { terms, periodStart: start, periodLength: terms.length - start };
    }
    seen.set(key, terms.length);
    terms.push(a);
    if (terms.length > 200) break;
  }
  return { terms, periodStart: 1, periodLength: terms.length - 1 };
};

const parseCFInput = (str) => {
  // Accept "[3; 7, 15, 1, 292]" or "3;7,15,1,292" or "3 7 15 1 292"
  const cleaned = String(str).replace(/[\[\]]/g, '').trim();
  if (!cleaned) return null;
  const parts = cleaned.split(/[;,\s]+/).filter(Boolean);
  const nums = parts.map((p) => Number(p));
  if (nums.some((n) => !Number.isFinite(n) || !Number.isInteger(n))) return null;
  return nums;
};

const ContinuedFractionConverter = () => {
  const [mode, setMode] = useState('decimal'); // decimal | cf | sqrt
  const [decimalInput, setDecimalInput] = useState('3.14159265358979');
  const [cfInput, setCfInput] = useState('[3; 7, 15, 1, 292]');
  const [sqrtInput, setSqrtInput] = useState('2');
  const [maxTerms, setMaxTerms] = useState(10);

  const result = useMemo(() => {
    if (mode === 'decimal') {
      const v = Number(decimalInput);
      if (!Number.isFinite(v)) return { error: 'Enter a valid decimal' };
      const { terms, convergents, error } = decimalToCF(v, Math.max(1, Math.min(25, Number(maxTerms) || 10)));
      if (error) return { error };
      return { mode: 'decimal', terms, convergents, value: v };
    }
    if (mode === 'cf') {
      const terms = parseCFInput(cfInput);
      if (!terms || terms.length === 0) return { error: 'Enter integers like [3; 7, 15, 1, 292]' };
      const r = cfToDecimal(terms);
      if (r.error) return { error: r.error };
      return { mode: 'cf', terms, ...r };
    }
    if (mode === 'sqrt') {
      const n = Number(sqrtInput);
      if (!Number.isFinite(n) || n < 0 || !Number.isInteger(n)) return { error: 'Enter a non-negative integer' };
      const r = sqrtCF(n);
      if (r.error) return { error: r.error };
      return { mode: 'sqrt', n, ...r };
    }
    return null;
  }, [mode, decimalInput, cfInput, sqrtInput, maxTerms]);

  const formatBracketCF = (terms, periodStart, periodLength) => {
    if (!terms.length) return '';
    const head = terms.slice(0, periodStart).join('; ').replace(/; /, '; ').replace(/^(\d+); /, '$1; ');
    if (periodLength > 0) {
      const fixed = terms[0] + (terms.length > 1 ? '; ' + terms.slice(1, periodStart).join(', ') : '');
      const period = terms.slice(periodStart, periodStart + periodLength).join(', ');
      return `[${fixed}${periodStart > 1 ? ', ' : ''}${period ? '(' + period + ')' : ''}]`;
    }
    // No period
    return '[' + terms[0] + (terms.length > 1 ? '; ' + terms.slice(1).join(', ') : '') + ']';
  };

  const loadExample = (ex) => {
    if (ex.mode === 'decimal') {
      setMode('decimal');
      setDecimalInput(ex.value);
      if (ex.maxTerms) setMaxTerms(ex.maxTerms);
    } else if (ex.mode === 'cf') {
      setMode('cf');
      setCfInput(ex.value);
    } else if (ex.mode === 'sqrt') {
      setMode('sqrt');
      setSqrtInput(ex.value);
    }
  };

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Continued Fraction Converter</h2>
        <p className="calculator-description">
          Convert between decimals and continued fractions [a0; a1, a2, ...], or find the periodic continued fraction expansion of √N. Works beautifully with π, e, √2, and the golden ratio.
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Mode</label>
            <div className="input-wrapper">
              <select className="calculator-input" value={mode} onChange={(e) => setMode(e.target.value)}>
                <option value="decimal">Decimal &rarr; Continued Fraction</option>
                <option value="cf">Continued Fraction &rarr; Decimal</option>
                <option value="sqrt">Square Root &rarr; Continued Fraction</option>
              </select>
            </div>
          </div>

          {mode === 'decimal' && (
            <>
              <div className="input-group">
                <label className="input-label">Decimal value</label>
                <div className="input-wrapper">
                  <input
                    className="calculator-input"
                    type="text"
                    value={decimalInput}
                    onChange={(e) => setDecimalInput(e.target.value)}
                  />
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Max terms (1-25)</label>
                <div className="input-wrapper">
                  <input
                    className="calculator-input"
                    type="number"
                    min="1"
                    max="25"
                    value={maxTerms}
                    onChange={(e) => setMaxTerms(e.target.value)}
                  />
                </div>
              </div>
            </>
          )}

          {mode === 'cf' && (
            <div className="input-group">
              <label className="input-label">Continued fraction</label>
              <div className="input-wrapper">
                <input
                  className="calculator-input"
                  type="text"
                  value={cfInput}
                  onChange={(e) => setCfInput(e.target.value)}
                  placeholder="[3; 7, 15, 1, 292]"
                />
              </div>
            </div>
          )}

          {mode === 'sqrt' && (
            <div className="input-group">
              <label className="input-label">Integer N (for √N)</label>
              <div className="input-wrapper">
                <input
                  className="calculator-input"
                  type="number"
                  min="0"
                  value={sqrtInput}
                  onChange={(e) => setSqrtInput(e.target.value)}
                />
              </div>
            </div>
          )}
        </div>

        {result && (
          <div className="calculator-results">
            {result.error && <div style={{ color: '#b91c1c' }}>{result.error}</div>}

            {!result.error && result.mode === 'decimal' && (
              <>
                <h3>Continued Fraction</h3>
                <div style={{ fontFamily: 'monospace', fontSize: '1.1rem', marginBottom: '8px' }}>
                  {result.value} = [{result.terms[0]}
                  {result.terms.length > 1 ? '; ' + result.terms.slice(1).join(', ') : ''}
                  {result.terms.length >= (Number(maxTerms) || 10) ? ', ...' : ''}]
                </div>
                <h3>Convergents</h3>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                  <thead>
                    <tr style={{ background: '#f3f4f6' }}>
                      <th style={{ padding: '6px', border: '1px solid #d1d5db', textAlign: 'left' }}>#</th>
                      <th style={{ padding: '6px', border: '1px solid #d1d5db', textAlign: 'left' }}>a_i</th>
                      <th style={{ padding: '6px', border: '1px solid #d1d5db', textAlign: 'left' }}>p/q</th>
                      <th style={{ padding: '6px', border: '1px solid #d1d5db', textAlign: 'left' }}>decimal</th>
                      <th style={{ padding: '6px', border: '1px solid #d1d5db', textAlign: 'left' }}>error</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.convergents.map((c, i) => (
                      <tr key={i}>
                        <td style={{ padding: '6px', border: '1px solid #e5e7eb' }}>{i}</td>
                        <td style={{ padding: '6px', border: '1px solid #e5e7eb' }}>{c.a}</td>
                        <td style={{ padding: '6px', border: '1px solid #e5e7eb', fontFamily: 'monospace' }}>{c.p}/{c.q}</td>
                        <td style={{ padding: '6px', border: '1px solid #e5e7eb', fontFamily: 'monospace' }}>{c.decimal.toFixed(12)}</td>
                        <td style={{ padding: '6px', border: '1px solid #e5e7eb', fontFamily: 'monospace' }}>{c.error.toExponential(3)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}

            {!result.error && result.mode === 'cf' && (
              <>
                <h3>Decimal Value</h3>
                <div style={{ fontFamily: 'monospace', fontSize: '1.1rem' }}>
                  [{result.terms[0]}{result.terms.length > 1 ? '; ' + result.terms.slice(1).join(', ') : ''}] = {result.p}/{result.q}
                </div>
                <div style={{ fontFamily: 'monospace', fontSize: '1.1rem', marginTop: '6px' }}>
                  &asymp; {result.decimal}
                </div>
              </>
            )}

            {!result.error && result.mode === 'sqrt' && (
              <>
                <h3>√{result.n} Continued Fraction</h3>
                {result.perfectSquare ? (
                  <div style={{ fontFamily: 'monospace', fontSize: '1.1rem' }}>
                    √{result.n} = {result.terms[0]} (perfect square)
                  </div>
                ) : (
                  <>
                    <div style={{ fontFamily: 'monospace', fontSize: '1.1rem', marginBottom: '8px' }}>
                      √{result.n} = [{result.terms[0]}
                      {result.periodStart > 1 && '; ' + result.terms.slice(1, result.periodStart).join(', ')}
                      {result.periodLength > 0 && (result.periodStart > 1 ? ', ' : '; ')}
                      {result.periodLength > 0 && (
                        <span style={{ background: '#fde68a', padding: '0 4px', borderRadius: '3px' }}>
                          ({result.terms.slice(result.periodStart, result.periodStart + result.periodLength).join(', ')})
                        </span>
                      )}
                      ]
                    </div>
                    <div style={{ fontSize: '0.9rem', color: '#6b7280' }}>
                      Period length: {result.periodLength}
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        )}
      </div>

      <div className="quick-examples">
        <h4>Quick Examples</h4>
        <div className="examples-grid">
          <button className="example-btn" onClick={() => loadExample({ mode: 'decimal', value: '3.14159265358979', maxTerms: 10 })}>π (decimal)</button>
          <button className="example-btn" onClick={() => loadExample({ mode: 'decimal', value: '2.718281828459045', maxTerms: 12 })}>e (decimal)</button>
          <button className="example-btn" onClick={() => loadExample({ mode: 'decimal', value: '1.6180339887498949', maxTerms: 15 })}>φ golden ratio</button>
          <button className="example-btn" onClick={() => loadExample({ mode: 'sqrt', value: '2' })}>√2</button>
          <button className="example-btn" onClick={() => loadExample({ mode: 'sqrt', value: '23' })}>√23</button>
          <button className="example-btn" onClick={() => loadExample({ mode: 'cf', value: '[3; 7, 15, 1, 292]' })}>[3; 7, 15, 1, 292] &rarr; π</button>
        </div>
      </div>
    </div>
  );
};

export default ContinuedFractionConverter;
