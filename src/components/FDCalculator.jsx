import { useState, useEffect } from 'react';
import './FDCalculator.css';
import BenchmarkComparisonChart from './BenchmarkComparisonChart';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const FDCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [depositAmount, setDepositAmount] = useState('');
  const [interestRate, setInterestRate] = useState('');
  const [tenure, setTenure] = useState('');
  const [tenureUnit, setTenureUnit] = useState('years'); // years or months
  const [compoundingFrequency, setCompoundingFrequency] = useState('4'); // Quarterly by default for FD
  const [taxSlab, setTaxSlab] = useState('0'); // Tax slab percentage
  const [result, setResult] = useState(null);

  const frequencies = [
    { value: '1', label: 'Annually' },
    { value: '2', label: 'Semi-Annually' },
    { value: '4', label: 'Quarterly' },
    { value: '12', label: 'Monthly' }
  ];

  useEffect(() => {
    if (depositAmount && interestRate && tenure && compoundingFrequency) {
      const amount = parseFormattedNumber(depositAmount);
      const rate = parseFormattedNumber(interestRate);
      const time = parseFormattedNumber(tenure);
      const freq = parseFormattedNumber(compoundingFrequency);

      if (!isNaN(amount) && !isNaN(rate) && !isNaN(time) && !isNaN(freq) && amount > 0 && rate > 0 && time > 0 && freq > 0) {
        calculateFD(amount, rate, time, freq);
      } else {
        setResult(null);
      }
    } else {
      setResult(null);
    }
  }, [depositAmount, interestRate, tenure, tenureUnit, compoundingFrequency, taxSlab]);

  const calculateFD = (principal, annualRate, period, compFreq) => {
    // Convert tenure to years if in months
    const years = tenureUnit === 'months' ? period / 12 : period;

    // FD Formula: A = P(1 + r/n)^(nt)
    const rate = annualRate / 100;
    const maturityAmount = principal * Math.pow(1 + rate / compFreq, compFreq * years);
    const interestEarned = maturityAmount - principal;

    // Calculate quarterly breakdown (max 40 quarters = 10 years)
    const totalQuarters = Math.min(Math.ceil(years * 4), 40);
    const quarterlyBreakdown = [];

    for (let quarter = 1; quarter <= totalQuarters; quarter++) {
      const quartersInYears = quarter / 4;
      const quarterAmount = principal * Math.pow(1 + rate / compFreq, compFreq * quartersInYears);
      const quarterInterest = quarterAmount - principal;

      quarterlyBreakdown.push({
        quarter,
        year: Math.floor((quarter - 1) / 4) + 1,
        quarterInYear: ((quarter - 1) % 4) + 1,
        amount: quarterAmount,
        interest: quarterInterest
      });
    }

    // Tax calculation
    const tax = parseFloat(taxSlab) || 0;
    const taxOnInterest = interestEarned * (tax / 100);
    const postTaxInterest = interestEarned - taxOnInterest;
    const postTaxMaturity = principal + postTaxInterest;
    const effectiveRate = tax > 0 ? annualRate * (1 - tax / 100) : annualRate;

    setResult({
      principal,
      maturityAmount,
      interestEarned,
      rate: annualRate,
      tenure: period,
      tenureUnit,
      years,
      compoundingFreq: compFreq,
      quarterlyBreakdown,
      taxSlab: tax,
      taxOnInterest,
      postTaxInterest,
      postTaxMaturity,
      effectiveRate
    });
  };

  const formatCurrency = (amount) => {
    return fmtCurrency(amount, { maximumFractionDigits: 0 });
  };

  const handleExampleClick = (amount, rate, time, unit, freq) => {
    setDepositAmount(amount.toString());
    setInterestRate(rate.toString());
    setTenure(time.toString());
    setTenureUnit(unit);
    setCompoundingFrequency(freq.toString());
  };

  return (
    <div className="fd-calculator">
      <div className="calculator-header">
        <h2>Fixed Deposit Calculator</h2>
        <p className="calculator-description">
          Calculate your FD maturity amount with interest
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Deposit Amount</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={depositAmount}
                onChange={(e) => setDepositAmount(formatIndianNumberInput(e.target.value))}
                placeholder="100000"
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Interest Rate (Annual)</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={interestRate}
                onChange={(e) => setInterestRate(formatIndianNumberInput(e.target.value))}
                placeholder="6.5"
                className="calculator-input"
                min="0"
                step="0.1"
              />
              <span className="input-suffix">%</span>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Tenure</label>
            <div className="input-wrapper-with-toggle">
              <input
                type="text"
                value={tenure}
                onChange={(e) => setTenure(formatIndianNumberInput(e.target.value))}
                placeholder="12"
                className="calculator-input"
                min="0"
              />
              <div className="tenure-toggle">
                <button
                  className={`toggle-btn ${tenureUnit === 'months' ? 'active' : ''}`}
                  onClick={() => setTenureUnit('months')}
                >
                  Months
                </button>
                <button
                  className={`toggle-btn ${tenureUnit === 'years' ? 'active' : ''}`}
                  onClick={() => setTenureUnit('years')}
                >
                  Years
                </button>
              </div>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Compounding Frequency</label>
            <div className="frequency-selector">
              {frequencies.map((freq) => (
                <button
                  key={freq.value}
                  className={`frequency-btn ${compoundingFrequency === freq.value ? 'active' : ''}`}
                  onClick={() => setCompoundingFrequency(freq.value)}
                >
                  {freq.label}
                </button>
              ))}
            </div>
          </div>

          {/* Tax Slab */}
          <div className="input-group">
            <label className="input-label">Your Tax Slab (Optional)</label>
            <div className="frequency-selector">
              {[
                { value: '0', label: 'No Tax' },
                { value: '5', label: '5%' },
                { value: '10', label: '10%' },
                { value: '20', label: '20%' },
                { value: '30', label: '30%' },
              ].map((slab) => (
                <button
                  key={slab.value}
                  className={`frequency-btn ${taxSlab === slab.value ? 'active' : ''}`}
                  onClick={() => setTaxSlab(slab.value)}
                >
                  {slab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Maturity Amount</div>
              <div className="result-value primary-value">{formatCurrency(result.maturityAmount)}</div>
            </div>

            <div className="result-grid">
              <div className="result-card">
                <div className="result-label">Principal Deposit</div>
                <div className="result-value">{formatCurrency(result.principal)}</div>
              </div>

              <div className="result-card">
                <div className="result-label">Interest Earned</div>
                <div className="result-value interest-value">{formatCurrency(result.interestEarned)}</div>
                <div className="result-meta">
                  {((result.interestEarned / result.principal) * 100).toFixed(2)}% total return
                </div>
              </div>

              <div className="result-card">
                <div className="result-label">Tenure</div>
                <div className="result-value">{result.tenure} {result.tenureUnit}</div>
                <div className="result-meta">{result.years.toFixed(1)} years</div>
              </div>
            </div>

            <div className="breakdown-section">
              <h3 className="breakdown-title">Maturity Breakdown</h3>
              <div className="breakdown-bar">
                <div
                  className="breakdown-segment principal"
                  style={{ width: `${(result.principal / result.maturityAmount) * 100}%` }}
                >
                  <span className="segment-label">
                    {((result.principal / result.maturityAmount) * 100).toFixed(1)}%
                  </span>
                </div>
                <div
                  className="breakdown-segment interest"
                  style={{ width: `${(result.interestEarned / result.maturityAmount) * 100}%` }}
                >
                  <span className="segment-label">
                    {((result.interestEarned / result.maturityAmount) * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
              <div className="breakdown-legend">
                <div className="legend-item">
                  <span className="legend-color principal"></span>
                  <span>Principal: {formatCurrency(result.principal)}</span>
                </div>
                <div className="legend-item">
                  <span className="legend-color interest"></span>
                  <span>Interest: {formatCurrency(result.interestEarned)}</span>
                </div>
              </div>
            </div>

            <BenchmarkComparisonChart
              investmentAmount={result.principal}
              finalValue={result.taxSlab > 0 ? result.postTaxMaturity : result.maturityAmount}
              years={result.years}
              mode="lumpsum"
              label={result.taxSlab > 0 ? 'Your FD (Post-Tax)' : 'Your FD'}
            />

            <div className="formula-section">
              <h3 className="formula-title">FD Calculation Formula</h3>
              <div className="formula-display">
                A = P(1 + r/n)^(nt)
              </div>
              <div className="formula-description">
                <p>Where:</p>
                <ul>
                  <li>A = Maturity amount: {formatCurrency(result.maturityAmount)}</li>
                  <li>P = Principal deposit: {formatCurrency(result.principal)}</li>
                  <li>r = Annual interest rate: {result.rate}%</li>
                  <li>n = Compounding frequency: {result.compoundingFreq} times per year</li>
                  <li>t = Tenure: {result.years.toFixed(2)} years</li>
                </ul>
                <div className="formula-note">
                  <strong>Note:</strong> FD interest rates vary by bank and tenure. Senior citizens usually get 0.25% - 0.50% higher rates. Interest earned is taxable as per your income tax slab.
                </div>
              </div>
            </div>

            {/* Post-Tax Results */}
            {result.taxSlab > 0 && (
              <div className="formula-section" style={{ marginTop: '16px' }}>
                <h3 className="formula-title">Post-Tax Returns ({result.taxSlab}% slab)</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px', marginTop: '12px' }}>
                  <div style={{ padding: '14px', background: '#fef2f2', borderRadius: '10px', border: '1px solid #fecaca', textAlign: 'center' }}>
                    <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase', marginBottom: '6px' }}>Tax on Interest</div>
                    <div style={{ fontSize: '18px', fontWeight: 700, color: '#ef4444' }}>{formatCurrency(result.taxOnInterest)}</div>
                  </div>
                  <div style={{ padding: '14px', background: '#f0fdf4', borderRadius: '10px', border: '1px solid #bbf7d0', textAlign: 'center' }}>
                    <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase', marginBottom: '6px' }}>Post-Tax Interest</div>
                    <div style={{ fontSize: '18px', fontWeight: 700, color: '#16a34a' }}>{formatCurrency(result.postTaxInterest)}</div>
                  </div>
                  <div style={{ padding: '14px', background: '#f9fafb', borderRadius: '10px', border: '1px solid #e5e7eb', textAlign: 'center' }}>
                    <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase', marginBottom: '6px' }}>Post-Tax Maturity</div>
                    <div style={{ fontSize: '18px', fontWeight: 700, color: '#111827' }}>{formatCurrency(result.postTaxMaturity)}</div>
                  </div>
                  <div style={{ padding: '14px', background: '#f9fafb', borderRadius: '10px', border: '1px solid #e5e7eb', textAlign: 'center' }}>
                    <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase', marginBottom: '6px' }}>Effective Rate</div>
                    <div style={{ fontSize: '18px', fontWeight: 700, color: '#111827' }}>{result.effectiveRate.toFixed(2)}%</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="quick-examples">
        <p className="examples-title">Quick Examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={() => handleExampleClick(100000, 6.5, 1, 'years', 4)}>
            ₹1L @ 6.5% for 1 year
          </button>
          <button className="example-button" onClick={() => handleExampleClick(500000, 7, 3, 'years', 4)}>
            ₹5L @ 7% for 3 years
          </button>
          <button className="example-button" onClick={() => handleExampleClick(1000000, 6.75, 5, 'years', 4)}>
            ₹10L @ 6.75% for 5 years
          </button>
          <button className="example-button" onClick={() => handleExampleClick(250000, 7.25, 18, 'months', 4)}>
            ₹2.5L @ 7.25% for 18 months
          </button>
        </div>
      </div>
    </div>
  );
};

export default FDCalculator;
