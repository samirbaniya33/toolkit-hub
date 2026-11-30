import { useEffect, useState } from 'react';
import './CreditCardInterestCalculator.css';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const CreditCardInterestCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [balance, setBalance] = useState(formatIndianNumberInput('80000'));
  const [annualRate, setAnnualRate] = useState('24');
  const [mode, setMode] = useState('payment'); // payment | months
  const [monthlyPayment, setMonthlyPayment] = useState(formatIndianNumberInput('5000'));
  const [payoffMonths, setPayoffMonths] = useState('18');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const b = parseFormattedNumber(balance);
    const r = parseFormattedNumber(annualRate);
    if (isNaN(b) || isNaN(r) || b <= 0) {
      setResult(null);
      return;
    }
    const monthlyRate = r / 100 / 12;

    if (mode === 'payment') {
      const pmt = parseFormattedNumber(monthlyPayment);
      if (isNaN(pmt) || pmt <= 0) {
        setResult(null);
        return;
      }
      if (pmt <= b * monthlyRate) {
        setResult({ error: 'Monthly payment is too low to reduce the balance.' });
        return;
      }
      const months = Math.log(pmt / (pmt - b * monthlyRate)) / Math.log(1 + monthlyRate);
      const totalPaid = pmt * months;
      const totalInterest = totalPaid - b;
      setResult({
        months,
        totalPaid,
        totalInterest,
        payment: pmt
      });
    } else {
      const months = parseFormattedNumber(payoffMonths);
      if (isNaN(months) || months <= 0) {
        setResult(null);
        return;
      }
      const pmt =
        monthlyRate === 0
          ? b / months
          : (b * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months));
      const totalPaid = pmt * months;
      const totalInterest = totalPaid - b;
      setResult({
        months,
        totalPaid,
        totalInterest,
        payment: pmt
      });
    }
  }, [balance, annualRate, mode, monthlyPayment, payoffMonths]);

  const formatCurrency = (amount) =>
    fmtCurrency(amount, { maximumFractionDigits: 0 });

  return (
    <div className="credit-card-interest-calculator">
      <div className="calculator-header">
        <h2>Credit Card Interest Calculator</h2>
        <p className="calculator-description">
          Estimate interest based on your payoff plan
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Current Balance</label>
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
            <label className="input-label">Calculation Mode</label>
            <div className="input-wrapper">
              <select
                className="calculator-input"
                value={mode}
                onChange={(e) => setMode(e.target.value)}
              >
                <option value="payment">Given Monthly Payment</option>
                <option value="months">Given Payoff Months</option>
              </select>
            </div>
          </div>

          {mode === 'payment' ? (
            <div className="input-group">
              <label className="input-label">Monthly Payment</label>
              <div className="input-wrapper">
                <span className="input-prefix">{currencySymbol}</span>
                <input
                  type="text"
                  value={monthlyPayment}
                  onChange={(e) => setMonthlyPayment(formatIndianNumberInput(e.target.value))}
                  className="calculator-input"
                  min="0"
                />
              </div>
            </div>
          ) : (
            <div className="input-group">
              <label className="input-label">Payoff Months</label>
              <div className="input-wrapper">
                <input
                  type="text"
                  value={payoffMonths}
                  onChange={(e) => setPayoffMonths(formatIndianNumberInput(e.target.value))}
                  className="calculator-input"
                  min="0"
                />
                <span className="input-suffix">Months</span>
              </div>
            </div>
          )}
        </div>

        {result && !result.error && (
          <div className="calculator-results">
            <div className="results-top-grid">
              <div className="result-card primary credit-interest-hero-card">
                <div className="result-label">Monthly Payment</div>
                <div className="result-value primary-value">
                  {formatCurrency(result.payment)}
                </div>
              </div>
              <div className="result-grid compact-stats-grid">
                <div className="result-card">
                  <div className="result-label">Payoff Months</div>
                  <div className="result-value">{result.months.toFixed(1)}</div>
                </div>
                <div className="result-card">
                  <div className="result-label">Total Interest</div>
                  <div className="result-value">{formatCurrency(result.totalInterest)}</div>
                </div>
                <div className="result-card">
                  <div className="result-label">Total Paid</div>
                  <div className="result-value">{formatCurrency(result.totalPaid)}</div>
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

export default CreditCardInterestCalculator;
