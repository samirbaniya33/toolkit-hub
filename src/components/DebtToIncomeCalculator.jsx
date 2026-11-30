import { useEffect, useState } from 'react';
import './DebtToIncomeCalculator.css';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const DebtToIncomeCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [monthlyIncome, setMonthlyIncome] = useState(formatIndianNumberInput('100000'));
  const [monthlyDebt, setMonthlyDebt] = useState(formatIndianNumberInput('30000'));
  const [result, setResult] = useState(null);

  useEffect(() => {
    const income = parseFormattedNumber(monthlyIncome);
    const debt = parseFormattedNumber(monthlyDebt);
    if (isNaN(income) || isNaN(debt) || income <= 0 || debt < 0) {
      setResult(null);
      return;
    }
    const dti = (debt / income) * 100;
    setResult({ dti, income, debt });
  }, [monthlyIncome, monthlyDebt]);

  const formatCurrency = (amount) =>
    fmtCurrency(amount, { maximumFractionDigits: 0 });

  return (
    <div className="dti-calculator">
      <div className="calculator-header">
        <h2>Debt-to-Income Ratio Calculator</h2>
        <p className="calculator-description">
          Measure your monthly debt burden against income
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
            <label className="input-label">Monthly Debt Payments</label>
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
        </div>

        {result && (
          <div className="calculator-results">
            <div className="results-top-grid">
              <div className="result-card primary dti-hero-card">
                <div className="result-label">Debt-to-Income Ratio</div>
                <div className="result-value primary-value">{result.dti.toFixed(1)}%</div>
              </div>
              <div className="result-grid compact-stats-grid">
                <div className="result-card">
                  <div className="result-label">Monthly Income</div>
                  <div className="result-value">{formatCurrency(result.income)}</div>
                </div>
                <div className="result-card">
                  <div className="result-label">Monthly Debt</div>
                  <div className="result-value">{formatCurrency(result.debt)}</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DebtToIncomeCalculator;
