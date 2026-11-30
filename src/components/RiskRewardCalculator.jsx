import { useEffect, useState } from 'react';
import './EducationCalculator.css';

const RiskRewardCalculator = () => {
  const [position, setPosition] = useState('long');
  const [entryPrice, setEntryPrice] = useState('100');
  const [stopLoss, setStopLoss] = useState('95');
  const [targetPrice, setTargetPrice] = useState('120');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const entry = parseFloat(entryPrice);
    const stop = parseFloat(stopLoss);
    const target = parseFloat(targetPrice);

    if ([entry, stop, target].some((v) => isNaN(v)) || entry <= 0) {
      setResult(null);
      return;
    }

    let risk = 0;
    let reward = 0;
    if (position === 'long') {
      risk = entry - stop;
      reward = target - entry;
    } else {
      risk = stop - entry;
      reward = entry - target;
    }

    if (risk <= 0 || reward <= 0) {
      setResult(null);
      return;
    }

    setResult({ risk, reward, ratio: reward / risk });
  }, [position, entryPrice, stopLoss, targetPrice]);

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Risk Reward Ratio Calculator</h2>
        <p className="calculator-description">Measure reward per unit of risk</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="edu-row">
            <button type="button" onClick={() => setPosition('long')} className={position === 'long' ? 'active' : ''}>
              Long
            </button>
            <button type="button" onClick={() => setPosition('short')} className={position === 'short' ? 'active' : ''}>
              Short
            </button>
          </div>
          <div className="edu-row">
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
            <div className="input-group">
              <label className="input-label">Target Price</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={targetPrice} onChange={(e) => setTargetPrice(e.target.value)} />
              </div>
            </div>
          </div>
        </div>
        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Risk-Reward Ratio</div>
              <div className="result-value primary-value">{result.ratio.toFixed(2)} : 1</div>
            </div>
            <div className="result-card">
              <div className="result-label">Risk per Unit</div>
              <div className="result-value">{result.risk.toFixed(2)}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Reward per Unit</div>
              <div className="result-value">{result.reward.toFixed(2)}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RiskRewardCalculator;
