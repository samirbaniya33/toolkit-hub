import { useState, useEffect } from 'react';
import './GratuityCalculator.css';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const GratuityCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [lastDrawnSalary, setLastDrawnSalary] = useState('');
  const [yearsOfService, setYearsOfService] = useState('');
  const [monthsOfService, setMonthsOfService] = useState('0');
  const [organizationType, setOrganizationType] = useState('covered'); // covered or not-covered
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (lastDrawnSalary && yearsOfService) {
      const salary = parseFormattedNumber(lastDrawnSalary);
      const years = parseFormattedNumber(yearsOfService);
      const months = parseFormattedNumber(monthsOfService) || 0;

      if (!isNaN(salary) && !isNaN(years) && !isNaN(months) &&
          salary > 0 && years >= 0 && months >= 0 && months < 12) {
        calculateGratuity(salary, years, months, organizationType);
      } else {
        setResult(null);
      }
    } else {
      setResult(null);
    }
  }, [lastDrawnSalary, yearsOfService, monthsOfService, organizationType]);

  const calculateGratuity = (salary, years, months, orgType) => {
    // Total service in years (including partial months)
    const totalYears = years + (months / 12);

    // Round to nearest year if months >= 6, otherwise floor
    const roundedYears = months >= 6 ? Math.ceil(totalYears) : Math.floor(totalYears);

    let gratuityAmount = 0;
    let formula = '';

    if (orgType === 'covered') {
      // Organizations covered under Gratuity Act
      // Formula: (Last drawn salary × 15 × Years of service) / 26
      gratuityAmount = (salary * 15 * roundedYears) / 26;
      formula = '(Last Drawn Salary × 15 × Years of Service) / 26';
    } else {
      // Organizations NOT covered under Gratuity Act
      // Formula: (Last drawn salary × 15 × Years of service) / 30
      gratuityAmount = (salary * 15 * roundedYears) / 30;
      formula = '(Last Drawn Salary × 15 × Years of Service) / 30';
    }

    // Maximum gratuity limit: ₹20,00,000 (as per current law)
    const maxGratuity = 2000000;
    const isCapped = gratuityAmount > maxGratuity;
    const finalAmount = isCapped ? maxGratuity : gratuityAmount;

    // Tax calculation (Gratuity is tax-exempt up to ₹20L)
    const taxableAmount = gratuityAmount > maxGratuity ? gratuityAmount - maxGratuity : 0;

    setResult({
      salary,
      totalYears,
      years,
      months,
      roundedYears,
      gratuityAmount,
      finalAmount,
      isCapped,
      cappedAmount: isCapped ? gratuityAmount - maxGratuity : 0,
      taxableAmount,
      organizationType: orgType,
      formula,
      divisor: orgType === 'covered' ? 26 : 30
    });
  };

  const formatCurrency = (amount) => {
    return fmtCurrency(amount, { maximumFractionDigits: 0 });
  };

  const handleExampleClick = (salary, years, months, orgType) => {
    setLastDrawnSalary(salary.toString());
    setYearsOfService(years.toString());
    setMonthsOfService(months.toString());
    setOrganizationType(orgType);
  };

  return (
    <div className="gratuity-calculator">
      <div className="calculator-header">
        <h2>Gratuity Calculator</h2>
        <p className="calculator-description">
          Calculate gratuity amount based on your salary and years of service
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Last Drawn Salary (Monthly)</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={lastDrawnSalary}
                onChange={(e) => setLastDrawnSalary(formatIndianNumberInput(e.target.value))}
                placeholder="50000"
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Years of Service</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={yearsOfService}
                onChange={(e) => setYearsOfService(formatIndianNumberInput(e.target.value))}
                placeholder="10"
                className="calculator-input"
                min="0"
              />
              <span className="input-suffix">Years</span>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Additional Months</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={monthsOfService}
                onChange={(e) => setMonthsOfService(formatIndianNumberInput(e.target.value))}
                placeholder="0"
                className="calculator-input"
                min="0"
                max="11"
              />
              <span className="input-suffix">Months</span>
            </div>
          </div>

          <div className="input-group org-type-group">
            <label className="input-label">Organization Type</label>
            <div className="org-type-selector">
              <button
                className={`org-type-btn ${organizationType === 'covered' ? 'active' : ''}`}
                onClick={() => setOrganizationType('covered')}
              >
                Covered under Act
                <span className="org-type-desc">(Divide by 26)</span>
              </button>
              <button
                className={`org-type-btn ${organizationType === 'not-covered' ? 'active' : ''}`}
                onClick={() => setOrganizationType('not-covered')}
              >
                Not Covered
                <span className="org-type-desc">(Divide by 30)</span>
              </button>
            </div>
          </div>
        </div>

        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Gratuity Amount</div>
              <div className="result-value primary-value">{formatCurrency(result.finalAmount)}</div>
              {result.isCapped && (
                <div className="capped-notice">
                  Maximum limit of ₹20L applied
                </div>
              )}
            </div>

            <div className="result-grid">
              <div className="result-card">
                <div className="result-label">Last Drawn Salary</div>
                <div className="result-value">{formatCurrency(result.salary)}</div>
                <div className="result-meta">Per month</div>
              </div>

              <div className="result-card">
                <div className="result-label">Service Period</div>
                <div className="result-value">{result.years}Y {result.months}M</div>
                <div className="result-meta">Rounded to {result.roundedYears} years</div>
              </div>

              {result.isCapped && (
                <div className="result-card taxable">
                  <div className="result-label">Amount Above Limit</div>
                  <div className="result-value taxable-value">{formatCurrency(result.cappedAmount)}</div>
                  <div className="result-meta">May be taxable</div>
                </div>
              )}
            </div>

            <div className="formula-section">
              <h3 className="formula-title">Gratuity Calculation Formula</h3>
              <div className="formula-display">
                {result.formula}
              </div>
              <div className="calculation-breakdown">
                <div className="calc-step">
                  <span className="calc-label">Last Drawn Salary:</span>
                  <span className="calc-value">{formatCurrency(result.salary)}</span>
                </div>
                <div className="calc-step">
                  <span className="calc-label">× 15 (days per year):</span>
                  <span className="calc-value">{formatCurrency(result.salary * 15)}</span>
                </div>
                <div className="calc-step">
                  <span className="calc-label">× {result.roundedYears} (years):</span>
                  <span className="calc-value">{formatCurrency(result.salary * 15 * result.roundedYears)}</span>
                </div>
                <div className="calc-step">
                  <span className="calc-label">÷ {result.divisor}:</span>
                  <span className="calc-value">{formatCurrency(result.gratuityAmount)}</span>
                </div>
                {result.isCapped && (
                  <div className="calc-step final">
                    <span className="calc-label">After ₹20L cap:</span>
                    <span className="calc-value">{formatCurrency(result.finalAmount)}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="formula-section">
              <h3 className="formula-title">Gratuity Rules & Eligibility</h3>
              <div className="formula-description">
                <ul>
                  <li><strong>Eligibility:</strong> Minimum 5 years of continuous service (exceptions for death/disability)</li>
                  <li><strong>Maximum Limit:</strong> ₹20,00,000 (as per current law)</li>
                  <li><strong>Tax Exemption:</strong> Up to ₹20L is tax-free, excess is taxable</li>
                  <li><strong>Covered Organizations:</strong> Companies with 10+ employees, use divisor 26 (working days)</li>
                  <li><strong>Not Covered:</strong> Others use divisor 30 (calendar days)</li>
                  <li><strong>Salary Basis:</strong> Basic salary + Dearness Allowance (DA)</li>
                  <li><strong>Rounding:</strong> Service period is rounded (6+ months counts as full year)</li>
                </ul>
                <div className="formula-note">
                  <strong>Note:</strong> This calculator provides an estimate. Actual gratuity may vary based on company policy and applicable laws. "Last drawn salary" typically includes Basic + DA only, not other allowances.
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="quick-examples">
        <p className="examples-title">Quick Examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={() => handleExampleClick(50000, 10, 0, 'covered')}>
            ₹50K/month, 10 years (Covered)
          </button>
          <button className="example-button" onClick={() => handleExampleClick(75000, 15, 6, 'covered')}>
            ₹75K/month, 15.5 years (Covered)
          </button>
          <button className="example-button" onClick={() => handleExampleClick(100000, 20, 0, 'not-covered')}>
            ₹1L/month, 20 years (Not Covered)
          </button>
          <button className="example-button" onClick={() => handleExampleClick(150000, 25, 0, 'covered')}>
            ₹1.5L/month, 25 years (Covered)
          </button>
        </div>
      </div>
    </div>
  );
};

export default GratuityCalculator;
