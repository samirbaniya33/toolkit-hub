import { useEffect, useState } from 'react';
import './EducationCalculator.css';
import FinanceMiniChart from './FinanceMiniChart';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const MarriagePlanningCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [currentBudget, setCurrentBudget] = useState(formatIndianNumberInput('1500000'));
  const [yearsToGoal, setYearsToGoal] = useState('5');
  const [inflationRate, setInflationRate] = useState('6');
  const [lumpSumToday, setLumpSumToday] = useState('0');
  const [returnRate, setReturnRate] = useState('10');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const budget = parseFormattedNumber(currentBudget);
    const years = parseFormattedNumber(yearsToGoal);
    const infl = parseFormattedNumber(inflationRate);
    const lump = parseFormattedNumber(lumpSumToday);
    const ret = parseFormattedNumber(returnRate);

    if ([budget, years, infl, lump, ret].some((v) => isNaN(v)) || budget <= 0 || years <= 0 || infl < 0 || ret < 0) {
      setResult(null);
      return;
    }

    const futureBudget = budget * Math.pow(1 + infl / 100, years);
    const futureValueLump = lump * Math.pow(1 + ret / 100, years);
    const shortfall = Math.max(0, futureBudget - futureValueLump);

    setResult({
      futureBudget,
      futureValueLump,
      shortfall,
    });
  }, [currentBudget, yearsToGoal, inflationRate, lumpSumToday, returnRate]);

  const formatCurrency = (amount) =>
    fmtCurrency(amount, { maximumFractionDigits: 0 });

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Marriage Planning Calculator</h2>
        <p className="calculator-description">Project marriage budget and savings shortfall</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="edu-row">
            <div className="input-group">
              <label className="input-label">Current Budget Estimate</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="text" value={currentBudget} onChange={(e) => setCurrentBudget(formatIndianNumberInput(e.target.value))} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Years to Goal</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="text" value={yearsToGoal} onChange={(e) => setYearsToGoal(formatIndianNumberInput(e.target.value))} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Inflation Rate</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="text" value={inflationRate} onChange={(e) => setInflationRate(formatIndianNumberInput(e.target.value))} />
                <span className="input-suffix">% p.a.</span>
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Lump Sum Today</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="text" value={lumpSumToday} onChange={(e) => setLumpSumToday(formatIndianNumberInput(e.target.value))} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Expected Return</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="text" value={returnRate} onChange={(e) => setReturnRate(formatIndianNumberInput(e.target.value))} />
                <span className="input-suffix">% p.a.</span>
              </div>
            </div>
          </div>
        </div>
        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Future Budget</div>
              <div className="result-value primary-value">{formatCurrency(result.futureBudget)}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Future Value of Lump Sum</div>
              <div className="result-value">{formatCurrency(result.futureValueLump)}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Projected Shortfall</div>
              <div className="result-value">{formatCurrency(result.shortfall)}</div>
            </div>
            {/* <FinanceMiniChart
              title="Marriage Goal Snapshot"
              valueFormatter={formatCurrency}
              items={[
                { label: 'Future Budget', value: result.futureBudget, color: 'linear-gradient(180deg, #2f80ed 0%, #1f5bb3 100%)' },
                { label: 'Lump Sum Value', value: result.futureValueLump, color: 'linear-gradient(180deg, #16a085 0%, #117c68 100%)' },
                { label: 'Shortfall', value: result.shortfall, color: 'linear-gradient(180deg, #e67e22 0%, #d26912 100%)' },
              ]}
            /> */}
          </div>
        )}
      </div>
    </div>
  );
};

export default MarriagePlanningCalculator;
