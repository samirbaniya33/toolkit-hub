import { useEffect, useState } from 'react';
import './EducationCalculator.css';

const PricingCalculator = () => {
  const [cost, setCost] = useState('500');
  const [targetMargin, setTargetMargin] = useState('30');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const c = parseFloat(cost);
    const m = parseFloat(targetMargin);
    if (isNaN(c) || isNaN(m) || c < 0 || m >= 100) {
      setResult(null);
      return;
    }
    const price = c / (1 - m / 100);
    const profit = price - c;
    setResult({ price, profit });
  }, [cost, targetMargin]);

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Pricing Calculator</h2>
        <p className="calculator-description">Compute price for target margin</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="edu-row">
            <div className="input-group">
              <label className="input-label">Cost</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={cost} onChange={(e) => setCost(e.target.value)} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Target Margin %</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={targetMargin} onChange={(e) => setTargetMargin(e.target.value)} />
                <span className="input-suffix">%</span>
              </div>
            </div>
          </div>
        </div>
        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Price</div>
              <div className="result-value primary-value">{result.price.toFixed(2)}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Profit</div>
              <div className="result-value">{result.profit.toFixed(2)}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PricingCalculator;
