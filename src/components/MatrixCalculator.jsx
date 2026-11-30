import { useEffect, useState } from 'react';
import './EducationCalculator.css';

const MatrixCalculator = () => {
  const [size, setSize] = useState(2);
  const [operation, setOperation] = useState('add');
  const [a, setA] = useState(Array(9).fill('0'));
  const [b, setB] = useState(Array(9).fill('0'));
  const [result, setResult] = useState(null);

  useEffect(() => {
    const n = size;
    const matA = a.slice(0, n * n).map((v) => parseFloat(v) || 0);
    const matB = b.slice(0, n * n).map((v) => parseFloat(v) || 0);
    const out = Array(n * n).fill(0);

    if (operation === 'add' || operation === 'sub') {
      for (let i = 0; i < n * n; i += 1) {
        out[i] = operation === 'add' ? matA[i] + matB[i] : matA[i] - matB[i];
      }
    } else {
      for (let r = 0; r < n; r += 1) {
        for (let c = 0; c < n; c += 1) {
          let sum = 0;
          for (let k = 0; k < n; k += 1) {
            sum += matA[r * n + k] * matB[k * n + c];
          }
          out[r * n + c] = sum;
        }
      }
    }
    setResult(out);
  }, [a, b, size, operation]);

  const update = (setter, index, value) => {
    setter((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
  };

  const renderMatrix = (values, setter) => {
    const n = size;
    return (
      <div className={`edu-matrix ${n === 2 ? 'two' : ''}`}>
        {Array.from({ length: n * n }).map((_, idx) => (
          <input
            key={idx}
            className="calculator-input"
            type="number"
            value={values[idx]}
            onChange={(e) => update(setter, idx, e.target.value)}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Matrix Calculator</h2>
        <p className="calculator-description">Add, subtract, or multiply matrices</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="edu-row">
            <div className="input-group">
              <label className="input-label">Size</label>
              <div className="input-wrapper">
                <select className="calculator-input" value={size} onChange={(e) => setSize(Number(e.target.value))}>
                  <option value={2}>2 × 2</option>
                  <option value={3}>3 × 3</option>
                </select>
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Operation</label>
              <div className="input-wrapper">
                <select className="calculator-input" value={operation} onChange={(e) => setOperation(e.target.value)}>
                  <option value="add">A + B</option>
                  <option value="sub">A − B</option>
                  <option value="mul">A × B</option>
                </select>
              </div>
            </div>
          </div>
          <div className="edu-grid">
            <div className="input-group">
              <label className="input-label">Matrix A</label>
              {renderMatrix(a, setA)}
            </div>
            <div className="input-group">
              <label className="input-label">Matrix B</label>
              {renderMatrix(b, setB)}
            </div>
          </div>
        </div>
        {result && (
          <div className="calculator-results">
            <div className="result-card">
              <div className="result-label">Result</div>
              <div className={`edu-matrix ${size === 2 ? 'two' : ''}`}>
                {result.slice(0, size * size).map((v, idx) => (
                  <div key={idx} className="result-value">{Number(v).toFixed(2)}</div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MatrixCalculator;
