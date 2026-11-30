import { useState, useEffect } from 'react';
import BenchmarkComparisonChart from './BenchmarkComparisonChart';
import './SIPCalculator.css';
import { formatIndianNumber, formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const SIPCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [monthlyInvestment, setMonthlyInvestment] = useState('');
  const [expectedReturn, setExpectedReturn] = useState('');
  const [timePeriod, setTimePeriod] = useState('');
  const [initialInvestment, setInitialInvestment] = useState('');
  const [stepUpRate, setStepUpRate] = useState('');
  const [result, setResult] = useState(null);
  const [showAllYears, setShowAllYears] = useState(false);

  // Calculate SIP whenever inputs change
  useEffect(() => {
    if (monthlyInvestment && expectedReturn && timePeriod) {
      const monthly = parseFormattedNumber(monthlyInvestment);
      const rate = parseFormattedNumber(expectedReturn);
      const years = parseFormattedNumber(timePeriod);
      const initial = parseFormattedNumber(initialInvestment) || 0;
      const stepUp = parseFormattedNumber(stepUpRate) || 0;

      if (!isNaN(monthly) && !isNaN(rate) && !isNaN(years) && monthly > 0 && rate > 0 && years > 0) {
        calculateSIP(monthly, rate, years, initial, stepUp);
      } else {
        setResult(null);
      }
    } else {
      setResult(null);
    }
  }, [monthlyInvestment, expectedReturn, timePeriod, initialInvestment, stepUpRate]);

  const calculateSIP = (monthlyAmount, annualRate, years, initialAmount = 0, annualStepUp = 0) => {
    const monthlyRate = annualRate / 12 / 100;
    const totalMonths = years * 12;

    // Lumpsum portion (initial investment compounding)
    const lumpsumFV = initialAmount * Math.pow(1 + monthlyRate, totalMonths);

    // SIP portion with optional step-up
    let sipFV = 0;
    let totalInvested = initialAmount;
    let currentMonthly = monthlyAmount;

    // Year-by-year breakdown
    const yearlyBreakdown = [];

    for (let year = 1; year <= years; year++) {
      const monthsElapsed = year * 12;

      // Calculate FV at this year with step-up
      let fvAtYear = initialAmount * Math.pow(1 + monthlyRate, monthsElapsed);
      let investedAtYear = initialAmount;
      let sipMonthly = monthlyAmount;

      for (let m = 1; m <= monthsElapsed; m++) {
        const currentYear = Math.ceil(m / 12);
        sipMonthly = monthlyAmount * Math.pow(1 + annualStepUp / 100, currentYear - 1);
        fvAtYear += sipMonthly * Math.pow(1 + monthlyRate, monthsElapsed - m);
        investedAtYear += sipMonthly;
      }

      yearlyBreakdown.push({
        year,
        amount: fvAtYear,
        invested: investedAtYear,
        returns: fvAtYear - investedAtYear
      });
    }

    // Full calculation
    let fullFV = initialAmount * Math.pow(1 + monthlyRate, totalMonths);
    let fullInvested = initialAmount;
    for (let m = 1; m <= totalMonths; m++) {
      const currentYear = Math.ceil(m / 12);
      currentMonthly = monthlyAmount * Math.pow(1 + annualStepUp / 100, currentYear - 1);
      fullFV += currentMonthly * Math.pow(1 + monthlyRate, totalMonths - m);
      fullInvested += currentMonthly;
    }

    const totalReturns = fullFV - fullInvested;

    // SIP delay cost calculation
    const delayCost = [];
    for (const delayYears of [1, 2, 3, 5]) {
      if (delayYears >= years) continue;
      const delayedMonths = (years - delayYears) * 12;
      let delayedFV = initialAmount * Math.pow(1 + monthlyRate, delayedMonths);
      for (let m = 1; m <= delayedMonths; m++) {
        const cy = Math.ceil(m / 12);
        const sm = monthlyAmount * Math.pow(1 + annualStepUp / 100, cy - 1);
        delayedFV += sm * Math.pow(1 + monthlyRate, delayedMonths - m);
      }
      delayCost.push({
        delay: delayYears,
        value: delayedFV,
        loss: fullFV - delayedFV
      });
    }

    setResult({
      futureValue: fullFV,
      totalInvested: fullInvested,
      totalReturns,
      monthlyAmount,
      initialAmount,
      stepUpRate: annualStepUp,
      rate: annualRate,
      years,
      yearlyBreakdown,
      delayCost
    });
  };

  const formatCurrency = (amount) => {
    return fmtCurrency(amount, { maximumFractionDigits: 0 });
  };

  const handleExampleClick = (monthly, rate, years) => {
    setMonthlyInvestment(formatIndianNumber(monthly));
    setExpectedReturn(rate.toString());
    setTimePeriod(years.toString());
  };

  return (
    <div className="sip-calculator">
      <div className="calculator-header">
        <h2>Systematic Investment Plan (SIP) Calculator</h2>
        <p className="calculator-description">
          Calculate returns on your Systematic Investment Plan
        </p>
      </div>

      <div className="calculator-body">
        {/* Input Section */}
        <div className="calculator-inputs">
          {/* Monthly Investment */}
          <div className="input-group">
            <label className="input-label">Monthly Investment</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={monthlyInvestment}
                onChange={(e) => setMonthlyInvestment(formatIndianNumberInput(e.target.value))}
                onBlur={(e) => {
                  const numericValue = parseFormattedNumber(e.target.value);
                  setMonthlyInvestment(Number.isFinite(numericValue) ? formatIndianNumber(numericValue) : '');
                }}
                placeholder="5000"
                className="calculator-input"
                inputMode="numeric"
              />
            </div>
          </div>

          {/* Expected Return Rate */}
          <div className="input-group">
            <label className="input-label">Expected Return Rate (Annual)</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={expectedReturn}
                onChange={(e) => setExpectedReturn(formatIndianNumberInput(e.target.value))}
                placeholder="12"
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
                placeholder="10"
                className="calculator-input"
                min="0"
              />
              <span className="input-suffix">Years</span>
            </div>
          </div>

          {/* Initial Investment (Optional) */}
          <div className="input-group">
            <label className="input-label">Initial Lumpsum (Optional)</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={initialInvestment}
                onChange={(e) => setInitialInvestment(formatIndianNumberInput(e.target.value))}
                onBlur={(e) => {
                  const numericValue = parseFormattedNumber(e.target.value);
                  setInitialInvestment(Number.isFinite(numericValue) ? formatIndianNumber(numericValue) : '');
                }}
                placeholder="0"
                className="calculator-input"
                inputMode="numeric"
              />
            </div>
          </div>

          {/* Step-Up Rate (Optional) */}
          <div className="input-group">
            <label className="input-label">Annual Step-Up (Optional)</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={stepUpRate}
                onChange={(e) => setStepUpRate(formatIndianNumberInput(e.target.value))}
                placeholder="0"
                className="calculator-input"
              />
              <span className="input-suffix">% / yr</span>
            </div>
          </div>
        </div>

        {/* Results Section */}
        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Expected Future Value</div>
              <div className="result-value primary-value">{formatCurrency(result.futureValue)}</div>
            </div>

            <div className="result-grid">
              <div className="result-card">
                <div className="result-label">Total Invested</div>
                <div className="result-value">{formatCurrency(result.totalInvested)}</div>
                <div className="result-meta">{currencySymbol}{result.monthlyAmount} × {result.years * 12} months</div>
              </div>

              <div className="result-card">
                <div className="result-label">Estimated Returns</div>
                <div className="result-value returns-value">{formatCurrency(result.totalReturns)}</div>
                <div className="result-meta">
                  {((result.totalReturns / result.totalInvested) * 100).toFixed(1)}% overall gain
                </div>
              </div>
            </div>

            {/* Breakdown Chart */}
            <div className="breakdown-section">
              <h3 className="breakdown-title">Investment Breakdown</h3>
              <div className="breakdown-bar">
                <div
                  className="breakdown-segment invested"
                  style={{ width: `${(result.totalInvested / result.futureValue) * 100}%` }}
                >
                  <span className="segment-label">
                    {((result.totalInvested / result.futureValue) * 100).toFixed(1)}%
                  </span>
                </div>
                <div
                  className="breakdown-segment returns"
                  style={{ width: `${(result.totalReturns / result.futureValue) * 100}%` }}
                >
                  <span className="segment-label">
                    {((result.totalReturns / result.futureValue) * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
              <div className="breakdown-legend">
                <div className="legend-item">
                  <span className="legend-color invested"></span>
                  <span>Invested: {formatCurrency(result.totalInvested)}</span>
                </div>
                <div className="legend-item">
                  <span className="legend-color returns"></span>
                  <span>Returns: {formatCurrency(result.totalReturns)}</span>
                </div>
              </div>
            </div>

            {/* Year-by-Year Breakdown */}
            {result.yearlyBreakdown.length > 0 && (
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

                      // Generate path for total value (area)
                      const totalPath = data.map((d, i) => `${i === 0 ? 'M' : 'L'} ${xScale(i)} ${yScale(d.amount)}`).join(' ');
                      const totalArea = `${totalPath} L ${xScale(data.length - 1)} ${chartHeight + padding.top} L ${padding.left} ${chartHeight + padding.top} Z`;

                      // Generate path for invested (area)
                      const investedPath = data.map((d, i) => `${i === 0 ? 'M' : 'L'} ${xScale(i)} ${yScale(d.invested)}`).join(' ');
                      const investedArea = `${investedPath} L ${xScale(data.length - 1)} ${chartHeight + padding.top} L ${padding.left} ${chartHeight + padding.top} Z`;

                      return (
                        <>
                          {/* Grid lines */}
                          {[0, 0.25, 0.5, 0.75, 1].map((pct) => (
                            <line
                              key={pct}
                              x1={padding.left}
                              y1={yScale(maxAmount * pct)}
                              x2={padding.left + chartWidth}
                              y2={yScale(maxAmount * pct)}
                              stroke="#e5e7eb"
                              strokeWidth="1"
                            />
                          ))}

                          {/* Total value area (returns shown as difference) */}
                          <path d={totalArea} fill="rgba(230, 126, 34, 0.3)" />
                          <path d={totalPath} fill="none" stroke="#e67e22" strokeWidth="2" />

                          {/* Invested area */}
                          <path d={investedArea} fill="rgba(76, 175, 80, 0.4)" />
                          <path d={investedPath} fill="none" stroke="#4CAF50" strokeWidth="2" />

                          {/* Data points */}
                          {data.map((d, i) => (
                            <g key={i}>
                              <circle cx={xScale(i)} cy={yScale(d.amount)} r="4" fill="#e67e22" />
                              <circle cx={xScale(i)} cy={yScale(d.invested)} r="4" fill="#4CAF50" />
                              {/* Year labels */}
                              <text
                                x={xScale(i)}
                                y={chartHeight + padding.top + 18}
                                textAnchor="middle"
                                className="area-chart-label"
                              >
                                {d.year}Y
                              </text>
                            </g>
                          ))}
                        </>
                      );
                    })()}
                  </svg>
                  <div className="area-chart-legend">
                    <div className="area-legend-item">
                      <span className="area-legend-line" style={{ background: '#4CAF50' }}></span>
                      <span>Invested Amount</span>
                    </div>
                    <div className="area-legend-item">
                      <span className="area-legend-line" style={{ background: '#e67e22' }}></span>
                      <span>Total Value (with returns)</span>
                    </div>
                  </div>
                </div>

                {/* Visual Growth Chart (Bar) */}
                <div className="growth-chart">
                  <div className="chart-container">
                    {result.yearlyBreakdown.slice(0, 10).map((year) => {
                      const maxAmount = result.yearlyBreakdown.slice(0, 10)[result.yearlyBreakdown.slice(0, 10).length - 1].amount;
                      const investedHeight = (year.invested / maxAmount) * 100;
                      const returnsHeight = (year.returns / maxAmount) * 100;

                      return (
                        <div key={year.year} className="chart-bar-wrapper">
                          <div className="chart-bar">
                            <div
                              className="bar-segment bar-invested"
                              style={{ height: `${investedHeight}%` }}
                              title={`Invested: ${formatCurrency(year.invested)}`}
                            />
                            <div
                              className="bar-segment bar-returns"
                              style={{ height: `${returnsHeight}%` }}
                              title={`Returns: ${formatCurrency(year.returns)}`}
                            />
                          </div>
                          <div className="chart-bar-label">Yr {year.year}</div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="chart-legend-mini">
                    <div className="legend-item-mini">
                      <span className="legend-dot invested"></span>
                      <span>Invested</span>
                    </div>
                    <div className="legend-item-mini">
                      <span className="legend-dot returns"></span>
                      <span>Returns</span>
                    </div>
                  </div>
                </div>

                {/* Data Table */}
                <div className="table-scroll-wrapper">
                  <div className="yearly-breakdown-table">
                    <div className="table-header">
                      <div className="table-cell">Year</div>
                      <div className="table-cell">Invested Amount</div>
                      <div className="table-cell">Estimated Returns</div>
                      <div className="table-cell">Total Value</div>
                    </div>
                    {(showAllYears ? result.yearlyBreakdown : result.yearlyBreakdown.slice(0, 10)).map((year) => (
                      <div key={year.year} className="table-row">
                        <div className="table-cell">{year.year}</div>
                        <div className="table-cell">{formatCurrency(year.invested)}</div>
                        <div className="table-cell returns-cell">{formatCurrency(year.returns)}</div>
                        <div className="table-cell font-semibold">{formatCurrency(year.amount)}</div>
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
            )}

            {/* SIP Delay Cost */}
            {result.delayCost.length > 0 && (
              <div className="formula-section">
                <h3 className="formula-title">Cost of Delaying SIP</h3>
                <div className="formula-description">
                  <p>If you delay starting your SIP, here's what you'd miss:</p>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '10px', marginTop: '12px' }}>
                    {result.delayCost.map(d => (
                      <div key={d.delay} style={{
                        padding: '14px',
                        background: '#f9fafb',
                        borderRadius: '10px',
                        border: '1px solid #e5e7eb',
                        textAlign: 'center'
                      }}>
                        <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase', marginBottom: '6px' }}>
                          Delay {d.delay} {d.delay === 1 ? 'year' : 'years'}
                        </div>
                        <div style={{ fontSize: '18px', fontWeight: 700, color: '#111827' }}>
                          {formatCurrency(d.value)}
                        </div>
                        <div style={{ fontSize: '13px', color: '#ef4444', fontWeight: 600, marginTop: '4px' }}>
                          You lose {formatCurrency(d.loss)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <BenchmarkComparisonChart
              investmentAmount={result.totalInvested}
              finalValue={result.futureValue}
              years={result.years}
              monthlyInvestment={result.monthlyAmount}
              mode="sip"
              label="Your SIP"
            />

            {/* Formula Display */}
            <div className="formula-section">
              <h3 className="formula-title">SIP Formula</h3>
              <div className="formula-display">
                FV = P × [(1 + r)^n - 1] / r × (1 + r)
              </div>
              <div className="formula-description">
                <p>Where:</p>
                <ul>
                  <li>FV = Future Value: {formatCurrency(result.futureValue)}</li>
                  <li>P = Monthly investment: {formatCurrency(result.monthlyAmount)}</li>
                  <li>r = Monthly rate of return: {(result.rate / 12).toFixed(3)}%</li>
                  <li>n = Total number of months: {result.years * 12} months</li>
                </ul>
                <div className="formula-note">
                  <strong>Note:</strong> SIP returns are subject to market risks. Past performance is not indicative of future results. The calculator provides estimated returns based on the expected rate of return.
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Quick Examples */}
      <div className="quick-examples">
        <p className="examples-title">Quick Examples:</p>
        <div className="examples-grid">
          <button
            className="example-button"
            onClick={() => handleExampleClick(5000, 12, 10)}
          >
            ₹5K/month @ 12% for 10 years
          </button>
          <button
            className="example-button"
            onClick={() => handleExampleClick(10000, 15, 15)}
          >
            ₹10K/month @ 15% for 15 years
          </button>
          <button
            className="example-button"
            onClick={() => handleExampleClick(25000, 10, 20)}
          >
            ₹25K/month @ 10% for 20 years
          </button>
          <button
            className="example-button"
            onClick={() => handleExampleClick(50000, 12, 25)}
          >
            ₹50K/month @ 12% for 25 years
          </button>
        </div>
      </div>
    </div>
  );
};

export default SIPCalculator;
