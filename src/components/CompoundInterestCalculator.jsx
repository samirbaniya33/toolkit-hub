import { useState, useEffect } from 'react';
import './CompoundInterestCalculator.css';
import BenchmarkComparisonChart from './BenchmarkComparisonChart';
import { formatIndianNumber, formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const CompoundInterestCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [principal, setPrincipal] = useState('');
  const [interestRate, setInterestRate] = useState('');
  const [timePeriod, setTimePeriod] = useState('');
  const [compoundingFrequency, setCompoundingFrequency] = useState('12'); // Monthly by default
  const [result, setResult] = useState(null);
  const [showAllYears, setShowAllYears] = useState(false);

  // Compounding frequency options
  const frequencies = [
    { value: '1', label: 'Annually' },
    { value: '2', label: 'Semi-Annually' },
    { value: '4', label: 'Quarterly' },
    { value: '12', label: 'Monthly' },
    { value: '365', label: 'Daily' }
  ];

  // Calculate compound interest whenever inputs change
  useEffect(() => {
    if (principal && interestRate && timePeriod && compoundingFrequency) {
      const p = parseFormattedNumber(principal);
      const r = parseFormattedNumber(interestRate);
      const t = parseFormattedNumber(timePeriod);
      const n = parseFormattedNumber(compoundingFrequency);

      if (!isNaN(p) && !isNaN(r) && !isNaN(t) && !isNaN(n) && p > 0 && r > 0 && t > 0 && n > 0) {
        calculateCompoundInterest(p, r, t, n);
      } else {
        setResult(null);
      }
    } else {
      setResult(null);
    }
  }, [principal, interestRate, timePeriod, compoundingFrequency]);

  const calculateCompoundInterest = (p, r, t, n) => {
    // Compound Interest Formula: A = P(1 + r/n)^(nt)
    // Where:
    // P = Principal amount
    // r = Annual interest rate (as decimal)
    // t = Time in years
    // n = Number of times interest is compounded per year
    // A = Final amount

    const rate = r / 100; // Convert percentage to decimal
    const amount = p * Math.pow(1 + rate / n, n * t);
    const interest = amount - p;

    // Calculate year-by-year breakdown
    const yearlyBreakdown = [];
    for (let year = 1; year <= t; year++) {
      const yearAmount = p * Math.pow(1 + rate / n, n * year);
      const yearInterest = yearAmount - p;
      yearlyBreakdown.push({
        year,
        amount: yearAmount,
        interest: yearInterest
      });
    }

    setResult({
      principal: p,
      finalAmount: amount,
      totalInterest: interest,
      rate: r,
      time: t,
      compoundingFreq: n,
      yearlyBreakdown
    });
  };

  const formatCurrency = (amount) => {
    return fmtCurrency(amount, { maximumFractionDigits: 0 });
  };

  const handleExampleClick = (p, r, t, n) => {
    setPrincipal(formatIndianNumber(p));
    setInterestRate(r.toString());
    setTimePeriod(t.toString());
    setCompoundingFrequency(n.toString());
  };

  return (
    <div className="compound-interest-calculator">
      <div className="calculator-header">
        <h2>Compound Interest Calculator</h2>
        <p className="calculator-description">
          Calculate the power of compound interest on your investments
        </p>
      </div>

      <div className="calculator-body">
        {/* Input Section */}
        <div className="calculator-inputs">
          {/* Principal Amount */}
          <div className="input-group">
            <label className="input-label">Principal Amount</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={principal}
                onChange={(e) => setPrincipal(formatIndianNumberInput(e.target.value))}
                onBlur={(e) => {
                  const numericValue = parseFormattedNumber(e.target.value);
                  setPrincipal(Number.isFinite(numericValue) ? formatIndianNumber(numericValue) : '');
                }}
                placeholder="100000"
                className="calculator-input"
                inputMode="numeric"
              />
            </div>
          </div>

          {/* Interest Rate */}
          <div className="input-group">
            <label className="input-label">Annual Interest Rate</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={interestRate}
                onChange={(e) => setInterestRate(formatIndianNumberInput(e.target.value))}
                placeholder="8.5"
                className="calculator-input"
                min="0"
                step="0.1"
              />
              <span className="input-suffix">%</span>
            </div>
          </div>

          {/* Time Period */}
          <div className="input-group">
            <label className="input-label">Time Period (Years)</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={timePeriod}
                onChange={(e) => setTimePeriod(formatIndianNumberInput(e.target.value))}
                placeholder="5"
                className="calculator-input"
                min="0"
              />
              <span className="input-suffix">Years</span>
            </div>
          </div>

          {/* Compounding Frequency */}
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
        </div>

        {/* Results Section */}
        {result && (
          <div className="calculator-results">
            <div className="compound-summary-layout">
              <div className="result-card primary">
                <div className="result-label">Final Amount</div>
                <div className="result-value primary-value">{formatCurrency(result.finalAmount)}</div>
              </div>

              <div className="result-grid">
                <div className="result-card">
                  <div className="result-label">Principal Amount</div>
                  <div className="result-value">{formatCurrency(result.principal)}</div>
                </div>

                <div className="result-card">
                  <div className="result-label">Total Interest Earned</div>
                  <div className="result-value interest-value">{formatCurrency(result.totalInterest)}</div>
                </div>

                <div className="result-card">
                  <div className="result-label">Effective Rate</div>
                  <div className="result-value">{((result.totalInterest / result.principal) * 100).toFixed(2)}%</div>
                </div>
              </div>

              <div className="breakdown-section">
                <h3 className="breakdown-title">Investment Breakdown</h3>
                <div className="breakdown-bar">
                  <div
                    className="breakdown-segment principal"
                    style={{ width: `${(result.principal / result.finalAmount) * 100}%` }}
                  >
                    <span className="segment-label">
                      {((result.principal / result.finalAmount) * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div
                    className="breakdown-segment interest"
                    style={{ width: `${(result.totalInterest / result.finalAmount) * 100}%` }}
                  >
                    <span className="segment-label">
                      {((result.totalInterest / result.finalAmount) * 100).toFixed(1)}%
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
                    <span>Interest Earned: {formatCurrency(result.totalInterest)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Year-by-Year Breakdown */}
            {result.yearlyBreakdown.length > 0 && (
              <div className="compound-details-layout">
                <div className="yearly-breakdown-section">
                  <h3 className="breakdown-title">Year-by-Year Growth</h3>

                  {/* Area Chart */}
                  <div className="area-chart-section">
                    <svg viewBox="0 0 400 200" className="area-chart" preserveAspectRatio="xMidYMid meet">
                      {(() => {
                        const data = result.yearlyBreakdown;
                        const maxAmount = data[data.length - 1].amount;
                        const chartWidth = 360;
                        const chartHeight = 160;
                        const padding = { left: 20, right: 20, top: 10, bottom: 30 };

                        const xScale = (index) => padding.left + (index / (data.length - 1 || 1)) * chartWidth;
                        const yScale = (value) => chartHeight + padding.top - (value / maxAmount) * chartHeight;

                        const totalPath = data.map((d, i) => `${i === 0 ? 'M' : 'L'} ${xScale(i)} ${yScale(d.amount)}`).join(' ');
                        const totalArea = `${totalPath} L ${xScale(data.length - 1)} ${chartHeight + padding.top} L ${padding.left} ${chartHeight + padding.top} Z`;

                        const principalY = yScale(result.principal);

                        return (
                          <>
                            {[0, 0.25, 0.5, 0.75, 1].map((pct) => (
                              <line key={pct} x1={padding.left} y1={yScale(maxAmount * pct)} x2={padding.left + chartWidth} y2={yScale(maxAmount * pct)} stroke="#e5e7eb" strokeWidth="1" />
                            ))}
                            <path d={totalArea} fill="rgba(76, 175, 80, 0.3)" />
                            <path d={totalPath} fill="none" stroke="#4CAF50" strokeWidth="2" />
                            <line x1={padding.left} y1={principalY} x2={padding.left + chartWidth} y2={principalY} stroke="#6b7280" strokeWidth="1" strokeDasharray="4" />
                            {data.map((d, i) => (
                              <g key={i}>
                                <circle cx={xScale(i)} cy={yScale(d.amount)} r="4" fill="#4CAF50" />
                                <text x={xScale(i)} y={chartHeight + padding.top + 18} textAnchor="middle" className="area-chart-label">{d.year}Y</text>
                              </g>
                            ))}
                          </>
                        );
                      })()}
                    </svg>
                    <div className="area-chart-legend">
                      <div className="area-legend-item">
                        <span className="area-legend-line" style={{ background: '#4CAF50' }}></span>
                        <span>Total Amount</span>
                      </div>
                      <div className="area-legend-item">
                        <span className="area-legend-line" style={{ background: '#6b7280', height: '1px', borderTop: '2px dashed #6b7280' }}></span>
                        <span>Principal</span>
                      </div>
                    </div>
                  </div>

                  {/* Visual Growth Chart */}
                  <div className="growth-chart">
                    <div className="chart-container">
                      {result.yearlyBreakdown.map((year) => {
                        const maxAmount = result.yearlyBreakdown[result.yearlyBreakdown.length - 1].amount;
                        const principalHeight = (result.principal / maxAmount) * 100;
                        const interestHeight = (year.interest / maxAmount) * 100;

                        return (
                          <div key={year.year} className="chart-bar-wrapper">
                            <div className="chart-bar">
                              <div
                                className="bar-segment bar-principal"
                                style={{ height: `${principalHeight}%` }}
                                title={`Principal: ${formatCurrency(result.principal)}`}
                              />
                              <div
                                className="bar-segment bar-interest"
                                style={{ height: `${interestHeight}%` }}
                                title={`Interest: ${formatCurrency(year.interest)}`}
                              />
                            </div>
                            <div className="chart-bar-label">Yr {year.year}</div>
                          </div>
                        );
                      })}
                    </div>
                    <div className="chart-legend-mini">
                      <div className="legend-item-mini">
                        <span className="legend-dot principal"></span>
                        <span>Principal</span>
                      </div>
                      <div className="legend-item-mini">
                        <span className="legend-dot interest"></span>
                        <span>Interest</span>
                      </div>
                    </div>
                  </div>

                  {/* Data Table */}
                  <div className="table-scroll-wrapper">
                    <div className="yearly-breakdown-table">
                      <div className="table-header">
                        <div className="table-cell">Year</div>
                        <div className="table-cell">Amount</div>
                        <div className="table-cell">Interest Earned</div>
                      </div>
                      {(showAllYears ? result.yearlyBreakdown : result.yearlyBreakdown.slice(0, 10)).map((year) => (
                        <div key={year.year} className="table-row">
                          <div className="table-cell">{year.year}</div>
                          <div className="table-cell">{formatCurrency(year.amount)}</div>
                          <div className="table-cell interest-cell">{formatCurrency(year.interest)}</div>
                        </div>
                      ))}
                      {result.yearlyBreakdown.length > 10 && (
                        <div className="table-footer" style={{ cursor: 'pointer', color: '#7f8c8d', fontStyle: 'normal', fontWeight: 500 }} onClick={() => setShowAllYears(v => !v)}>
                          {showAllYears ? `Show Less` : `Show All ${result.yearlyBreakdown.length} Years`}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <BenchmarkComparisonChart
                  investmentAmount={result.principal}
                  finalValue={result.finalAmount}
                  years={result.time}
                  mode="lumpsum"
                  label="Your Investment"
                />

                {/* Formula Display */}
                <div className="formula-section">
                  <h3 className="formula-title">Compound Interest Formula</h3>
                  <div className="formula-display">
                    A = P(1 + r/n)^(nt)
                  </div>
                  <div className="formula-description">
                    <p>Where:</p>
                    <ul>
                      <li>A = Final amount: {formatCurrency(result.finalAmount)}</li>
                      <li>P = Principal amount: {formatCurrency(result.principal)}</li>
                      <li>r = Annual interest rate: {result.rate}%</li>
                      <li>n = Compounding frequency: {result.compoundingFreq} times per year</li>
                      <li>t = Time period: {result.time} years</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Quick Examples */}
      <div className="quick-examples">
        <p className="examples-title">Quick Examples:</p>
        <div className="examples-grid">
          <button
            className="example-button"
            onClick={() => handleExampleClick(100000, 8, 5, 12)}
          >
            ₹1L @ 8% for 5 years (Monthly)
          </button>
          <button
            className="example-button"
            onClick={() => handleExampleClick(500000, 10, 10, 4)}
          >
            ₹5L @ 10% for 10 years (Quarterly)
          </button>
          <button
            className="example-button"
            onClick={() => handleExampleClick(1000000, 12, 15, 12)}
          >
            ₹10L @ 12% for 15 years (Monthly)
          </button>
          <button
            className="example-button"
            onClick={() => handleExampleClick(250000, 7.5, 20, 1)}
          >
            ₹2.5L @ 7.5% for 20 years (Annually)
          </button>
        </div>
      </div>
    </div>
  );
};

export default CompoundInterestCalculator;
