import { useEffect, useState } from 'react';
import './LoanBalanceCalculator.css';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const LoanBalanceCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [principal, setPrincipal] = useState(formatIndianNumberInput('1000000'));
  const [annualRate, setAnnualRate] = useState('9');
  const [tenureYears, setTenureYears] = useState('10');
  const [paymentsMade, setPaymentsMade] = useState('24');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const p = parseFormattedNumber(principal);
    const r = parseFormattedNumber(annualRate);
    const years = parseFormattedNumber(tenureYears);
    const paid = parseFormattedNumber(paymentsMade);
    if ([p, r, years, paid].some((v) => isNaN(v)) || p <= 0 || years <= 0 || paid < 0) {
      setResult(null);
      return;
    }

    const n = Math.round(years * 12);
    const m = Math.min(Math.max(Math.round(paid), 0), n);
    const monthlyRate = r / 100 / 12;

    const emi =
      monthlyRate === 0
        ? p / n
        : (p * monthlyRate * Math.pow(1 + monthlyRate, n)) /
          (Math.pow(1 + monthlyRate, n) - 1);

    let balance = p;
    let totalInterest = 0;
    for (let i = 0; i < m; i += 1) {
      const interest = balance * monthlyRate;
      const principalPaid = emi - interest;
      balance = Math.max(0, balance - principalPaid);
      totalInterest += interest;
    }

    const totalPaid = emi * m;
    const remainingMonths = n - m;

    setResult({
      emi,
      balance,
      totalPaid,
      totalInterest,
      remainingMonths
    });
  }, [principal, annualRate, tenureYears, paymentsMade]);

  const formatCurrency = (amount) =>
    fmtCurrency(amount, { maximumFractionDigits: 0 });

  return (
    <div className="loan-balance-calculator">
      <div className="calculator-header">
        <h2>Loan Balance / Outstanding Calculator</h2>
        <p className="calculator-description">
          See outstanding balance after a number of payments
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Loan Amount</label>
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
            <label className="input-label">Payments Made (Months)</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={paymentsMade}
                onChange={(e) => setPaymentsMade(formatIndianNumberInput(e.target.value))}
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
              <div className="result-card primary balance-hero-card">
                <div className="result-label">Outstanding Balance</div>
                <div className="result-value primary-value">{formatCurrency(result.balance)}</div>
              </div>
              <div className="result-grid compact-stats-grid">
                <div className="result-card">
                  <div className="result-label">Monthly EMI</div>
                  <div className="result-value">{formatCurrency(result.emi)}</div>
                </div>
                <div className="result-card">
                  <div className="result-label">Total Paid So Far</div>
                  <div className="result-value">{formatCurrency(result.totalPaid)}</div>
                </div>
                <div className="result-card">
                  <div className="result-label">Interest Paid So Far</div>
                  <div className="result-value">{formatCurrency(result.totalInterest)}</div>
                </div>
                <div className="result-card">
                  <div className="result-label">Remaining Months</div>
                  <div className="result-value">{result.remainingMonths}</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LoanBalanceCalculator;
