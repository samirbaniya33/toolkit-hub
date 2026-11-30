import { useEffect, useState } from 'react';
import './IRRCalculator.css';
import { formatIndianCurrency, formatIndianNumber, formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const IRRCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [initialInvestment, setInitialInvestment] = useState(formatIndianNumberInput('500000'));
  const [periodicContribution, setPeriodicContribution] = useState('0');
  const [periodCount, setPeriodCount] = useState('5');
  const [periodUnit, setPeriodUnit] = useState('years');
  const [finalValue, setFinalValue] = useState(formatIndianNumberInput('900000'));
  const [result, setResult] = useState(null);

  useEffect(() => {
    const initial = parseFormattedNumber(initialInvestment);
    const contrib = parseFormattedNumber(periodicContribution);
    const countInput = parseFormattedNumber(periodCount);
    const fv = parseFormattedNumber(finalValue);

    if ([initial, contrib, countInput, fv].some((v) => isNaN(v)) || countInput <= 0 || fv < 0) {
      setResult(null);
      return;
    }

    const periods = periodUnit === 'months' ? countInput : countInput;
    const periodsPerYear = periodUnit === 'months' ? 12 : 1;

    const irrPerPeriod = solveIRR({
      initial,
      contribution: contrib,
      periods,
      finalValue: fv
    });

    if (!isFinite(irrPerPeriod)) {
      setResult({ error: 'Unable to compute IRR for these inputs.' });
      return;
    }

    const annualIrr = Math.pow(1 + irrPerPeriod, periodsPerYear) - 1;
    const totalInvested = initial + contrib * periods;

    setResult({
      irrPerPeriod,
      annualIrr,
      totalInvested,
      periods,
      periodsPerYear
    });
  }, [initialInvestment, periodicContribution, periodCount, periodUnit, finalValue]);

  const solveIRR = ({ initial, contribution, periods, finalValue }) => {
    const fv = finalValue;
    const pv = initial;
    const pmt = contribution;

    const futureValueAtRate = (rate) => {
      if (Math.abs(rate) < 1e-8) {
        return pv + pmt * periods;
      }
      const growth = Math.pow(1 + rate, periods);
      const annuity = pmt * ((growth - 1) / rate);
      return pv * growth + annuity;
    };

    let low = -0.99;
    let high = 5;
    let mid = 0;
    let iterations = 0;

    const target = fv;
    while (iterations < 100) {
      mid = (low + high) / 2;
      const guess = futureValueAtRate(mid);
      if (Math.abs(guess - target) < 1e-4) {
        return mid;
      }
      if (guess > target) {
        high = mid;
      } else {
        low = mid;
      }
      iterations += 1;
    }
    return mid;
  };

  return (
    <div className="irr-calculator">
      <div className="calculator-header">
        <h2>Internal Rate of Return (IRR) Calculator</h2>
        <p className="calculator-description">
          Estimate IRR for a regular investment with periodic contributions
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Initial Investment</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={initialInvestment}
                onChange={(e) => setInitialInvestment(formatIndianNumberInput(e.target.value))}
                onBlur={(e) => {
                  const numericValue = parseFormattedNumber(e.target.value);
                  setInitialInvestment(Number.isFinite(numericValue) ? formatIndianNumber(numericValue) : '');
                }}
                className="calculator-input"
                inputMode="numeric"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Periodic Contribution</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={periodicContribution}
                onChange={(e) => setPeriodicContribution(formatIndianNumberInput(e.target.value))}
                onBlur={(e) => {
                  const numericValue = parseFormattedNumber(e.target.value);
                  setPeriodicContribution(Number.isFinite(numericValue) ? formatIndianNumber(numericValue) : '');
                }}
                className="calculator-input"
                inputMode="numeric"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Investment Period</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={periodCount}
                onChange={(e) => setPeriodCount(e.target.value)}
                className="calculator-input"
                inputMode="decimal"
              />
              <select
                className="calculator-input select-input"
                value={periodUnit}
                onChange={(e) => setPeriodUnit(e.target.value)}
              >
                <option value="years">Years</option>
                <option value="months">Months</option>
              </select>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Final Value</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={finalValue}
                onChange={(e) => setFinalValue(formatIndianNumberInput(e.target.value))}
                onBlur={(e) => {
                  const numericValue = parseFormattedNumber(e.target.value);
                  setFinalValue(Number.isFinite(numericValue) ? formatIndianNumber(numericValue) : '');
                }}
                className="calculator-input"
                inputMode="numeric"
              />
            </div>
          </div>
        </div>

        {result && !result.error && (
          <div className="calculator-results">
            <div className="results-top-grid">
              <div className="result-card primary irr-hero-card">
                <div className="result-label">IRR (Annualized)</div>
                <div className="result-value primary-value">
                  {(result.annualIrr * 100).toFixed(2)}%
                </div>
              </div>
              <div className="result-grid compact-stats-grid">
                <div className="result-card">
                  <div className="result-label">IRR per Period</div>
                  <div className="result-value">
                    {(result.irrPerPeriod * 100).toFixed(2)}%
                  </div>
                </div>
                <div className="result-card">
                  <div className="result-label">Total Invested</div>
                  <div className="result-value">{fmtCurrency(result.totalInvested)}</div>
                </div>
                <div className="result-card">
                  <div className="result-label">Periods</div>
                  <div className="result-value">{formatIndianNumber(result.periods)}</div>
                </div>
                <div className="result-card">
                  <div className="result-label">Periods/Year</div>
                  <div className="result-value">{formatIndianNumber(result.periodsPerYear)}</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {result?.error && (
          <div className="result-card error-card">{result.error}</div>
        )}
      </div>
    </div>
  );
};

export default IRRCalculator;
