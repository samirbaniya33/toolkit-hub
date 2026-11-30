import { useState, useEffect } from 'react';
import './ROICalculator.css';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const ROICalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [initialInvestment, setInitialInvestment] = useState('');
  const [finalValue, setFinalValue] = useState('');
  const [additionalCosts, setAdditionalCosts] = useState('0');
  const [timePeriod, setTimePeriod] = useState('');
  const [timeUnit, setTimeUnit] = useState('years'); // years or months
  const [calculationMode, setCalculationMode] = useState('simple'); // simple or detailed
  const [annualRevenue, setAnnualRevenue] = useState('');
  const [annualCosts, setAnnualCosts] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (calculationMode === 'simple') {
      // Simple ROI: (Final Value - Initial Investment) / Initial Investment
      if (initialInvestment && finalValue) {
        const initial = parseFormattedNumber(initialInvestment);
        const final = parseFormattedNumber(finalValue);
        const costs = parseFormattedNumber(additionalCosts) || 0;
        const time = parseFormattedNumber(timePeriod);

        if (!isNaN(initial) && !isNaN(final) && initial > 0 && final >= 0) {
          calculateSimpleROI(initial, final, costs, time, timeUnit);
        } else {
          setResult(null);
        }
      } else {
        setResult(null);
      }
    } else {
      // Detailed ROI: Based on revenue and costs over time
      if (initialInvestment && annualRevenue && annualCosts && timePeriod) {
        const initial = parseFormattedNumber(initialInvestment);
        const revenue = parseFormattedNumber(annualRevenue);
        const costs = parseFormattedNumber(annualCosts);
        const time = parseFormattedNumber(timePeriod);

        if (!isNaN(initial) && !isNaN(revenue) && !isNaN(costs) && !isNaN(time) &&
            initial > 0 && revenue >= 0 && costs >= 0 && time > 0) {
          calculateDetailedROI(initial, revenue, costs, time, timeUnit);
        } else {
          setResult(null);
        }
      } else {
        setResult(null);
      }
    }
  }, [initialInvestment, finalValue, additionalCosts, timePeriod, timeUnit,
      calculationMode, annualRevenue, annualCosts]);

  const calculateSimpleROI = (initial, final, costs, time, unit) => {
    // Total investment including additional costs
    const totalInvestment = initial + costs;

    // Net profit
    const netProfit = final - totalInvestment;

    // ROI percentage
    const roiPercentage = (netProfit / totalInvestment) * 100;

    // Annualized ROI (if time period is provided)
    let annualizedROI = null;
    let timeInYears = null;
    if (time && time > 0) {
      timeInYears = unit === 'months' ? time / 12 : time;
      // Annualized ROI = [(1 + ROI)^(1/years)] - 1
      annualizedROI = (Math.pow(1 + (netProfit / totalInvestment), 1 / timeInYears) - 1) * 100;
    }

    // ROI Ratio
    const roiRatio = final / totalInvestment;

    // Payback period (in years, assuming linear growth)
    let paybackPeriod = null;
    if (netProfit > 0 && timeInYears) {
      const annualProfit = netProfit / timeInYears;
      paybackPeriod = totalInvestment / annualProfit;
    }

    setResult({
      error: false,
      mode: 'simple',
      initialInvestment: initial,
      finalValue: final,
      additionalCosts: costs,
      totalInvestment,
      netProfit,
      roiPercentage,
      annualizedROI,
      timePeriod: time,
      timeUnit: unit,
      timeInYears,
      roiRatio,
      paybackPeriod,
      isPositive: netProfit > 0
    });
  };

  const calculateDetailedROI = (initial, revenue, costs, time, unit) => {
    const timeInYears = unit === 'months' ? time / 12 : time;
    const periods = Math.ceil(timeInYears);

    // Calculate cumulative values over time
    const yearlyBreakdown = [];
    let cumulativeRevenue = 0;
    let cumulativeCosts = 0;
    let cumulativeProfit = 0;

    for (let year = 1; year <= periods; year++) {
      const yearRevenue = revenue;
      const yearCosts = costs;
      const yearProfit = yearRevenue - yearCosts;

      cumulativeRevenue += yearRevenue;
      cumulativeCosts += yearCosts;
      cumulativeProfit += yearProfit;

      const yearTotalInvestment = initial + cumulativeCosts;
      const yearROI = ((cumulativeProfit - initial) / initial) * 100;

      yearlyBreakdown.push({
        year,
        revenue: yearRevenue,
        costs: yearCosts,
        profit: yearProfit,
        cumulativeRevenue,
        cumulativeCosts,
        cumulativeProfit,
        totalInvestment: yearTotalInvestment,
        roi: yearROI
      });
    }

    // Final calculations
    const totalRevenue = cumulativeRevenue;
    const totalCosts = initial + cumulativeCosts;
    const netProfit = cumulativeProfit - initial;
    const roiPercentage = (netProfit / initial) * 100;

    // Annualized ROI
    const annualizedROI = (Math.pow(1 + (netProfit / initial), 1 / timeInYears) - 1) * 100;

    // Payback period (when cumulative profit >= initial investment)
    let paybackPeriod = null;
    const annualProfit = revenue - costs;
    if (annualProfit > 0) {
      paybackPeriod = initial / annualProfit;
    }

    // Profit margin
    const profitMargin = ((revenue - costs) / revenue) * 100;

    setResult({
      error: false,
      mode: 'detailed',
      initialInvestment: initial,
      annualRevenue: revenue,
      annualCosts: costs,
      timePeriod: time,
      timeUnit: unit,
      timeInYears,
      totalRevenue,
      totalCosts,
      netProfit,
      roiPercentage,
      annualizedROI,
      paybackPeriod,
      profitMargin,
      yearlyBreakdown,
      isPositive: netProfit > 0
    });
  };

  const formatCurrency = (amount) => {
    return fmtCurrency(amount, { maximumFractionDigits: 0 });
  };

  const handleExampleClick = (initial, final, costs, time, mode) => {
    setInitialInvestment(initial.toString());
    if (mode === 'simple') {
      setFinalValue(final.toString());
      setAdditionalCosts(costs.toString());
    } else {
      setAnnualRevenue(final.toString());
      setAnnualCosts(costs.toString());
    }
    setTimePeriod(time.toString());
    setTimeUnit('years');
    setCalculationMode(mode);
  };

  return (
    <div className="roi-calculator">
      <div className="calculator-header">
        <h2>Return on Investment (ROI) Calculator</h2>
        <p className="calculator-description">
          Calculate Return on Investment for your business or investment decisions
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="mode-selector-container">
            <label className="input-label">Calculation Mode</label>
            <div className="mode-selector">
              <button
                className={`mode-btn ${calculationMode === 'simple' ? 'active' : ''}`}
                onClick={() => setCalculationMode('simple')}
              >
                Simple ROI
                <span className="mode-desc">Single investment to return</span>
              </button>
              <button
                className={`mode-btn ${calculationMode === 'detailed' ? 'active' : ''}`}
                onClick={() => setCalculationMode('detailed')}
              >
                Detailed ROI
                <span className="mode-desc">Revenue & costs over time</span>
              </button>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Initial Investment</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={initialInvestment}
                onChange={(e) => setInitialInvestment(formatIndianNumberInput(e.target.value))}
                placeholder="1000000"
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          {calculationMode === 'simple' ? (
            <>
              <div className="input-group">
                <label className="input-label">Final Value / Returns</label>
                <div className="input-wrapper">
                  <span className="input-prefix">{currencySymbol}</span>
                  <input
                    type="text"
                    value={finalValue}
                    onChange={(e) => setFinalValue(formatIndianNumberInput(e.target.value))}
                    placeholder="1500000"
                    className="calculator-input"
                    min="0"
                  />
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">Additional Costs (Optional)</label>
                <div className="input-wrapper">
                  <span className="input-prefix">{currencySymbol}</span>
                  <input
                    type="text"
                    value={additionalCosts}
                    onChange={(e) => setAdditionalCosts(formatIndianNumberInput(e.target.value))}
                    placeholder="0"
                    className="calculator-input"
                    min="0"
                  />
                </div>
                <div className="input-hint">Maintenance, fees, taxes, etc.</div>
              </div>
            </>
          ) : (
            <>
              <div className="input-group">
                <label className="input-label">Annual Revenue</label>
                <div className="input-wrapper">
                  <span className="input-prefix">{currencySymbol}</span>
                  <input
                    type="text"
                    value={annualRevenue}
                    onChange={(e) => setAnnualRevenue(formatIndianNumberInput(e.target.value))}
                    placeholder="500000"
                    className="calculator-input"
                    min="0"
                  />
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">Annual Operating Costs</label>
                <div className="input-wrapper">
                  <span className="input-prefix">{currencySymbol}</span>
                  <input
                    type="text"
                    value={annualCosts}
                    onChange={(e) => setAnnualCosts(formatIndianNumberInput(e.target.value))}
                    placeholder="200000"
                    className="calculator-input"
                    min="0"
                  />
                </div>
              </div>
            </>
          )}

          <div className="input-group">
            <label className="input-label">Time Period (Optional)</label>
            <div className="input-wrapper-with-toggle">
              <div className="input-wrapper">
                <input
                  type="text"
                  value={timePeriod}
                  onChange={(e) => setTimePeriod(formatIndianNumberInput(e.target.value))}
                  placeholder="3"
                  className="calculator-input"
                  min="0"
                  step="0.5"
                />
              </div>
              <div className="time-toggle">
                <button
                  className={`toggle-btn ${timeUnit === 'years' ? 'active' : ''}`}
                  onClick={() => setTimeUnit('years')}
                >
                  Years
                </button>
                <button
                  className={`toggle-btn ${timeUnit === 'months' ? 'active' : ''}`}
                  onClick={() => setTimeUnit('months')}
                >
                  Months
                </button>
              </div>
            </div>
            <div className="input-hint">For annualized ROI calculation</div>
          </div>
        </div>

        {result && !result.error && (
          <div className="calculator-results">
            <div className={`result-card primary ${result.isPositive ? 'positive' : 'negative'}`}>
              <div className="result-label">Return on Investment (ROI)</div>
              <div className="result-value primary-value">
                {result.roiPercentage >= 0 ? '+' : ''}{result.roiPercentage.toFixed(2)}%
              </div>
              <div className="roi-badge">
                {result.isPositive ? 'Profitable Investment' : 'Loss Making'}
              </div>
            </div>

            <div className="result-grid">
              <div className="result-card">
                <div className="result-label">Net Profit/Loss</div>
                <div className={`result-value ${result.isPositive ? 'profit-value' : 'loss-value'}`}>
                  {formatCurrency(result.netProfit)}
                </div>
                <div className="result-meta">
                  {result.mode === 'simple' ? 'After all costs' : 'Over entire period'}
                </div>
              </div>

              {result.annualizedROI !== null && (
                <div className="result-card">
                  <div className="result-label">Annualized ROI</div>
                  <div className="result-value annualized-value">
                    {result.annualizedROI >= 0 ? '+' : ''}{result.annualizedROI.toFixed(2)}%
                  </div>
                  <div className="result-meta">Per year average</div>
                </div>
              )}

              {result.paybackPeriod !== null && result.paybackPeriod > 0 && (
                <div className="result-card">
                  <div className="result-label">Payback Period</div>
                  <div className="result-value payback-value">
                    {result.paybackPeriod.toFixed(1)} years
                  </div>
                  <div className="result-meta">Time to recover investment</div>
                </div>
              )}
            </div>

            {result.mode === 'simple' && (
              <div className="breakdown-section">
                <h3 className="breakdown-title">Investment Summary</h3>
                <div className="investment-details">
                  <div className="investment-item">
                    <span className="investment-label">Initial Investment</span>
                    <span className="investment-value">{formatCurrency(result.initialInvestment)}</span>
                  </div>
                  {result.additionalCosts > 0 && (
                    <div className="investment-item">
                      <span className="investment-label">Additional Costs</span>
                      <span className="investment-value">{formatCurrency(result.additionalCosts)}</span>
                    </div>
                  )}
                  <div className="investment-item">
                    <span className="investment-label">Total Investment</span>
                    <span className="investment-value">{formatCurrency(result.totalInvestment)}</span>
                  </div>
                  <div className="investment-item">
                    <span className="investment-label">Final Value</span>
                    <span className="investment-value">{formatCurrency(result.finalValue)}</span>
                  </div>
                  <div className={`investment-item total ${result.isPositive ? 'profit' : 'loss'}`}>
                    <span className="investment-label">Net Profit/Loss</span>
                    <span className="investment-value">{formatCurrency(result.netProfit)}</span>
                  </div>
                </div>
              </div>
            )}

            {result.mode === 'detailed' && (
              <>
                <div className="breakdown-section">
                  <h3 className="breakdown-title">Financial Summary</h3>
                  <div className="financial-summary">
                    <div className="summary-item">
                      <span className="summary-label">Total Revenue</span>
                      <span className="summary-value">{formatCurrency(result.totalRevenue)}</span>
                    </div>
                    <div className="summary-item">
                      <span className="summary-label">Total Costs (incl. initial)</span>
                      <span className="summary-value">{formatCurrency(result.totalCosts)}</span>
                    </div>
                    <div className="summary-item">
                      <span className="summary-label">Profit Margin</span>
                      <span className="summary-value">{result.profitMargin.toFixed(2)}%</span>
                    </div>
                    <div className={`summary-item highlight ${result.isPositive ? 'profit' : 'loss'}`}>
                      <span className="summary-label">Net Profit</span>
                      <span className="summary-value">{formatCurrency(result.netProfit)}</span>
                    </div>
                  </div>
                </div>

                {result.yearlyBreakdown && result.yearlyBreakdown.length > 0 && (
                  <div className="yearly-breakdown-section">
                    <h3 className="breakdown-title">Year-by-Year Analysis</h3>
                    <div className="table-scroll-wrapper">
                      <div className="yearly-breakdown-table">
                        <div className="table-header">
                          <div className="table-cell">Year</div>
                          <div className="table-cell">Revenue</div>
                          <div className="table-cell">Costs</div>
                          <div className="table-cell">Profit</div>
                          <div className="table-cell">ROI</div>
                        </div>
                        {result.yearlyBreakdown.map((item) => (
                          <div key={item.year} className="table-row">
                            <div className="table-cell">{item.year}</div>
                            <div className="table-cell">{formatCurrency(item.revenue)}</div>
                            <div className="table-cell">{formatCurrency(item.costs)}</div>
                            <div className="table-cell">{formatCurrency(item.profit)}</div>
                            <div className="table-cell">{item.roi >= 0 ? '+' : ''}{item.roi.toFixed(1)}%</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            <div className="formula-section">
              <h3 className="formula-title">ROI Formula</h3>
              <div className="formula-display">
                ROI = (Net Profit / Total Investment) × 100
              </div>
              <div className="formula-description">
                <p>Understanding ROI:</p>
                <ul>
                  <li><strong>Positive ROI:</strong> Investment is profitable (ROI {'>'} 0%)</li>
                  <li><strong>Negative ROI:</strong> Investment lost money (ROI {'<'} 0%)</li>
                  <li><strong>Annualized ROI:</strong> Average yearly return over time period</li>
                  <li><strong>Payback Period:</strong> Time required to recover initial investment</li>
                  <li><strong>Good ROI:</strong> Varies by industry, typically 7-10% annually is considered good</li>
                </ul>
                <div className="formula-note">
                  <strong>Note:</strong> ROI is a simple metric and doesn't account for time value of money, inflation, or risk. For comprehensive analysis, consider using NPV (Net Present Value) or IRR (Internal Rate of Return) alongside ROI. Compare ROI against alternative investment options and industry benchmarks.
                </div>
              </div>
            </div>

            <div className="formula-section">
              <h3 className="formula-title">ROI Interpretation Guide</h3>
              <div className="roi-guide">
                <div className="guide-item excellent">
                  <div className="guide-range">&gt; 20% ROI</div>
                  <div className="guide-label">Excellent</div>
                  <div className="guide-desc">Outstanding returns, rare in traditional investments</div>
                </div>
                <div className="guide-item good">
                  <div className="guide-range">10-20% ROI</div>
                  <div className="guide-label">Good</div>
                  <div className="guide-desc">Above average returns, better than most safe investments</div>
                </div>
                <div className="guide-item average">
                  <div className="guide-range">5-10% ROI</div>
                  <div className="guide-label">Average</div>
                  <div className="guide-desc">Moderate returns, typical for many investments</div>
                </div>
                <div className="guide-item below">
                  <div className="guide-range">0-5% ROI</div>
                  <div className="guide-label">Below Average</div>
                  <div className="guide-desc">Low returns, barely beating inflation</div>
                </div>
                <div className="guide-item poor">
                  <div className="guide-range">&lt; 0% ROI</div>
                  <div className="guide-label">Loss</div>
                  <div className="guide-desc">Money lost, reassess the investment</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="quick-examples">
        <p className="examples-title">Quick Examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={() => handleExampleClick(1000000, 1500000, 50000, 3, 'simple')}>
            ₹10L → ₹15L (3 years)
          </button>
          <button className="example-button" onClick={() => handleExampleClick(500000, 300000, 100000, 5, 'detailed')}>
            ₹5L invest, ₹3L/yr revenue
          </button>
          <button className="example-button" onClick={() => handleExampleClick(2000000, 3000000, 100000, 2, 'simple')}>
            ₹20L → ₹30L (2 years)
          </button>
          <button className="example-button" onClick={() => handleExampleClick(1000000, 500000, 200000, 4, 'detailed')}>
            ₹10L invest, ₹5L/yr revenue
          </button>
        </div>
      </div>
    </div>
  );
};

export default ROICalculator;
