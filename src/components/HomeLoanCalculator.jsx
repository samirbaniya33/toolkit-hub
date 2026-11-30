import { useState, useEffect } from 'react';
import './HomeLoanCalculator.css';
import { formatIndianNumber, formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const HomeLoanCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [loanAmount, setLoanAmount] = useState('');
  const [downPayment, setDownPayment] = useState('');
  const [interestRate, setInterestRate] = useState('');
  const [loanTenure, setLoanTenure] = useState('');
  const [tenureType, setTenureType] = useState('years'); // years or months
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (loanAmount && interestRate && loanTenure) {
      const amount = parseFormattedNumber(loanAmount);
      const down = parseFormattedNumber(downPayment) || 0;
      const principal = amount - down; // net loan after down payment
      const rate = parseFormattedNumber(interestRate);
      const tenure = parseFormattedNumber(loanTenure);

      // old: if (!isNaN(amount) && !isNaN(rate) && !isNaN(tenure) && amount > 0 && rate > 0 && tenure > 0)
      if (!isNaN(principal) && !isNaN(rate) && !isNaN(tenure) &&
          principal > 0 && rate > 0 && tenure > 0) {
        // old: calculateHomeLoan(amount, rate, tenure, tenureType)
        calculateHomeLoan(principal, rate, tenure, tenureType, amount, down);
      } else {
        setResult(null);
      }
    } else {
      setResult(null);
    }
  }, [loanAmount, downPayment, interestRate, loanTenure, tenureType]);

  // old: const calculateHomeLoan = (principal, annualRate, tenure, type) => {
  const calculateHomeLoan = (principal, annualRate, tenure, type, propertyValue = principal, downPaymentAmt = 0) => {
    // Convert to months
    const months = type === 'years' ? tenure * 12 : tenure;
    const years = type === 'years' ? tenure : tenure / 12;

    // Monthly interest rate
    const monthlyRate = annualRate / 12 / 100;

    // Calculate EMI using formula: P * r * (1+r)^n / ((1+r)^n - 1)
    const emi = principal * monthlyRate * Math.pow(1 + monthlyRate, months) /
                (Math.pow(1 + monthlyRate, months) - 1);

    const totalPayment = emi * months;
    const totalInterest = totalPayment - principal;

    // Year-wise breakdown
    const yearlyBreakdown = [];
    let remainingPrincipal = principal;

    for (let year = 1; year <= Math.ceil(years); year++) {
      const monthsInYear = year === Math.ceil(years) ? months % 12 || 12 : 12;
      let yearPrincipal = 0;
      let yearInterest = 0;

      for (let month = 1; month <= monthsInYear; month++) {
        const interest = remainingPrincipal * monthlyRate;
        const principalPaid = emi - interest;

        yearInterest += interest;
        yearPrincipal += principalPaid;
        remainingPrincipal -= principalPaid;
      }

      yearlyBreakdown.push({
        year,
        principalPaid: yearPrincipal,
        interestPaid: yearInterest,
        totalPaid: yearPrincipal + yearInterest,
        balance: Math.max(0, remainingPrincipal)
      });

      if (remainingPrincipal <= 0) break;
    }

    setResult({
      loanAmount: principal,
      propertyValue,
      downPaymentAmt,
      interestRate: annualRate,
      tenure: months,
      tenureYears: years,
      emi,
      totalPayment,
      totalInterest,
      yearlyBreakdown,
      principalPercentage: (principal / totalPayment) * 100,
      interestPercentage: (totalInterest / totalPayment) * 100
    });
  };

  const formatCurrency = (amount) => {
    return fmtCurrency(amount, { maximumFractionDigits: 0 });
  };

  const handleExampleClick = (amount, rate, tenure, type) => {
    setLoanAmount(formatIndianNumber(amount));
    setInterestRate(rate.toString());
    setLoanTenure(tenure.toString());
    setTenureType(type);
  };

  return (
    <div className="home-loan-calculator">
      <div className="calculator-header">
        <h2>Home Loan Calculator</h2>
        <p className="calculator-description">
          Calculate your home loan EMI, total interest, and repayment schedule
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
                value={loanAmount}
                onChange={(e) => setLoanAmount(formatIndianNumberInput(e.target.value))}
                onBlur={(e) => {
                  const numericValue = parseFormattedNumber(e.target.value);
                  setLoanAmount(Number.isFinite(numericValue) ? formatIndianNumber(numericValue) : '');
                }}
                placeholder="5000000"
                className="calculator-input"
                inputMode="numeric"
              />
            </div>
          </div>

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

          <div className="input-group">
            <label className="input-label">Interest Rate (Annual)</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={interestRate}
                onChange={(e) => setInterestRate(formatIndianNumberInput(e.target.value))}
                placeholder="8.5"
                className="calculator-input"
                min="0"
                step="0.1"
              />
              <span className="input-suffix">%</span>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Loan Tenure</label>
            <div className="input-wrapper-with-toggle">
              <input
                type="text"
                value={loanTenure}
                onChange={(e) => setLoanTenure(formatIndianNumberInput(e.target.value))}
                placeholder={tenureType === 'years' ? '20' : '240'}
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
        </div>

        {result && (
          <div className="calculator-results">
            <div className="home-loan-summary-layout">
              <div className="result-card primary">
                <div className="result-label">Monthly EMI</div>
                <div className="result-value primary-value">{formatCurrency(result.emi)}</div>
                <div className="tenure-badge">{result.tenureYears.toFixed(1)} years @ {result.interestRate}%</div>
              </div>

              <div className="result-grid">
                {result.downPaymentAmt > 0 && (
                  <div className="result-card">
                    <div className="result-label">Property Value</div>
                    <div className="result-value">{formatCurrency(result.propertyValue)}</div>
                    <div className="result-meta">Down payment: {formatCurrency(result.downPaymentAmt)}</div>
                  </div>
                )}
                <div className="result-card">
                  <div className="result-label">Principal Amount</div>
                  <div className="result-value">{formatCurrency(result.loanAmount)}</div>
                  <div className="result-meta">Loan borrowed</div>
                </div>

                <div className="result-card">
                  <div className="result-label">Total Interest</div>
                  <div className="result-value interest-value">{formatCurrency(result.totalInterest)}</div>
                  <div className="result-meta">{result.interestPercentage.toFixed(1)}% of total</div>
                </div>

                <div className="result-card">
                  <div className="result-label">Total Payment</div>
                  <div className="result-value total-value">{formatCurrency(result.totalPayment)}</div>
                  <div className="result-meta">Principal + Interest</div>
                </div>
              </div>

              <div className="breakdown-section">
                <h3 className="breakdown-title">Payment Breakdown</h3>
                <div className="breakdown-bar">
                  <div
                    className="breakdown-segment principal"
                    style={{ width: `${result.principalPercentage}%` }}
                  >
                    <span className="segment-label">
                      Principal {result.principalPercentage.toFixed(1)}%
                    </span>
                  </div>
                  <div
                    className="breakdown-segment interest"
                    style={{ width: `${result.interestPercentage}%` }}
                  >
                    <span className="segment-label">
                      Interest {result.interestPercentage.toFixed(1)}%
                    </span>
                  </div>
                </div>
                <div className="breakdown-legend">
                  <div className="legend-item">
                    <span className="legend-color principal"></span>
                    <span>Principal: {formatCurrency(result.loanAmount)}</span>
                  </div>
                  <div className="legend-item">
                    <span className="legend-color interest"></span>
                    <span>Interest: {formatCurrency(result.totalInterest)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="home-loan-details-layout">
              <div className="yearly-breakdown-section">
                <h3 className="breakdown-title">Year-wise Repayment Schedule</h3>
                <div className="table-scroll-wrapper">
                  <div className="yearly-breakdown-table">
                    <div className="table-header">
                      <div className="table-cell">Year</div>
                      <div className="table-cell">Principal Paid</div>
                      <div className="table-cell">Interest Paid</div>
                      <div className="table-cell">Outstanding Balance</div>
                    </div>
                    {result.yearlyBreakdown.slice(0, 10).map((year) => (
                      <div key={year.year} className="table-row">
                        <div className="table-cell">{year.year}</div>
                        <div className="table-cell">{formatCurrency(year.principalPaid)}</div>
                        <div className="table-cell">{formatCurrency(year.interestPaid)}</div>
                        <div className="table-cell">{formatCurrency(year.balance)}</div>
                      </div>
                    ))}
                    {result.yearlyBreakdown.length > 10 && (
                      <div className="table-footer">
                        Showing first 10 years of {result.yearlyBreakdown.length} total years
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="formula-section">
                <h3 className="formula-title">EMI Calculation Formula</h3>
                <div className="formula-display">
                  EMI = P × r × (1+r)ⁿ / ((1+r)ⁿ - 1)
                </div>
                <div className="formula-description">
                  <p>Where:</p>
                  <ul>
                    <li>P = Principal loan amount: {formatCurrency(result.loanAmount)}</li>
                    <li>r = Monthly interest rate: {(result.interestRate / 12).toFixed(4)}% ({result.interestRate}% / 12)</li>
                    <li>n = Total number of months: {result.tenure} months</li>
                  </ul>
                  <div className="formula-note">
                    <strong>Note:</strong> Home loan interest rates vary by lender, loan amount, credit score, and market conditions. This calculator provides estimates based on the inputs. Actual EMI may differ slightly due to processing fees, insurance, and other charges.
                  </div>
                </div>
              </div>

              <div className="formula-section">
                <h3 className="formula-title">Home Loan Tips</h3>
                <div className="formula-description">
                  <ul>
                    <li><strong>Down Payment:</strong> Typically 10-20% of property value. Higher down payment = lower EMI</li>
                    <li><strong>Tax Benefits:</strong> Section 80C (principal up to ₹1.5L), Section 24(b) (interest up to ₹2L)</li>
                    <li><strong>Credit Score:</strong> 750+ score helps get better interest rates</li>
                    <li><strong>Prepayment:</strong> Consider making prepayments to reduce total interest</li>
                    <li><strong>Fixed vs Floating:</strong> Fixed rates remain constant, floating rates change with market</li>
                    <li><strong>Processing Fee:</strong> Usually 0.5-1% of loan amount</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="quick-examples">
        <p className="examples-title">Quick Examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={() => handleExampleClick(3000000, 8.5, 20, 'years')}>
            ₹30L @ 8.5% for 20 years
          </button>
          <button className="example-button" onClick={() => handleExampleClick(5000000, 9, 15, 'years')}>
            ₹50L @ 9% for 15 years
          </button>
          <button className="example-button" onClick={() => handleExampleClick(7500000, 8.75, 25, 'years')}>
            ₹75L @ 8.75% for 25 years
          </button>
          <button className="example-button" onClick={() => handleExampleClick(10000000, 8.25, 30, 'years')}>
            ₹1Cr @ 8.25% for 30 years
          </button>
        </div>
      </div>
    </div>
  );
};

export default HomeLoanCalculator;
