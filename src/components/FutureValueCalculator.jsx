import { useEffect, useState } from 'react';
import './FutureValueCalculator.css';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const FutureValueCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [presentValue, setPresentValue] = useState(formatIndianNumberInput('500000'));
  const [rate, setRate] = useState('8');
  const [time, setTime] = useState('5');
  const [timeUnit, setTimeUnit] = useState('years');
  const [compounding, setCompounding] = useState('annual');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const pv = parseFormattedNumber(presentValue);
    const r = parseFormattedNumber(rate);
    const t = parseFormattedNumber(time);

    if (!isNaN(pv) && !isNaN(r) && !isNaN(t) && pv >= 0 && t > 0) {
      const timeInYears = timeUnit === 'months' ? t / 12 : t;
      const freqMap = { annual: 1, semiannual: 2, quarterly: 4, monthly: 12 };
      const n = freqMap[compounding] || 1;
      const rateDecimal = r / 100;
      const futureValue = pv * Math.pow(1 + rateDecimal / n, n * timeInYears);
      const growth = futureValue - pv;
      const growthPct = pv > 0 ? (growth / pv) * 100 : 0;

      setResult({
        presentValue: pv,
        futureValue,
        growth,
        growthPct,
        timeInYears,
        rate: r,
        compounding
      });
    } else {
      setResult(null);
    }
  }, [presentValue, rate, time, timeUnit, compounding]);

  const formatCurrency = (amount) => {
    return fmtCurrency(amount, { maximumFractionDigits: 0 });
  };

  return (
    <div className="future-value-calculator">
      <div className="calculator-header">
        <h2>Future Value Calculator</h2>
        <p className="calculator-description">
          Estimate the future value of a lump sum investment
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Present Value</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={presentValue}
                onChange={(e) => setPresentValue(formatIndianNumberInput(e.target.value))}
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Annual Rate of Return</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={rate}
                onChange={(e) => setRate(formatIndianNumberInput(e.target.value))}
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
                <option value="annual">Annual</option>
                <option value="semiannual">Semi-Annual</option>
                <option value="quarterly">Quarterly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>
          </div>
        </div>

        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Future Value</div>
              <div className="result-value primary-value">
                {formatCurrency(result.futureValue)}
              </div>
            </div>
            <div className="result-grid">
              <div className="result-card">
                <div className="result-label">Total Growth</div>
                <div className="result-value">{formatCurrency(result.growth)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Growth %</div>
                <div className="result-value">
                  {result.growthPct.toFixed(2)}%
                </div>
              </div>
              <div className="result-card">
                <div className="result-label">Time (Years)</div>
                <div className="result-value">{result.timeInYears.toFixed(2)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Compounding</div>
                <div className="result-value">{result.compounding}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FutureValueCalculator;
