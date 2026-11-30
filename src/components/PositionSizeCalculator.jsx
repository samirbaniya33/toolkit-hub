import { useEffect, useState } from 'react';
import './EducationCalculator.css';

const PositionSizeCalculator = () => {
  const [accountSize, setAccountSize] = useState('100000');
  const [riskPercent, setRiskPercent] = useState('1');
  const [entryPrice, setEntryPrice] = useState('100');
  const [stopLoss, setStopLoss] = useState('95');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const account = parseFloat(accountSize);
    const riskPct = parseFloat(riskPercent);
    const entry = parseFloat(entryPrice);
    const stop = parseFloat(stopLoss);

    if ([account, riskPct, entry, stop].some((v) => isNaN(v)) || account <= 0 || riskPct <= 0 || entry <= 0) {
      setResult(null);
      return;
    }

    const riskAmount = (account * riskPct) / 100;
    const perUnitRisk = Math.abs(entry - stop);
    if (perUnitRisk <= 0) {
      setResult(null);
      return;
    }

    const units = riskAmount / perUnitRisk;
    const positionValue = units * entry;

    setResult({
      riskAmount,
      perUnitRisk,
      units,
      positionValue,
    });
  }, [accountSize, riskPercent, entryPrice, stopLoss]);

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Position Size Calculator</h2>
        <p className="calculator-description">Size trades by risk per position</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="edu-row">
            <div className="input-group">
              <label className="input-label">Account Size</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={accountSize} onChange={(e) => setAccountSize(e.target.value)} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Risk %</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={riskPercent} onChange={(e) => setRiskPercent(e.target.value)} />
                <span className="input-suffix">%</span>
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Entry Price</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={entryPrice} onChange={(e) => setEntryPrice(e.target.value)} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Stop Loss</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={stopLoss} onChange={(e) => setStopLoss(e.target.value)} />
              </div>
            </div>
          </div>
        </div>
        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Position Size (Units)</div>
              <div className="result-value primary-value">{result.units.toFixed(2)}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Risk Amount</div>
              <div className="result-value">{result.riskAmount.toFixed(2)}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Per Unit Risk</div>
              <div className="result-value">{result.perUnitRisk.toFixed(2)}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Position Value</div>
              <div className="result-value">{result.positionValue.toFixed(2)}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PositionSizeCalculator;
