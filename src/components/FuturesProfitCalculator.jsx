import { useEffect, useState } from 'react';
import './EducationCalculator.css';

const FuturesProfitCalculator = () => {
  const [position, setPosition] = useState('long');
  const [entryPrice, setEntryPrice] = useState('100');
  const [exitPrice, setExitPrice] = useState('120');
  const [quantity, setQuantity] = useState('1');
  const [multiplier, setMultiplier] = useState('1');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const entry = parseFloat(entryPrice);
    const exit = parseFloat(exitPrice);
    const qty = parseFloat(quantity);
    const mult = parseFloat(multiplier);

    if ([entry, exit, qty, mult].some((v) => isNaN(v)) || entry <= 0 || qty <= 0 || mult <= 0) {
      setResult(null);
      return;
    }

    const priceDiff = exit - entry;
    const pnl = (position === 'long' ? priceDiff : -priceDiff) * qty * mult;
    const notional = entry * qty * mult;
    const returnPct = notional ? (pnl / notional) * 100 : 0;

    setResult({ pnl, notional, returnPct });
  }, [position, entryPrice, exitPrice, quantity, multiplier]);

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Futures Profit Calculator</h2>
        <p className="calculator-description">Profit or loss on futures positions</p>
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
              <label className="input-label">Exit Price</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={exitPrice} onChange={(e) => setExitPrice(e.target.value)} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Contracts</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Contract Multiplier</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={multiplier} onChange={(e) => setMultiplier(e.target.value)} />
              </div>
            </div>
          </div>
        </div>
        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Total Profit / Loss</div>
              <div className="result-value primary-value">{result.pnl.toFixed(2)}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Notional Value</div>
              <div className="result-value">{result.notional.toFixed(2)}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Return %</div>
              <div className="result-value">{result.returnPct.toFixed(2)}%</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FuturesProfitCalculator;
