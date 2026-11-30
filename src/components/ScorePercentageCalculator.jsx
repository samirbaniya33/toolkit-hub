import { useEffect, useState } from 'react';
import './EducationCalculator.css';

const ScorePercentageCalculator = () => {
  const [scored, setScored] = useState('420');
  const [total, setTotal] = useState('500');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const s = parseFloat(scored);
    const t = parseFloat(total);
    if (isNaN(s) || isNaN(t) || t <= 0) {
      setResult(null);
      return;
    }
    const pct = (s / t) * 100;
    setResult({ pct });
  }, [scored, total]);

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Score / Marks Percentage Calculator</h2>
        <p className="calculator-description">Calculate percentage from marks</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="edu-row">
            <div className="input-group">
              <label className="input-label">Marks Scored</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={scored} onChange={(e) => setScored(e.target.value)} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Total Marks</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={total} onChange={(e) => setTotal(e.target.value)} />
              </div>
            </div>
          </div>
        </div>
        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Percentage</div>
              <div className="result-value primary-value">{result.pct.toFixed(2)}%</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ScorePercentageCalculator;
