import { useEffect, useState } from 'react';
import './CreditCardEmiCalculator.css';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const CreditCardEmiCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [balance, setBalance] = useState(formatIndianNumberInput('100000'));
  const [annualRate, setAnnualRate] = useState('18');
  const [tenureMonths, setTenureMonths] = useState('12');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const b = parseFormattedNumber(balance);
    const r = parseFormattedNumber(annualRate);
    const n = parseFormattedNumber(tenureMonths);
    if ([b, r, n].some((v) => isNaN(v)) || b <= 0 || n <= 0) {
      setResult(null);
      return;
    }
    const monthlyRate = r / 100 / 12;
    const emi =
      monthlyRate === 0
        ? b / n
        : (b * monthlyRate * Math.pow(1 + monthlyRate, n)) /
          (Math.pow(1 + monthlyRate, n) - 1);
    const totalPayable = emi * n;
    const totalInterest = totalPayable - b;

    setResult({ emi, totalPayable, totalInterest });
  }, [balance, annualRate, tenureMonths]);

  const formatCurrency = (amount) =>
    fmtCurrency(amount, { maximumFractionDigits: 0 });

  return (
    <div className="credit-card-emi-calculator">
      <div className="calculator-header">
        <h2>Credit Card EMI Calculator</h2>
        <p className="calculator-description">
          Calculate EMI for converting a credit card balance
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Card Balance</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={balance}
                onChange={(e) => setBalance(formatIndianNumberInput(e.target.value))}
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
                value={tenureMonths}
                onChange={(e) => setTenureMonths(formatIndianNumberInput(e.target.value))}
                className="calculator-input"
                min="0"
              />
              <span className="input-suffix">Months</span>
            </div>
          </div>
        </div>

        {result && (
          <div className="calculator-results">
            <div className="results-top-grid">
              <div className="result-card primary credit-emi-hero-card">
                <div className="result-label">Monthly EMI</div>
                <div className="result-value primary-value">{formatCurrency(result.emi)}</div>
              </div>
              <div className="result-grid compact-stats-grid">
                <div className="result-card">
                  <div className="result-label">Total Payable</div>
                  <div className="result-value">{formatCurrency(result.totalPayable)}</div>
                </div>
                <div className="result-card">
                  <div className="result-label">Total Interest</div>
                  <div className="result-value">{formatCurrency(result.totalInterest)}</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CreditCardEmiCalculator;
