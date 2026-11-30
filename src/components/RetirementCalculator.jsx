import { useState, useEffect } from 'react';
import './RetirementCalculator.css';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import BenchmarkComparisonChart from './BenchmarkComparisonChart';
import { useSettings } from '../contexts/SettingsContext';

const RetirementCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [currentAge, setCurrentAge] = useState('');
  const [retirementAge, setRetirementAge] = useState('60');
  const [lifeExpectancy, setLifeExpectancy] = useState('80');
  const [currentSavings, setCurrentSavings] = useState('');
  const [monthlyInvestment, setMonthlyInvestment] = useState('');
  const [expectedReturn, setExpectedReturn] = useState('12');
  const [inflationRate, setInflationRate] = useState('6');
  const [monthlyExpenseToday, setMonthlyExpenseToday] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (currentAge && retirementAge && lifeExpectancy && currentSavings &&
        monthlyInvestment && expectedReturn && inflationRate && monthlyExpenseToday) {
      const age = parseFormattedNumber(currentAge);
      const retAge = parseFormattedNumber(retirementAge);
      const lifeExp = parseFormattedNumber(lifeExpectancy);
      const savings = parseFormattedNumber(currentSavings);
      const monthly = parseFormattedNumber(monthlyInvestment);
      const returnRate = parseFormattedNumber(expectedReturn);
      const inflation = parseFormattedNumber(inflationRate);
      const expense = parseFormattedNumber(monthlyExpenseToday);

      if (!isNaN(age) && !isNaN(retAge) && !isNaN(lifeExp) && !isNaN(savings) &&
          !isNaN(monthly) && !isNaN(returnRate) && !isNaN(inflation) && !isNaN(expense) &&
          age > 0 && retAge > age && lifeExp > retAge && returnRate > 0 && expense > 0) {
        calculateRetirement(age, retAge, lifeExp, savings, monthly, returnRate, inflation, expense);
      } else {
        setResult(null);
      }
    } else {
      setResult(null);
    }
  }, [currentAge, retirementAge, lifeExpectancy, currentSavings, monthlyInvestment,
      expectedReturn, inflationRate, monthlyExpenseToday]);

  const calculateRetirement = (age, retAge, lifeExp, savings, monthly, returnRate, inflation, expense) => {
    const yearsToRetirement = retAge - age;
    const yearsInRetirement = lifeExp - retAge;
    const monthsToRetirement = yearsToRetirement * 12;
    const monthlyRate = returnRate / 12 / 100;

    // Future value of current savings
    const futureValueSavings = savings * Math.pow(1 + monthlyRate, monthsToRetirement);

    // Future value of monthly investments (SIP)
    const futureValueSIP = monthly *
      (Math.pow(1 + monthlyRate, monthsToRetirement) - 1) /
      monthlyRate *
      (1 + monthlyRate);

    // Total corpus at retirement
    const totalCorpus = futureValueSavings + futureValueSIP;
    const totalInvested = savings + (monthly * monthsToRetirement);

    // Monthly expense at retirement (after inflation)
    const monthlyExpenseAtRetirement = expense * Math.pow(1 + inflation / 100, yearsToRetirement);

    // Annual expense at retirement
    const annualExpenseAtRetirement = monthlyExpenseAtRetirement * 12;

    // Required corpus using present value of annuity formula
    // PV = PMT × [(1 - (1+r)^-n) / r]
    const postRetirementRate = (returnRate - inflation) / 100;
    const requiredCorpus = postRetirementRate > 0
      ? annualExpenseAtRetirement * ((1 - Math.pow(1 + postRetirementRate, -yearsInRetirement)) / postRetirementRate)
      : annualExpenseAtRetirement * yearsInRetirement;

    // Shortfall or surplus
    const shortfall = requiredCorpus - totalCorpus;
    const isSurplus = shortfall < 0;

    // If shortfall, calculate additional monthly investment needed
    let additionalMonthlyNeeded = 0;
    if (shortfall > 0) {
      // PMT = FV * r / ((1+r)^n - 1)
      additionalMonthlyNeeded = (shortfall * monthlyRate) /
        (Math.pow(1 + monthlyRate, monthsToRetirement) - 1);
    }

    setResult({
      currentAge: age,
      retirementAge: retAge,
      lifeExpectancy: lifeExp,
      yearsToRetirement,
      yearsInRetirement,
      currentSavings: savings,
      monthlyInvestment: monthly,
      totalInvested,
      totalCorpus,
      futureValueSavings,
      futureValueSIP,
      monthlyExpenseToday: expense,
      monthlyExpenseAtRetirement,
      annualExpenseAtRetirement,
      requiredCorpus,
      shortfall: Math.abs(shortfall),
      isSurplus,
      additionalMonthlyNeeded,
      returnRate,
      inflationRate: inflation
    });
  };

  const formatCurrency = (amount) => {
    return fmtCurrency(amount, { maximumFractionDigits: 0 });
  };

  const handleExampleClick = (age, retAge, savings, monthly, expense) => {
    setCurrentAge(age.toString());
    setRetirementAge(retAge.toString());
    setCurrentSavings(savings.toString());
    setMonthlyInvestment(monthly.toString());
    setMonthlyExpenseToday(expense.toString());
  };

  return (
    <div className="retirement-calculator">
      <div className="calculator-header">
        <h2>Retirement Calculator</h2>
        <p className="calculator-description">
          Plan your retirement corpus based on expenses and investments
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Current Age</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={currentAge}
                onChange={(e) => setCurrentAge(formatIndianNumberInput(e.target.value))}
                placeholder="30"
                className="calculator-input"
                min="18"
                max="65"
              />
              <span className="input-suffix">Years</span>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Retirement Age</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={retirementAge}
                onChange={(e) => setRetirementAge(formatIndianNumberInput(e.target.value))}
                placeholder="60"
                className="calculator-input"
                min="40"
                max="75"
              />
              <span className="input-suffix">Years</span>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Life Expectancy</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={lifeExpectancy}
                onChange={(e) => setLifeExpectancy(formatIndianNumberInput(e.target.value))}
                placeholder="80"
                className="calculator-input"
                min="60"
                max="100"
              />
              <span className="input-suffix">Years</span>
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
                placeholder="500000"
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Monthly Investment</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={monthlyInvestment}
                onChange={(e) => setMonthlyInvestment(formatIndianNumberInput(e.target.value))}
                placeholder="25000"
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Monthly Expense Today</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={monthlyExpenseToday}
                onChange={(e) => setMonthlyExpenseToday(formatIndianNumberInput(e.target.value))}
                placeholder="50000"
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
                value={expectedReturn}
                onChange={(e) => setExpectedReturn(formatIndianNumberInput(e.target.value))}
                placeholder="12"
                className="calculator-input"
                min="0"
                step="0.1"
              />
              <span className="input-suffix">%</span>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Expected Inflation</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={inflationRate}
                onChange={(e) => setInflationRate(formatIndianNumberInput(e.target.value))}
                placeholder="6"
                className="calculator-input"
                min="0"
                step="0.1"
              />
              <span className="input-suffix">%</span>
            </div>
          </div>
        </div>

        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Retirement Corpus Needed</div>
              <div className="result-value primary-value">{formatCurrency(result.requiredCorpus)}</div>
            </div>

            <div className="result-grid">
              <div className="result-card">
                <div className="result-label">Your Projected Corpus</div>
                <div className="result-value">{formatCurrency(result.totalCorpus)}</div>
                <div className="result-meta">At age {result.retirementAge}</div>
              </div>

              <div className={`result-card ${result.isSurplus ? 'surplus' : 'shortfall'}`}>
                <div className="result-label">{result.isSurplus ? 'Surplus' : 'Shortfall'}</div>
                <div className={`result-value ${result.isSurplus ? 'surplus-value' : 'shortfall-value'}`}>
                  {formatCurrency(result.shortfall)}
                </div>
                <div className="result-meta">
                  {result.isSurplus ? 'You are on track!' : 'Additional savings needed'}
                </div>
              </div>

              {!result.isSurplus && (
                <div className="result-card">
                  <div className="result-label">Additional Monthly Investment</div>
                  <div className="result-value action-value">{formatCurrency(result.additionalMonthlyNeeded)}</div>
                  <div className="result-meta">To meet your goal</div>
                </div>
              )}
            </div>

            <div className="breakdown-section">
              <h3 className="breakdown-title">Corpus Breakdown</h3>

              {/* Donut Chart */}
              <div className="donut-chart-container">
                <svg viewBox="0 0 200 200" className="donut-chart">
                  {(() => {
                    const savingsPct = (result.futureValueSavings / result.totalCorpus) * 100;
                    const sipPct = (result.futureValueSIP / result.totalCorpus) * 100;
                    const radius = 70;
                    const circumference = 2 * Math.PI * radius;
                    const savingsDash = (savingsPct / 100) * circumference;
                    const sipDash = (sipPct / 100) * circumference;

                    return (
                      <>
                        <circle cx="100" cy="100" r={radius} fill="none" stroke="#2196F3" strokeWidth="28"
                          strokeDasharray={`${sipDash} ${circumference}`} strokeDashoffset={-savingsDash}
                          transform="rotate(-90 100 100)" className="donut-segment" />
                        <circle cx="100" cy="100" r={radius} fill="none" stroke="#4CAF50" strokeWidth="28"
                          strokeDasharray={`${savingsDash} ${circumference}`}
                          transform="rotate(-90 100 100)" className="donut-segment" />
                      </>
                    );
                  })()}
                  <text x="100" y="95" textAnchor="middle" className="donut-center-label">Corpus</text>
                  <text x="100" y="115" textAnchor="middle" className="donut-center-value">{formatCurrency(result.totalCorpus)}</text>
                </svg>

                <div className="donut-legend">
                  <div className="donut-legend-item">
                    <span className="donut-legend-color" style={{ background: '#4CAF50' }}></span>
                    <div className="donut-legend-text">
                      <span className="donut-legend-label">From Current Savings</span>
                      <span className="donut-legend-value">{formatCurrency(result.futureValueSavings)}</span>
                      <span className="donut-legend-pct">{((result.futureValueSavings / result.totalCorpus) * 100).toFixed(1)}%</span>
                    </div>
                  </div>
                  <div className="donut-legend-item">
                    <span className="donut-legend-color" style={{ background: '#2196F3' }}></span>
                    <div className="donut-legend-text">
                      <span className="donut-legend-label">From Monthly SIP</span>
                      <span className="donut-legend-value">{formatCurrency(result.futureValueSIP)}</span>
                      <span className="donut-legend-pct">{((result.futureValueSIP / result.totalCorpus) * 100).toFixed(1)}%</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <BenchmarkComparisonChart
              investmentAmount={result.totalInvested}
              finalValue={result.totalCorpus}
              years={result.yearsToRetirement}
              monthlyInvestment={result.monthlyInvestment}
              mode="sip"
              label="Your Retirement Plan"
            />

            <div className="formula-section">
              <h3 className="formula-title">Retirement Plan Summary</h3>
              <div className="formula-description">
                <ul>
                  <li><strong>Working Years:</strong> {result.yearsToRetirement} years (Age {result.currentAge} to {result.retirementAge})</li>
                  <li><strong>Retirement Years:</strong> {result.yearsInRetirement} years (Age {result.retirementAge} to {result.lifeExpectancy})</li>
                  <li><strong>Total Investment:</strong> {formatCurrency(result.totalInvested)}</li>
                  <li><strong>Monthly Expense Today:</strong> {formatCurrency(result.monthlyExpenseToday)}</li>
                  <li><strong>Monthly Expense at Retirement:</strong> {formatCurrency(result.monthlyExpenseAtRetirement)}</li>
                  <li><strong>Annual Expense at Retirement:</strong> {formatCurrency(result.annualExpenseAtRetirement)}</li>
                  <li><strong>Expected Return:</strong> {result.returnRate}% per year</li>
                  <li><strong>Expected Inflation:</strong> {result.inflationRate}% per year</li>
                </ul>
                <div className="formula-note">
                  <strong>Note:</strong> This calculation assumes constant monthly investment and considers inflation impact on your expenses. Post-retirement returns are assumed to be inflation-adjusted.
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="quick-examples">
        <p className="examples-title">Quick Examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={() => handleExampleClick(30, 60, 500000, 25000, 50000)}>
            Age 30, ₹5L savings, ₹25K/month
          </button>
          <button className="example-button" onClick={() => handleExampleClick(35, 60, 1000000, 50000, 75000)}>
            Age 35, ₹10L savings, ₹50K/month
          </button>
          <button className="example-button" onClick={() => handleExampleClick(40, 60, 2000000, 75000, 100000)}>
            Age 40, ₹20L savings, ₹75K/month
          </button>
          <button className="example-button" onClick={() => handleExampleClick(25, 60, 100000, 15000, 30000)}>
            Age 25, ₹1L savings, ₹15K/month
          </button>
        </div>
      </div>
    </div>
  );
};

export default RetirementCalculator;
