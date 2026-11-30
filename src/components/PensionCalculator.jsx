import { useEffect, useState } from 'react';
import './EducationCalculator.css';
import FinanceMiniChart from './FinanceMiniChart';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const PensionCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [retirementCorpus, setRetirementCorpus] = useState(formatIndianNumberInput('10000000'));
  const [annuityPercent, setAnnuityPercent] = useState('40');
  const [annuityRate, setAnnuityRate] = useState('6');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const corpus = parseFormattedNumber(retirementCorpus);
    const annuityPct = parseFormattedNumber(annuityPercent);
    const annRate = parseFormattedNumber(annuityRate);

    if ([corpus, annuityPct, annRate].some((v) => isNaN(v)) || corpus <= 0 || annuityPct <= 0 || annuityPct > 100 || annRate <= 0) {
      setResult(null);
      return;
    }

    const annuityAmount = corpus * (annuityPct / 100);
    const lumpsum = corpus - annuityAmount;
    const annualPension = annuityAmount * (annRate / 100);
    const monthlyPension = annualPension / 12;

    setResult({
      annuityAmount,
      lumpsum,
      annualPension,
      monthlyPension,
    });
  }, [retirementCorpus, annuityPercent, annuityRate]);

  const formatCurrency = (amount) =>
    fmtCurrency(amount, { maximumFractionDigits: 0 });

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Pension Calculator</h2>
        <p className="calculator-description">Estimate monthly pension from retirement corpus</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="edu-row">
            <div className="input-group">
              <label className="input-label">Retirement Corpus</label>
              <div className="input-wrapper">
                <input
                  className="calculator-input"
                  type="text"
                  value={retirementCorpus}
                  onChange={(e) => setRetirementCorpus(formatIndianNumberInput(e.target.value))}
                />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Annuity Allocation %</label>
              <div className="input-wrapper">
                <input
                  className="calculator-input"
                  type="text"
                  value={annuityPercent}
                  onChange={(e) => setAnnuityPercent(formatIndianNumberInput(e.target.value))}
                />
                <span className="input-suffix">%</span>
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Annuity Rate</label>
              <div className="input-wrapper">
                <input
                  className="calculator-input"
                  type="text"
                  value={annuityRate}
                  onChange={(e) => setAnnuityRate(formatIndianNumberInput(e.target.value))}
                />
                <span className="input-suffix">% p.a.</span>
              </div>
            </div>
          </div>
        </div>
        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Estimated Monthly Pension</div>
              <div className="result-value primary-value">{formatCurrency(result.monthlyPension)}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Annual Pension</div>
              <div className="result-value">{formatCurrency(result.annualPension)}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Annuity Amount</div>
              <div className="result-value">{formatCurrency(result.annuityAmount)}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Lumpsum Available</div>
              <div className="result-value">{formatCurrency(result.lumpsum)}</div>
            </div>
            {/* <FinanceMiniChart
              title="Pension Allocation Breakdown"
              valueFormatter={formatCurrency}
              items={[
                { label: 'Annuity', value: result.annuityAmount, color: 'linear-gradient(180deg, #2f80ed 0%, #1f5bb3 100%)' },
                { label: 'Lumpsum', value: result.lumpsum, color: 'linear-gradient(180deg, #16a085 0%, #117c68 100%)' },
                { label: 'Annual Pension', value: result.annualPension, color: 'linear-gradient(180deg, #f39c12 0%, #d9820f 100%)' },
              ]}
            /> */}
          </div>
        )}
      </div>
    </div>
  );
};

export default PensionCalculator;
