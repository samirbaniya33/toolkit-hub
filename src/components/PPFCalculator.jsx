import { useState, useEffect } from 'react';
import './PPFCalculator.css';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import BenchmarkComparisonChart from './BenchmarkComparisonChart';
import { useSettings } from '../contexts/SettingsContext';

const PPFCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [yearlyDeposit, setYearlyDeposit] = useState('');
  const [tenure, setTenure] = useState('15'); // Default 15 years for PPF
  const [result, setResult] = useState(null);

  const PPF_RATE = 7.1; // Current PPF rate (can be updated)

  useEffect(() => {
    if (yearlyDeposit && tenure) {
      const yearly = parseFormattedNumber(yearlyDeposit);
      const years = parseFormattedNumber(tenure);

      if (!isNaN(yearly) && !isNaN(years) && yearly > 0 && years > 0 && yearly <= 150000) {
        calculatePPF(yearly, years);
      } else {
        setResult(null);
      }
    } else {
      setResult(null);
    }
  }, [yearlyDeposit, tenure]);

  const calculatePPF = (yearlyAmount, years) => {
    // PPF compounds annually
    // FV = P × [((1 + r)^n - 1) / r]
    const rate = PPF_RATE / 100;
    let maturityAmount = 0;

    for (let year = 1; year <= years; year++) {
      maturityAmount = (maturityAmount + yearlyAmount) * (1 + rate);
    }

    const totalDeposited = yearlyAmount * years;
    const interestEarned = maturityAmount - totalDeposited;

    setResult({
      yearlyDeposit: yearlyAmount,
      totalDeposited,
      interestEarned,
      maturityAmount,
      rate: PPF_RATE,
      tenure: years
    });
  };

  const formatCurrency = (amount) => {
    return fmtCurrency(amount, { maximumFractionDigits: 0 });
  };

  const handleExampleClick = (yearly, years) => {
    setYearlyDeposit(yearly.toString());
    setTenure(years.toString());
  };

  return (
    <div className="ppf-calculator">
      <div className="calculator-header">
        <h2>Public Provident Fund (PPF) Calculator</h2>
        <p className="calculator-description">
          Calculate Public Provident Fund returns (Current rate: {PPF_RATE}%)
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Yearly Deposit (Max ₹1.5L)</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={yearlyDeposit}
                onChange={(e) => setYearlyDeposit(formatIndianNumberInput(e.target.value))}
                placeholder="150000"
                className="calculator-input"
                min="500"
                max="150000"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Tenure (Min 15 years)</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={tenure}
                onChange={(e) => setTenure(formatIndianNumberInput(e.target.value))}
                placeholder="15"
                className="calculator-input"
                min="15"
              />
              <span className="input-suffix">Years</span>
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
                <div className="result-label">Total Invested</div>
                <div className="result-value">{formatCurrency(result.totalDeposited)}</div>
                <div className="result-meta">{currencySymbol}{result.yearlyDeposit.toLocaleString()}/year × {result.tenure} years</div>
              </div>

              <div className="result-card">
                <div className="result-label">Interest Earned</div>
                <div className="result-value interest-value">{formatCurrency(result.interestEarned)}</div>
                <div className="result-meta">Tax-free returns</div>
              </div>
            </div>

            <div className="breakdown-section">
              <h3 className="breakdown-title">Maturity Breakdown</h3>
              <div className="breakdown-bar">
                <div
                  className="breakdown-segment invested"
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
                  <span className="legend-color invested"></span>
                  <span>Invested: {formatCurrency(result.totalDeposited)}</span>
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
              years={result.tenure}
              mode="lumpsum"
              label="Your PPF"
            />

            <div className="formula-section">
              <h3 className="formula-title">PPF Features</h3>
              <div className="formula-description">
                <ul>
                  <li><strong>Lock-in Period:</strong> 15 years (extendable in blocks of 5 years)</li>
                  <li><strong>Interest Rate:</strong> {result.rate}% per annum (Government reviewed quarterly)</li>
                  <li><strong>Tax Benefits:</strong> EEE status - Exempt at investment, growth, and withdrawal</li>
                  <li><strong>Minimum Deposit:</strong> ₹500 per year</li>
                  <li><strong>Maximum Deposit:</strong> ₹1,50,000 per year</li>
                  <li><strong>Partial Withdrawal:</strong> Allowed after 5th year</li>
                  <li><strong>Loan Facility:</strong> Available from 3rd to 6th year</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="quick-examples">
        <p className="examples-title">Quick Examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={() => handleExampleClick(150000, 15)}>
            ₹1.5L/year for 15 years
          </button>
          <button className="example-button" onClick={() => handleExampleClick(100000, 15)}>
            ₹1L/year for 15 years
          </button>
          <button className="example-button" onClick={() => handleExampleClick(150000, 20)}>
            ₹1.5L/year for 20 years
          </button>
          <button className="example-button" onClick={() => handleExampleClick(50000, 15)}>
            ₹50K/year for 15 years
          </button>
        </div>
      </div>
    </div>
  );
};

export default PPFCalculator;
