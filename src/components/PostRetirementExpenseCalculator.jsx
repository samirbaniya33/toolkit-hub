import { useEffect, useState } from 'react';
import './EducationCalculator.css';
import FinanceMiniChart from './FinanceMiniChart';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const PostRetirementExpenseCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [currentAnnualExpense, setCurrentAnnualExpense] = useState(formatIndianNumberInput('600000'));
  const [yearsToRetirement, setYearsToRetirement] = useState('25');
  const [retirementYears, setRetirementYears] = useState('25');
  const [inflationRate, setInflationRate] = useState('6');
  const [postRetirementInflation, setPostRetirementInflation] = useState('5');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const currentExpense = parseFormattedNumber(currentAnnualExpense);
    const yearsToRet = parseFormattedNumber(yearsToRetirement);
    const retireYears = parseFormattedNumber(retirementYears);
    const infl = parseFormattedNumber(inflationRate);
    const postInfl = parseFormattedNumber(postRetirementInflation);

    if ([currentExpense, yearsToRet, retireYears, infl, postInfl].some((v) => isNaN(v)) ||
        currentExpense <= 0 || yearsToRet < 0 || retireYears <= 0 || infl < 0 || postInfl < 0) {
      setResult(null);
      return;
    }

    const inflFactor = Math.pow(1 + infl / 100, yearsToRet);
    const expenseAtRetirement = currentExpense * inflFactor;

    let totalRetirementExpense = 0;
    if (postInfl === 0) {
      totalRetirementExpense = expenseAtRetirement * retireYears;
    } else {
      const postRate = postInfl / 100;
      totalRetirementExpense = expenseAtRetirement * ((Math.pow(1 + postRate, retireYears) - 1) / postRate);
    }

    setResult({
      expenseAtRetirement,
      monthlyAtRetirement: expenseAtRetirement / 12,
      totalRetirementExpense,
    });
  }, [currentAnnualExpense, yearsToRetirement, retirementYears, inflationRate, postRetirementInflation]);

  const formatCurrency = (amount) =>
    fmtCurrency(amount, { maximumFractionDigits: 0 });

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Post-Retirement Expense Calculator</h2>
        <p className="calculator-description">Project expenses in retirement using inflation assumptions</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="edu-row">
            <div className="input-group">
              <label className="input-label">Current Annual Expense</label>
              <div className="input-wrapper">
                <input
                  className="calculator-input"
                  type="text"
                  value={currentAnnualExpense}
                  onChange={(e) => setCurrentAnnualExpense(formatIndianNumberInput(e.target.value))}
                />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Years to Retirement</label>
              <div className="input-wrapper">
                <input
                  className="calculator-input"
                  type="text"
                  value={yearsToRetirement}
                  onChange={(e) => setYearsToRetirement(formatIndianNumberInput(e.target.value))}
                />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Retirement Duration (Years)</label>
              <div className="input-wrapper">
                <input
                  className="calculator-input"
                  type="text"
                  value={retirementYears}
                  onChange={(e) => setRetirementYears(formatIndianNumberInput(e.target.value))}
                />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Inflation Before Retirement</label>
              <div className="input-wrapper">
                <input
                  className="calculator-input"
                  type="text"
                  value={inflationRate}
                  onChange={(e) => setInflationRate(formatIndianNumberInput(e.target.value))}
                />
                <span className="input-suffix">% p.a.</span>
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Inflation During Retirement</label>
              <div className="input-wrapper">
                <input
                  className="calculator-input"
                  type="text"
                  value={postRetirementInflation}
                  onChange={(e) => setPostRetirementInflation(formatIndianNumberInput(e.target.value))}
                />
                <span className="input-suffix">% p.a.</span>
              </div>
            </div>
          </div>
        </div>
        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Expense in First Retirement Year</div>
              <div className="result-value primary-value">{formatCurrency(result.expenseAtRetirement)}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Monthly Expense at Retirement</div>
              <div className="result-value">{formatCurrency(result.monthlyAtRetirement)}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Total Retirement Expenses</div>
              <div className="result-value">{formatCurrency(result.totalRetirementExpense)}</div>
            </div>
            {/* <FinanceMiniChart
              title="Expense Outlook"
              valueFormatter={formatCurrency}
              items={[
                { label: 'At Retirement', value: result.expenseAtRetirement, color: 'linear-gradient(180deg, #2f80ed 0%, #1f5bb3 100%)' },
                { label: 'Annualized', value: result.monthlyAtRetirement * 12, color: 'linear-gradient(180deg, #16a085 0%, #117c68 100%)' },
                { label: 'Lifetime Total', value: result.totalRetirementExpense, color: 'linear-gradient(180deg, #f39c12 0%, #d9820f 100%)' },
              ]}
            /> */}
          </div>
        )}
      </div>
    </div>
  );
};

export default PostRetirementExpenseCalculator;
