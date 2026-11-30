import { useEffect, useState } from 'react';
import './EducationCalculator.css';

const DeterminantCalculator = () => {
  const [size, setSize] = useState(2);
  const [values, setValues] = useState(Array(9).fill('0'));
  const [det, setDet] = useState(null);

  useEffect(() => {
    const n = size;
    const m = values.slice(0, n * n).map((v) => parseFloat(v) || 0);
    let d = 0;
    if (n === 2) {
      d = m[0] * m[3] - m[1] * m[2];
    } else {
      d =
        m[0] * (m[4] * m[8] - m[5] * m[7]) -
        m[1] * (m[3] * m[8] - m[5] * m[6]) +
        m[2] * (m[3] * m[7] - m[4] * m[6]);
    }
    setDet(d);
  }, [values, size]);

  const update = (index, value) => {
    setValues((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
  };

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Determinant Calculator</h2>
        <p className="calculator-description">Calculate determinant of 2×2 or 3×3 matrix</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Size</label>
            <div className="input-wrapper">
              <select className="calculator-input" value={size} onChange={(e) => setSize(Number(e.target.value))}>
                <option value={2}>2 × 2</option>
                <option value={3}>3 × 3</option>
              </select>
            </div>
          </div>
          <div className={`edu-matrix ${size === 2 ? 'two' : ''}`}>
            {Array.from({ length: size * size }).map((_, idx) => (
              <input
                key={idx}
                className="calculator-input"
                type="number"
                value={values[idx]}
                onChange={(e) => update(idx, e.target.value)}
              />
            ))}
          </div>
        </div>
        {det !== null && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Determinant</div>
              <div className="result-value primary-value">{det.toFixed(4)}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DeterminantCalculator;
