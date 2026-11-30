import { useState, useEffect } from 'react';
import './SavingsGoalCalculator.css';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const SavingsGoalCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [goalAmount, setGoalAmount] = useState('');
  const [currentSavings, setCurrentSavings] = useState('0');
  const [monthlyContribution, setMonthlyContribution] = useState('');
  const [annualReturn, setAnnualReturn] = useState('8');
  const [timeToGoal, setTimeToGoal] = useState('');
  const [calculationMode, setCalculationMode] = useState('timeNeeded'); // timeNeeded or contributionNeeded
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (calculationMode === 'timeNeeded') {
      // Calculate time needed to reach goal
      if (goalAmount && monthlyContribution && annualReturn) {
        const goal = parseFormattedNumber(goalAmount);
        const current = parseFormattedNumber(currentSavings) || 0;
        const monthly = parseFormattedNumber(monthlyContribution);
        const rate = parseFormattedNumber(annualReturn);

        if (!isNaN(goal) && !isNaN(monthly) && !isNaN(rate) &&
            goal > 0 && monthly > 0 && rate >= 0 && current < goal) {
          calculateTimeNeeded(goal, current, monthly, rate);
        } else {
          setResult(null);
        }
      } else {
        setResult(null);
      }
    } else {
      // Calculate monthly contribution needed
      if (goalAmount && timeToGoal && annualReturn) {
        const goal = parseFormattedNumber(goalAmount);
        const current = parseFormattedNumber(currentSavings) || 0;
        const years = parseFormattedNumber(timeToGoal);
        const rate = parseFormattedNumber(annualReturn);

        if (!isNaN(goal) && !isNaN(years) && !isNaN(rate) &&
            goal > 0 && years > 0 && rate >= 0 && current < goal) {
          calculateContributionNeeded(goal, current, years, rate);
        } else {
          setResult(null);
        }
      } else {
        setResult(null);
      }
    }
  }, [goalAmount, currentSavings, monthlyContribution, annualReturn, timeToGoal, calculationMode]);

  const calculateTimeNeeded = (goal, current, monthly, rate) => {
    const monthlyRate = rate / 12 / 100;
    const remainingGoal = goal - current;

    // If current savings already meet the goal
    if (current >= goal) {
      setResult({
        error: true,
        message: 'Your current savings already meet or exceed your goal!'
      });
      return;
    }

    // Future value of current savings and monthly contributions
    // We need to find n (number of months) such that:
    // FV_current + FV_monthly = Goal
    // current * (1 + r)^n + monthly * [((1 + r)^n - 1) / r] = goal

    let months = 0;
    let futureValue = current;
    const maxMonths = 600; // 50 years limit

    // Iterative approach to find months needed
    while (futureValue < goal && months < maxMonths) {
      months++;
      futureValue = current * Math.pow(1 + monthlyRate, months) +
                    monthly * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate);
    }

    if (months >= maxMonths) {
      setResult({
        error: true,
        message: 'Goal cannot be reached within 50 years with current contribution. Try increasing monthly contribution.'
      });
      return;
    }

    const years = months / 12;
    const totalContributed = current + (monthly * months);
    const totalInterest = futureValue - totalContributed;

    // Year-wise breakdown
    const yearlyBreakdown = [];
    const yearsToShow = Math.min(Math.ceil(years), 10);

    for (let year = 1; year <= yearsToShow; year++) {
      const monthsElapsed = year * 12;
      const yearFV = current * Math.pow(1 + monthlyRate, monthsElapsed) +
                     monthly * ((Math.pow(1 + monthlyRate, monthsElapsed) - 1) / monthlyRate);
      const yearContributed = current + (monthly * monthsElapsed);
      const yearInterest = yearFV - yearContributed;

      yearlyBreakdown.push({
        year,
        balance: yearFV,
        contributed: yearContributed,
        interest: yearInterest,
        percentComplete: (yearFV / goal) * 100
      });
    }

    setResult({
      error: false,
      mode: 'timeNeeded',
      goalAmount: goal,
      currentSavings: current,
      monthlyContribution: monthly,
      annualReturn: rate,
      monthsNeeded: months,
      yearsNeeded: years,
      totalContributed,
      totalInterest,
      finalAmount: futureValue,
      yearlyBreakdown
    });
  };

  const calculateContributionNeeded = (goal, current, years, rate) => {
    const months = years * 12;
    const monthlyRate = rate / 12 / 100;

    // Future value of current savings
    const futureValueCurrent = current * Math.pow(1 + monthlyRate, months);
    const remainingNeeded = goal - futureValueCurrent;

    if (remainingNeeded <= 0) {
      setResult({
        error: true,
        message: 'Your current savings will grow to exceed your goal with investment returns alone. No additional contribution needed!'
      });
      return;
    }

    // Calculate monthly contribution needed
    // FV = PMT * [((1 + r)^n - 1) / r]
    // PMT = FV * r / ((1 + r)^n - 1)
    const monthlyNeeded = remainingNeeded * monthlyRate / (Math.pow(1 + monthlyRate, months) - 1);

    const totalContributed = current + (monthlyNeeded * months);
    const totalInterest = goal - totalContributed;

    // Year-wise breakdown
    const yearlyBreakdown = [];
    const yearsToShow = Math.min(Math.ceil(years), 10);

    for (let year = 1; year <= yearsToShow; year++) {
      const monthsElapsed = year * 12;
      const yearFV = current * Math.pow(1 + monthlyRate, monthsElapsed) +
                     monthlyNeeded * ((Math.pow(1 + monthlyRate, monthsElapsed) - 1) / monthlyRate);
      const yearContributed = current + (monthlyNeeded * monthsElapsed);
      const yearInterest = yearFV - yearContributed;

      yearlyBreakdown.push({
        year,
        balance: yearFV,
        contributed: yearContributed,
        interest: yearInterest,
        percentComplete: (yearFV / goal) * 100
      });
    }

    setResult({
      error: false,
      mode: 'contributionNeeded',
      goalAmount: goal,
      currentSavings: current,
      timeToGoal: years,
      annualReturn: rate,
      monthlyNeeded,
      totalMonths: months,
      totalContributed,
      totalInterest,
      yearlyBreakdown
    });
  };

  const formatCurrency = (amount) => {
    return fmtCurrency(amount, { maximumFractionDigits: 0 });
  };

  const handleExampleClick = (goal, current, monthly, years, rate, mode) => {
    setGoalAmount(goal.toString());
    setCurrentSavings(current.toString());
    setMonthlyContribution(monthly.toString());
    setTimeToGoal(years.toString());
    setAnnualReturn(rate.toString());
    setCalculationMode(mode);
  };

  return (
    <div className="savings-goal-calculator">
      <div className="calculator-header">
        <h2>Savings Goal Calculator</h2>
        <p className="calculator-description">
          Plan your path to reach your financial goals
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="calc-mode-selector-container">
            <label className="input-label">What do you want to calculate?</label>
            <div className="calc-mode-selector">
              <button
                className={`mode-btn ${calculationMode === 'timeNeeded' ? 'active' : ''}`}
                onClick={() => setCalculationMode('timeNeeded')}
              >
                Time Needed
                <span className="mode-desc">How long to reach my goal?</span>
              </button>
              <button
                className={`mode-btn ${calculationMode === 'contributionNeeded' ? 'active' : ''}`}
                onClick={() => setCalculationMode('contributionNeeded')}
              >
                Monthly Contribution
                <span className="mode-desc">How much to save monthly?</span>
              </button>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Savings Goal</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={goalAmount}
                onChange={(e) => setGoalAmount(formatIndianNumberInput(e.target.value))}
                placeholder="1000000"
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Current Savings (Optional)</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={currentSavings}
                onChange={(e) => setCurrentSavings(formatIndianNumberInput(e.target.value))}
                placeholder="0"
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          {calculationMode === 'timeNeeded' ? (
            <div className="input-group">
              <label className="input-label">Monthly Contribution</label>
              <div className="input-wrapper">
                <span className="input-prefix">{currencySymbol}</span>
                <input
                  type="text"
                  value={monthlyContribution}
                  onChange={(e) => setMonthlyContribution(formatIndianNumberInput(e.target.value))}
                  placeholder="10000"
                  className="calculator-input"
                  min="0"
                />
              </div>
            </div>
          ) : (
            <div className="input-group">
              <label className="input-label">Time to Goal</label>
              <div className="input-wrapper">
                <input
                  type="text"
                  value={timeToGoal}
                  onChange={(e) => setTimeToGoal(formatIndianNumberInput(e.target.value))}
                  placeholder="10"
                  className="calculator-input"
                  min="0.5"
                  step="0.5"
                />
                <span className="input-suffix">Years</span>
              </div>
            </div>
          )}

          <div className="input-group">
            <label className="input-label">Expected Annual Return</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={annualReturn}
                onChange={(e) => setAnnualReturn(formatIndianNumberInput(e.target.value))}
                placeholder="8"
                className="calculator-input"
                min="0"
                step="0.1"
              />
              <span className="input-suffix">% per year</span>
            </div>
          </div>
        </div>

        {result && !result.error && (
          <div className="calculator-results">
            {result.mode === 'timeNeeded' ? (
              <div className="result-card primary">
                <div className="result-label">Time Needed to Reach Goal</div>
                <div className="result-value primary-value">
                  {result.yearsNeeded.toFixed(1)} Years
                </div>
                <div className="goal-badge">
                  {result.monthsNeeded} months • Goal: {formatCurrency(result.goalAmount)}
                </div>
              </div>
            ) : (
              <div className="result-card primary">
                <div className="result-label">Monthly Contribution Needed</div>
                <div className="result-value primary-value">
                  {formatCurrency(result.monthlyNeeded)}
                </div>
                <div className="goal-badge">
                  For {result.timeToGoal} years • Goal: {formatCurrency(result.goalAmount)}
                </div>
              </div>
            )}

            <div className="result-grid">
              <div className="result-card">
                <div className="result-label">Total Contributed</div>
                <div className="result-value">{formatCurrency(result.totalContributed)}</div>
                <div className="result-meta">Your Savings</div>
              </div>

              <div className="result-card">
                <div className="result-label">Total Interest Earned</div>
                <div className="result-value interest-value">{formatCurrency(result.totalInterest)}</div>
                <div className="result-meta">Investment Returns</div>
              </div>
            </div>

            <div className="breakdown-section">
              <h3 className="breakdown-title">Goal Breakdown</h3>
              <div className="breakdown-bar">
                <div
                  className="breakdown-segment principal"
                  style={{ width: `${(result.totalContributed / result.goalAmount) * 100}%` }}
                >
                  <span className="segment-label">
                    Contributions: {formatCurrency(result.totalContributed)}
                  </span>
                </div>
                <div
                  className="breakdown-segment interest"
                  style={{ width: `${(result.totalInterest / result.goalAmount) * 100}%` }}
                >
                  <span className="segment-label">
                    Returns: {formatCurrency(result.totalInterest)}
                  </span>
                </div>
              </div>
              <div className="breakdown-legend">
                <div className="legend-item">
                  <div className="legend-color principal"></div>
                  <span>Your Contributions ({((result.totalContributed / result.goalAmount) * 100).toFixed(1)}%)</span>
                </div>
                <div className="legend-item">
                  <div className="legend-color interest"></div>
                  <span>Investment Returns ({((result.totalInterest / result.goalAmount) * 100).toFixed(1)}%)</span>
                </div>
              </div>
            </div>

            <div className="breakdown-section">
              <h3 className="breakdown-title">Savings Summary</h3>
              <div className="summary-grid">
                <div className="summary-item">
                  <span className="summary-label">Savings Goal</span>
                  <span className="summary-value">{formatCurrency(result.goalAmount)}</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Starting Amount</span>
                  <span className="summary-value">{formatCurrency(result.currentSavings)}</span>
                </div>
                {result.mode === 'timeNeeded' ? (
                  <>
                    <div className="summary-item">
                      <span className="summary-label">Monthly Contribution</span>
                      <span className="summary-value">{formatCurrency(result.monthlyContribution)}</span>
                    </div>
                    <div className="summary-item">
                      <span className="summary-label">Time Required</span>
                      <span className="summary-value">{result.yearsNeeded.toFixed(1)} years</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="summary-item">
                      <span className="summary-label">Monthly Contribution Needed</span>
                      <span className="summary-value">{formatCurrency(result.monthlyNeeded)}</span>
                    </div>
                    <div className="summary-item">
                      <span className="summary-label">Time to Goal</span>
                      <span className="summary-value">{result.timeToGoal} years</span>
                    </div>
                  </>
                )}
                <div className="summary-item">
                  <span className="summary-label">Annual Return Rate</span>
                  <span className="summary-value">{result.annualReturn}%</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Return on Investment</span>
                  <span className="summary-value">
                    {((result.totalInterest / result.totalContributed) * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
            </div>

            {result.yearlyBreakdown && result.yearlyBreakdown.length > 0 && (
              <div className="yearly-breakdown-section">
                <h3 className="breakdown-title">Year-by-Year Progress</h3>
                <div className="table-scroll-wrapper">
                  <div className="yearly-breakdown-table">
                    <div className="table-header">
                      <div className="table-cell">Year</div>
                      <div className="table-cell">Balance</div>
                      <div className="table-cell">Contributed</div>
                      <div className="table-cell">Interest</div>
                    </div>
                    {result.yearlyBreakdown.map((item) => (
                      <div key={item.year} className="table-row">
                        <div className="table-cell">{item.year}</div>
                        <div className="table-cell">{formatCurrency(item.balance)}</div>
                        <div className="table-cell">{formatCurrency(item.contributed)}</div>
                        <div className="table-cell">{formatCurrency(item.interest)}</div>
                      </div>
                    ))}
                    {result.mode === 'timeNeeded' && result.yearsNeeded > 10 && (
                      <div className="table-footer">
                        Showing first 10 years only
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="formula-section">
              <h3 className="formula-title">Tips to Reach Your Goal</h3>
              <div className="formula-description">
                <ul>
                  <li><strong>Start Early:</strong> The power of compounding works best over longer periods</li>
                  <li><strong>Automate Savings:</strong> Set up automatic transfers to stay consistent</li>
                  <li><strong>Increase Gradually:</strong> Try to increase contributions by 10% annually</li>
                  <li><strong>Review Regularly:</strong> Check progress quarterly and adjust if needed</li>
                  <li><strong>Emergency Fund:</strong> Maintain 3-6 months expenses separately</li>
                  <li><strong>Diversify:</strong> Spread investments across different asset classes</li>
                </ul>
                <div className="formula-note">
                  <strong>Note:</strong> This calculator assumes a consistent rate of return, which may vary in reality. Actual returns depend on market conditions and investment choices. Consider consulting a financial advisor for personalized advice.
                </div>
              </div>
            </div>
          </div>
        )}

        {result && result.error && (
          <div className="error-result">
            <div className="error-icon"></div>
            <div className="error-message">{result.message}</div>
          </div>
        )}
      </div>

      <div className="quick-examples">
        <p className="examples-title">Quick Examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={() => handleExampleClick(1000000, 0, 10000, 0, 8, 'timeNeeded')}>
            Save ₹10L: ₹10K/month @ 8%
          </button>
          <button className="example-button" onClick={() => handleExampleClick(5000000, 500000, 0, 10, 10, 'contributionNeeded')}>
            ₹50L goal in 10 years
          </button>
          <button className="example-button" onClick={() => handleExampleClick(2000000, 100000, 15000, 0, 12, 'timeNeeded')}>
            ₹20L: ₹15K/month @ 12%
          </button>
          <button className="example-button" onClick={() => handleExampleClick(10000000, 1000000, 0, 15, 10, 'contributionNeeded')}>
            ₹1Cr in 15 years
          </button>
        </div>
      </div>
    </div>
  );
};

export default SavingsGoalCalculator;
