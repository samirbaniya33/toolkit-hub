import { useEffect, useState } from 'react';
import './EducationCalculator.css';

const BreakEvenPriceCalculator = () => {
  const [entryPrice, setEntryPrice] = useState('100');
  const [quantity, setQuantity] = useState('10');
  const [fees, setFees] = useState('20');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const entry = parseFloat(entryPrice);
    const qty = parseFloat(quantity);
    const f = parseFloat(fees);
    if ([entry, qty, f].some((v) => isNaN(v)) || entry <= 0 || qty <= 0) {
      setResult(null);
      return;
    }
    const totalCost = entry * qty + f;
    const breakeven = totalCost / qty;
    setResult({ breakeven });
  }, [entryPrice, quantity, fees]);

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Break-even Price Calculator</h2>
        <p className="calculator-description">Price needed to cover costs</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="edu-row">
            <div className="input-group">
              <label className="input-label">Entry Price</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={entryPrice} onChange={(e) => setEntryPrice(e.target.value)} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Quantity</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Total Fees</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={fees} onChange={(e) => setFees(e.target.value)} />
              </div>
            </div>
          </div>
        </div>
        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Break-even Price</div>
              <div className="result-value primary-value">{result.breakeven.toFixed(2)}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BreakEvenPriceCalculator;
