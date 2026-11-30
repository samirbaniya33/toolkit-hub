import { useEffect, useState } from 'react';
import './EducationCalculator.css';

const AverageCalculator = () => {
  const [values, setValues] = useState('10, 20, 30');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const nums = values
      .split(',')
      .map((v) => parseFloat(v.trim()))
      .filter((v) => !isNaN(v));
    if (nums.length === 0) {
      setResult(null);
      return;
    }
    const sum = nums.reduce((a, b) => a + b, 0);
    const avg = sum / nums.length;
    setResult({ sum, avg, count: nums.length });
  }, [values]);

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Average Calculator</h2>
        <p className="calculator-description">Calculate mean of a list of numbers</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Values (comma separated)</label>
            <div className="input-wrapper">
              <input
                className="calculator-input"
                value={values}
                onChange={(e) => setValues(e.target.value)}
                placeholder="e.g. 10, 20, 30"
              />
            </div>
          </div>
        </div>
        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Average</div>
              <div className="result-value primary-value">{result.avg.toFixed(2)}</div>
            </div>
            <div className="edu-grid">
              <div className="result-card">
                <div className="result-label">Sum</div>
                <div className="result-value">{result.sum.toFixed(2)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Count</div>
                <div className="result-value">{result.count}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AverageCalculator;
