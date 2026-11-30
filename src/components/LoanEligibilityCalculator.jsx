import { useState, useEffect } from 'react';
import './LoanEligibilityCalculator.css';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const LoanEligibilityCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [monthlyIncome, setMonthlyIncome] = useState('');
  const [monthlyObligations, setMonthlyObligations] = useState('');
  const [interestRate, setInterestRate] = useState('');
  const [loanTenure, setLoanTenure] = useState('');
  const [tenureType, setTenureType] = useState('years'); // 'months' or 'years'
  const [foirPercent, setFoirPercent] = useState(50);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (monthlyIncome && interestRate && loanTenure) {
      const income = parseFormattedNumber(monthlyIncome);
      const obligations = parseFormattedNumber(monthlyObligations || 0);
      const rate = parseFormattedNumber(interestRate);
      const tenure = parseFormattedNumber(loanTenure);

      if (
        !isNaN(income) &&
        !isNaN(obligations) &&
        !isNaN(rate) &&
        !isNaN(tenure) &&
        income > 0 &&
        rate > 0 &&
        tenure > 0 &&
        obligations >= 0
      ) {
        calculateEligibility(income, obligations, rate, tenure);
      } else {
        setResult(null);
      }
    } else {
      setResult(null);
    }
  }, [monthlyIncome, monthlyObligations, interestRate, loanTenure, tenureType, foirPercent]);

  const calculateEligibility = (income, obligations, annualRate, tenure) => {
    const tenureInMonths = tenureType === 'years' ? tenure * 12 : tenure;
    const monthlyRate = annualRate / 12 / 100;

    const disposableIncome = Math.max(income - obligations, 0);
    const maxEmi = disposableIncome * (foirPercent / 100);

    if (monthlyRate === 0 || tenureInMonths === 0) {
      setResult(null);
      return;
    }

    const factor = Math.pow(1 + monthlyRate, tenureInMonths);
    const eligibleLoan = maxEmi * (factor - 1) / (monthlyRate * factor);
    const totalPayable = maxEmi * tenureInMonths;
    const totalInterest = totalPayable - eligibleLoan;

    setResult({
      eligibleLoan,
      maxEmi,
      disposableIncome,
      totalPayable,
      totalInterest,
      tenureInMonths
    });
  };

  const formatCurrency = (amount) => {
    if (!isFinite(amount)) return '₹0';
    return fmtCurrency(amount, { maximumFractionDigits: 0 });
  };

  return (
    <div className="loan-eligibility-calculator">
      <div className="calculator-header">
        <h2>Loan Eligibility Calculator</h2>
        <p className="calculator-description">
          Estimate how much loan you may qualify for based on income and obligations
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Monthly Income</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={monthlyIncome}
                onChange={(e) => setMonthlyIncome(formatIndianNumberInput(e.target.value))}
                placeholder="75000"
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Monthly Obligations</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={monthlyObligations}
                onChange={(e) => setMonthlyObligations(formatIndianNumberInput(e.target.value))}
                placeholder="15000"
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
                placeholder="9.5"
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
                placeholder="20"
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

          <div className="input-group">
            <label className="input-label">FOIR (Eligibility %)</label>
            <div className="foir-control">
              <input
                type="range"
                min="30"
                max="70"
                step="1"
                value={foirPercent}
                onChange={(e) => setFoirPercent(parseInt(e.target.value, 10))}
                className="foir-slider"
              />
              <div className="foir-value">{foirPercent}%</div>
            </div>
            <div className="foir-hint">Typical range is 40% - 60%</div>
          </div>
        </div>

        {result && (
          <div className="calculator-results">
            <div className="results-top-grid">
              <div className="result-card primary eligibility-hero-card">
                <div className="result-label">Estimated Eligible Loan</div>
                <div className="result-value primary-value">{formatCurrency(result.eligibleLoan)}</div>
              </div>

              <div className="result-grid compact-stats-grid">
                <div className="result-card">
                  <div className="result-label">Max Monthly EMI</div>
                  <div className="result-value">{formatCurrency(result.maxEmi)}</div>
                </div>

                <div className="result-card">
                  <div className="result-label">Disposable Income</div>
                  <div className="result-value">{formatCurrency(result.disposableIncome)}</div>
                </div>

                <div className="result-card">
                  <div className="result-label">Total Interest</div>
                  <div className="result-value interest-value">{formatCurrency(result.totalInterest)}</div>
                </div>

                <div className="result-card">
                  <div className="result-label">Total Payable</div>
                  <div className="result-value">{formatCurrency(result.totalPayable)}</div>
                </div>
              </div>
            </div>

            <div className="eligibility-note">
              Results are indicative. Actual eligibility depends on lender policies and credit profile.
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LoanEligibilityCalculator;
