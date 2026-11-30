import { useMemo, useState } from 'react';
import './AssetAllocationCalculator.css';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const riskProfiles = {
  conservative: [
    { name: 'Equity', percent: 30 },
    { name: 'Debt', percent: 55 },
    { name: 'Gold', percent: 10 },
    { name: 'Cash', percent: 5 }
  ],
  balanced: [
    { name: 'Equity', percent: 50 },
    { name: 'Debt', percent: 35 },
    { name: 'Gold', percent: 10 },
    { name: 'Cash', percent: 5 }
  ],
  aggressive: [
    { name: 'Equity', percent: 70 },
    { name: 'Debt', percent: 20 },
    { name: 'Gold', percent: 5 },
    { name: 'Cash', percent: 5 }
  ]
};

const AssetAllocationCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [portfolioValue, setPortfolioValue] = useState(formatIndianNumberInput('1000000'));
  const [profile, setProfile] = useState('balanced');
  const [customAllocations, setCustomAllocations] = useState([
    { name: 'Equity', percent: 50 },
    { name: 'Debt', percent: 35 },
    { name: 'Gold', percent: 10 },
    { name: 'Cash', percent: 5 }
  ]);
  const [useCustom, setUseCustom] = useState(false);

  const allocations = useMemo(() => {
    const base = useCustom ? customAllocations : riskProfiles[profile];
    return base.map((item) => ({
      ...item,
      percent: Number(item.percent) || 0
    }));
  }, [useCustom, customAllocations, profile]);

  const totals = useMemo(() => {
    const value = parseFormattedNumber(portfolioValue) || 0;
    const percentSum = allocations.reduce((sum, item) => sum + item.percent, 0);
    const rows = allocations.map((item) => ({
      name: item.name,
      percent: item.percent,
      amount: (value * item.percent) / 100
    }));
    return { value, percentSum, rows };
  }, [portfolioValue, allocations]);

  const updateCustom = (index, key, value) => {
    setCustomAllocations((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [key]: value };
      return next;
    });
  };

  const addCustomRow = () => {
    setCustomAllocations((prev) => [...prev, { name: '', percent: 0 }]);
  };

  const removeCustomRow = (index) => {
    setCustomAllocations((prev) => prev.filter((_, idx) => idx !== index));
  };

  const formatCurrency = (amount) => {
    return fmtCurrency(amount, { maximumFractionDigits: 0 });
  };

  return (
    <div className="asset-allocation-calculator">
      <div className="calculator-header">
        <h2>Asset Allocation Calculator</h2>
        <p className="calculator-description">
          Get suggested allocation based on risk profile or custom percentages
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Portfolio Value</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={portfolioValue}
                onChange={(e) => setPortfolioValue(formatIndianNumberInput(e.target.value))}
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Allocation Mode</label>
            <div className="input-wrapper">
              <select
                className="calculator-input"
                value={useCustom ? 'custom' : profile}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value === 'custom') {
                    setUseCustom(true);
                  } else {
                    setUseCustom(false);
                    setProfile(value);
                    setCustomAllocations(riskProfiles[value]);
                  }
                }}
              >
                <option value="conservative">Conservative</option>
                <option value="balanced">Balanced</option>
                <option value="aggressive">Aggressive</option>
                <option value="custom">Custom</option>
              </select>
            </div>
          </div>

          {useCustom && (
            <div className="custom-allocations">
              <div className="custom-header">
                <span>Asset</span>
                <span>Percent</span>
                <span />
              </div>
              {customAllocations.map((item, index) => (
                <div key={index} className="custom-row">
                  <input
                    type="text"
                    className="custom-input"
                    value={item.name}
                    onChange={(e) => updateCustom(index, 'name', e.target.value)}
                    placeholder="Asset"
                  />
                  <input
                    type="text"
                    className="custom-input"
                    value={item.percent}
                    onChange={(e) => updateCustom(index, 'percent', formatIndianNumberInput(e.target.value))}
                    min="0"
                  />
                  <button
                    type="button"
                    className="remove-row"
                    onClick={() => removeCustomRow(index)}
                  >
                    Remove
                  </button>
                </div>
              ))}
              <button type="button" className="add-row" onClick={addCustomRow}>
                + Add Asset
              </button>
            </div>
          )}
        </div>

        <div className="calculator-results">
          <div className="results-summary-row">
            <div className="result-card primary asset-allocation-hero-card">
              <div className="result-label">Total Portfolio</div>
              <div className="result-value primary-value">
                {formatCurrency(totals.value)}
              </div>
            </div>

            <div className="result-card allocation-overview-card">
              <div className="result-label">Allocation Mix</div>
              <div className="overview-value">
                {useCustom ? 'Custom Allocation' : `${profile.charAt(0).toUpperCase()}${profile.slice(1)} Profile`}
              </div>
              <div className={`target-warning ${Math.round(totals.percentSum) !== 100 ? 'show' : ''}`}>
                Target total is {totals.percentSum.toFixed(1)}%. Aim for 100%.
              </div>
            </div>
          </div>

          {/* Donut Chart */}
          {totals.value > 0 && (
            <div className="donut-chart-section">
              <h3 className="breakdown-title">Allocation Breakdown</h3>
              <div className="donut-chart-container">
                <svg viewBox="0 0 200 200" className="donut-chart">
                  {(() => {
                    const colors = ['#4CAF50', '#2196F3', '#FF9800', '#9C27B0', '#E91E63', '#00BCD4'];
                    const radius = 70;
                    const circumference = 2 * Math.PI * radius;
                    let offset = 0;

                    return totals.rows.map((row, index) => {
                      const pct = row.percent;
                      const dash = (pct / 100) * circumference;
                      const currentOffset = offset;
                      offset += dash;

                      return (
                        <circle
                          key={index}
                          cx="100"
                          cy="100"
                          r={radius}
                          fill="none"
                          stroke={colors[index % colors.length]}
                          strokeWidth="28"
                          strokeDasharray={`${dash} ${circumference}`}
                          strokeDashoffset={-currentOffset}
                          transform="rotate(-90 100 100)"
                          className="donut-segment"
                        />
                      );
                    });
                  })()}
                  <text x="100" y="95" textAnchor="middle" className="donut-center-label">Total</text>
                  <text x="100" y="115" textAnchor="middle" className="donut-center-value">{formatCurrency(totals.value)}</text>
                </svg>

                <div className="donut-legend">
                  {(() => {
                    const colors = ['#4CAF50', '#2196F3', '#FF9800', '#9C27B0', '#E91E63', '#00BCD4'];
                    return totals.rows.map((row, index) => (
                      <div key={index} className="donut-legend-item">
                        <span className="donut-legend-color" style={{ background: colors[index % colors.length] }}></span>
                        <div className="donut-legend-text">
                          <span className="donut-legend-label">{row.name}</span>
                          <span className="donut-legend-value">{formatCurrency(row.amount)}</span>
                          <span className="donut-legend-pct">{row.percent.toFixed(1)}%</span>
                        </div>
                      </div>
                    ));
                  })()}
                </div>
              </div>
            </div>
          )}

          <div className="allocation-summary">
            <div className="summary-grid">
              {totals.rows.map((row) => (
                <div key={row.name} className="summary-card">
                  <div className="summary-title">{row.name}</div>
                  <div className="summary-detail">{row.percent.toFixed(1)}%</div>
                  <div className="summary-amount">{formatCurrency(row.amount)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssetAllocationCalculator;
