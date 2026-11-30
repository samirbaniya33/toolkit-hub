import { useEffect, useState } from 'react';
import './RuleOf72Calculator.css';

const RuleOf72Calculator = () => {
  const [rate, setRate] = useState('8');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const r = parseFloat(rate);
    if (!isNaN(r) && r > 0) {
      const years = 72 / r;
      const months = years * 12;
      setResult({ rate: r, years, months });
    } else {
      setResult(null);
    }
  }, [rate]);

  return (
    <div className="rule-72-calculator">
      <div className="calculator-header">
        <h2>Rule of 72 Calculator</h2>
        <p className="calculator-description">
          Estimate how long it takes to double your money
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Annual Rate of Return</label>
            <div className="input-wrapper">
              <input
                type="number"
                value={rate}
                onChange={(e) => setRate(e.target.value)}
                className="calculator-input"
                min="0"
                step="0.1"
              />
              <span className="input-suffix">%</span>
            </div>
          </div>
        </div>

        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Years to Double</div>
              <div className="result-value primary-value">
                {result.years.toFixed(2)} Years
              </div>
            </div>
            <div className="result-grid">
              <div className="result-card">
                <div className="result-label">Months to Double</div>
                <div className="result-value">{result.months.toFixed(0)} Months</div>
              </div>
              <div className="result-card">
                <div className="result-label">Assumed Rule</div>
                <div className="result-value">72 ÷ Rate</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RuleOf72Calculator;
