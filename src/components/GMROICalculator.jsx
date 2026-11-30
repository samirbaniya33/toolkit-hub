import { useEffect, useState } from 'react';
import './EducationCalculator.css';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const GMROICalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [sales, setSales] = useState(formatIndianNumberInput('5000000'));
  const [cogs, setCogs] = useState(formatIndianNumberInput('3500000'));
  const [avgInventory, setAvgInventory] = useState(formatIndianNumberInput('1000000'));
  const [result, setResult] = useState(null);

  useEffect(() => {
    const s = parseFormattedNumber(sales);
    const c = parseFormattedNumber(cogs);
    const inv = parseFormattedNumber(avgInventory);
    if ([s, c, inv].some((v) => isNaN(v)) || s < 0 || c < 0 || inv <= 0) {
      setResult(null);
      return;
    }
    const grossMargin = s - c;
    const gmroi = grossMargin / inv;
    const turnover = c / inv;
    const marginPct = s > 0 ? (grossMargin / s) * 100 : 0;
    setResult({ grossMargin, gmroi, turnover, marginPct });
  }, [sales, cogs, avgInventory]);

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>GMROI Calculator</h2>
        <p className="calculator-description">Gross margin return on inventory</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="edu-row">
            <div className="input-group">
              <label className="input-label">Annual Sales</label>
              <div className="input-wrapper">
                <span className="input-prefix">{currencySymbol}</span>
                <input className="calculator-input" type="text" value={sales} onChange={(e) => setSales(formatIndianNumberInput(e.target.value))} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">COGS</label>
              <div className="input-wrapper">
                <span className="input-prefix">{currencySymbol}</span>
                <input className="calculator-input" type="text" value={cogs} onChange={(e) => setCogs(formatIndianNumberInput(e.target.value))} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Avg Inventory Cost</label>
              <div className="input-wrapper">
                <span className="input-prefix">{currencySymbol}</span>
                <input className="calculator-input" type="text" value={avgInventory} onChange={(e) => setAvgInventory(formatIndianNumberInput(e.target.value))} />
              </div>
            </div>
          </div>
        </div>
        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">GMROI</div>
              <div className="result-value primary-value">{result.gmroi.toFixed(2)}</div>
            </div>
            <div className="edu-grid">
              <div className="result-card">
                <div className="result-label">Gross Margin</div>
                <div className="result-value">{new Intl.NumberFormat('en-IN').format(result.grossMargin.toFixed(2))}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Margin %</div>
                <div className="result-value">{result.marginPct.toFixed(2)}%</div>
              </div>
              <div className="result-card">
                <div className="result-label">Inventory Turnover</div>
                <div className="result-value">{result.turnover.toFixed(2)}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GMROICalculator;
