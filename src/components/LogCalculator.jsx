import { useEffect, useState } from 'react';
import './EducationCalculator.css';

const LogCalculator = () => {
  const [value, setValue] = useState('100');
  const [base, setBase] = useState('10');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const v = parseFloat(value);
    const b = parseFloat(base);
    if (isNaN(v) || isNaN(b) || v <= 0 || b <= 0 || b === 1) {
      setResult(null);
      return;
    }
    const logb = Math.log(v) / Math.log(b);
    const ln = Math.log(v);
    const log10 = Math.log10(v);
    setResult({ logb, ln, log10 });
  }, [value, base]);

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Log Calculator</h2>
        <p className="calculator-description">Compute log with custom base</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="edu-row">
            <div className="input-group">
              <label className="input-label">Value</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={value} onChange={(e) => setValue(e.target.value)} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Base</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={base} onChange={(e) => setBase(e.target.value)} />
              </div>
            </div>
          </div>
        </div>
        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">log base {base}</div>
              <div className="result-value primary-value">{result.logb.toFixed(6)}</div>
            </div>
            <div className="edu-grid">
              <div className="result-card">
                <div className="result-label">ln</div>
                <div className="result-value">{result.ln.toFixed(6)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">log10</div>
                <div className="result-value">{result.log10.toFixed(6)}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LogCalculator;
