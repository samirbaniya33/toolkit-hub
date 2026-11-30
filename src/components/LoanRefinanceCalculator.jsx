import { useEffect, useState } from 'react';
import './LoanRefinanceCalculator.css';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const LoanRefinanceCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [remainingBalance, setRemainingBalance] = useState(formatIndianNumberInput('800000'));
  const [remainingYears, setRemainingYears] = useState('8');
  const [currentRate, setCurrentRate] = useState('9.5');
  const [newRate, setNewRate] = useState('8.2');
  const [refinanceFees, setRefinanceFees] = useState(formatIndianNumberInput('15000'));
  const [result, setResult] = useState(null);

  useEffect(() => {
    const balance = parseFormattedNumber(remainingBalance);
    const years = parseFormattedNumber(remainingYears);
    const cur = parseFormattedNumber(currentRate);
    const next = parseFormattedNumber(newRate);
    const fees = parseFormattedNumber(refinanceFees) || 0;
    if ([balance, years, cur, next].some((v) => isNaN(v)) || balance <= 0 || years <= 0) {
      setResult(null);
      return;
    }

    const n = Math.round(years * 12);
    const curMonthly = cur / 100 / 12;
    const newMonthly = next / 100 / 12;

    const emi = (p, rate, months) =>
      rate === 0
        ? p / months
        : (p * rate * Math.pow(1 + rate, months)) /
          (Math.pow(1 + rate, months) - 1);

    const curEmi = emi(balance, curMonthly, n);
    const newEmi = emi(balance, newMonthly, n);

    const curTotal = curEmi * n;
    const newTotal = newEmi * n + fees;
    const savings = curTotal - newTotal;
    const monthlySavings = curEmi - newEmi;
    const breakevenMonths = monthlySavings > 0 ? Math.ceil(fees / monthlySavings) : null;

    setResult({
      curEmi,
      newEmi,
      curTotal,
      newTotal,
      savings,
      monthlySavings,
      breakevenMonths
    });
  }, [remainingBalance, remainingYears, currentRate, newRate, refinanceFees]);

  const formatCurrency = (amount) =>
    fmtCurrency(amount, { maximumFractionDigits: 0 });

  return (
    <div className="loan-refinance-calculator">
      <div className="calculator-header">
        <h2>Loan Refinance Calculator</h2>
        <p className="calculator-description">
          Compare current loan vs refinance option
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Remaining Balance</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={remainingBalance}
                onChange={(e) => setRemainingBalance(formatIndianNumberInput(e.target.value))}
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Remaining Tenure</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={remainingYears}
                onChange={(e) => setRemainingYears(formatIndianNumberInput(e.target.value))}
                className="calculator-input"
                min="0"
              />
              <span className="input-suffix">Years</span>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Current Interest Rate</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={currentRate}
                onChange={(e) => setCurrentRate(formatIndianNumberInput(e.target.value))}
                className="calculator-input"
                min="0"
                step="0.1"
              />
              <span className="input-suffix">%</span>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">New Interest Rate</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={newRate}
                onChange={(e) => setNewRate(formatIndianNumberInput(e.target.value))}
                className="calculator-input"
                min="0"
                step="0.1"
              />
              <span className="input-suffix">%</span>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Refinance Fees</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={refinanceFees}
                onChange={(e) => setRefinanceFees(formatIndianNumberInput(e.target.value))}
                className="calculator-input"
                min="0"
              />
            </div>
          </div>
        </div>

        {result && (
          <div className="calculator-results">
            <div className="results-top-grid">
              <div className="result-card primary refinance-hero-card">
                <div className="result-label">Estimated Savings</div>
                <div className="result-value primary-value">
                  {formatCurrency(result.savings)}
                </div>
              </div>

              <div className="result-grid compact-stats-grid">
                <div className="result-card">
                  <div className="result-label">Current EMI</div>
                  <div className="result-value">{formatCurrency(result.curEmi)}</div>
                </div>
                <div className="result-card">
                  <div className="result-label">New EMI</div>
                  <div className="result-value">{formatCurrency(result.newEmi)}</div>
                </div>
                <div className="result-card">
                  <div className="result-label">Monthly Savings</div>
                  <div className="result-value">{formatCurrency(result.monthlySavings)}</div>
                </div>
                <div className="result-card">
                  <div className="result-label">Break-even</div>
                  <div className="result-value">
                    {result.breakevenMonths ? `${result.breakevenMonths} months` : 'N/A'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LoanRefinanceCalculator;
