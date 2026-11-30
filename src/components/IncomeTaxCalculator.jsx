import { useState, useEffect } from 'react';
import './IncomeTaxCalculator.css';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const IncomeTaxCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [grossSalary, setGrossSalary] = useState('');
  const [otherIncome, setOtherIncome] = useState('0');
  const [hra, setHra] = useState('0');
  const [section80C, setSection80C] = useState('0');
  const [section80D, setSection80D] = useState('0');
  const [homeLoanInterest, setHomeLoanInterest] = useState('0');
  const [nps, setNps] = useState('0');
  const [regime, setRegime] = useState('new'); // new or old
  const [country, setCountry] = useState('India');
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (grossSalary) {
      const gross = parseFormattedNumber(grossSalary) || 0;
      const other = parseFormattedNumber(otherIncome) || 0;
      const hraValue = parseFormattedNumber(hra) || 0;
      const deduction80C = parseFormattedNumber(section80C) || 0;
      const deduction80D = parseFormattedNumber(section80D) || 0;
      const homeLoan = parseFormattedNumber(homeLoanInterest) || 0;
      const npsValue = parseFormattedNumber(nps) || 0;

      if (gross > 0) {
        calculateTax(gross, other, hraValue, deduction80C, deduction80D, homeLoan, npsValue, regime);
      } else {
        setResult(null);
      }
    } else {
      setResult(null);
    }
  }, [grossSalary, otherIncome, hra, section80C, section80D, homeLoanInterest, nps, regime]);

  const calculateTax = (gross, other, hraValue, deduction80C, deduction80D, homeLoan, npsValue, taxRegime) => {
    const totalIncome = gross + other;

    let taxableIncome = totalIncome;
    let totalDeductions = 0;
    let deductionBreakdown = [];

    if (taxRegime === 'old') {
      // Old Regime - Allow deductions
      // Standard deduction: ₹50,000
      const standardDeduction = 50000;
      taxableIncome -= standardDeduction;
      totalDeductions += standardDeduction;
      deductionBreakdown.push({ label: 'Standard Deduction', amount: standardDeduction });

      // HRA Exemption
      if (hraValue > 0) {
        taxableIncome -= hraValue;
        totalDeductions += hraValue;
        deductionBreakdown.push({ label: 'HRA Exemption', amount: hraValue });
      }

      // 80C Deduction (max 1.5L)
      const maxDeduction80C = Math.min(deduction80C, 150000);
      if (maxDeduction80C > 0) {
        taxableIncome -= maxDeduction80C;
        totalDeductions += maxDeduction80C;
        deductionBreakdown.push({ label: 'Section 80C', amount: maxDeduction80C });
      }

      // 80D Deduction (max 25K for self, 50K if senior citizen)
      const maxDeduction80D = Math.min(deduction80D, 25000);
      if (maxDeduction80D > 0) {
        taxableIncome -= maxDeduction80D;
        totalDeductions += maxDeduction80D;
        deductionBreakdown.push({ label: 'Section 80D (Health Insurance)', amount: maxDeduction80D });
      }

      // Home Loan Interest (max 2L under 24b)
      const maxHomeLoan = Math.min(homeLoan, 200000);
      if (maxHomeLoan > 0) {
        taxableIncome -= maxHomeLoan;
        totalDeductions += maxHomeLoan;
        deductionBreakdown.push({ label: 'Home Loan Interest (24b)', amount: maxHomeLoan });
      }

      // NPS 80CCD(1B) (max 50K)
      const maxNPS = Math.min(npsValue, 50000);
      if (maxNPS > 0) {
        taxableIncome -= maxNPS;
        totalDeductions += maxNPS;
        deductionBreakdown.push({ label: 'NPS 80CCD(1B)', amount: maxNPS });
      }
    } else {
      // New Regime - No deductions except standard deduction
      const standardDeduction = 75000; // New regime standard deduction (Budget 2023)
      taxableIncome -= standardDeduction;
      totalDeductions += standardDeduction;
      deductionBreakdown.push({ label: 'Standard Deduction', amount: standardDeduction });
    }

    // Ensure taxable income is not negative
    taxableIncome = Math.max(0, taxableIncome);

    // Calculate tax based on regime
    let tax = 0;
    let taxBreakdown = [];

    if (taxRegime === 'new') {
      // New Tax Regime (FY 2023-24)
      if (taxableIncome <= 300000) {
        tax = 0;
      } else if (taxableIncome <= 600000) {
        tax = (taxableIncome - 300000) * 0.05;
        taxBreakdown.push({ slab: '₹3L - ₹6L', rate: '5%', amount: tax });
      } else if (taxableIncome <= 900000) {
        tax = 300000 * 0.05 + (taxableIncome - 600000) * 0.10;
        taxBreakdown.push({ slab: '₹3L - ₹6L', rate: '5%', amount: 15000 });
        taxBreakdown.push({ slab: '₹6L - ₹9L', rate: '10%', amount: (taxableIncome - 600000) * 0.10 });
      } else if (taxableIncome <= 1200000) {
        tax = 300000 * 0.05 + 300000 * 0.10 + (taxableIncome - 900000) * 0.15;
        taxBreakdown.push({ slab: '₹3L - ₹6L', rate: '5%', amount: 15000 });
        taxBreakdown.push({ slab: '₹6L - ₹9L', rate: '10%', amount: 30000 });
        taxBreakdown.push({ slab: '₹9L - ₹12L', rate: '15%', amount: (taxableIncome - 900000) * 0.15 });
      } else if (taxableIncome <= 1500000) {
        tax = 300000 * 0.05 + 300000 * 0.10 + 300000 * 0.15 + (taxableIncome - 1200000) * 0.20;
        taxBreakdown.push({ slab: '₹3L - ₹6L', rate: '5%', amount: 15000 });
        taxBreakdown.push({ slab: '₹6L - ₹9L', rate: '10%', amount: 30000 });
        taxBreakdown.push({ slab: '₹9L - ₹12L', rate: '15%', amount: 45000 });
        taxBreakdown.push({ slab: '₹12L - ₹15L', rate: '20%', amount: (taxableIncome - 1200000) * 0.20 });
      } else {
        tax = 300000 * 0.05 + 300000 * 0.10 + 300000 * 0.15 + 300000 * 0.20 + (taxableIncome - 1500000) * 0.30;
        taxBreakdown.push({ slab: '₹3L - ₹6L', rate: '5%', amount: 15000 });
        taxBreakdown.push({ slab: '₹6L - ₹9L', rate: '10%', amount: 30000 });
        taxBreakdown.push({ slab: '₹9L - ₹12L', rate: '15%', amount: 45000 });
        taxBreakdown.push({ slab: '₹12L - ₹15L', rate: '20%', amount: 60000 });
        taxBreakdown.push({ slab: 'Above ₹15L', rate: '30%', amount: (taxableIncome - 1500000) * 0.30 });
      }
    } else {
      // Old Tax Regime
      if (taxableIncome <= 250000) {
        tax = 0;
      } else if (taxableIncome <= 500000) {
        tax = (taxableIncome - 250000) * 0.05;
        taxBreakdown.push({ slab: '₹2.5L - ₹5L', rate: '5%', amount: tax });
      } else if (taxableIncome <= 1000000) {
        tax = 250000 * 0.05 + (taxableIncome - 500000) * 0.20;
        taxBreakdown.push({ slab: '₹2.5L - ₹5L', rate: '5%', amount: 12500 });
        taxBreakdown.push({ slab: '₹5L - ₹10L', rate: '20%', amount: (taxableIncome - 500000) * 0.20 });
      } else {
        tax = 250000 * 0.05 + 500000 * 0.20 + (taxableIncome - 1000000) * 0.30;
        taxBreakdown.push({ slab: '₹2.5L - ₹5L', rate: '5%', amount: 12500 });
        taxBreakdown.push({ slab: '₹5L - ₹10L', rate: '20%', amount: 100000 });
        taxBreakdown.push({ slab: 'Above ₹10L', rate: '30%', amount: (taxableIncome - 1000000) * 0.30 });
      }

      // Rebate under 87A (if taxable income <= 5L)
      if (taxableIncome <= 500000) {
        const rebate = Math.min(tax, 12500);
        tax -= rebate;
        if (rebate > 0) {
          taxBreakdown.push({ slab: 'Rebate u/s 87A', rate: '-', amount: -rebate });
        }
      }
    }

    // Health and Education Cess: 4% on tax
    const cess = tax * 0.04;
    const totalTax = tax + cess;

    // Monthly and in-hand salary
    const monthlyTax = totalTax / 12;
    const inHandSalary = totalIncome - totalTax;
    const monthlyInHand = inHandSalary / 12;

    setResult({
      totalIncome,
      totalDeductions,
      taxableIncome,
      tax,
      cess,
      totalTax,
      monthlyTax,
      inHandSalary,
      monthlyInHand,
      regime: taxRegime,
      deductionBreakdown,
      taxBreakdown,
      effectiveTaxRate: totalIncome > 0 ? (totalTax / totalIncome) * 100 : 0
    });
  };

  const formatCurrency = (amount) => {
    return fmtCurrency(amount, { maximumFractionDigits: 0 });
  };

  const handleExampleClick = (salary, regimeType) => {
    setGrossSalary(salary.toString());
    setRegime(regimeType);
    setOtherIncome('0');
    setHra('0');
    setSection80C('0');
    setSection80D('0');
    setHomeLoanInterest('0');
    setNps('0');
  };

  return (
    <div className="income-tax-calculator">
      <div className="calculator-header">
        <h2>Income Tax Calculator</h2>
        <p className="calculator-description">
          Calculate your income tax for FY 2023-24 (AY 2024-25)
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
            </div>
            <div className="location-note">
              Tax slabs are currently India-wide; state/city selection is not required.
            </div>
          </div>

          <div className="regime-selector-container">
            <label className="input-label">Tax Regime</label>
            <div className="regime-selector">
              <button
                className={`regime-btn ${regime === 'new' ? 'active' : ''}`}
                onClick={() => setRegime('new')}
              >
                New Regime
                <span className="regime-desc">Lower rates, no deductions</span>
              </button>
              <button
                className={`regime-btn ${regime === 'old' ? 'active' : ''}`}
                onClick={() => setRegime('old')}
              >
                Old Regime
                <span className="regime-desc">Higher rates, with deductions</span>
              </button>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Gross Annual Salary</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={grossSalary}
                onChange={(e) => setGrossSalary(formatIndianNumberInput(e.target.value))}
                placeholder="1000000"
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Other Income (if any)</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={otherIncome}
                onChange={(e) => setOtherIncome(formatIndianNumberInput(e.target.value))}
                placeholder="0"
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          {regime === 'old' && (
            <>
              <div className="deductions-header">
                <h4>Deductions (Old Regime Only)</h4>
              </div>

              <div className="input-group">
                <label className="input-label">HRA Exemption</label>
                <div className="input-wrapper">
                  <span className="input-prefix">{currencySymbol}</span>
                  <input
                    type="text"
                    value={hra}
                    onChange={(e) => setHra(formatIndianNumberInput(e.target.value))}
                    placeholder="0"
                    className="calculator-input"
                    min="0"
                  />
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">Section 80C (Max ₹1.5L)</label>
                <div className="input-wrapper">
                  <span className="input-prefix">{currencySymbol}</span>
                  <input
                    type="text"
                    value={section80C}
                    onChange={(e) => setSection80C(formatIndianNumberInput(e.target.value))}
                    placeholder="150000"
                    className="calculator-input"
                    min="0"
                    max="150000"
                  />
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">Section 80D (Max ₹25K)</label>
                <div className="input-wrapper">
                  <span className="input-prefix">{currencySymbol}</span>
                  <input
                    type="text"
                    value={section80D}
                    onChange={(e) => setSection80D(formatIndianNumberInput(e.target.value))}
                    placeholder="0"
                    className="calculator-input"
                    min="0"
                    max="25000"
                  />
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">Home Loan Interest (Max ₹2L)</label>
                <div className="input-wrapper">
                  <span className="input-prefix">{currencySymbol}</span>
                  <input
                    type="text"
                    value={homeLoanInterest}
                    onChange={(e) => setHomeLoanInterest(formatIndianNumberInput(e.target.value))}
                    placeholder="0"
                    className="calculator-input"
                    min="0"
                    max="200000"
                  />
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">NPS 80CCD(1B) (Max ₹50K)</label>
                <div className="input-wrapper">
                  <span className="input-prefix">{currencySymbol}</span>
                  <input
                    type="text"
                    value={nps}
                    onChange={(e) => setNps(formatIndianNumberInput(e.target.value))}
                    placeholder="0"
                    className="calculator-input"
                    min="0"
                    max="50000"
                  />
                </div>
              </div>
            </>
          )}
        </div>

        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Total Tax Payable</div>
              <div className="result-value primary-value">{formatCurrency(result.totalTax)}</div>
              <div className="regime-badge">{result.regime === 'new' ? 'New Regime' : 'Old Regime'}</div>
            </div>

            <div className="result-grid">
              <div className="result-card">
                <div className="result-label">Annual In-Hand Salary</div>
                <div className="result-value">{formatCurrency(result.inHandSalary)}</div>
                <div className="result-meta">After tax deduction</div>
              </div>

              <div className="result-card">
                <div className="result-label">Monthly In-Hand</div>
                <div className="result-value income-value">{formatCurrency(result.monthlyInHand)}</div>
                <div className="result-meta">{currencySymbol}{Math.round(result.monthlyTax).toLocaleString()}/month tax</div>
              </div>

              <div className="result-card">
                <div className="result-label">Effective Tax Rate</div>
                <div className="result-value">{result.effectiveTaxRate.toFixed(2)}%</div>
                <div className="result-meta">Of total income</div>
              </div>
            </div>

            <div className="breakdown-section">
              <h3 className="breakdown-title">Income Breakdown</h3>
              <div className="breakdown-items">
                <div className="breakdown-item">
                  <span className="breakdown-label">Total Income</span>
                  <span className="breakdown-value">{formatCurrency(result.totalIncome)}</span>
                </div>
                <div className="breakdown-item deduction">
                  <span className="breakdown-label">- Total Deductions</span>
                  <span className="breakdown-value">-{formatCurrency(result.totalDeductions)}</span>
                </div>
                <div className="breakdown-item total">
                  <span className="breakdown-label">= Taxable Income</span>
                  <span className="breakdown-value">{formatCurrency(result.taxableIncome)}</span>
                </div>
              </div>
            </div>

            {result.deductionBreakdown.length > 0 && (
              <div className="formula-section">
                <h3 className="formula-title">Deduction Details</h3>
                <div className="deduction-list">
                  {result.deductionBreakdown.map((item, idx) => (
                    <div key={idx} className="deduction-item">
                      <span className="deduction-label">{item.label}</span>
                      <span className="deduction-amount">{formatCurrency(item.amount)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="formula-section">
              <h3 className="formula-title">Tax Calculation</h3>
              <div className="tax-slab-list">
                {result.taxBreakdown.map((item, idx) => (
                  <div key={idx} className="tax-slab-item">
                    <span className="slab-range">{item.slab}</span>
                    <span className="slab-rate">{item.rate}</span>
                    <span className="slab-amount">{formatCurrency(Math.abs(item.amount))}</span>
                  </div>
                ))}
                <div className="tax-slab-item total">
                  <span className="slab-range">Income Tax</span>
                  <span className="slab-rate"></span>
                  <span className="slab-amount">{formatCurrency(result.tax)}</span>
                </div>
                <div className="tax-slab-item">
                  <span className="slab-range">Health & Education Cess (4%)</span>
                  <span className="slab-rate"></span>
                  <span className="slab-amount">{formatCurrency(result.cess)}</span>
                </div>
                <div className="tax-slab-item final">
                  <span className="slab-range">Total Tax Payable</span>
                  <span className="slab-rate"></span>
                  <span className="slab-amount">{formatCurrency(result.totalTax)}</span>
                </div>
              </div>
            </div>

            <div className="formula-section">
              <div className="formula-note">
                <strong>Note:</strong> This is an estimate based on FY 2023-24 tax slabs. Actual tax may vary based on specific exemptions, additional income sources, and latest amendments. Consult a tax professional for accurate calculations.
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="quick-examples">
        <p className="examples-title">Quick Examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={() => handleExampleClick(600000, 'new')}>
            ₹6L/year (New Regime)
          </button>
          <button className="example-button" onClick={() => handleExampleClick(1000000, 'old')}>
            ₹10L/year (Old Regime)
          </button>
          <button className="example-button" onClick={() => handleExampleClick(1500000, 'new')}>
            ₹15L/year (New Regime)
          </button>
          <button className="example-button" onClick={() => handleExampleClick(2000000, 'old')}>
            ₹20L/year (Old Regime)
          </button>
        </div>
      </div>
    </div>
  );
};

export default IncomeTaxCalculator;
