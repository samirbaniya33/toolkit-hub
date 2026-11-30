import { useEffect, useState } from 'react';
import './RecurringSavingsGoalCalculator.css';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const RecurringSavingsGoalCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [targetAmount, setTargetAmount] = useState(formatIndianNumberInput('1000000'));
  const [annualReturn, setAnnualReturn] = useState('8');
  const [durationYears, setDurationYears] = useState('5');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const target = parseFormattedNumber(targetAmount);
    const rate = parseFormattedNumber(annualReturn);
    const years = parseFormattedNumber(durationYears);

    if ([target, rate, years].some((v) => isNaN(v)) || target <= 0 || years <= 0) {
      setResult(null);
      return;
    }

    const months = years * 12;
    const monthlyRate = rate / 100 / 12;
    let monthlyContribution = 0;

    if (Math.abs(monthlyRate) < 1e-8) {
      monthlyContribution = target / months;
    } else {
      monthlyContribution = target * monthlyRate / (Math.pow(1 + monthlyRate, months) - 1);
    }

    const totalContribution = monthlyContribution * months;
    const interestEarned = target - totalContribution;

    setResult({
      monthlyContribution,
      totalContribution,
      interestEarned,
      months
    });
  }, [targetAmount, annualReturn, durationYears]);

  const formatCurrency = (amount) => {
    return fmtCurrency(amount, { maximumFractionDigits: 0 });
  };

  return (
    <div className="recurring-savings-calculator">
      <div className="calculator-header">
        <h2>Recurring Savings Goal Calculator</h2>
        <p className="calculator-description">
          Find the monthly savings needed to reach a target amount
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Target Amount</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={targetAmount}
                onChange={(e) => setTargetAmount(formatIndianNumberInput(e.target.value))}
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Expected Annual Return</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={annualReturn}
                onChange={(e) => setAnnualReturn(formatIndianNumberInput(e.target.value))}
                className="calculator-input"
                min="0"
                step="0.1"
              />
              <span className="input-suffix">%</span>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Time Horizon</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={durationYears}
                onChange={(e) => setDurationYears(formatIndianNumberInput(e.target.value))}
                className="calculator-input"
                min="0"
              />
              <span className="input-suffix">Years</span>
            </div>
          </div>
        </div>

        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Monthly Savings Needed</div>
              <div className="result-value primary-value">
                {formatCurrency(result.monthlyContribution)}
              </div>
            </div>
            <div className="result-grid">
              <div className="result-card">
                <div className="result-label">Total Contribution</div>
                <div className="result-value">{formatCurrency(result.totalContribution)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Interest Earned</div>
                <div className="result-value">{formatCurrency(result.interestEarned)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Duration</div>
                <div className="result-value">{result.months} Months</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RecurringSavingsGoalCalculator;
