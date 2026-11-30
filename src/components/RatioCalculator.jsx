import { useEffect, useState } from 'react';
import './EducationCalculator.css';

const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));

const RatioCalculator = () => {
  const [a, setA] = useState('8');
  const [b, setB] = useState('12');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const x = parseFloat(a);
    const y = parseFloat(b);
    if (isNaN(x) || isNaN(y) || x <= 0 || y <= 0) {
      setResult(null);
      return;
    }
    const g = gcd(Math.round(x), Math.round(y));
    setResult({ simplified: `${x / g}:${y / g}` });
  }, [a, b]);

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Ratio Calculator</h2>
        <p className="calculator-description">Simplify ratios</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="edu-row">
            <div className="input-group">
              <label className="input-label">A</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={a} onChange={(e) => setA(e.target.value)} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">B</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={b} onChange={(e) => setB(e.target.value)} />
              </div>
            </div>
          </div>
        </div>
        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Simplified Ratio</div>
              <div className="result-value primary-value">{result.simplified}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RatioCalculator;
