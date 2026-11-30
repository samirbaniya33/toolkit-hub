import { useEffect, useState } from 'react';
import './EmergencyFundCalculator.css';
import FinanceMiniChart from './FinanceMiniChart';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const EmergencyFundCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [monthlyExpenses, setMonthlyExpenses] = useState('');
  const [monthsTarget, setMonthsTarget] = useState('6');
  const [currentSavings, setCurrentSavings] = useState('0');
  const [monthlySavings, setMonthlySavings] = useState('0');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const expenses = parseFormattedNumber(monthlyExpenses);
    const months = parseFormattedNumber(monthsTarget);
    const savings = parseFormattedNumber(currentSavings) || 0;
    const monthlySave = parseFormattedNumber(monthlySavings) || 0;

    if (expenses > 0 && months > 0) {
      const target = expenses * months;
      const gap = Math.max(0, target - savings);
      const monthsToGoal = monthlySave > 0 ? Math.ceil(gap / monthlySave) : null;

      setResult({
        expenses,
        months,
        target,
        savings,
        gap,
        monthlySave,
        monthsToGoal
      });
    } else {
      setResult(null);
    }
  }, [monthlyExpenses, monthsTarget, currentSavings, monthlySavings]);

  const formatCurrency = (amount) => {
    return fmtCurrency(amount, { maximumFractionDigits: 0 });
  };

  return (
    <div className="emergency-fund-calculator">
      <div className="calculator-header">
        <h2>Emergency Fund Calculator</h2>
        <p className="calculator-description">
          Estimate your emergency fund target and time to reach it
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Monthly Expenses</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={monthlyExpenses}
                onChange={(e) => setMonthlyExpenses(formatIndianNumberInput(e.target.value))}
                placeholder="50000"
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Target Months</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={monthsTarget}
                onChange={(e) => setMonthsTarget(formatIndianNumberInput(e.target.value))}
                placeholder="6"
                className="calculator-input"
                min="1"
                step="1"
              />
              <span className="input-suffix">Months</span>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Current Savings</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={currentSavings}
                onChange={(e) => setCurrentSavings(formatIndianNumberInput(e.target.value))}
                placeholder="100000"
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Monthly Savings</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={monthlySavings}
                onChange={(e) => setMonthlySavings(formatIndianNumberInput(e.target.value))}
                placeholder="15000"
                className="calculator-input"
                min="0"
              />
            </div>
          </div>
        </div>

        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Target Fund</div>
              <div className="result-value primary-value">{formatCurrency(result.target)}</div>
            </div>
            <div className="result-grid">
              <div className="result-card">
                <div className="result-label">Current Savings</div>
                <div className="result-value">{formatCurrency(result.savings)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Gap Remaining</div>
                <div className="result-value">{formatCurrency(result.gap)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Months to Goal</div>
                <div className="result-value">
                  {result.monthsToGoal === null ? '—' : `${result.monthsToGoal} months`}
                </div>
              </div>
            </div>
            {/* <FinanceMiniChart
              title="Emergency Fund Progress"
              valueFormatter={formatCurrency}
              items={[
                { label: 'Target', value: result.target, color: 'linear-gradient(180deg, #2f80ed 0%, #1f5bb3 100%)' },
                { label: 'Saved', value: result.savings, color: 'linear-gradient(180deg, #16a085 0%, #117c68 100%)' },
                { label: 'Gap', value: result.gap, color: 'linear-gradient(180deg, #e67e22 0%, #d26912 100%)' },
              ]}
            /> */}
          </div>
        )}
      </div>
    </div>
  );
};

export default EmergencyFundCalculator;
