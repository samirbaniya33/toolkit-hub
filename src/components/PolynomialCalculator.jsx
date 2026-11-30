import { useState, useMemo } from 'react';
import './EducationCalculator.css';

/*
 * PolynomialCalculator
 * --------------------
 * Full polynomial operations: add/subtract, multiply, divide, evaluate.
 * Root finding is handled by the separate PolynomialRoots component.
 *
 * Input format accepted:
 *   - Comma-separated coefficients (highest degree first), e.g. "1, -3, 2" => x^2 - 3x + 2
 *   - Human form like "x^2 - 3x + 2" or "2x³ + x - 1"
 */

// ---------- Parsing helpers ----------

// Normalize unicode superscripts to caret notation
const normalizeSuperscripts = (s) => {
  const map = {
    '⁰': '^0', '¹': '^1', '²': '^2', '³': '^3', '⁴': '^4',
    '⁵': '^5', '⁶': '^6', '⁷': '^7', '⁸': '^8', '⁹': '^9'
  };
  return s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, (c) => map[c] || c);
};

// Parse a polynomial string into a coefficient array (highest degree first).
// Returns { coeffs, error }.
const parsePolynomial = (raw) => {
  if (raw == null) return { error: 'Empty input' };
  const trimmed = String(raw).trim();
  if (!trimmed) return { error: 'Empty input' };

  // Case 1: comma-separated list of numbers
  if (trimmed.includes(',')) {
    const parts = trimmed.split(',').map((p) => p.trim());
    const nums = [];
    for (const p of parts) {
      if (p === '') continue;
      const v = Number(p);
      if (!Number.isFinite(v)) {
        return { error: `Invalid coefficient "${p}"` };
      }
      nums.push(v);
    }
    if (nums.length === 0) return { error: 'No coefficients provided' };
    return { coeffs: nums };
  }

  // Case 2: symbolic form like "x^2 - 3x + 2"
  let s = normalizeSuperscripts(trimmed)
    .replace(/\s+/g, '')
    .replace(/\*\*/g, '^')
    .replace(/\*/g, '')
    .replace(/−/g, '-'); // unicode minus

  if (!s) return { error: 'Empty input' };
  // Ensure leading sign so split works nicely
  if (s[0] !== '+' && s[0] !== '-') s = '+' + s;

  // Token regex: sign + optional number + optional x + optional ^exp
  const tokenRegex = /([+\-])([0-9]*\.?[0-9]*)(x)?(?:\^(-?[0-9]+))?/g;
  const terms = {}; // degree -> coeff
  let match;
  let consumed = 0;
  while ((match = tokenRegex.exec(s)) !== null) {
    if (match[0] === '') { tokenRegex.lastIndex++; continue; }
    consumed += match[0].length;
    const sign = match[1] === '-' ? -1 : 1;
    const numStr = match[2];
    const hasX = !!match[3];
    const expStr = match[4];

    let num;
    if (numStr === '' || numStr === '.') {
      // Pure "x" term with no number => coeff 1
      if (hasX) num = 1;
      else continue; // nothing meaningful
    } else {
      num = Number(numStr);
      if (!Number.isFinite(num)) return { error: `Invalid number "${numStr}"` };
    }

    let degree;
    if (hasX) {
      degree = expStr != null ? parseInt(expStr, 10) : 1;
    } else {
      degree = 0;
    }
    if (!Number.isFinite(degree) || degree < 0) {
      return { error: `Invalid exponent ${expStr}` };
    }

    terms[degree] = (terms[degree] || 0) + sign * num;
  }

  if (consumed !== s.length) {
    return { error: 'Could not parse expression' };
  }

  const degrees = Object.keys(terms).map(Number);
  if (degrees.length === 0) return { error: 'No terms found' };
  const maxDeg = Math.max(...degrees);
  const coeffs = [];
  for (let d = maxDeg; d >= 0; d--) {
    coeffs.push(terms[d] || 0);
  }
  return { coeffs };
};

// Strip leading zeros (but keep at least one coefficient)
const trim = (c) => {
  const arr = [...c];
  while (arr.length > 1 && Math.abs(arr[0]) < 1e-12) arr.shift();
  return arr;
};

// Format a single numeric coefficient for display
const fmtNum = (n) => {
  if (Math.abs(n) < 1e-12) return '0';
  if (Number.isInteger(n)) return n.toString();
  // Up to 4 decimals, strip trailing zeros
  return Number(n.toFixed(4)).toString();
};

// Format coefficient array as standard polynomial string
// e.g. [1, -3, 2] => "x² - 3x + 2"
const formatPoly = (coeffs) => {
  if (!coeffs || coeffs.length === 0) return '0';
  const c = trim(coeffs);
  const n = c.length - 1; // degree
  if (n === 0 && Math.abs(c[0]) < 1e-12) return '0';

  const supers = { 0: '', 1: '', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const toSuper = (d) => {
    if (d <= 1) return '';
    if (d < 10) return supers[d];
    // Two digit: compose
    return d.toString().split('').map((ch) => supers[Number(ch)]).join('');
  };

  let out = '';
  for (let i = 0; i < c.length; i++) {
    const coeff = c[i];
    const deg = n - i;
    if (Math.abs(coeff) < 1e-12) continue;

    const isFirst = out === '';
    const sign = coeff < 0 ? '-' : '+';
    const abs = Math.abs(coeff);

    let coeffPart;
    if (deg === 0) {
      coeffPart = fmtNum(abs);
    } else if (Math.abs(abs - 1) < 1e-12) {
      coeffPart = '';
    } else {
      coeffPart = fmtNum(abs);
    }

    const xPart = deg === 0 ? '' : (deg === 1 ? 'x' : `x${toSuper(deg)}`);

    if (isFirst) {
      out = (coeff < 0 ? '-' : '') + coeffPart + xPart;
    } else {
      out += ` ${sign} ${coeffPart}${xPart}`;
    }
  }
  return out === '' ? '0' : out;
};

// ---------- Polynomial arithmetic ----------

const addPoly = (a, b) => {
  const n = Math.max(a.length, b.length);
  const ap = new Array(n - a.length).fill(0).concat(a);
  const bp = new Array(n - b.length).fill(0).concat(b);
  return ap.map((v, i) => v + bp[i]);
};

const subPoly = (a, b) => addPoly(a, b.map((v) => -v));

const mulPoly = (a, b) => {
  if (a.length === 0 || b.length === 0) return [0];
  const result = new Array(a.length + b.length - 1).fill(0);
  for (let i = 0; i < a.length; i++) {
    for (let j = 0; j < b.length; j++) {
      result[i + j] += a[i] * b[j];
    }
  }
  return result;
};

// Polynomial long division. Returns { quotient, remainder, steps }.
const divPoly = (numerator, denominator) => {
  const num = trim(numerator);
  const den = trim(denominator);
  if (den.length === 0 || (den.length === 1 && Math.abs(den[0]) < 1e-12)) {
    return { error: 'Cannot divide by zero polynomial' };
  }
  if (num.length < den.length) {
    return { quotient: [0], remainder: num, steps: ['Numerator degree < denominator degree, quotient = 0'] };
  }

  const steps = [];
  let rem = [...num];
  const quotLen = num.length - den.length + 1;
  const quotient = new Array(quotLen).fill(0);

  for (let i = 0; i < quotLen; i++) {
    const leadR = rem[i];
    if (Math.abs(leadR) < 1e-12) {
      quotient[i] = 0;
      continue;
    }
    const factor = leadR / den[0];
    quotient[i] = factor;
    const curDeg = (num.length - 1) - i;
    const termDeg = curDeg - (den.length - 1);
    const termStr = formatPoly([factor, ...new Array(termDeg).fill(0)]);
    steps.push(`Bring down leading term; divide ${fmtNum(leadR)} by ${fmtNum(den[0])} → ${fmtNum(factor)} (term: ${termStr})`);

    // Subtract factor * den (shifted) from rem
    for (let j = 0; j < den.length; j++) {
      rem[i + j] -= factor * den[j];
    }
    const curRem = rem.slice(i + 1);
    steps.push(`Subtract → remainder so far: ${formatPoly(trim(curRem.length ? curRem : [0]))}`);
  }

  // Remaining entries from index quotLen onwards are remainder
  const remainder = trim(rem.slice(quotLen));
  return { quotient: trim(quotient), remainder, steps };
};

// Evaluate polynomial via Horner's method, also return the step list
const evalPoly = (coeffs, x) => {
  if (!coeffs || coeffs.length === 0) return { value: 0, steps: [] };
  const steps = [];
  let acc = coeffs[0];
  steps.push(`Start: ${fmtNum(acc)}`);
  for (let i = 1; i < coeffs.length; i++) {
    const next = acc * x + coeffs[i];
    steps.push(`${fmtNum(acc)} × ${fmtNum(x)} + ${fmtNum(coeffs[i])} = ${fmtNum(next)}`);
    acc = next;
  }
  return { value: acc, steps };
};

// ---------- Component ----------

const PolynomialCalculator = () => {
  const [mode, setMode] = useState('add'); // add | multiply | divide | evaluate
  const [inputA, setInputA] = useState('1, -3, 2');
  const [inputB, setInputB] = useState('1, -1');
  const [xValue, setXValue] = useState('3');

  const parsedA = useMemo(() => parsePolynomial(inputA), [inputA]);
  const parsedB = useMemo(() => parsePolynomial(inputB), [inputB]);
  const xNum = useMemo(() => {
    const v = Number(xValue);
    return Number.isFinite(v) ? v : null;
  }, [xValue]);

  const result = useMemo(() => {
    if (parsedA.error) return { error: `Polynomial A: ${parsedA.error}` };
    if (mode !== 'evaluate' && parsedB.error) return { error: `Polynomial B: ${parsedB.error}` };

    const A = parsedA.coeffs;
    const B = parsedB.coeffs || [];

    if (mode === 'add') {
      const sum = addPoly(A, B);
      const diff = subPoly(A, B);
      return {
        sum: trim(sum),
        diff: trim(diff),
        steps: [
          `Align both polynomials by degree.`,
          `A = ${formatPoly(A)}`,
          `B = ${formatPoly(B)}`,
          `Add corresponding coefficients for the sum.`,
          `Subtract corresponding coefficients of B from A for the difference.`,
        ],
      };
    }

    if (mode === 'multiply') {
      const steps = [`Multiply each term of A by each term of B, then combine like terms.`];
      // Show partial products for small inputs
      if (A.length <= 5 && B.length <= 5) {
        const degA = A.length - 1;
        const degB = B.length - 1;
        for (let i = 0; i < A.length; i++) {
          if (Math.abs(A[i]) < 1e-12) continue;
          for (let j = 0; j < B.length; j++) {
            if (Math.abs(B[j]) < 1e-12) continue;
            const termA = formatPoly([A[i], ...new Array(degA - i).fill(0)]);
            const termB = formatPoly([B[j], ...new Array(degB - j).fill(0)]);
            const prod = A[i] * B[j];
            const prodDeg = (degA - i) + (degB - j);
            const prodStr = formatPoly([prod, ...new Array(prodDeg).fill(0)]);
            steps.push(`(${termA}) × (${termB}) = ${prodStr}`);
          }
        }
        steps.push(`Combine like terms.`);
      }
      const prod = trim(mulPoly(A, B));
      return { product: prod, steps };
    }

    if (mode === 'divide') {
      const d = divPoly(A, B);
      if (d.error) return { error: d.error };
      return {
        quotient: d.quotient,
        remainder: d.remainder,
        steps: [
          `Use polynomial long division: divide leading term of the current remainder by the leading term of the divisor.`,
          ...d.steps,
          `Final quotient: ${formatPoly(d.quotient)}`,
          `Final remainder: ${formatPoly(d.remainder)}`,
        ],
      };
    }

    if (mode === 'evaluate') {
      if (xNum === null) return { error: 'Invalid x value' };
      const { value, steps } = evalPoly(A, xNum);
      return {
        value,
        steps: [
          `Using Horner's method: P(x) = ((...((a₀·x + a₁)·x + a₂)·x ... ) + aₙ).`,
          ...steps,
          `P(${fmtNum(xNum)}) = ${fmtNum(value)}`,
        ],
      };
    }

    return { error: 'Unknown mode' };
  }, [mode, parsedA, parsedB, xNum]);

  const loadExample = (m, a, b, x) => {
    setMode(m);
    setInputA(a);
    if (b != null) setInputB(b);
    if (x != null) setXValue(x);
  };

  const modes = [
    { key: 'add', label: 'Add / Subtract' },
    { key: 'multiply', label: 'Multiply' },
    { key: 'divide', label: 'Divide' },
    { key: 'evaluate', label: 'Evaluate' },
  ];

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Polynomial Calculator</h2>
        <p className="calculator-description">
          Add, subtract, multiply, divide, and evaluate polynomials with step-by-step working
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          {/* Mode selector */}
          <div style={{
            display: 'inline-flex',
            border: '1px solid #e5e7eb',
            borderRadius: '10px',
            overflow: 'hidden',
            gridColumn: '1 / -1',
            alignSelf: 'flex-start',
            flexWrap: 'wrap'
          }}>
            {modes.map((m) => (
              <button
                key={m.key}
                onClick={() => setMode(m.key)}
                style={{
                  padding: '10px 16px',
                  border: 'none',
                  background: mode === m.key ? '#4b5563' : 'transparent',
                  color: mode === m.key ? '#fff' : '#6b7280',
                  cursor: 'pointer',
                  fontSize: '13px',
                  fontWeight: 600,
                }}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="input-group" style={{ gridColumn: '1 / -1' }}>
            <label className="input-label">
              Polynomial A (coefficients high→low, or "x^2 - 3x + 2")
            </label>
            <div className="input-wrapper">
              <input
                className="calculator-input"
                type="text"
                value={inputA}
                onChange={(e) => setInputA(e.target.value)}
                placeholder="1, -3, 2"
              />
            </div>
            {!parsedA.error && (
              <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>
                Parsed: <span style={{ fontFamily: 'monospace', color: '#111827' }}>{formatPoly(parsedA.coeffs)}</span>
              </div>
            )}
            {parsedA.error && (
              <div style={{ fontSize: '12px', color: '#ef4444', marginTop: '4px' }}>{parsedA.error}</div>
            )}
          </div>

          {mode !== 'evaluate' && (
            <div className="input-group" style={{ gridColumn: '1 / -1' }}>
              <label className="input-label">Polynomial B</label>
              <div className="input-wrapper">
                <input
                  className="calculator-input"
                  type="text"
                  value={inputB}
                  onChange={(e) => setInputB(e.target.value)}
                  placeholder="1, -1"
                />
              </div>
              {!parsedB.error && (
                <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>
                  Parsed: <span style={{ fontFamily: 'monospace', color: '#111827' }}>{formatPoly(parsedB.coeffs)}</span>
                </div>
              )}
              {parsedB.error && (
                <div style={{ fontSize: '12px', color: '#ef4444', marginTop: '4px' }}>{parsedB.error}</div>
              )}
            </div>
          )}

          {mode === 'evaluate' && (
            <div className="input-group">
              <label className="input-label">x value</label>
              <div className="input-wrapper">
                <input
                  className="calculator-input"
                  type="number"
                  value={xValue}
                  onChange={(e) => setXValue(e.target.value)}
                  placeholder="3"
                />
              </div>
            </div>
          )}
        </div>

        <div className="calculator-results">
          {result.error && (
            <div style={{
              background: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#ef4444',
              padding: '16px',
              borderRadius: '12px',
              fontWeight: 600,
            }}>
              {result.error}
            </div>
          )}

          {!result.error && mode === 'add' && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px' }}>
                <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '16px' }}>
                  <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>Sum (A + B)</div>
                  <div style={{ fontSize: '20px', fontWeight: 700, color: '#111827', marginTop: '4px', fontFamily: 'monospace' }}>
                    {formatPoly(result.sum)}
                  </div>
                  <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '6px' }}>
                    Coeffs: [{result.sum.map(fmtNum).join(', ')}]
                  </div>
                </div>
                <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '16px' }}>
                  <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>Difference (A - B)</div>
                  <div style={{ fontSize: '20px', fontWeight: 700, color: '#111827', marginTop: '4px', fontFamily: 'monospace' }}>
                    {formatPoly(result.diff)}
                  </div>
                  <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '6px' }}>
                    Coeffs: [{result.diff.map(fmtNum).join(', ')}]
                  </div>
                </div>
              </div>
            </>
          )}

          {!result.error && mode === 'multiply' && (
            <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '16px' }}>
              <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>Product (A × B)</div>
              <div style={{ fontSize: '20px', fontWeight: 700, color: '#111827', marginTop: '4px', fontFamily: 'monospace' }}>
                {formatPoly(result.product)}
              </div>
              <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '6px' }}>
                Coeffs: [{result.product.map(fmtNum).join(', ')}]
              </div>
            </div>
          )}

          {!result.error && mode === 'divide' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px' }}>
              <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '16px' }}>
                <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>Quotient</div>
                <div style={{ fontSize: '20px', fontWeight: 700, color: '#111827', marginTop: '4px', fontFamily: 'monospace' }}>
                  {formatPoly(result.quotient)}
                </div>
                <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '6px' }}>
                  Coeffs: [{result.quotient.map(fmtNum).join(', ')}]
                </div>
              </div>
              <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '16px' }}>
                <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>Remainder</div>
                <div style={{ fontSize: '20px', fontWeight: 700, color: '#111827', marginTop: '4px', fontFamily: 'monospace' }}>
                  {formatPoly(result.remainder)}
                </div>
                <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '6px' }}>
                  Coeffs: [{result.remainder.map(fmtNum).join(', ')}]
                </div>
              </div>
            </div>
          )}

          {!result.error && mode === 'evaluate' && (
            <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '20px', textAlign: 'center' }}>
              <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>
                P({fmtNum(xNum)}) where P(x) = {formatPoly(parsedA.coeffs)}
              </div>
              <div style={{ fontSize: '32px', fontWeight: 700, color: '#111827', marginTop: '6px' }}>
                {fmtNum(result.value)}
              </div>
            </div>
          )}

          {/* Steps section */}
          {!result.error && result.steps && result.steps.length > 0 && (
            <div style={{
              background: '#f9fafb',
              border: '1px solid #e5e7eb',
              borderRadius: '12px',
              padding: '16px',
              marginTop: '16px',
            }}>
              <div style={{ fontSize: '13px', color: '#6b7280', fontWeight: 700, textTransform: 'uppercase', marginBottom: '10px' }}>
                Steps
              </div>
              <ol style={{ margin: 0, paddingLeft: '20px', fontSize: '13px', lineHeight: '1.7', color: '#374151', fontFamily: 'monospace' }}>
                {result.steps.map((s, i) => (
                  <li key={i} style={{ marginBottom: '4px' }}>{s}</li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </div>

      <div className="quick-examples">
        <p className="examples-title">Quick examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={() => loadExample('multiply', '1, 1', '1, -1')}>
            (x+1)(x-1)
          </button>
          <button className="example-button" onClick={() => loadExample('multiply', '1, 0, 1', '1, -2')}>
            (x²+1) × (x-2)
          </button>
          <button className="example-button" onClick={() => loadExample('divide', '1, 0, 0, 0', '1, -1')}>
            x³ ÷ (x-1)
          </button>
          <button className="example-button" onClick={() => loadExample('evaluate', '1, 2, 1', null, '3')}>
            Evaluate x²+2x+1 at x=3
          </button>
          <button className="example-button" onClick={() => loadExample('add', '1, -3, 2', '2, 1, -4')}>
            Add two quadratics
          </button>
          <button className="example-button" onClick={() => loadExample('divide', '1, -3, 2, 5', '1, -1')}>
            (x³-3x²+2x+5) ÷ (x-1)
          </button>
        </div>
      </div>
    </div>
  );
};

export default PolynomialCalculator;
