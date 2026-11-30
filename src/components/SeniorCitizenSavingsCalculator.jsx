import { useEffect, useState } from 'react';
import './SeniorCitizenSavingsCalculator.css';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const SeniorCitizenSavingsCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [principal, setPrincipal] = useState(formatIndianNumberInput('500000'));
  const [annualRate, setAnnualRate] = useState('8');
  const [tenureYears, setTenureYears] = useState('5');
  const [reinvestInterest, setReinvestInterest] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    const p = parseFormattedNumber(principal);
    const r = parseFormattedNumber(annualRate);
    const t = parseFormattedNumber(tenureYears);
    if (isNaN(p) || isNaN(r) || isNaN(t) || p <= 0 || t <= 0) {
      setResult(null);
      return;
    }

    const quarterlyRate = r / 100 / 4;
    const quarters = Math.round(t * 4);
    const quarterlyInterest = p * quarterlyRate;

    let maturity = p;
    if (reinvestInterest) {
      maturity = p * Math.pow(1 + quarterlyRate, quarters);
    }
    const totalInterest = reinvestInterest
      ? maturity - p
      : quarterlyInterest * quarters;

    setResult({
      maturity,
      totalInterest,
      quarterlyInterest,
      quarters
    });
  }, [principal, annualRate, tenureYears, reinvestInterest]);

  const formatCurrency = (amount) => {
    return fmtCurrency(amount, { maximumFractionDigits: 0 });
  };

  return (
    <div className="scss-calculator">
      <div className="calculator-header">
        <h2>Senior Citizen Savings Scheme Calculator</h2>
        <p className="calculator-description">
          Estimate interest payout or maturity value for SCSS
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
            <label className="input-label">Interest Handling</label>
            <div className="toggle-row">
              <label className="toggle-pill">
                <input
                  type="checkbox"
                  checked={reinvestInterest}
                  onChange={(e) => setReinvestInterest(e.target.checked)}
                />
                <span>Reinvest quarterly interest</span>
              </label>
            </div>
          </div>
        </div>

        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">
                {reinvestInterest ? 'Maturity Value' : 'Total Interest Earned'}
              </div>
              <div className="result-value primary-value">
                {formatCurrency(reinvestInterest ? result.maturity : result.totalInterest)}
              </div>
            </div>
            <div className="result-grid">
              <div className="result-card">
                <div className="result-label">Quarterly Interest</div>
                <div className="result-value">{formatCurrency(result.quarterlyInterest)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Total Quarters</div>
                <div className="result-value">{result.quarters}</div>
              </div>
              {reinvestInterest && (
                <div className="result-card">
                  <div className="result-label">Total Interest</div>
                  <div className="result-value">{formatCurrency(result.totalInterest)}</div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SeniorCitizenSavingsCalculator;
