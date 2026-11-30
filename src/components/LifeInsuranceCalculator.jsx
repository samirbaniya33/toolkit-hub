import { useState, useEffect } from 'react';
import './LifeInsuranceCalculator.css';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const LifeInsuranceCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [age, setAge] = useState('');
  const [annualIncome, setAnnualIncome] = useState('');
  const [existingLoans, setExistingLoans] = useState('0');
  const [dependents, setDependents] = useState('2');
  const [yearsOfSupport, setYearsOfSupport] = useState('20');
  const [existingCoverage, setExistingCoverage] = useState('0');
  const [liquidAssets, setLiquidAssets] = useState('0');
  const [annualExpenses, setAnnualExpenses] = useState('');
  const [calculationMethod, setCalculationMethod] = useState('income'); // income or needs
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (calculationMethod === 'income') {
      // Income Replacement Method
      if (age && annualIncome) {
        const currentAge = parseFormattedNumber(age);
        const income = parseFormattedNumber(annualIncome);
        const loans = parseFormattedNumber(existingLoans) || 0;
        const coverage = parseFormattedNumber(existingCoverage) || 0;
        const assets = parseFormattedNumber(liquidAssets) || 0;

        if (!isNaN(currentAge) && !isNaN(income) &&
            currentAge >= 18 && currentAge <= 65 && income > 0) {
          calculateIncomeMethod(currentAge, income, loans, coverage, assets);
        } else {
          setResult(null);
        }
      } else {
        setResult(null);
      }
    } else {
      // Needs-Based Method
      if (age && annualExpenses && dependents && yearsOfSupport) {
        const currentAge = parseFormattedNumber(age);
        const expenses = parseFormattedNumber(annualExpenses);
        const deps = parseFormattedNumber(dependents);
        const years = parseFormattedNumber(yearsOfSupport);
        const loans = parseFormattedNumber(existingLoans) || 0;
        const coverage = parseFormattedNumber(existingCoverage) || 0;
        const assets = parseFormattedNumber(liquidAssets) || 0;

        if (!isNaN(currentAge) && !isNaN(expenses) && !isNaN(deps) && !isNaN(years) &&
            currentAge >= 18 && currentAge <= 65 && expenses > 0 && years > 0) {
          calculateNeedsMethod(currentAge, expenses, deps, years, loans, coverage, assets);
        } else {
          setResult(null);
        }
      } else {
        setResult(null);
      }
    }
  }, [age, annualIncome, existingLoans, dependents, yearsOfSupport, existingCoverage,
      liquidAssets, annualExpenses, calculationMethod]);

  const calculateIncomeMethod = (currentAge, income, loans, coverage, assets) => {
    // Income Replacement: 10-15x annual income (using 12x as standard)
    const incomeMultiplier = 12;
    const baseNeeded = income * incomeMultiplier;

    // Add outstanding loans
    const totalNeeded = baseNeeded + loans;

    // Subtract existing coverage and liquid assets
    const additionalNeeded = Math.max(0, totalNeeded - coverage - assets);

    // Calculate working years remaining (assuming retirement at 60)
    const retirementAge = 60;
    const workingYearsLeft = Math.max(0, retirementAge - currentAge);

    // Estimate monthly premium (rough estimate: 0.5% of coverage per year for term insurance)
    const estimatedAnnualPremium = (additionalNeeded * 0.005);
    const estimatedMonthlyPremium = estimatedAnnualPremium / 12;

    setResult({
      error: false,
      method: 'income',
      age: currentAge,
      annualIncome: income,
      recommendedCoverage: totalNeeded,
      additionalNeeded,
      existingLoans: loans,
      existingCoverage: coverage,
      liquidAssets: assets,
      workingYearsLeft,
      incomeMultiplier,
      estimatedAnnualPremium,
      estimatedMonthlyPremium,
      coverageBreakdown: {
        incomeReplacement: baseNeeded,
        loans: loans,
        total: totalNeeded
      }
    });
  };

  const calculateNeedsMethod = (currentAge, expenses, deps, years, loans, coverage, assets) => {
    // Future expenses for dependents (with 5% inflation adjustment)
    const inflationRate = 0.05;
    let futureExpenses = 0;

    for (let year = 1; year <= years; year++) {
      futureExpenses += expenses * Math.pow(1 + inflationRate, year - 1);
    }

    // Education fund for children (assuming ₹25L per child for higher education)
    const educationPerChild = 2500000;
    const educationFund = deps * educationPerChild;

    // Emergency fund (1 year of expenses)
    const emergencyFund = expenses;

    // Total needs
    const totalNeeds = futureExpenses + educationFund + emergencyFund + loans;

    // Subtract existing coverage and liquid assets
    const additionalNeeded = Math.max(0, totalNeeds - coverage - assets);

    // Calculate working years remaining
    const retirementAge = 60;
    const workingYearsLeft = Math.max(0, retirementAge - currentAge);

    // Estimate monthly premium
    const estimatedAnnualPremium = (additionalNeeded * 0.005);
    const estimatedMonthlyPremium = estimatedAnnualPremium / 12;

    setResult({
      error: false,
      method: 'needs',
      age: currentAge,
      annualExpenses: expenses,
      dependents: deps,
      yearsOfSupport: years,
      recommendedCoverage: totalNeeds,
      additionalNeeded,
      existingLoans: loans,
      existingCoverage: coverage,
      liquidAssets: assets,
      workingYearsLeft,
      estimatedAnnualPremium,
      estimatedMonthlyPremium,
      coverageBreakdown: {
        futureExpenses,
        educationFund,
        emergencyFund,
        loans,
        total: totalNeeds
      }
    });
  };

  const formatCurrency = (amount) => {
    return fmtCurrency(amount, { maximumFractionDigits: 0 });
  };

  const handleExampleClick = (ageVal, income, expenses, deps, years, loans, method) => {
    setAge(ageVal.toString());
    setAnnualIncome(income.toString());
    setAnnualExpenses(expenses.toString());
    setDependents(deps.toString());
    setYearsOfSupport(years.toString());
    setExistingLoans(loans.toString());
    setCalculationMethod(method);
  };

  return (
    <div className="life-insurance-calculator">
      <div className="calculator-header">
        <h2>Life Insurance Calculator</h2>
        <p className="calculator-description">
          Calculate the life insurance coverage you need to protect your family
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="method-selector-container">
            <label className="input-label">Calculation Method</label>
            <div className="method-selector">
              <button
                className={`method-btn ${calculationMethod === 'income' ? 'active' : ''}`}
                onClick={() => setCalculationMethod('income')}
              >
                Income Replacement
                <span className="method-desc">Based on annual income</span>
              </button>
              <button
                className={`method-btn ${calculationMethod === 'needs' ? 'active' : ''}`}
                onClick={() => setCalculationMethod('needs')}
              >
                Needs-Based
                <span className="method-desc">Based on family expenses</span>
              </button>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Your Age</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={age}
                onChange={(e) => setAge(formatIndianNumberInput(e.target.value))}
                placeholder="35"
                className="calculator-input"
                min="18"
                max="65"
              />
              <span className="input-suffix">Years</span>
            </div>
          </div>

          {calculationMethod === 'income' ? (
            <div className="input-group">
              <label className="input-label">Annual Income</label>
              <div className="input-wrapper">
                <span className="input-prefix">{currencySymbol}</span>
                <input
                  type="text"
                  value={annualIncome}
                  onChange={(e) => setAnnualIncome(formatIndianNumberInput(e.target.value))}
                  placeholder="1200000"
                  className="calculator-input"
                  min="0"
                />
              </div>
            </div>
          ) : (
            <>
              <div className="input-group">
                <label className="input-label">Annual Family Expenses</label>
                <div className="input-wrapper">
                  <span className="input-prefix">{currencySymbol}</span>
                  <input
                    type="text"
                    value={annualExpenses}
                    onChange={(e) => setAnnualExpenses(formatIndianNumberInput(e.target.value))}
                    placeholder="600000"
                    className="calculator-input"
                    min="0"
                  />
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">Number of Dependents</label>
                <div className="input-wrapper">
                  <input
                    type="text"
                    value={dependents}
                    onChange={(e) => setDependents(formatIndianNumberInput(e.target.value))}
                    placeholder="2"
                    className="calculator-input"
                    min="0"
                  />
                  <span className="input-suffix">People</span>
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">Years of Financial Support</label>
                <div className="input-wrapper">
                  <input
                    type="text"
                    value={yearsOfSupport}
                    onChange={(e) => setYearsOfSupport(formatIndianNumberInput(e.target.value))}
                    placeholder="20"
                    className="calculator-input"
                    min="1"
                    max="40"
                  />
                  <span className="input-suffix">Years</span>
                </div>
              </div>
            </>
          )}

          <div className="input-group">
            <label className="input-label">Existing Loans/Debts (Optional)</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={existingLoans}
                onChange={(e) => setExistingLoans(formatIndianNumberInput(e.target.value))}
                placeholder="0"
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Existing Life Insurance (Optional)</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={existingCoverage}
                onChange={(e) => setExistingCoverage(formatIndianNumberInput(e.target.value))}
                placeholder="0"
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Liquid Assets (Optional)</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={liquidAssets}
                onChange={(e) => setLiquidAssets(formatIndianNumberInput(e.target.value))}
                placeholder="0"
                className="calculator-input"
                min="0"
              />
            </div>
            <div className="input-hint">Savings, FD, mutual funds, etc.</div>
          </div>
        </div>

        {result && !result.error && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Recommended Life Insurance Coverage</div>
              <div className="result-value primary-value">{formatCurrency(result.recommendedCoverage)}</div>
              <div className="coverage-badge">
                {result.method === 'income'
                  ? `${result.incomeMultiplier}x Annual Income`
                  : `${result.yearsOfSupport} years of support`}
              </div>
            </div>

            <div className="result-grid">
              <div className="result-card">
                <div className="result-label">Additional Coverage Needed</div>
                <div className="result-value needed-value">{formatCurrency(result.additionalNeeded)}</div>
                <div className="result-meta">After existing coverage & assets</div>
              </div>

              <div className="result-card">
                <div className="result-label">Estimated Monthly Premium</div>
                <div className="result-value premium-value">{formatCurrency(result.estimatedMonthlyPremium)}</div>
                <div className="result-meta">For term insurance</div>
              </div>
            </div>

            <div className="breakdown-section">
              <h3 className="breakdown-title">Coverage Breakdown</h3>
              {result.method === 'income' ? (
                <div className="coverage-details">
                  <div className="coverage-item">
                    <span className="coverage-label">Income Replacement ({result.incomeMultiplier}x)</span>
                    <span className="coverage-value">{formatCurrency(result.coverageBreakdown.incomeReplacement)}</span>
                  </div>
                  <div className="coverage-item">
                    <span className="coverage-label">Outstanding Loans</span>
                    <span className="coverage-value">{formatCurrency(result.coverageBreakdown.loans)}</span>
                  </div>
                  <div className="coverage-item total">
                    <span className="coverage-label">Total Coverage Needed</span>
                    <span className="coverage-value">{formatCurrency(result.coverageBreakdown.total)}</span>
                  </div>
                </div>
              ) : (
                <div className="coverage-details">
                  <div className="coverage-item">
                    <span className="coverage-label">Future Expenses ({result.yearsOfSupport} years)</span>
                    <span className="coverage-value">{formatCurrency(result.coverageBreakdown.futureExpenses)}</span>
                  </div>
                  <div className="coverage-item">
                    <span className="coverage-label">Education Fund ({result.dependents} children)</span>
                    <span className="coverage-value">{formatCurrency(result.coverageBreakdown.educationFund)}</span>
                  </div>
                  <div className="coverage-item">
                    <span className="coverage-label">Emergency Fund (1 year)</span>
                    <span className="coverage-value">{formatCurrency(result.coverageBreakdown.emergencyFund)}</span>
                  </div>
                  <div className="coverage-item">
                    <span className="coverage-label">Outstanding Loans</span>
                    <span className="coverage-value">{formatCurrency(result.coverageBreakdown.loans)}</span>
                  </div>
                  <div className="coverage-item total">
                    <span className="coverage-label">Total Coverage Needed</span>
                    <span className="coverage-value">{formatCurrency(result.coverageBreakdown.total)}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="breakdown-section">
              <h3 className="breakdown-title">Existing Resources</h3>
              <div className="resources-grid">
                <div className="resource-item">
                  <span className="resource-label">Existing Insurance</span>
                  <span className="resource-value">{formatCurrency(result.existingCoverage)}</span>
                </div>
                <div className="resource-item">
                  <span className="resource-label">Liquid Assets</span>
                  <span className="resource-value">{formatCurrency(result.liquidAssets)}</span>
                </div>
                <div className="resource-item highlight">
                  <span className="resource-label">Gap to Cover</span>
                  <span className="resource-value">{formatCurrency(result.additionalNeeded)}</span>
                </div>
              </div>
            </div>

            <div className="formula-section">
              <h3 className="formula-title">Your Insurance Summary</h3>
              <div className="summary-grid">
                <div className="summary-item">
                  <span className="summary-label">Your Age</span>
                  <span className="summary-value">{result.age} years</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Working Years Left</span>
                  <span className="summary-value">{result.workingYearsLeft} years</span>
                </div>
                {result.method === 'income' ? (
                  <div className="summary-item">
                    <span className="summary-label">Annual Income</span>
                    <span className="summary-value">{formatCurrency(result.annualIncome)}</span>
                  </div>
                ) : (
                  <>
                    <div className="summary-item">
                      <span className="summary-label">Annual Expenses</span>
                      <span className="summary-value">{formatCurrency(result.annualExpenses)}</span>
                    </div>
                    <div className="summary-item">
                      <span className="summary-label">Dependents</span>
                      <span className="summary-value">{result.dependents} people</span>
                    </div>
                  </>
                )}
                <div className="summary-item">
                  <span className="summary-label">Estimated Annual Premium</span>
                  <span className="summary-value">{formatCurrency(result.estimatedAnnualPremium)}</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Premium as % of Income</span>
                  <span className="summary-value">
                    {result.method === 'income'
                      ? ((result.estimatedAnnualPremium / result.annualIncome) * 100).toFixed(2)
                      : ((result.estimatedAnnualPremium / result.annualExpenses) * 100).toFixed(2)}%
                  </span>
                </div>
              </div>
            </div>

            <div className="formula-section">
              <h3 className="formula-title">Important Recommendations</h3>
              <div className="formula-description">
                <ul>
                  <li><strong>Term Insurance:</strong> Most cost-effective option for pure life coverage</li>
                  <li><strong>Review Annually:</strong> Update coverage as income and responsibilities change</li>
                  <li><strong>Consider Riders:</strong> Critical illness, accidental death benefits</li>
                  <li><strong>Multiple Policies:</strong> Consider spreading coverage across 2-3 insurers</li>
                  <li><strong>Younger is Cheaper:</strong> Premiums increase significantly with age</li>
                  <li><strong>Health Matters:</strong> Better health = lower premiums, buy while healthy</li>
                </ul>
                <div className="formula-note">
                  <strong>Note:</strong> This is an estimate based on standard calculation methods. Actual premiums vary based on age, health, lifestyle, and insurer. Premium estimates assume term insurance; other policy types (whole life, endowment) cost significantly more. Consult a certified financial advisor and compare quotes from multiple insurers.
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="quick-examples">
        <p className="examples-title">Quick Examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={() => handleExampleClick(30, 1200000, 0, 0, 0, 0, 'income')}>
            Age 30, ₹12L income
          </button>
          <button className="example-button" onClick={() => handleExampleClick(35, 0, 600000, 2, 20, 2000000, 'needs')}>
            Age 35, 2 kids, 20 years
          </button>
          <button className="example-button" onClick={() => handleExampleClick(40, 2000000, 0, 0, 0, 5000000, 'income')}>
            Age 40, ₹20L income
          </button>
          <button className="example-button" onClick={() => handleExampleClick(28, 0, 800000, 1, 25, 3000000, 'needs')}>
            Age 28, 1 child, 25 years
          </button>
        </div>
      </div>
    </div>
  );
};

export default LifeInsuranceCalculator;
