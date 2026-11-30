import { useEffect, useState } from 'react';
import './EducationCalculator.css';
import FinanceMiniChart from './FinanceMiniChart';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const AnnuityCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [principal, setPrincipal] = useState(formatIndianNumberInput('5000000'));
  const [annualRate, setAnnualRate] = useState('6');
  const [years, setYears] = useState('20');
  const [frequency, setFrequency] = useState('12');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const p = parseFormattedNumber(principal);
    const r = parseFormattedNumber(annualRate);
    const y = parseFormattedNumber(years);
    const f = parseFormattedNumber(frequency);

    if ([p, r, y, f].some((v) => isNaN(v)) || p <= 0 || r <= 0 || y <= 0 || f <= 0) {
      setResult(null);
      return;
    }

    const periodicRate = r / 100 / f;
    const periods = y * f;
    const denominator = 1 - Math.pow(1 + periodicRate, -periods);
    if (denominator <= 0) {
      setResult(null);
      return;
    }

    const periodicPayment = (p * periodicRate) / denominator;
    const monthlyPayment = f === 12 ? periodicPayment : periodicPayment * (f / 12);
    const annualPayment = periodicPayment * f;
    const totalPayout = periodicPayment * periods;
    const totalInterest = totalPayout - p;

    setResult({
      periodicPayment,
      monthlyPayment,
      annualPayment,
      totalPayout,
      totalInterest,
      periods,
    });
  }, [principal, annualRate, years, frequency]);

  const formatCurrency = (amount) =>
    fmtCurrency(amount, { maximumFractionDigits: 0 });

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Annuity Calculator</h2>
        <p className="calculator-description">Estimate payout from a fixed retirement corpus</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="edu-row">
            <div className="input-group">
              <label className="input-label">Corpus / Principal</label>
              <div className="input-wrapper">
                <input
                  className="calculator-input"
                  type="text"
                  value={principal}
                  onChange={(e) => setPrincipal(formatIndianNumberInput(e.target.value))}
                />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Annual Rate</label>
              <div className="input-wrapper">
                <input
                  className="calculator-input"
                  type="number"
                  value={annualRate}
                  onChange={(e) => setAnnualRate(e.target.value)}
                />
                <span className="input-suffix">% p.a.</span>
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Payout Years</label>
              <div className="input-wrapper">
                <input
                  className="calculator-input"
                  type="number"
                  value={years}
                  onChange={(e) => setYears(e.target.value)}
                />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Payouts per Year</label>
              <div className="input-wrapper">
                <select className="calculator-input" value={frequency} onChange={(e) => setFrequency(e.target.value)}>
                  <option value="12">Monthly (12)</option>
                  <option value="4">Quarterly (4)</option>
                  <option value="2">Semi-Annual (2)</option>
                  <option value="1">Annual (1)</option>
                </select>
              </div>
            </div>
          </div>
        </div>
        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Periodic Payout</div>
              <div className="result-value primary-value">{formatCurrency(result.periodicPayment)}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Monthly Equivalent</div>
              <div className="result-value">{formatCurrency(result.monthlyPayment)}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Annual Payout</div>
              <div className="result-value">{formatCurrency(result.annualPayment)}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Total Payout</div>
              <div className="result-value">{formatCurrency(result.totalPayout)}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Total Interest Earned</div>
              <div className="result-value">{formatCurrency(result.totalInterest)}</div>
            </div>
            {/* <FinanceMiniChart
              title="Annuity Payout Composition"
              valueFormatter={formatCurrency}
              items={[
                { label: 'Total Payout', value: result.totalPayout, color: 'linear-gradient(180deg, #2f80ed 0%, #1f5bb3 100%)' },
                { label: 'Interest', value: result.totalInterest, color: 'linear-gradient(180deg, #16a085 0%, #117c68 100%)' },
                { label: 'Annual Payout', value: result.annualPayment, color: 'linear-gradient(180deg, #f39c12 0%, #d9820f 100%)' },
              ]}
            /> */}
          </div>
        )}
      </div>
    </div>
  );
};

export default AnnuityCalculator;
