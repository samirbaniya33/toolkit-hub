import { useEffect, useState } from 'react';
import './EducationCalculator.css';
import FinanceMiniChart from './FinanceMiniChart';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const ChildEducationCostCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [currentCost, setCurrentCost] = useState(formatIndianNumberInput('2000000'));
  const [yearsToGoal, setYearsToGoal] = useState('10');
  const [educationInflation, setEducationInflation] = useState('8');
  const [lumpSumToday, setLumpSumToday] = useState('0');
  const [returnRate, setReturnRate] = useState('10');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const cost = parseFormattedNumber(currentCost);
    const years = parseFormattedNumber(yearsToGoal);
    const eduInfl = parseFormattedNumber(educationInflation);
    const lump = parseFormattedNumber(lumpSumToday);
    const ret = parseFormattedNumber(returnRate);

    if ([cost, years, eduInfl, lump, ret].some((v) => isNaN(v)) || cost <= 0 || years <= 0 || eduInfl < 0 || ret < 0) {
      setResult(null);
      return;
    }

    const futureCost = cost * Math.pow(1 + eduInfl / 100, years);
    const futureValueLump = lump * Math.pow(1 + ret / 100, years);
    const shortfall = Math.max(0, futureCost - futureValueLump);

    setResult({
      futureCost,
      futureValueLump,
      shortfall,
    });
  }, [currentCost, yearsToGoal, educationInflation, lumpSumToday, returnRate]);

  const formatCurrency = (amount) =>
    fmtCurrency(amount, { maximumFractionDigits: 0 });

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Child Education Cost Calculator</h2>
        <p className="calculator-description">Project education cost and future shortfall</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="edu-row">
            <div className="input-group">
              <label className="input-label">Current Education Cost</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="text" value={currentCost} onChange={(e) => setCurrentCost(formatIndianNumberInput(e.target.value))} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Years to Goal</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="text" value={yearsToGoal} onChange={(e) => setYearsToGoal(formatIndianNumberInput(e.target.value))} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Education Inflation</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="text" value={educationInflation} onChange={(e) => setEducationInflation(formatIndianNumberInput(e.target.value))} />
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
              <div className="result-label">Future Education Cost</div>
              <div className="result-value primary-value">{formatCurrency(result.futureCost)}</div>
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
              title="Education Goal Snapshot"
              valueFormatter={formatCurrency}
              items={[
                { label: 'Future Cost', value: result.futureCost, color: 'linear-gradient(180deg, #2f80ed 0%, #1f5bb3 100%)' },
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

export default ChildEducationCostCalculator;
