import { useState, useMemo } from 'react';
import './EducationCalculator.css';

const absBI = (n) => (n < 0n ? -n : n);

const gcdBI = (a, b) => {
  a = absBI(a);
  b = absBI(b);
  while (b !== 0n) {
    [a, b] = [b, a % b];
  }
  return a;
};

// Extended Euclidean: returns [g, x, y] with a*x + b*y = g
const extGcd = (a, b) => {
  if (b === 0n) return [a, 1n, 0n];
  const [g, x1, y1] = extGcd(b, a % b);
  return [g, y1, x1 - (a / b) * y1];
};

const modInv = (a, m) => {
  const [g, x] = extGcd(((a % m) + m) % m, m);
  if (g !== 1n) return null;
  return ((x % m) + m) % m;
};

const parseBI = (s) => {
  const str = String(s).trim();
  if (!/^-?\d+$/.test(str)) return null;
  try {
    return BigInt(str);
  } catch {
    return null;
  }
};

const solveCRT = (pairs) => {
  const steps = [];
  let x = 0n;
  let N = 1n;

  // Validate inputs and pairwise coprimality
  const parsed = [];
  for (let i = 0; i < pairs.length; i++) {
    const a = parseBI(pairs[i].a);
    const n = parseBI(pairs[i].n);
    if (a === null || n === null) {
      return { error: `Row ${i + 1}: enter valid integers` };
    }
    if (n <= 0n) return { error: `Row ${i + 1}: modulus must be positive` };
    parsed.push({ a: ((a % n) + n) % n, n });
  }

  for (let i = 0; i < parsed.length; i++) {
    for (let j = i + 1; j < parsed.length; j++) {
      const g = gcdBI(parsed[i].n, parsed[j].n);
      if (g !== 1n) {
        return {
          error: `Moduli not pairwise coprime: gcd(${parsed[i].n}, ${parsed[j].n}) = ${g}. CRT requires coprime moduli.`,
        };
      }
    }
  }

  // Iterative CRT
  x = parsed[0].a;
  N = parsed[0].n;
  steps.push({
    text: `Start: x ≡ ${parsed[0].a} (mod ${parsed[0].n})`,
    x: x.toString(),
    N: N.toString(),
  });

  for (let i = 1; i < parsed.length; i++) {
    const { a, n } = parsed[i];
    // Solve: x + N*k ≡ a (mod n)  =>  N*k ≡ (a - x) (mod n)
    const inv = modInv(N, n);
    if (inv === null) {
      return { error: `Unable to invert ${N} mod ${n}` };
    }
    const diff = ((a - x) % n + n) % n;
    const k = (diff * inv) % n;
    const newX = x + N * k;
    const newN = N * n;
    steps.push({
      text: `Add x ≡ ${a} (mod ${n}): N_prev = ${N}, need k with ${N}·k ≡ ${diff} (mod ${n}); inv(${N}, ${n}) = ${inv}; k = ${k}; new x = ${x} + ${N}·${k} = ${newX}; new N = ${newN}`,
      x: newX.toString(),
      N: newN.toString(),
    });
    x = newX % newN;
    N = newN;
  }

  return { x: x.toString(), N: N.toString(), steps };
};

const ChineseRemainderTheoremSolver = () => {
  const [pairs, setPairs] = useState([
    { a: '2', n: '3' },
    { a: '3', n: '5' },
    { a: '2', n: '7' },
  ]);

  const updatePair = (i, field, value) => {
    setPairs((prev) => prev.map((p, idx) => (idx === i ? { ...p, [field]: value } : p)));
  };

  const addPair = () => {
    if (pairs.length >= 5) return;
    setPairs((prev) => [...prev, { a: '0', n: '1' }]);
  };

  const removePair = (i) => {
    if (pairs.length <= 2) return;
    setPairs((prev) => prev.filter((_, idx) => idx !== i));
  };

  const result = useMemo(() => solveCRT(pairs), [pairs]);

  const loadExample = (ex) => {
    setPairs(ex);
  };

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Chinese Remainder Theorem Solver</h2>
        <p className="calculator-description">
          Solve systems of simultaneous congruences x ≡ a_i (mod n_i) using the Chinese Remainder Theorem. Supports 2-5 congruences with pairwise coprime moduli.
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          {pairs.map((p, i) => (
            <div
              key={i}
              style={{
                display: 'flex',
                gap: '8px',
                alignItems: 'flex-end',
                marginBottom: '6px',
                flexWrap: 'wrap',
              }}
            >
              <div className="input-group" style={{ flex: 1, minWidth: '120px' }}>
                <label className="input-label">a<sub>{i + 1}</sub> (residue)</label>
                <div className="input-wrapper">
                  <input
                    className="calculator-input"
                    type="number"
                    value={p.a}
                    onChange={(e) => updatePair(i, 'a', e.target.value)}
                  />
                </div>
              </div>
              <div className="input-group" style={{ flex: 1, minWidth: '120px' }}>
                <label className="input-label">n<sub>{i + 1}</sub> (modulus)</label>
                <div className="input-wrapper">
                  <input
                    className="calculator-input"
                    type="number"
                    min="1"
                    value={p.n}
                    onChange={(e) => updatePair(i, 'n', e.target.value)}
                  />
                </div>
              </div>
              <button
                className="example-btn"
                onClick={() => removePair(i)}
                disabled={pairs.length <= 2}
                style={{ height: '38px' }}
              >
                Remove
              </button>
            </div>
          ))}
          <div>
            <button className="example-btn" onClick={addPair} disabled={pairs.length >= 5}>
              + Add congruence
            </button>
          </div>
        </div>

        {result && (
          <div className="calculator-results">
            {result.error ? (
              <div style={{ color: '#b91c1c' }}>{result.error}</div>
            ) : (
              <>
                <h3>Solution</h3>
                <div style={{ fontFamily: 'monospace', fontSize: '1.05rem', marginBottom: '6px' }}>
                  Smallest positive x = <strong>{result.x}</strong>
                </div>
                <div style={{ fontFamily: 'monospace', fontSize: '1.05rem', marginBottom: '6px' }}>
                  Modulus N = {result.N}
                </div>
                <div style={{ fontFamily: 'monospace', fontSize: '1.05rem', marginBottom: '12px' }}>
                  General solution: x = {result.x} + {result.N}·k, for k ∈ ℤ
                </div>

                <h3>Step-by-step</h3>
                <ol style={{ fontSize: '0.9rem', paddingLeft: '20px' }}>
                  {result.steps.map((s, i) => (
                    <li key={i} style={{ marginBottom: '6px', fontFamily: 'monospace' }}>
                      {s.text}
                    </li>
                  ))}
                </ol>
              </>
            )}
          </div>
        )}
      </div>

      <div className="quick-examples">
        <h4>Quick Examples</h4>
        <div className="examples-grid">
          <button
            className="example-btn"
            onClick={() => loadExample([{ a: '2', n: '3' }, { a: '3', n: '5' }, { a: '2', n: '7' }])}
          >
            Classic: 2,3,5,7 &rarr; x=23
          </button>
          <button
            className="example-btn"
            onClick={() => loadExample([{ a: '1', n: '2' }, { a: '2', n: '3' }, { a: '3', n: '5' }])}
          >
            x ≡ 1,2,3 (mod 2,3,5)
          </button>
          <button
            className="example-btn"
            onClick={() => loadExample([{ a: '0', n: '7' }, { a: '3', n: '11' }, { a: '5', n: '13' }])}
          >
            3 congruences (7,11,13)
          </button>
          <button
            className="example-btn"
            onClick={() => loadExample([{ a: '1', n: '5' }, { a: '2', n: '7' }])}
          >
            Two: 5, 7
          </button>
          <button
            className="example-btn"
            onClick={() => loadExample([{ a: '4', n: '9' }, { a: '7', n: '11' }, { a: '2', n: '13' }, { a: '5', n: '17' }])}
          >
            4 congruences
          </button>
          <button
            className="example-btn"
            onClick={() => loadExample([{ a: '2', n: '3' }, { a: '3', n: '5' }, { a: '2', n: '7' }, { a: '1', n: '11' }, { a: '6', n: '13' }])}
          >
            5 congruences
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChineseRemainderTheoremSolver;
