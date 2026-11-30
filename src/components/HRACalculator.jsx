import { useState, useEffect } from 'react';
import './HRACalculator.css';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const HRACalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [basicSalary, setBasicSalary] = useState('');
  const [hraReceived, setHraReceived] = useState('');
  const [rentPaid, setRentPaid] = useState('');
  const [isMetroCity, setIsMetroCity] = useState(true);
  const [country, setCountry] = useState('India');
  const [city, setCity] = useState('Mumbai');
  const [result, setResult] = useState(null);

  const metroCities = ['Delhi', 'Mumbai', 'Kolkata', 'Chennai'];

  useEffect(() => {
    setIsMetroCity(metroCities.includes(city));
  }, [city]);

  useEffect(() => {
    if (basicSalary && hraReceived && rentPaid) {
      const basic = parseFormattedNumber(basicSalary);
      const hra = parseFormattedNumber(hraReceived);
      const rent = parseFormattedNumber(rentPaid);

      if (!isNaN(basic) && !isNaN(hra) && !isNaN(rent) &&
          basic > 0 && hra > 0 && rent > 0) {
        calculateHRA(basic, hra, rent, isMetroCity);
      } else {
        setResult(null);
      }
    } else {
      setResult(null);
    }
  }, [basicSalary, hraReceived, rentPaid, isMetroCity]);

  const calculateHRA = (basic, hra, rent, isMetro) => {
    // HRA Exemption is minimum of three:
    // 1. Actual HRA received
    // 2. 50% of basic salary (metro) or 40% of basic salary (non-metro)
    // 3. Rent paid minus 10% of basic salary

    const actualHRA = hra;
    const percentageOfBasic = isMetro ? basic * 0.50 : basic * 0.40;
    const rentMinusTenPercent = Math.max(0, rent - (basic * 0.10));

    // HRA exemption is the minimum of these three
    const hraExemption = Math.min(actualHRA, percentageOfBasic, rentMinusTenPercent);

    // Taxable HRA = Actual HRA - Exemption
    const taxableHRA = actualHRA - hraExemption;

    // Annual calculations
    const annualBasic = basic * 12;
    const annualHRA = hra * 12;
    const annualRent = rent * 12;
    const annualExemption = hraExemption * 12;
    const annualTaxableHRA = taxableHRA * 12;

    setResult({
      monthlyBasic: basic,
      monthlyHRA: hra,
      monthlyRent: rent,
      isMetro,
      actualHRA,
      percentageOfBasic,
      rentMinusTenPercent,
      hraExemption,
      taxableHRA,
      annualBasic,
      annualHRA,
      annualRent,
      annualExemption,
      annualTaxableHRA,
      metroPercentage: isMetro ? 50 : 40
    });
  };

  const formatCurrency = (amount) => {
    return fmtCurrency(amount, { maximumFractionDigits: 0 });
  };

  const handleExampleClick = (basic, hra, rent, metro) => {
    setBasicSalary(basic.toString());
    setHraReceived(hra.toString());
    setRentPaid(rent.toString());
    setCity(metro ? 'Mumbai' : 'Other');
  };

  return (
    <div className="hra-calculator">
      <div className="calculator-header">
        <h2>House Rent Allowance (HRA) Calculator</h2>
        <p className="calculator-description">
          Calculate House Rent Allowance (HRA) tax exemption
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="location-selector">
            <div className="location-row">
              <div className="location-field">
                <label className="input-label">Country</label>
                <select
                  className="location-select"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                >
                  <option value="India">India</option>
                </select>
              </div>
              <div className="location-field">
                <label className="input-label">City</label>
                <select
                  className="location-select"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                >
                  <option value="Mumbai">Mumbai (Metro)</option>
                  <option value="Delhi">Delhi (Metro)</option>
                  <option value="Kolkata">Kolkata (Metro)</option>
                  <option value="Chennai">Chennai (Metro)</option>
                  <option value="Other">Other (Non-Metro)</option>
                </select>
              </div>
            </div>
            <div className="location-note">
              HRA exemption uses {isMetroCity ? '50%' : '40%'} of basic salary for {isMetroCity ? 'metro' : 'non-metro'} cities.
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Basic Salary (Monthly)</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={basicSalary}
                onChange={(e) => setBasicSalary(formatIndianNumberInput(e.target.value))}
                placeholder="40000"
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">HRA Received (Monthly)</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={hraReceived}
                onChange={(e) => setHraReceived(formatIndianNumberInput(e.target.value))}
                placeholder="20000"
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Rent Paid (Monthly)</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={rentPaid}
                onChange={(e) => setRentPaid(formatIndianNumberInput(e.target.value))}
                placeholder="15000"
                className="calculator-input"
                min="0"
              />
            </div>
          </div>
        </div>

        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">HRA Tax Exemption (Annual)</div>
              <div className="result-value primary-value">{formatCurrency(result.annualExemption)}</div>
              <div className="city-badge">{result.isMetro ? 'Metro City' : 'Non-Metro City'}</div>
            </div>

            <div className="result-grid">
              <div className="result-card">
                <div className="result-label">Monthly Exemption</div>
                <div className="result-value">{formatCurrency(result.hraExemption)}</div>
                <div className="result-meta">Tax-free amount</div>
              </div>

              <div className="result-card">
                <div className="result-label">Taxable HRA (Annual)</div>
                <div className="result-value taxable-value">{formatCurrency(result.annualTaxableHRA)}</div>
                <div className="result-meta">{currencySymbol}{Math.round(result.taxableHRA).toLocaleString()}/month</div>
              </div>

              <div className="result-card">
                <div className="result-label">Tax Savings</div>
                <div className="result-value savings-value">
                  {formatCurrency(result.annualExemption * 0.30)}
                </div>
                <div className="result-meta">Approx. @ 30% tax</div>
              </div>
            </div>

            <div className="breakdown-section">
              <h3 className="breakdown-title">HRA Exemption Calculation</h3>
              <div className="calculation-explanation">
                <p>HRA exemption is the <strong>minimum</strong> of the following three amounts:</p>
              </div>
              <div className="exemption-options">
                <div className={`exemption-option ${result.hraExemption === result.actualHRA ? 'minimum' : ''}`}>
                  <div className="option-number">1</div>
                  <div className="option-details">
                    <div className="option-label">Actual HRA Received</div>
                    <div className="option-value">{formatCurrency(result.actualHRA)}</div>
                    <div className="option-desc">{currencySymbol}{Math.round(result.monthlyHRA).toLocaleString()} × 12 months</div>
                  </div>
                </div>

                <div className={`exemption-option ${result.hraExemption === result.percentageOfBasic ? 'minimum' : ''}`}>
                  <div className="option-number">2</div>
                  <div className="option-details">
                    <div className="option-label">{result.metroPercentage}% of Basic Salary</div>
                    <div className="option-value">{formatCurrency(result.percentageOfBasic)}</div>
                    <div className="option-desc">
                      {result.metroPercentage}% of {currencySymbol}{Math.round(result.monthlyBasic).toLocaleString()} = {currencySymbol}{Math.round(result.percentageOfBasic).toLocaleString()}/month
                    </div>
                  </div>
                </div>

                <div className={`exemption-option ${result.hraExemption === result.rentMinusTenPercent ? 'minimum' : ''}`}>
                  <div className="option-number">3</div>
                  <div className="option-details">
                    <div className="option-label">Rent - 10% of Basic</div>
                    <div className="option-value">{formatCurrency(result.rentMinusTenPercent)}</div>
                    <div className="option-desc">
                      {currencySymbol}{Math.round(result.monthlyRent).toLocaleString()} - (10% of {currencySymbol}{Math.round(result.monthlyBasic).toLocaleString()}) = {currencySymbol}{Math.round(result.rentMinusTenPercent).toLocaleString()}/month
                    </div>
                  </div>
                </div>
              </div>
              <div className="final-exemption">
                <div className="final-label">Final HRA Exemption (Minimum of above):</div>
                <div className="final-value">{formatCurrency(result.hraExemption)}/month</div>
              </div>
            </div>

            <div className="breakdown-section">
              <h3 className="breakdown-title">Annual Summary</h3>
              <div className="annual-summary">
                <div className="summary-item">
                  <span className="summary-label">Annual Basic Salary</span>
                  <span className="summary-value">{formatCurrency(result.annualBasic)}</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Annual HRA Received</span>
                  <span className="summary-value">{formatCurrency(result.annualHRA)}</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Annual Rent Paid</span>
                  <span className="summary-value">{formatCurrency(result.annualRent)}</span>
                </div>
                <div className="summary-item highlight">
                  <span className="summary-label">HRA Exemption (Tax-Free)</span>
                  <span className="summary-value">{formatCurrency(result.annualExemption)}</span>
                </div>
                <div className="summary-item taxable">
                  <span className="summary-label">Taxable HRA</span>
                  <span className="summary-value">{formatCurrency(result.annualTaxableHRA)}</span>
                </div>
              </div>
            </div>

            <div className="formula-section">
              <h3 className="formula-title">Important Notes</h3>
              <div className="formula-description">
                <ul>
                  <li><strong>Eligibility:</strong> You must be living in a rented accommodation and paying rent</li>
                  <li><strong>PAN of Landlord:</strong> Required if annual rent exceeds ₹1 lakh</li>
                  <li><strong>Rent Receipt:</strong> Keep rent receipts as proof for claiming exemption</li>
                  <li><strong>Basic Salary:</strong> Includes Basic + DA (if forms part of retirement benefits)</li>
                  <li><strong>Metro Cities:</strong> Delhi, Mumbai, Kolkata, Chennai (50% exemption)</li>
                  <li><strong>Non-Metro:</strong> All other cities (40% exemption)</li>
                  <li><strong>Own House:</strong> No HRA exemption if you own the house in the same city</li>
                </ul>
                <div className="formula-note">
                  <strong>Note:</strong> This calculator provides an estimate of HRA exemption based on standard rules. Actual exemption may vary based on your specific salary structure and company policies. Consult a tax professional for accurate calculations.
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="quick-examples">
        <p className="examples-title">Quick Examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={() => handleExampleClick(40000, 20000, 15000, true)}>
            ₹40K basic, ₹20K HRA (Metro)
          </button>
          <button className="example-button" onClick={() => handleExampleClick(50000, 25000, 20000, false)}>
            ₹50K basic, ₹25K HRA (Non-Metro)
          </button>
          <button className="example-button" onClick={() => handleExampleClick(60000, 30000, 25000, true)}>
            ₹60K basic, ₹30K HRA (Metro)
          </button>
          <button className="example-button" onClick={() => handleExampleClick(35000, 15000, 12000, false)}>
            ₹35K basic, ₹15K HRA (Non-Metro)
          </button>
        </div>
      </div>
    </div>
  );
};

export default HRACalculator;
