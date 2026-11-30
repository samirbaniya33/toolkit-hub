import { useEffect, useState } from 'react';
import './EducationCalculator.css';
import FinanceMiniChart from './FinanceMiniChart';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const WealthTargetCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [targetAmount, setTargetAmount] = useState(formatIndianNumberInput('10000000'));
  const [yearsToTarget, setYearsToTarget] = useState('15');
  const [expectedReturn, setExpectedReturn] = useState('10');
  const [currentSavings, setCurrentSavings] = useState('0');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const target = parseFormattedNumber(targetAmount);
    const years = parseFormattedNumber(yearsToTarget);
    const rate = parseFormattedNumber(expectedReturn);
    const current = parseFormattedNumber(currentSavings);

    if ([target, years, rate, current].some((v) => isNaN(v)) || target <= 0 || years <= 0 || rate < 0 || current < 0) {
      setResult(null);
      return;
    }

    const annualRate = rate / 100;
    const currentFutureValue = current * Math.pow(1 + annualRate, years);
    const requiredFuture = Math.max(0, target - currentFutureValue);

    let annualContribution = 0;
    let monthlyContribution = 0;
    if (annualRate === 0) {
      annualContribution = requiredFuture / years;
    } else {
      annualContribution = requiredFuture * (annualRate / (Math.pow(1 + annualRate, years) - 1));
    }
    monthlyContribution = annualContribution / 12;

    setResult({
      targetAmount: target,
      currentFutureValue,
      requiredFuture,
      annualContribution,
      monthlyContribution,
    });
  }, [targetAmount, yearsToTarget, expectedReturn, currentSavings]);

  const formatCurrency = (amount) =>
    fmtCurrency(amount, { maximumFractionDigits: 0 });

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Wealth Target Calculator</h2>
        <p className="calculator-description">Estimate savings needed to reach a target corpus</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="edu-row">
            <div className="input-group">
              <label className="input-label">Target Corpus</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="text" value={targetAmount} onChange={(e) => setTargetAmount(formatIndianNumberInput(e.target.value))} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Years to Target</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="text" value={yearsToTarget} onChange={(e) => setYearsToTarget(formatIndianNumberInput(e.target.value))} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Expected Return</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="text" value={expectedReturn} onChange={(e) => setExpectedReturn(formatIndianNumberInput(e.target.value))} />
                <span className="input-suffix">% p.a.</span>
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Current Savings</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="text" value={currentSavings} onChange={(e) => setCurrentSavings(formatIndianNumberInput(e.target.value))} />
              </div>
            </div>
          </div>
        </div>
        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Monthly Contribution Needed</div>
              <div className="result-value primary-value">{formatCurrency(result.monthlyContribution)}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Annual Contribution Needed</div>
              <div className="result-value">{formatCurrency(result.annualContribution)}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Future Value of Current Savings</div>
              <div className="result-value">{formatCurrency(result.currentFutureValue)}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Remaining Target (Future Value)</div>
              <div className="result-value">{formatCurrency(result.requiredFuture)}</div>
            </div>
            {/* <FinanceMiniChart
              title="Target Funding Mix"
              valueFormatter={formatCurrency}
              items={[
                { label: 'Target', value: result.targetAmount, color: 'linear-gradient(180deg, #2f80ed 0%, #1f5bb3 100%)' },
                { label: 'Current FV', value: result.currentFutureValue, color: 'linear-gradient(180deg, #16a085 0%, #117c68 100%)' },
                { label: 'Needed FV', value: result.requiredFuture, color: 'linear-gradient(180deg, #e67e22 0%, #d26912 100%)' },
              ]}
            /> */}
          </div>
        )}
      </div>
    </div>
  );
};

export default WealthTargetCalculator;
