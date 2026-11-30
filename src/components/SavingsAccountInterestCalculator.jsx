import { useEffect, useState } from 'react';
import './SavingsAccountInterestCalculator.css';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const SavingsAccountInterestCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [principal, setPrincipal] = useState(formatIndianNumberInput('200000'));
  const [annualRate, setAnnualRate] = useState('4');
  const [time, setTime] = useState('2');
  const [timeUnit, setTimeUnit] = useState('years');
  const [compounding, setCompounding] = useState('quarterly');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const p = parseFormattedNumber(principal);
    const r = parseFormattedNumber(annualRate);
    const t = parseFormattedNumber(time);
    if (isNaN(p) || isNaN(r) || isNaN(t) || p < 0 || t <= 0) {
      setResult(null);
      return;
    }

    const timeInYears = timeUnit === 'months' ? t / 12 : t;
    const freqMap = { monthly: 12, quarterly: 4, annual: 1 };
    const n = freqMap[compounding] || 4;
    const rate = r / 100;
    const maturity = p * Math.pow(1 + rate / n, n * timeInYears);
    const interest = maturity - p;

    setResult({
      principal: p,
      maturity,
      interest,
      timeInYears
    });
  }, [principal, annualRate, time, timeUnit, compounding]);

  const formatCurrency = (amount) => {
    return fmtCurrency(amount, { maximumFractionDigits: 0 });
  };

  return (
    <div className="savings-account-calculator">
      <div className="calculator-header">
        <h2>Savings Account Interest Calculator</h2>
        <p className="calculator-description">
          Estimate interest earned on a savings account balance
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Average Balance</label>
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
            <label className="input-label">Time Period</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={time}
                onChange={(e) => setTime(formatIndianNumberInput(e.target.value))}
                className="calculator-input"
                min="0"
              />
              <select
                className="calculator-input select-input"
                value={timeUnit}
                onChange={(e) => setTimeUnit(e.target.value)}
              >
                <option value="years">Years</option>
                <option value="months">Months</option>
              </select>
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
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
                <option value="annual">Annual</option>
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
                <div className="result-label">Time (Years)</div>
                <div className="result-value">{result.timeInYears.toFixed(2)}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SavingsAccountInterestCalculator;
