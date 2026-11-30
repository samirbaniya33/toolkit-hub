import { useEffect, useState } from 'react';
import './EducationCalculator.css';

const DividendYieldCalculator = () => {
  const [annualDividend, setAnnualDividend] = useState('30');
  const [price, setPrice] = useState('500');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const d = parseFloat(annualDividend);
    const p = parseFloat(price);
    if (isNaN(d) || isNaN(p) || p <= 0) {
      setResult(null);
      return;
    }
    const yieldPct = (d / p) * 100;
    setResult({ yieldPct });
  }, [annualDividend, price]);

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Dividend Yield Calculator</h2>
        <p className="calculator-description">Dividend yield based on price</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="edu-row">
            <div className="input-group">
              <label className="input-label">Annual Dividend (per share)</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={annualDividend} onChange={(e) => setAnnualDividend(e.target.value)} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Current Price</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={price} onChange={(e) => setPrice(e.target.value)} />
              </div>
            </div>
          </div>
        </div>
        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Dividend Yield</div>
              <div className="result-value primary-value">{result.yieldPct.toFixed(2)}%</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DividendYieldCalculator;
