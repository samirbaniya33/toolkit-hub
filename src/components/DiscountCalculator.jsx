import { useEffect, useState } from 'react';
import './EducationCalculator.css';

const DiscountCalculator = () => {
  const [original, setOriginal] = useState('1000');
  const [discountPct, setDiscountPct] = useState('10');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const o = parseFloat(original);
    const d = parseFloat(discountPct);
    if (isNaN(o) || isNaN(d) || o < 0) {
      setResult(null);
      return;
    }
    const discount = (o * d) / 100;
    const final = o - discount;
    setResult({ discount, final });
  }, [original, discountPct]);

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Discount Calculator</h2>
        <p className="calculator-description">Calculate discounted price</p>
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
              <label className="input-label">Discount %</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={discountPct} onChange={(e) => setDiscountPct(e.target.value)} />
                <span className="input-suffix">%</span>
              </div>
            </div>
          </div>
        </div>
        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Final Price</div>
              <div className="result-value primary-value">{result.final.toFixed(2)}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Discount</div>
              <div className="result-value">{result.discount.toFixed(2)}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DiscountCalculator;
