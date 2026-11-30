import { useState, useEffect } from 'react';
import './SimpleInterestCalculator.css';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const SimpleInterestCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [principal, setPrincipal] = useState('');
  const [rate, setRate] = useState('8');
  const [time, setTime] = useState('5');
  const [timeUnit, setTimeUnit] = useState('years'); // years or months
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (principal && rate && time) {
      const p = parseFormattedNumber(principal);
      const r = parseFormattedNumber(rate);
      const t = parseFormattedNumber(time);

      if (!isNaN(p) && !isNaN(r) && !isNaN(t) && p > 0 && r >= 0 && t > 0) {
        calculateSimpleInterest(p, r, t, timeUnit);
      } else {
        setResult(null);
      }
    } else {
      setResult(null);
    }
  }, [principal, rate, time, timeUnit]);

  const calculateSimpleInterest = (p, r, t, unit) => {
    // Convert time to years if in months
    const timeInYears = unit === 'months' ? t / 12 : t;

    // Simple Interest Formula: SI = (P × R × T) / 100
    const simpleInterest = (p * r * timeInYears) / 100;
    const totalAmount = p + simpleInterest;

    // Calculate monthly breakdown
    const monthlyInterest = simpleInterest / (timeInYears * 12);
    const totalMonths = timeInYears * 12;

    // Calculate year-wise breakdown
    const yearlyBreakdown = [];
    const yearsToShow = Math.min(Math.ceil(timeInYears), 10); // Show max 10 years

    for (let year = 1; year <= yearsToShow; year++) {
      const yearTime = Math.min(year, timeInYears);
      const yearInterest = (p * r * yearTime) / 100;
      const yearTotal = p + yearInterest;

      yearlyBreakdown.push({
        year,
        interest: yearInterest,
        total: yearTotal,
        percentComplete: (yearTime / timeInYears) * 100
      });
    }

    setResult({
      principal: p,
      rate: r,
      time: t,
      timeUnit: unit,
      timeInYears,
      simpleInterest,
      totalAmount,
      monthlyInterest,
      totalMonths,
      yearlyBreakdown,
      interestPercentage: (simpleInterest / p) * 100
    });
  };

  const formatCurrency = (amount) => {
    return fmtCurrency(amount, { maximumFractionDigits: 0 });
  };

  const handleExampleClick = (p, r, t, unit) => {
    setPrincipal(p.toString());
    setRate(r.toString());
    setTime(t.toString());
    setTimeUnit(unit);
  };

  return (
    <div className="simple-interest-calculator">
      <div className="calculator-header">
        <h2>Simple Interest Calculator</h2>
        <p className="calculator-description">
          Calculate simple interest earned on your principal amount
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Principal Amount</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={principal}
                onChange={(e) => setPrincipal(formatIndianNumberInput(e.target.value))}
                placeholder="100000"
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Annual Interest Rate</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={rate}
                onChange={(e) => setRate(formatIndianNumberInput(e.target.value))}
                placeholder="8"
                className="calculator-input"
                min="0"
                step="0.1"
              />
              <span className="input-suffix">% per year</span>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Time Period</label>
            <div className="input-wrapper-with-toggle">
              <div className="input-wrapper">
                <input
                  type="text"
                  value={time}
                  onChange={(e) => setTime(formatIndianNumberInput(e.target.value))}
                  placeholder="5"
                  className="calculator-input"
                  min="1"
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
          </div>
        </div>

        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Total Amount at Maturity</div>
              <div className="result-value primary-value">{formatCurrency(result.totalAmount)}</div>
              <div className="maturity-badge">
                After {result.time} {result.timeUnit} @ {result.rate}% p.a.
              </div>
            </div>

            <div className="result-grid">
              <div className="result-card">
                <div className="result-label">Principal Amount</div>
                <div className="result-value">{formatCurrency(result.principal)}</div>
                <div className="result-meta">Initial Investment</div>
              </div>

              <div className="result-card">
                <div className="result-label">Total Interest Earned</div>
                <div className="result-value interest-value">{formatCurrency(result.simpleInterest)}</div>
                <div className="result-meta">{result.interestPercentage.toFixed(2)}% of principal</div>
              </div>
            </div>

            <div className="breakdown-section">
              <h3 className="breakdown-title">Interest Breakdown</h3>
              <div className="breakdown-bar">
                <div
                  className="breakdown-segment principal"
                  style={{ width: `${(result.principal / result.totalAmount) * 100}%` }}
                >
                  <span className="segment-label">Principal: {formatCurrency(result.principal)}</span>
                </div>
                <div
                  className="breakdown-segment interest"
                  style={{ width: `${(result.simpleInterest / result.totalAmount) * 100}%` }}
                >
                  <span className="segment-label">Interest: {formatCurrency(result.simpleInterest)}</span>
                </div>
              </div>
              <div className="breakdown-legend">
                <div className="legend-item">
                  <div className="legend-color principal"></div>
                  <span>Principal ({((result.principal / result.totalAmount) * 100).toFixed(1)}%)</span>
                </div>
                <div className="legend-item">
                  <div className="legend-color interest"></div>
                  <span>Interest ({((result.simpleInterest / result.totalAmount) * 100).toFixed(1)}%)</span>
                </div>
              </div>
            </div>

            <div className="breakdown-section">
              <h3 className="breakdown-title">Monthly & Annual Breakdown</h3>
              <div className="monthly-breakdown">
                <div className="breakdown-item">
                  <span className="breakdown-label">Interest per Month</span>
                  <span className="breakdown-value">{formatCurrency(result.monthlyInterest)}</span>
                </div>
                <div className="breakdown-item">
                  <span className="breakdown-label">Interest per Year</span>
                  <span className="breakdown-value">{formatCurrency((result.principal * result.rate) / 100)}</span>
                </div>
                <div className="breakdown-item">
                  <span className="breakdown-label">Total Duration</span>
                  <span className="breakdown-value">{result.timeInYears.toFixed(2)} years ({result.totalMonths.toFixed(0)} months)</span>
                </div>
              </div>
            </div>

            {result.yearlyBreakdown.length > 0 && (
              <div className="yearly-breakdown-section">
                <h3 className="breakdown-title">Year-wise Growth</h3>
                <div className="table-scroll-wrapper">
                  <div className="yearly-breakdown-table">
                    <div className="table-header">
                      <div className="table-cell">Year</div>
                      <div className="table-cell">Interest</div>
                      <div className="table-cell">Total Amount</div>
                    </div>
                    {result.yearlyBreakdown.map((item) => (
                      <div key={item.year} className="table-row">
                        <div className="table-cell">{item.year}</div>
                        <div className="table-cell">{formatCurrency(item.interest)}</div>
                        <div className="table-cell">{formatCurrency(item.total)}</div>
                      </div>
                    ))}
                    {result.timeInYears > 10 && (
                      <div className="table-footer">
                        Showing first 10 years only
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="formula-section">
              <h3 className="formula-title">Simple Interest Formula</h3>
              <div className="formula-display">
                SI = (P × R × T) / 100
              </div>
              <div className="formula-description">
                <p>Where:</p>
                <ul>
                  <li><strong>SI</strong> = Simple Interest</li>
                  <li><strong>P</strong> = Principal Amount ({currencySymbol}{result.principal.toLocaleString('en-IN')})</li>
                  <li><strong>R</strong> = Annual Interest Rate ({result.rate}%)</li>
                  <li><strong>T</strong> = Time Period ({result.timeInYears.toFixed(2)} years)</li>
                </ul>
                <div className="formula-note">
                  <strong>Note:</strong> Simple interest is calculated only on the principal amount throughout the investment period. Unlike compound interest, the interest earned does not get added back to the principal for subsequent calculations.
                </div>
              </div>
            </div>

            <div className="formula-section">
              <h3 className="formula-title">Key Features of Simple Interest</h3>
              <div className="formula-description">
                <ul>
                  <li><strong>Fixed Returns:</strong> Interest remains constant throughout the tenure</li>
                  <li><strong>Easy Calculation:</strong> Straightforward formula, no compounding complexity</li>
                  <li><strong>Predictable:</strong> Exact maturity amount known from the start</li>
                  <li><strong>Common Usage:</strong> Personal loans, car loans, short-term deposits</li>
                  <li><strong>Lower Returns:</strong> Generally yields less than compound interest for long periods</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="quick-examples">
        <p className="examples-title">Quick Examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={() => handleExampleClick(100000, 8, 5, 'years')}>
            ₹1L @ 8% for 5 years
          </button>
          <button className="example-button" onClick={() => handleExampleClick(500000, 10, 3, 'years')}>
            ₹5L @ 10% for 3 years
          </button>
          <button className="example-button" onClick={() => handleExampleClick(1000000, 7.5, 2, 'years')}>
            ₹10L @ 7.5% for 2 years
          </button>
          <button className="example-button" onClick={() => handleExampleClick(250000, 12, 18, 'months')}>
            ₹2.5L @ 12% for 18 months
          </button>
        </div>
      </div>
    </div>
  );
};

export default SimpleInterestCalculator;
