import { useEffect, useState } from 'react';
import './EducationCalculator.css';

const InventoryTurnoverCalculator = () => {
  const [cogs, setCogs] = useState('2000000');
  const [beginInventory, setBeginInventory] = useState('400000');
  const [endInventory, setEndInventory] = useState('500000');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const c = parseFloat(cogs);
    const b = parseFloat(beginInventory);
    const e = parseFloat(endInventory);
    if ([c, b, e].some((v) => isNaN(v)) || (b + e) <= 0) {
      setResult(null);
      return;
    }
    const avgInventory = (b + e) / 2;
    const turnover = c / avgInventory;
    const days = turnover > 0 ? 365 / turnover : null;
    setResult({ avgInventory, turnover, days });
  }, [cogs, beginInventory, endInventory]);

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Inventory Turnover Calculator</h2>
        <p className="calculator-description">Measure how quickly inventory is sold</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="edu-row">
            <div className="input-group">
              <label className="input-label">COGS</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={cogs} onChange={(e) => setCogs(e.target.value)} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Beginning Inventory</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={beginInventory} onChange={(e) => setBeginInventory(e.target.value)} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Ending Inventory</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={endInventory} onChange={(e) => setEndInventory(e.target.value)} />
              </div>
            </div>
          </div>
        </div>
        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Turnover Ratio</div>
              <div className="result-value primary-value">{result.turnover.toFixed(2)}</div>
            </div>
            <div className="edu-grid">
              <div className="result-card">
                <div className="result-label">Avg Inventory</div>
                <div className="result-value">{result.avgInventory.toFixed(2)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Days of Inventory</div>
                <div className="result-value">{result.days?.toFixed(1)}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default InventoryTurnoverCalculator;
