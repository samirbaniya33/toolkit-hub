import { useEffect, useState } from 'react';
import './PostOfficeSavingsCalculator.css';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const PostOfficeSavingsCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [principal, setPrincipal] = useState(formatIndianNumberInput('300000'));
  const [annualRate, setAnnualRate] = useState('4');
  const [tenureYears, setTenureYears] = useState('5');
  const [compounding, setCompounding] = useState('annual');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const p = parseFormattedNumber(principal);
    const r = parseFormattedNumber(annualRate);
    const t = parseFormattedNumber(tenureYears);
    if (isNaN(p) || isNaN(r) || isNaN(t) || p <= 0 || t <= 0) {
      setResult(null);
      return;
    }

    const freqMap = { annual: 1, quarterly: 4, monthly: 12 };
    const n = freqMap[compounding] || 1;
    const rate = r / 100;
    const maturity = p * Math.pow(1 + rate / n, n * t);
    const interest = maturity - p;

    setResult({
      maturity,
      interest,
      t
    });
  }, [principal, annualRate, tenureYears, compounding]);

  const formatCurrency = (amount) => {
    return fmtCurrency(amount, { maximumFractionDigits: 0 });
  };

  return (
    <div className="post-office-calculator">
      <div className="calculator-header">
        <h2>Post Office Savings Calculator</h2>
        <p className="calculator-description">
          Estimate returns for a post office savings deposit
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Deposit Amount</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={principal}
                onChange={(e) => setPrincipal(formatIndianNumberInput(e.target.value))}
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Annual Interest Rate</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={annualRate}
                onChange={(e) => setAnnualRate(formatIndianNumberInput(e.target.value))}
                className="calculator-input"
                min="0"
                step="0.1"
              />
              <span className="input-suffix">%</span>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Tenure</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={tenureYears}
                onChange={(e) => setTenureYears(formatIndianNumberInput(e.target.value))}
                className="calculator-input"
                min="0"
              />
              <span className="input-suffix">Years</span>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Compounding</label>
            <div className="input-wrapper">
              <select
                className="calculator-input"
                value={compounding}
                onChange={(e) => setCompounding(e.target.value)}
              >
                <option value="annual">Annual</option>
                <option value="quarterly">Quarterly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>
          </div>
        </div>

        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Maturity Amount</div>
              <div className="result-value primary-value">
                {formatCurrency(result.maturity)}
              </div>
            </div>
            <div className="result-grid">
              <div className="result-card">
                <div className="result-label">Interest Earned</div>
                <div className="result-value">{formatCurrency(result.interest)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Tenure</div>
                <div className="result-value">{result.t} Years</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PostOfficeSavingsCalculator;
