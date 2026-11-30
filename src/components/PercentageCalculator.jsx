import { useEffect, useState } from 'react';
import './EducationCalculator.css';

const PercentageCalculator = () => {
  const [mode, setMode] = useState('of'); // of | change
  const [value, setValue] = useState('50');
  const [base, setBase] = useState('200');
  const [newValue, setNewValue] = useState('250');
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (mode === 'of') {
      const v = parseFloat(value);
      const b = parseFloat(base);
      if (isNaN(v) || isNaN(b)) {
        setResult(null);
        return;
      }
      const percent = (v / b) * 100;
      const ofValue = (v / 100) * b;
      setResult({ percent, ofValue });
    } else {
      const b = parseFloat(base);
      const n = parseFloat(newValue);
      if (isNaN(b) || isNaN(n) || b === 0) {
        setResult(null);
        return;
      }
      const change = ((n - b) / b) * 100;
      setResult({ change });
    }
  }, [mode, value, base, newValue]);

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Percentage Calculator</h2>
        <p className="calculator-description">Find percentages or percentage change</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Mode</label>
            <div className="input-wrapper">
              <select className="calculator-input" value={mode} onChange={(e) => setMode(e.target.value)}>
                <option value="of">What % is X of Y</option>
                <option value="change">Percentage change</option>
              </select>
            </div>
          </div>
          {mode === 'of' ? (
            <>
              <div className="input-group">
                <label className="input-label">Value (X)</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={value} onChange={(e) => setValue(e.target.value)} />
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Base (Y)</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={base} onChange={(e) => setBase(e.target.value)} />
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="input-group">
                <label className="input-label">Original Value</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={base} onChange={(e) => setBase(e.target.value)} />
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">New Value</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={newValue} onChange={(e) => setNewValue(e.target.value)} />
                </div>
              </div>
            </>
          )}
        </div>
        {result && (
          <div className="calculator-results">
            {mode === 'of' ? (
              <div className="result-card primary">
                <div className="result-label">Percentage</div>
                <div className="result-value primary-value">{result.percent.toFixed(2)}%</div>
              </div>
            ) : (
              <div className="result-card primary">
                <div className="result-label">Change</div>
                <div className="result-value primary-value">{result.change.toFixed(2)}%</div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default PercentageCalculator;
