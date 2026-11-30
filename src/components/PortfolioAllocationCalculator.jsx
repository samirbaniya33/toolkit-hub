import { useMemo, useState } from 'react';
import './PortfolioAllocationCalculator.css';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const PortfolioAllocationCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [assets, setAssets] = useState([
    { name: 'Equity', amount: '600000', target: '60' },
    { name: 'Debt', amount: '300000', target: '30' },
    { name: 'Gold', amount: '100000', target: '10' }
  ]);

  const totals = useMemo(() => {
    const parsed = assets.map((asset) => ({
      ...asset,
      amountValue: parseFormattedNumber(asset.amount) || 0,
      targetValue: parseFormattedNumber(asset.target) || 0
    }));
    const totalValue = parsed.reduce((sum, a) => sum + a.amountValue, 0);
    const targetSum = parsed.reduce((sum, a) => sum + a.targetValue, 0);

    const rows = parsed.map((asset) => {
      const currentPct = totalValue > 0 ? (asset.amountValue / totalValue) * 100 : 0;
      const targetPct = asset.targetValue;
      const targetValue = totalValue * (targetPct / 100);
      const delta = targetValue - asset.amountValue;

      return {
        name: asset.name,
        amount: asset.amountValue,
        currentPct,
        targetPct,
        targetValue,
        delta
      };
    });

    return {
      totalValue,
      targetSum,
      rows
    };
  }, [assets]);

  const updateAsset = (index, key, value) => {
    setAssets((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [key]: value };
      return next;
    });
  };

  const addAsset = () => {
    setAssets((prev) => [...prev, { name: '', amount: '0', target: '0' }]);
  };

  const removeAsset = (index) => {
    setAssets((prev) => prev.filter((_, idx) => idx !== index));
  };

  const formatCurrency = (amount) => {
    return fmtCurrency(amount, { maximumFractionDigits: 0 });
  };

  return (
    <div className="portfolio-allocation-calculator">
      <div className="calculator-header">
        <h2>Portfolio Allocation Calculator</h2>
        <p className="calculator-description">
          Compare current allocation against target and see rebalancing amounts
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="allocation-table">
            <div className="allocation-header">
              <span>Asset</span>
              <span>Current Value (₹)</span>
              <span>Target %</span>
              <span />
            </div>
            {assets.map((asset, index) => (
              <div key={index} className="allocation-row">
                <input
                  type="text"
                  value={asset.name}
                  onChange={(e) => updateAsset(index, 'name', e.target.value)}
                  className="allocation-input"
                  placeholder="Asset name"
                />
                <input
                  type="text"
                  value={asset.amount}
                  onChange={(e) => updateAsset(index, 'amount', formatIndianNumberInput(e.target.value))}
                  className="allocation-input"
                  min="0"
                />
                <input
                  type="text"
                  value={asset.target}
                  onChange={(e) => updateAsset(index, 'target', formatIndianNumberInput(e.target.value))}
                  className="allocation-input"
                  min="0"
                />
                <button
                  type="button"
                  className="remove-row"
                  onClick={() => removeAsset(index)}
                >
                  Remove
                </button>
              </div>
            ))}
            <button type="button" className="add-row" onClick={addAsset}>
              + Add Asset
            </button>
          </div>
        </div>

        <div className="calculator-results">
          <div className="results-summary-row">
            <div className="result-card primary portfolio-hero-card">
              <div className="result-label">Total Portfolio Value</div>
              <div className="result-value primary-value">
                {formatCurrency(totals.totalValue)}
              </div>
            </div>

            <div className="result-card allocation-overview-card">
              <div className="result-label">Target Allocation</div>
              <div className="overview-value">
                {totals.rows.length} Assets Tracked
              </div>
              <div className={`target-warning ${Math.round(totals.targetSum) !== 100 ? 'show' : ''}`}>
                Target total is {totals.targetSum.toFixed(1)}%. Aim for 100%.
              </div>
            </div>
          </div>

          {/* Donut Chart */}
          {totals.totalValue > 0 && (
            <div className="donut-chart-section">
              <h3 className="breakdown-title">Current Allocation</h3>
              <div className="donut-chart-container">
                <svg viewBox="0 0 200 200" className="donut-chart">
                  {(() => {
                    const colors = ['#4CAF50', '#2196F3', '#FF9800', '#9C27B0', '#E91E63', '#00BCD4'];
                    const radius = 70;
                    const circumference = 2 * Math.PI * radius;
                    let offset = 0;

                    return totals.rows.map((row, index) => {
                      const pct = row.currentPct;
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
                  <text x="100" y="115" textAnchor="middle" className="donut-center-value">{formatCurrency(totals.totalValue)}</text>
                </svg>

                <div className="donut-legend">
                  {(() => {
                    const colors = ['#4CAF50', '#2196F3', '#FF9800', '#9C27B0', '#E91E63', '#00BCD4'];
                    return totals.rows.map((row, index) => (
                      <div key={index} className="donut-legend-item">
                        <span className="donut-legend-color" style={{ background: colors[index % colors.length] }}></span>
                        <div className="donut-legend-text">
                          <span className="donut-legend-label">{row.name || 'Unnamed'}</span>
                          <span className="donut-legend-value">{formatCurrency(row.amount)}</span>
                          <span className="donut-legend-pct">{row.currentPct.toFixed(1)}%</span>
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
              {totals.rows.map((row, index) => (
                <div key={`${row.name || 'asset'}-${index}`} className="summary-card">
                  <div className="summary-title">{row.name || 'Unnamed Asset'}</div>
                  <div className="summary-detail">
                    Current: {row.currentPct.toFixed(1)}%
                  </div>
                  <div className="summary-detail">
                    Target: {row.targetPct.toFixed(1)}%
                  </div>
                  <div className={`summary-delta ${row.delta >= 0 ? 'positive' : 'negative'}`}>
                    {row.delta >= 0 ? 'Buy' : 'Sell'} {formatCurrency(Math.abs(row.delta))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PortfolioAllocationCalculator;
