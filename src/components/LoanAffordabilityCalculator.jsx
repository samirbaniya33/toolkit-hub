import { useEffect, useState } from 'react';
import './LoanAffordabilityCalculator.css';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const LoanAffordabilityCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [monthlyIncome, setMonthlyIncome] = useState(formatIndianNumberInput('120000'));
  const [monthlyDebt, setMonthlyDebt] = useState(formatIndianNumberInput('20000'));
  const [dtiLimit, setDtiLimit] = useState('40');
  const [annualRate, setAnnualRate] = useState('9');
  const [tenureYears, setTenureYears] = useState('15');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const income = parseFormattedNumber(monthlyIncome);
    const debt = parseFormattedNumber(monthlyDebt);
    const limit = parseFormattedNumber(dtiLimit);
    const rate = parseFormattedNumber(annualRate);
    const years = parseFormattedNumber(tenureYears);

    if ([income, debt, limit, rate, years].some((v) => isNaN(v)) || income <= 0 || years <= 0) {
      setResult(null);
      return;
    }

    const allowableEmi = Math.max(0, (income * limit) / 100 - debt);
    const months = Math.round(years * 12);
    const monthlyRate = rate / 100 / 12;
    const loanAmount =
      monthlyRate === 0
        ? allowableEmi * months
        : allowableEmi * (1 - Math.pow(1 + monthlyRate, -months)) / monthlyRate;

    setResult({
      allowableEmi,
      loanAmount,
      months
    });
  }, [monthlyIncome, monthlyDebt, dtiLimit, annualRate, tenureYears]);

  const formatCurrency = (amount) =>
    fmtCurrency(amount, { maximumFractionDigits: 0 });

  return (
    <div className="loan-affordability-calculator">
      <div className="calculator-header">
        <h2>Loan Affordability Calculator</h2>
        <p className="calculator-description">
          Estimate loan amount based on income and debt obligations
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
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Existing Monthly Debt</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={monthlyDebt}
                onChange={(e) => setMonthlyDebt(formatIndianNumberInput(e.target.value))}
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Debt-to-Income (DTI) Limit</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={dtiLimit}
                onChange={(e) => setDtiLimit(formatIndianNumberInput(e.target.value))}
                className="calculator-input"
                min="0"
                step="1"
              />
              <span className="input-suffix">%</span>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Loan Interest Rate</label>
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
        </div>

        {result && (
          <div className="calculator-results">
            <div className="results-top-grid">
              <div className="result-card primary affordability-hero-card">
                <div className="result-label">Estimated Loan Amount</div>
                <div className="result-value primary-value">
                  {formatCurrency(result.loanAmount)}
                </div>
              </div>

              <div className="result-grid compact-stats-grid">
                <div className="result-card">
                  <div className="result-label">Affordable EMI</div>
                  <div className="result-value">{formatCurrency(result.allowableEmi)}</div>
                </div>
                <div className="result-card">
                  <div className="result-label">Tenure</div>
                  <div className="result-value">{result.months} Months</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LoanAffordabilityCalculator;
