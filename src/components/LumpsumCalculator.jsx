import { useState, useEffect } from 'react';
import BenchmarkComparisonChart from './BenchmarkComparisonChart';
import './LumpsumCalculator.css';
import { formatIndianNumber, formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const LumpsumCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [investment, setInvestment] = useState('');
  const [expectedReturn, setExpectedReturn] = useState('');
  const [timePeriod, setTimePeriod] = useState('');
  const [result, setResult] = useState(null);
  const [showAllYears, setShowAllYears] = useState(false);

  useEffect(() => {
    if (investment && expectedReturn && timePeriod) {
      const amount = parseFormattedNumber(investment);
      const rate = parseFormattedNumber(expectedReturn);
      const years = parseFormattedNumber(timePeriod);

      if (!isNaN(amount) && !isNaN(rate) && !isNaN(years) && amount > 0 && rate > 0 && years > 0) {
        calculateLumpsum(amount, rate, years);
      } else {
        setResult(null);
      }
    } else {
      setResult(null);
    }
  }, [investment, expectedReturn, timePeriod]);

  const calculateLumpsum = (principal, annualRate, years) => {
    // Lumpsum Formula: FV = P × (1 + r)^t
    const rate = annualRate / 100;
    const futureValue = principal * Math.pow(1 + rate, years);
    const totalReturns = futureValue - principal;

    // Year-by-year breakdown
    const yearlyBreakdown = [];
    for (let year = 1; year <= years; year++) {
      const yearAmount = principal * Math.pow(1 + rate, year);
      const yearReturns = yearAmount - principal;
      yearlyBreakdown.push({
        year,
        amount: yearAmount,
        returns: yearReturns
      });
    }

    setResult({
      principal,
      futureValue,
      totalReturns,
      rate: annualRate,
      years,
      yearlyBreakdown
    });
  };

  const formatCurrency = (amount) => {
    return fmtCurrency(amount, { maximumFractionDigits: 0 });
  };

  const handleExampleClick = (amount, rate, years) => {
    setInvestment(formatIndianNumber(amount));
    setExpectedReturn(rate.toString());
    setTimePeriod(years.toString());
  };

  return (
    <div className="lumpsum-calculator">
      <div className="calculator-header">
        <h2>Lumpsum Calculator</h2>
        <p className="calculator-description">
          Calculate returns on your one-time investment
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Investment Amount</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={investment}
                onChange={(e) => setInvestment(formatIndianNumberInput(e.target.value))}
                onBlur={(e) => {
                  const numericValue = parseFormattedNumber(e.target.value);
                  setInvestment(Number.isFinite(numericValue) ? formatIndianNumber(numericValue) : '');
                }}
                placeholder="100000"
                className="calculator-input"
                inputMode="numeric"
              />
            </div>
          </div>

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
        </div>

        {result && (
          <div className="calculator-results">
            <div className="results-top-grid">
              <div className="result-card primary lumpsum-hero-card">
                <div className="result-label">Expected Future Value</div>
                <div className="result-value primary-value">{formatCurrency(result.futureValue)}</div>
              </div>

              <div className="result-grid compact-stats-grid">
                <div className="result-card">
                  <div className="result-label">Initial Investment</div>
                  <div className="result-value">{formatCurrency(result.principal)}</div>
                </div>

                <div className="result-card">
                  <div className="result-label">Total Returns</div>
                  <div className="result-value returns-value">{formatCurrency(result.totalReturns)}</div>
                  <div className="result-meta">
                    {((result.totalReturns / result.principal) * 100).toFixed(1)}% total gain
                  </div>
                </div>
              </div>
            </div>

            <div className="breakdown-section">
              <h3 className="breakdown-title">Investment Breakdown</h3>
              <div className="breakdown-bar">
                <div
                  className="breakdown-segment principal"
                  style={{ width: `${(result.principal / result.futureValue) * 100}%` }}
                >
                  <span className="segment-label">
                    {((result.principal / result.futureValue) * 100).toFixed(1)}%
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
                  <span className="legend-color principal"></span>
                  <span>Principal: {formatCurrency(result.principal)}</span>
                </div>
                <div className="legend-item">
                  <span className="legend-color returns"></span>
                  <span>Returns: {formatCurrency(result.totalReturns)}</span>
                </div>
              </div>
            </div>

            {result.yearlyBreakdown.length > 0 && (
              <div className="yearly-breakdown-section">
                <h3 className="breakdown-title">Year-by-Year Growth</h3>

                <div className="growth-chart">
                  <div className="chart-container">
                    {result.yearlyBreakdown.map((year) => {
                      const maxAmount = result.yearlyBreakdown[result.yearlyBreakdown.length - 1].amount;
                      const principalHeight = (result.principal / maxAmount) * 100;
                      const returnsHeight = (year.returns / maxAmount) * 100;

                      return (
                        <div key={year.year} className="chart-bar-wrapper">
                          <div className="chart-bar">
                            <div
                              className="bar-segment bar-principal"
                              style={{ height: `${principalHeight}%` }}
                              title={`Principal: ${formatCurrency(result.principal)}`}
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
                      <span className="legend-dot principal"></span>
                      <span>Principal</span>
                    </div>
                    <div className="legend-item-mini">
                      <span className="legend-dot returns"></span>
                      <span>Returns</span>
                    </div>
                  </div>
                </div>

                <div className="table-scroll-wrapper">
                  <div className="yearly-breakdown-table">
                    <div className="table-header">
                      <div className="table-cell">Year</div>
                      <div className="table-cell">Total Value</div>
                      <div className="table-cell">Returns Earned</div>
                    </div>
                    {(showAllYears ? result.yearlyBreakdown : result.yearlyBreakdown.slice(0, 10)).map((year) => (
                      <div key={year.year} className="table-row">
                        <div className="table-cell">{year.year}</div>
                        <div className="table-cell font-semibold">{formatCurrency(year.amount)}</div>
                        <div className="table-cell returns-cell">{formatCurrency(year.returns)}</div>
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

            <BenchmarkComparisonChart
              investmentAmount={result.principal}
              finalValue={result.futureValue}
              years={result.years}
              mode="lumpsum"
              label="Your Investment"
            />

            <div className="formula-section">
              <h3 className="formula-title">Lumpsum Investment Formula</h3>
              <div className="formula-display">
                FV = P × (1 + r)^t
              </div>
              <div className="formula-description">
                <p>Where:</p>
                <ul>
                  <li>FV = Future Value: {formatCurrency(result.futureValue)}</li>
                  <li>P = Principal investment: {formatCurrency(result.principal)}</li>
                  <li>r = Annual rate of return: {result.rate}%</li>
                  <li>t = Time period: {result.years} years</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="quick-examples">
        <p className="examples-title">Quick Examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={() => handleExampleClick(100000, 12, 5)}>
            ₹1L @ 12% for 5 years
          </button>
          <button className="example-button" onClick={() => handleExampleClick(500000, 15, 10)}>
            ₹5L @ 15% for 10 years
          </button>
          <button className="example-button" onClick={() => handleExampleClick(1000000, 10, 15)}>
            ₹10L @ 10% for 15 years
          </button>
          <button className="example-button" onClick={() => handleExampleClick(2500000, 12, 20)}>
            ₹25L @ 12% for 20 years
          </button>
        </div>
      </div>
    </div>
  );
};

export default LumpsumCalculator;
