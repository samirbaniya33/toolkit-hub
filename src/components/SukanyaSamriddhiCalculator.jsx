import { useEffect, useState } from 'react';
import './SukanyaSamriddhiCalculator.css';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const SukanyaSamriddhiCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [annualContribution, setAnnualContribution] = useState(formatIndianNumberInput('50000'));
  const [yearsOfContribution, setYearsOfContribution] = useState('15');
  const [totalTenureYears, setTotalTenureYears] = useState('21');
  const [annualRate, setAnnualRate] = useState('8');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const contrib = parseFormattedNumber(annualContribution);
    const contribYears = parseFormattedNumber(yearsOfContribution);
    const tenureYears = parseFormattedNumber(totalTenureYears);
    const rate = parseFormattedNumber(annualRate);

    if (
      [contrib, contribYears, tenureYears, rate].some((v) => isNaN(v)) ||
      contrib < 0 ||
      contribYears <= 0 ||
      tenureYears <= 0 ||
      tenureYears < contribYears
    ) {
      setResult(null);
      return;
    }

    const annualRateDecimal = rate / 100;
    let balance = 0;
    for (let year = 1; year <= tenureYears; year += 1) {
      if (year <= contribYears) {
        balance += contrib;
      }
      balance *= 1 + annualRateDecimal;
    }

    const totalContribution = contrib * contribYears;
    const interest = balance - totalContribution;

    setResult({
      totalContribution,
      maturity: balance,
      interest
    });
  }, [annualContribution, yearsOfContribution, totalTenureYears, annualRate]);

  const formatCurrency = (amount) =>
    fmtCurrency(amount, { maximumFractionDigits: 0 });

  return (
    <div className="sukanya-calculator">
      <div className="calculator-header">
        <h2>Sukanya Samriddhi Calculator</h2>
        <p className="calculator-description">
          Estimate maturity value for Sukanya Samriddhi Yojana
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Annual Contribution</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={annualContribution}
                onChange={(e) => setAnnualContribution(formatIndianNumberInput(e.target.value))}
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Years of Contribution</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={yearsOfContribution}
                onChange={(e) => setYearsOfContribution(formatIndianNumberInput(e.target.value))}
                className="calculator-input"
                min="0"
              />
              <span className="input-suffix">Years</span>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Total Tenure</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={totalTenureYears}
                onChange={(e) => setTotalTenureYears(formatIndianNumberInput(e.target.value))}
                className="calculator-input"
                min="0"
              />
              <span className="input-suffix">Years</span>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Annual Interest Rate</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={annualRate}
                onChange={(e) => setAnnualRate(formatIndianNumberInput(e.target.value))}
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
              <div className="result-label">Maturity Amount</div>
              <div className="result-value primary-value">
                {formatCurrency(result.maturity)}
              </div>
            </div>
            <div className="result-grid">
              <div className="result-card">
                <div className="result-label">Total Contributions</div>
                <div className="result-value">{formatCurrency(result.totalContribution)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Interest Earned</div>
                <div className="result-value">{formatCurrency(result.interest)}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SukanyaSamriddhiCalculator;
