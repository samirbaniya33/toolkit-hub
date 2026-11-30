import { useState, useEffect } from 'react';
import './NPSCalculator.css';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const NPSCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [monthlyContribution, setMonthlyContribution] = useState('');
  const [currentAge, setCurrentAge] = useState('');
  const [retirementAge, setRetirementAge] = useState('60');
  const [expectedReturn, setExpectedReturn] = useState('10');
  const [annuityPercent, setAnnuityPercent] = useState('40');
  const [annuityRate, setAnnuityRate] = useState('6');
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (monthlyContribution && currentAge && retirementAge && expectedReturn) {
      const monthly = parseFormattedNumber(monthlyContribution);
      const age = parseFormattedNumber(currentAge);
      const retAge = parseFormattedNumber(retirementAge);
      const rate = parseFormattedNumber(expectedReturn);
      const annuityPct = parseFormattedNumber(annuityPercent);
      const annRate = parseFormattedNumber(annuityRate);

      if (!isNaN(monthly) && !isNaN(age) && !isNaN(retAge) && !isNaN(rate) &&
          monthly > 0 && age > 0 && retAge > age && rate > 0) {
        calculateNPS(monthly, age, retAge, rate, annuityPct, annRate);
      } else {
        setResult(null);
      }
    } else {
      setResult(null);
    }
  }, [monthlyContribution, currentAge, retirementAge, expectedReturn, annuityPercent, annuityRate]);

  const calculateNPS = (monthly, age, retAge, annualRate, annuityPct, annRate) => {
    const years = retAge - age;
    const months = years * 12;
    const monthlyRate = annualRate / 12 / 100;

    // Corpus at retirement
    const corpus = monthly *
      (Math.pow(1 + monthlyRate, months) - 1) /
      monthlyRate *
      (1 + monthlyRate);

    const totalInvested = monthly * months;

    // 40% must go to annuity (minimum as per rule)
    const annuityAmount = corpus * (annuityPct / 100);
    const lumpsum = corpus - annuityAmount;

    // Monthly pension from annuity
    const monthlyPension = (annuityAmount * (annRate / 100)) / 12;

    setResult({
      monthlyContribution: monthly,
      totalInvested,
      corpus,
      lumpsum,
      annuityAmount,
      monthlyPension,
      rate: annualRate,
      years,
      currentAge: age,
      retirementAge: retAge
    });
  };

  const formatCurrency = (amount) => {
    return fmtCurrency(amount, { maximumFractionDigits: 0 });
  };

  const handleExampleClick = (monthly, age, retAge, rate) => {
    setMonthlyContribution(monthly.toString());
    setCurrentAge(age.toString());
    setRetirementAge(retAge.toString());
    setExpectedReturn(rate.toString());
  };

  return (
    <div className="nps-calculator">
      <div className="calculator-header">
        <h2>National Pension System (NPS) Calculator</h2>
        <p className="calculator-description">
          Calculate your National Pension Scheme retirement corpus
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Monthly Contribution</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={monthlyContribution}
                onChange={(e) => setMonthlyContribution(formatIndianNumberInput(e.target.value))}
                placeholder="5000"
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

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
                min="18"
                max="75"
              />
              <span className="input-suffix">Years</span>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Expected Annual Return</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={expectedReturn}
                onChange={(e) => setExpectedReturn(formatIndianNumberInput(e.target.value))}
                placeholder="10"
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
              <div className="result-label">Total Corpus at Retirement</div>
              <div className="result-value primary-value">{formatCurrency(result.corpus)}</div>
            </div>

            <div className="result-grid">
              <div className="result-card">
                <div className="result-label">Lumpsum (60%)</div>
                <div className="result-value">{formatCurrency(result.lumpsum)}</div>
                <div className="result-meta">Tax-free withdrawal</div>
              </div>

              <div className="result-card">
                <div className="result-label">Annuity (40%)</div>
                <div className="result-value">{formatCurrency(result.annuityAmount)}</div>
                <div className="result-meta">For monthly pension</div>
              </div>

              <div className="result-card">
                <div className="result-label">Monthly Pension</div>
                <div className="result-value pension-value">{formatCurrency(result.monthlyPension)}</div>
                <div className="result-meta">Estimated @ 6% annuity rate</div>
              </div>
            </div>

            <div className="breakdown-section">
              <h3 className="breakdown-title">Corpus Distribution</h3>
              <div className="breakdown-bar">
                <div className="breakdown-segment lumpsum" style={{ width: '60%' }}>
                  <span className="segment-label">60% Lumpsum</span>
                </div>
                <div className="breakdown-segment annuity" style={{ width: '40%' }}>
                  <span className="segment-label">40% Annuity</span>
                </div>
              </div>
              <div className="breakdown-legend">
                <div className="legend-item">
                  <span className="legend-color lumpsum"></span>
                  <span>Lumpsum: {formatCurrency(result.lumpsum)}</span>
                </div>
                <div className="legend-item">
                  <span className="legend-color annuity"></span>
                  <span>Annuity: {formatCurrency(result.annuityAmount)}</span>
                </div>
              </div>
            </div>

            <div className="formula-section">
              <h3 className="formula-title">NPS Features</h3>
              <div className="formula-description">
                <ul>
                  <li><strong>Investment Period:</strong> {result.years} years (Age {result.currentAge} to {result.retirementAge})</li>
                  <li><strong>Total Invested:</strong> {formatCurrency(result.totalInvested)}</li>
                  <li><strong>Tax Benefits:</strong> Up to ₹2L deduction under 80C + 80CCD(1B)</li>
                  <li><strong>Minimum: </strong>₹500/month (Tier-I account)</li>
                  <li><strong>Exit:</strong> 60% lumpsum (tax-free) + 40% annuity (mandatory)</li>
                  <li><strong>Premature Withdrawal:</strong> Limited before 60 years</li>
                </ul>
                <div className="formula-note">
                  <strong>Note:</strong> NPS returns are market-linked. Actual returns may vary based on your fund allocation (Equity, Corporate bonds, Government securities).
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="quick-examples">
        <p className="examples-title">Quick Examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={() => handleExampleClick(5000, 30, 60, 10)}>
            ₹5K/month, Age 30-60
          </button>
          <button className="example-button" onClick={() => handleExampleClick(10000, 25, 60, 12)}>
            ₹10K/month, Age 25-60
          </button>
          <button className="example-button" onClick={() => handleExampleClick(15000, 35, 60, 10)}>
            ₹15K/month, Age 35-60
          </button>
          <button className="example-button" onClick={() => handleExampleClick(20000, 40, 60, 9)}>
            ₹20K/month, Age 40-60
          </button>
        </div>
      </div>
    </div>
  );
};

export default NPSCalculator;
