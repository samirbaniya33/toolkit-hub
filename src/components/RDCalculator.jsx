import { useState, useEffect } from 'react';
import './RDCalculator.css';
import BenchmarkComparisonChart from './BenchmarkComparisonChart';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const RDCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [monthlyDeposit, setMonthlyDeposit] = useState('');
  const [interestRate, setInterestRate] = useState('');
  const [tenure, setTenure] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (monthlyDeposit && interestRate && tenure) {
      const monthly = parseFormattedNumber(monthlyDeposit);
      const rate = parseFormattedNumber(interestRate);
      const months = parseFormattedNumber(tenure);

      if (!isNaN(monthly) && !isNaN(rate) && !isNaN(months) && monthly > 0 && rate > 0 && months > 0) {
        calculateRD(monthly, rate, months);
      } else {
        setResult(null);
      }
    } else {
      setResult(null);
    }
  }, [monthlyDeposit, interestRate, tenure]);

  const calculateRD = (monthlyAmount, annualRate, months) => {
    // RD Formula: M = P × n × (n + 1) / 2 × (r / 12)
    // Maturity = P × n + Interest
    const totalDeposited = monthlyAmount * months;

    // RD Interest = P × n × (n + 1) / (2 × 12) × r
    const interest = monthlyAmount * months * (months + 1) / (2 * 12) * annualRate / 100;
    const maturityAmount = totalDeposited + interest;

    setResult({
      monthlyDeposit: monthlyAmount,
      totalDeposited,
      interestEarned: interest,
      maturityAmount,
      rate: annualRate,
      tenure: months,
      years: (months / 12).toFixed(1)
    });
  };

  const formatCurrency = (amount) => {
    return fmtCurrency(amount, { maximumFractionDigits: 0 });
  };

  const handleExampleClick = (monthly, rate, months) => {
    setMonthlyDeposit(monthly.toString());
    setInterestRate(rate.toString());
    setTenure(months.toString());
  };

  return (
    <div className="rd-calculator">
      <div className="calculator-header">
        <h2>Recurring Deposit Calculator</h2>
        <p className="calculator-description">
          Calculate your RD maturity amount with monthly deposits
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Monthly Deposit</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={monthlyDeposit}
                onChange={(e) => setMonthlyDeposit(formatIndianNumberInput(e.target.value))}
                placeholder="5000"
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Interest Rate (Annual)</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={interestRate}
                onChange={(e) => setInterestRate(formatIndianNumberInput(e.target.value))}
                placeholder="6.5"
                className="calculator-input"
                min="0"
                step="0.1"
              />
              <span className="input-suffix">%</span>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Tenure (Months)</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={tenure}
                onChange={(e) => setTenure(formatIndianNumberInput(e.target.value))}
                placeholder="12"
                className="calculator-input"
                min="0"
              />
              <span className="input-suffix">Months</span>
            </div>
          </div>
        </div>

        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Maturity Amount</div>
              <div className="result-value primary-value">{formatCurrency(result.maturityAmount)}</div>
            </div>

            <div className="result-grid">
              <div className="result-card">
                <div className="result-label">Total Deposited</div>
                <div className="result-value">{formatCurrency(result.totalDeposited)}</div>
                <div className="result-meta">{currencySymbol}{result.monthlyDeposit.toLocaleString()}/month × {result.tenure} months</div>
              </div>

              <div className="result-card">
                <div className="result-label">Interest Earned</div>
                <div className="result-value interest-value">{formatCurrency(result.interestEarned)}</div>
                <div className="result-meta">
                  {((result.interestEarned / result.totalDeposited) * 100).toFixed(2)}% return
                </div>
              </div>
            </div>

            <div className="breakdown-section">
              <h3 className="breakdown-title">Maturity Breakdown</h3>
              <div className="breakdown-bar">
                <div
                  className="breakdown-segment deposited"
                  style={{ width: `${(result.totalDeposited / result.maturityAmount) * 100}%` }}
                >
                  <span className="segment-label">
                    {((result.totalDeposited / result.maturityAmount) * 100).toFixed(1)}%
                  </span>
                </div>
                <div
                  className="breakdown-segment interest"
                  style={{ width: `${(result.interestEarned / result.maturityAmount) * 100}%` }}
                >
                  <span className="segment-label">
                    {((result.interestEarned / result.maturityAmount) * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
              <div className="breakdown-legend">
                <div className="legend-item">
                  <span className="legend-color deposited"></span>
                  <span>Deposited: {formatCurrency(result.totalDeposited)}</span>
                </div>
                <div className="legend-item">
                  <span className="legend-color interest"></span>
                  <span>Interest: {formatCurrency(result.interestEarned)}</span>
                </div>
              </div>
            </div>

            <BenchmarkComparisonChart
              investmentAmount={result.totalDeposited}
              finalValue={result.maturityAmount}
              years={parseFloat(result.years)}
              monthlyInvestment={result.monthlyDeposit}
              mode="sip"
              label="Your RD"
            />

            <div className="formula-section">
              <h3 className="formula-title">RD Calculation Formula</h3>
              <div className="formula-display">
                Interest = P × n × (n + 1) / (2 × 12) × (r / 100)
              </div>
              <div className="formula-description">
                <p>Where:</p>
                <ul>
                  <li>P = Monthly deposit: {formatCurrency(result.monthlyDeposit)}</li>
                  <li>n = Tenure in months: {result.tenure} months</li>
                  <li>r = Annual interest rate: {result.rate}%</li>
                </ul>
                <div className="formula-note">
                  <strong>Note:</strong> RD interest rates are similar to FD rates. Interest is compounded quarterly. Interest earned is taxable.
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="quick-examples">
        <p className="examples-title">Quick Examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={() => handleExampleClick(5000, 6.5, 12)}>
            ₹5K/month @ 6.5% for 1 year
          </button>
          <button className="example-button" onClick={() => handleExampleClick(10000, 7, 24)}>
            ₹10K/month @ 7% for 2 years
          </button>
          <button className="example-button" onClick={() => handleExampleClick(15000, 6.75, 36)}>
            ₹15K/month @ 6.75% for 3 years
          </button>
          <button className="example-button" onClick={() => handleExampleClick(20000, 7.25, 60)}>
            ₹20K/month @ 7.25% for 5 years
          </button>
        </div>
      </div>
    </div>
  );
};

export default RDCalculator;
