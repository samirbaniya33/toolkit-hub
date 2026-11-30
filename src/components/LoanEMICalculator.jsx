import { useState, useEffect } from 'react';
import './LoanEMICalculator.css';
import { formatIndianNumber, formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';
import { monthlyLoanPayment } from '../utils/loanPayments';

const LoanEMICalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [loanAmount, setLoanAmount] = useState('');
  const [downPayment, setDownPayment] = useState('');
  const [interestRate, setInterestRate] = useState('');
  const [loanTenure, setLoanTenure] = useState('');
  const [tenureType, setTenureType] = useState('months'); // 'months' or 'years'
  const [prepayment, setPrepayment] = useState('');
  const [prepaymentFreq, setPrepaymentFreq] = useState('yearly'); // 'yearly' or 'monthly'
  const [result, setResult] = useState(null);

  // Calculate EMI whenever inputs change
  useEffect(() => {
    if (loanAmount && interestRate && loanTenure) {
      const principal = parseFormattedNumber(loanAmount);
      const rate = parseFormattedNumber(interestRate);
      const tenure = parseFormattedNumber(loanTenure);

      const down = parseFormattedNumber(downPayment) || 0;
      const netPrincipal = principal - down;
      // old: if (!isNaN(principal) && !isNaN(rate) && !isNaN(tenure) && principal > 0 && rate > 0 && tenure > 0)
      if (!isNaN(netPrincipal) && !isNaN(rate) && !isNaN(tenure) && netPrincipal > 0 && rate > 0 && tenure > 0) {
        // old: calculateEMI(principal, rate, tenure)
        calculateEMI(netPrincipal, rate, tenure, principal, down);
      } else {
        setResult(null);
      }
    } else {
      setResult(null);
    }
  }, [loanAmount, downPayment, interestRate, loanTenure, tenureType, prepayment, prepaymentFreq]);

  // old: const calculateEMI = (principal, annualRate, tenure) => {
  const calculateEMI = (principal, annualRate, tenure, totalValue = principal, downPaymentAmt = 0) => {
    const tenureInMonths = tenureType === 'years' ? tenure * 12 : tenure;
    const monthlyRate = annualRate / 12 / 100;

    // Standard EMI
    const emi = monthlyLoanPayment(principal, monthlyRate, tenureInMonths);

    const totalAmount = emi * tenureInMonths;
    const totalInterest = totalAmount - principal;

    // Prepayment calculation
    let prepaymentResult = null;
    const prepayAmt = parseFormattedNumber(prepayment) || 0;

    if (prepayAmt > 0) {
      let balance = principal;
      let totalInterestWithPrepay = 0;
      let monthCount = 0;
      const monthlyPrepay = prepaymentFreq === 'monthly' ? prepayAmt : 0;
      const yearlyPrepay = prepaymentFreq === 'yearly' ? prepayAmt : 0;

      while (balance > 0 && monthCount < tenureInMonths * 3 && monthCount < 1200) {
        monthCount++;
        const interestForMonth = balance * monthlyRate;
        const principalForMonth = emi - interestForMonth + monthlyPrepay;

        // Yearly prepayment at end of each year
        let extraPrepay = 0;
        if (yearlyPrepay > 0 && monthCount % 12 === 0) {
          extraPrepay = yearlyPrepay;
        }

        totalInterestWithPrepay += interestForMonth;
        balance -= (principalForMonth + extraPrepay);

        if (balance <= 0) {
          balance = 0;
          break;
        }
      }

      const interestSaved = totalInterest - totalInterestWithPrepay;
      const timeSaved = tenureInMonths - monthCount;

      prepaymentResult = {
        newTenureMonths: monthCount,
        totalInterestWithPrepay,
        interestSaved: Math.max(0, interestSaved),
        timeSavedMonths: Math.max(0, timeSaved),
      };
    }

    setResult({
      emi,
      totalAmount,
      totalInterest,
      principal,
      totalValue,
      downPaymentAmt,
      tenureInMonths,
      monthlyRate,
      prepaymentResult
    });
  };

  const formatCurrency = (amount) => {
    return fmtCurrency(amount, { maximumFractionDigits: 0 });
  };

  const handleExampleClick = (amount, rate, tenure) => {
    setLoanAmount(formatIndianNumber(amount));
    setInterestRate(rate.toString());
    setLoanTenure(tenure.toString());
    setTenureType('years');
  };

  return (
    <div className="loan-emi-calculator">
      <div className="calculator-header">
        <h2>Loan EMI Calculator</h2>
        <p className="calculator-description">
          Calculate your monthly loan installment with interest breakdown
        </p>
      </div>

      <div className="calculator-body">
        {/* Input Section */}
        <div className="calculator-inputs">
          {/* Loan Amount */}
          <div className="input-group">
            <label className="input-label">Loan Amount</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={loanAmount}
                onChange={(e) => setLoanAmount(formatIndianNumberInput(e.target.value))}
                onBlur={(e) => {
                  const numericValue = parseFormattedNumber(e.target.value);
                  setLoanAmount(Number.isFinite(numericValue) ? formatIndianNumber(numericValue) : '');
                }}
                placeholder="100000"
                className="calculator-input"
                inputMode="numeric"
              />
            </div>
          </div>

          {/* Down Payment (Optional) */}
          <div className="input-group">
            <label className="input-label">Down Payment (Optional)</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={downPayment}
                onChange={(e) => setDownPayment(formatIndianNumberInput(e.target.value))}
                onBlur={(e) => {
                  const numericValue = parseFormattedNumber(e.target.value);
                  setDownPayment(Number.isFinite(numericValue) && numericValue > 0 ? formatIndianNumber(numericValue) : '');
                }}
                placeholder="0"
                className="calculator-input"
                inputMode="numeric"
              />
            </div>
          </div>

          {/* Interest Rate */}
          <div className="input-group">
            <label className="input-label">Interest Rate (Annual)</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={interestRate}
                onChange={(e) => setInterestRate(formatIndianNumberInput(e.target.value))}
                placeholder="10.5"
                className="calculator-input"
                min="0"
                step="0.1"
              />
              <span className="input-suffix">%</span>
            </div>
          </div>

          {/* Loan Tenure */}
          <div className="input-group">
            <label className="input-label">Loan Tenure</label>
            <div className="input-wrapper-with-toggle">
              <input
                type="text"
                value={loanTenure}
                onChange={(e) => setLoanTenure(formatIndianNumberInput(e.target.value))}
                placeholder="12"
                className="calculator-input"
                min="0"
              />
              <div className="tenure-toggle">
                <button
                  className={`toggle-btn ${tenureType === 'months' ? 'active' : ''}`}
                  onClick={() => setTenureType('months')}
                >
                  Months
                </button>
                <button
                  className={`toggle-btn ${tenureType === 'years' ? 'active' : ''}`}
                  onClick={() => setTenureType('years')}
                >
                  Years
                </button>
              </div>
            </div>
          </div>

          {/* Prepayment (Optional) */}
          <div className="input-group">
            <label className="input-label">Prepayment (Optional)</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={prepayment}
                onChange={(e) => setPrepayment(formatIndianNumberInput(e.target.value))}
                placeholder="0"
                className="calculator-input"
                inputMode="numeric"
              />
            </div>
          </div>

          {/* Prepayment Frequency */}
          {prepayment && parseFormattedNumber(prepayment) > 0 && (
            <div className="input-group">
              <label className="input-label">Prepayment Frequency</label>
              <div className="input-wrapper-with-toggle">
                <div className="tenure-toggle">
                  <button
                    className={`toggle-btn ${prepaymentFreq === 'yearly' ? 'active' : ''}`}
                    onClick={() => setPrepaymentFreq('yearly')}
                  >
                    Yearly
                  </button>
                  <button
                    className={`toggle-btn ${prepaymentFreq === 'monthly' ? 'active' : ''}`}
                    onClick={() => setPrepaymentFreq('monthly')}
                  >
                    Monthly
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Results Section */}
        {result && (
          <div className="calculator-results">
            {/* EMI Hero */}
            <div className="result-card primary emi-hero-card">
              <div className="result-label">Monthly EMI</div>
              <div className="result-value primary-value">{formatCurrency(result.emi)}</div>
              <div className="emi-tenure-badge">
                {tenureType === 'years' ? loanTenure + ' years' : (parseFormattedNumber(loanTenure) / 12).toFixed(1) + ' years'} @ {interestRate}%
              </div>
            </div>

            {/* Stats Row */}
            <div className="emi-stats-row">
              {result.downPaymentAmt > 0 && (
                <div className="emi-stat-card">
                  <div className="emi-stat-label">Total Value</div>
                  <div className="emi-stat-value">{formatCurrency(result.totalValue)}</div>
                  <div className="emi-stat-sub">Down: {formatCurrency(result.downPaymentAmt)}</div>
                </div>
              )}
              <div className="emi-stat-card">
                <div className="emi-stat-label">Principal Amount</div>
                <div className="emi-stat-value">{formatCurrency(result.principal)}</div>
                <div className="emi-stat-sub">Loan borrowed</div>
              </div>
              <div className="emi-stat-card">
                <div className="emi-stat-label">Total Interest</div>
                <div className="emi-stat-value" style={{ color: '#6b7280' }}>{formatCurrency(result.totalInterest)}</div>
                <div className="emi-stat-sub">{((result.totalInterest / result.totalAmount) * 100).toFixed(1)}% of total</div>
              </div>
              <div className="emi-stat-card">
                <div className="emi-stat-label">Total Payment</div>
                <div className="emi-stat-value">{formatCurrency(result.totalAmount)}</div>
                <div className="emi-stat-sub">Principal + Interest</div>
              </div>
            </div>

            {/* Payment Breakdown Bar */}
            <div className="emi-breakdown-section">
              <h3 className="emi-breakdown-title">Payment Breakdown</h3>
              <div className="emi-breakdown-bar">
                <div
                  className="emi-breakdown-fill principal"
                  style={{ width: `${(result.principal / result.totalAmount) * 100}%` }}
                >
                  <span>Principal {((result.principal / result.totalAmount) * 100).toFixed(1)}%</span>
                </div>
                <div
                  className="emi-breakdown-fill interest"
                  style={{ width: `${(result.totalInterest / result.totalAmount) * 100}%` }}
                >
                  <span>Interest {((result.totalInterest / result.totalAmount) * 100).toFixed(1)}%</span>
                </div>
              </div>
              <div className="emi-breakdown-legend">
                <div className="emi-legend-item">
                  <span className="emi-legend-dot" style={{ background: '#4b5563' }}></span>
                  <span className="emi-legend-label">Principal:</span>
                  <span className="emi-legend-value">{formatCurrency(result.principal)}</span>
                </div>
                <div className="emi-legend-item">
                  <span className="emi-legend-dot" style={{ background: '#9ca3af' }}></span>
                  <span className="emi-legend-label">Interest:</span>
                  <span className="emi-legend-value">{formatCurrency(result.totalInterest)}</span>
                </div>
              </div>
            </div>

            {/* Formula */}
            <div className="formula-section">
              <h3 className="formula-title">EMI Formula</h3>
              <div className="formula-display">
                EMI = P × r × (1 + r)^n / ((1 + r)^n - 1)
              </div>
              <div className="formula-description">
                <p>Where:</p>
                <ul>
                  <li>P = Principal loan amount: {formatCurrency(result.principal)}</li>
                  <li>r = Monthly interest rate: {(result.monthlyRate * 100).toFixed(4)}%</li>
                  <li>n = Loan tenure in months: {result.tenureInMonths} months</li>
                </ul>
              </div>
            </div>

            {/* Prepayment Impact */}
            {result.prepaymentResult && (
              <div className="formula-section" style={{ marginTop: '16px' }}>
                <h3 className="formula-title">Prepayment Impact</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px', marginTop: '12px' }}>
                  <div style={{ padding: '14px', background: '#f0fdf4', borderRadius: '10px', border: '1px solid #bbf7d0', textAlign: 'center' }}>
                    <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase', marginBottom: '6px' }}>Interest Saved</div>
                    <div style={{ fontSize: '20px', fontWeight: 700, color: '#16a34a' }}>{formatCurrency(result.prepaymentResult.interestSaved)}</div>
                  </div>
                  <div style={{ padding: '14px', background: '#f0fdf4', borderRadius: '10px', border: '1px solid #bbf7d0', textAlign: 'center' }}>
                    <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase', marginBottom: '6px' }}>Time Saved</div>
                    <div style={{ fontSize: '20px', fontWeight: 700, color: '#16a34a' }}>
                      {Math.floor(result.prepaymentResult.timeSavedMonths / 12)}y {result.prepaymentResult.timeSavedMonths % 12}m
                    </div>
                  </div>
                  <div style={{ padding: '14px', background: '#f9fafb', borderRadius: '10px', border: '1px solid #e5e7eb', textAlign: 'center' }}>
                    <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase', marginBottom: '6px' }}>New Tenure</div>
                    <div style={{ fontSize: '20px', fontWeight: 700, color: '#111827' }}>
                      {Math.floor(result.prepaymentResult.newTenureMonths / 12)}y {result.prepaymentResult.newTenureMonths % 12}m
                    </div>
                  </div>
                  <div style={{ padding: '14px', background: '#f9fafb', borderRadius: '10px', border: '1px solid #e5e7eb', textAlign: 'center' }}>
                    <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase', marginBottom: '6px' }}>New Total Interest</div>
                    <div style={{ fontSize: '20px', fontWeight: 700, color: '#111827' }}>{formatCurrency(result.prepaymentResult.totalInterestWithPrepay)}</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Quick Examples */}
      <div className="quick-examples">
        <p className="examples-title">Quick examples</p>
        <p className="examples-subtitle">Fill the form with usable sample values and run the calculator immediately.</p>
        <div className="examples-grid">
          <button
            className="example-button"
            onClick={() => handleExampleClick(500000, 10.5, 5)}
          >
            ₹5L @ 10.5% for 5 years
          </button>
          <button
            className="example-button"
            onClick={() => handleExampleClick(1000000, 9.5, 10)}
          >
            ₹10L @ 9.5% for 10 years
          </button>
          <button
            className="example-button"
            onClick={() => handleExampleClick(2000000, 8.5, 15)}
          >
            ₹20L @ 8.5% for 15 years
          </button>
          <button
            className="example-button"
            onClick={() => handleExampleClick(3000000, 8.0, 20)}
          >
            ₹30L @ 8.0% for 20 years
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoanEMICalculator;
