import { useEffect, useState } from 'react';
import './EducationCalculator.css';

const MultiTierDiscountCalculator = () => {
  const [original, setOriginal] = useState('1000');
  const [discounts, setDiscounts] = useState('10, 5');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const o = parseFloat(original);
    if (isNaN(o) || o < 0) {
      setResult(null);
      return;
    }
    const steps = discounts
      .split(',')
      .map((v) => parseFloat(v.trim()))
      .filter((v) => !isNaN(v) && v >= 0);
    let price = o;
    const breakdown = [];
    steps.forEach((d) => {
      const discountAmt = (price * d) / 100;
      price -= discountAmt;
      breakdown.push({ percent: d, price });
    });
    const totalDiscountPct = o > 0 ? ((o - price) / o) * 100 : 0;
    setResult({ finalPrice: price, totalDiscountPct, breakdown });
  }, [original, discounts]);

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Multi-Tier Discount Calculator</h2>
        <p className="calculator-description">Apply stacked discounts sequentially</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="edu-row">
            <div className="input-group">
              <label className="input-label">Original Price</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={original} onChange={(e) => setOriginal(e.target.value)} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Discounts (%)</label>
              <div className="input-wrapper">
                <input className="calculator-input" value={discounts} onChange={(e) => setDiscounts(e.target.value)} placeholder="e.g. 10, 5" />
              </div>
              <div className="edu-note">Comma-separated percentages</div>
            </div>
          </div>
        </div>
        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Final Price</div>
              <div className="result-value primary-value">{result.finalPrice.toFixed(2)}</div>
            </div>
            <div className="edu-grid">
              <div className="result-card">
                <div className="result-label">Total Discount</div>
                <div className="result-value">{result.totalDiscountPct.toFixed(2)}%</div>
              </div>
            </div>
            <div className="result-card">
              <div className="result-label">Steps</div>
              <div className="edu-grid">
                {result.breakdown.map((step, idx) => (
                  <div key={idx} className="result-card">
                    <div className="result-label">After {step.percent}%</div>
                    <div className="result-value">{step.price.toFixed(2)}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MultiTierDiscountCalculator;
