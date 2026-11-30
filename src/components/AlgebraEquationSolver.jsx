import { useEffect, useState } from 'react';
import './EducationCalculator.css';

const AlgebraEquationSolver = () => {
  const [type, setType] = useState('linear');
  const [a, setA] = useState('1');
  const [b, setB] = useState('0');
  const [c, setC] = useState('0');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const A = parseFloat(a);
    const B = parseFloat(b);
    const C = parseFloat(c);
    if ([A, B].some((v) => isNaN(v))) {
      setResult(null);
      return;
    }
    if (type === 'linear') {
      if (A === 0) {
        setResult({ error: 'Coefficient a cannot be 0.' });
        return;
      }
      const x = -B / A;
      setResult({ x });
    } else {
      if (isNaN(C)) {
        setResult(null);
        return;
      }
      if (A === 0) {
        setResult({ error: 'Coefficient a cannot be 0.' });
        return;
      }
      const disc = B * B - 4 * A * C;
      if (disc < 0) {
        setResult({ roots: 'Complex roots' });
      } else {
        const r1 = (-B + Math.sqrt(disc)) / (2 * A);
        const r2 = (-B - Math.sqrt(disc)) / (2 * A);
        setResult({ r1, r2, disc });
      }
    }
  }, [type, a, b, c]);

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Algebra Equation Solver</h2>
        <p className="calculator-description">Solve linear or quadratic equations</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Type</label>
            <div className="input-wrapper">
              <select className="calculator-input" value={type} onChange={(e) => setType(e.target.value)}>
                <option value="linear">Linear (ax + b = 0)</option>
                <option value="quadratic">Quadratic (ax² + bx + c = 0)</option>
              </select>
            </div>
          </div>
          <div className="edu-row">
            <div className="input-group">
              <label className="input-label">a</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={a} onChange={(e) => setA(e.target.value)} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">b</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={b} onChange={(e) => setB(e.target.value)} />
              </div>
            </div>
            {type === 'quadratic' && (
              <div className="input-group">
                <label className="input-label">c</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={c} onChange={(e) => setC(e.target.value)} />
                </div>
              </div>
            )}
          </div>
        </div>
        {result && (
          <div className="calculator-results">
            {result.error ? (
              <div className="result-card">{result.error}</div>
            ) : type === 'linear' ? (
              <div className="result-card primary">
                <div className="result-label">x</div>
                <div className="result-value primary-value">{result.x.toFixed(4)}</div>
              </div>
            ) : (
              <div className="edu-grid">
                <div className="result-card primary">
                  <div className="result-label">Root 1</div>
                  <div className="result-value primary-value">{result.r1?.toFixed(4) ?? result.roots}</div>
                </div>
                <div className="result-card">
                  <div className="result-label">Root 2</div>
                  <div className="result-value">{result.r2?.toFixed(4) ?? result.roots}</div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AlgebraEquationSolver;
