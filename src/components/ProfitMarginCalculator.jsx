import { useState, useEffect } from 'react';
import './ProfitMarginCalculator.css';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const ProfitMarginCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [revenue, setRevenue] = useState('');
  const [costOfGoods, setCostOfGoods] = useState('');
  const [operatingExpenses, setOperatingExpenses] = useState('0');
  const [otherExpenses, setOtherExpenses] = useState('0');
  const [taxes, setTaxes] = useState('0');
  const [calculationMode, setCalculationMode] = useState('margin'); // margin or markup
  const [desiredMargin, setDesiredMargin] = useState('');
  const [cost, setCost] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (calculationMode === 'margin' || calculationMode === 'markup') {
      if (revenue && costOfGoods) {
        const rev = parseFormattedNumber(revenue);
        const cogs = parseFormattedNumber(costOfGoods);
        const opex = parseFormattedNumber(operatingExpenses) || 0;
        const other = parseFormattedNumber(otherExpenses) || 0;
        const tax = parseFormattedNumber(taxes) || 0;

        if (!isNaN(rev) && !isNaN(cogs) && rev > 0 && cogs >= 0) {
          calculateProfitMargins(rev, cogs, opex, other, tax);
        } else {
          setResult(null);
        }
      } else {
        setResult(null);
      }
    } else if (calculationMode === 'pricing') {
      if (cost && desiredMargin) {
        const costValue = parseFormattedNumber(cost);
        const marginValue = parseFormattedNumber(desiredMargin);

        if (!isNaN(costValue) && !isNaN(marginValue) && costValue > 0 && marginValue > 0 && marginValue < 100) {
          calculatePricing(costValue, marginValue);
        } else {
          setResult(null);
        }
      } else {
        setResult(null);
      }
    }
  }, [revenue, costOfGoods, operatingExpenses, otherExpenses, taxes, calculationMode, cost, desiredMargin]);

  const calculateProfitMargins = (rev, cogs, opex, other, tax) => {
    // Gross Profit = Revenue - COGS
    const grossProfit = rev - cogs;
    const grossMargin = (grossProfit / rev) * 100;

    // Operating Profit = Gross Profit - Operating Expenses
    const operatingProfit = grossProfit - opex;
    const operatingMargin = (operatingProfit / rev) * 100;

    // EBITDA (Earnings Before Interest, Taxes, Depreciation, Amortization)
    // For simplicity, using Operating Profit as approximation
    const ebitda = operatingProfit;
    const ebitdaMargin = (ebitda / rev) * 100;

    // Net Profit = Operating Profit - Other Expenses - Taxes
    const netProfit = operatingProfit - other - tax;
    const netMargin = (netProfit / rev) * 100;

    // Markup percentage (based on cost)
    const markup = (grossProfit / cogs) * 100;

    // Break-even revenue (to cover all costs)
    const totalCosts = cogs + opex + other + tax;
    const breakEvenRevenue = totalCosts;

    // Profit per unit (if we assume 1 unit)
    const profitPerUnit = grossProfit;

    setResult({
      error: false,
      mode: 'analysis',
      revenue: rev,
      costOfGoods: cogs,
      operatingExpenses: opex,
      otherExpenses: other,
      taxes: tax,
      grossProfit,
      grossMargin,
      operatingProfit,
      operatingMargin,
      ebitda,
      ebitdaMargin,
      netProfit,
      netMargin,
      markup,
      totalCosts,
      breakEvenRevenue,
      profitPerUnit,
      isProfitable: netProfit > 0
    });
  };

  const calculatePricing = (costValue, marginValue) => {
    // Price = Cost / (1 - Margin%)
    const sellingPrice = costValue / (1 - (marginValue / 100));
    const profit = sellingPrice - costValue;
    const markup = (profit / costValue) * 100;

    // Various pricing scenarios
    const pricingScenarios = [
      { margin: 20, price: costValue / (1 - 0.20), label: '20% Margin' },
      { margin: 30, price: costValue / (1 - 0.30), label: '30% Margin' },
      { margin: 40, price: costValue / (1 - 0.40), label: '40% Margin' },
      { margin: 50, price: costValue / (1 - 0.50), label: '50% Margin' }
    ];

    pricingScenarios.forEach(scenario => {
      scenario.profit = scenario.price - costValue;
      scenario.markup = (scenario.profit / costValue) * 100;
    });

    setResult({
      error: false,
      mode: 'pricing',
      cost: costValue,
      desiredMargin: marginValue,
      sellingPrice,
      profit,
      markup,
      pricingScenarios
    });
  };

  const formatCurrency = (amount) => {
    return fmtCurrency(amount, { maximumFractionDigits: 0 });
  };

  const getMarginRating = (margin) => {
    if (margin >= 20) return { label: 'Excellent', class: 'excellent' };
    if (margin >= 15) return { label: 'Good', class: 'good' };
    if (margin >= 10) return { label: 'Average', class: 'average' };
    if (margin >= 5) return { label: 'Below Average', class: 'below' };
    return { label: 'Poor', class: 'poor' };
  };

  const handleExampleClick = (rev, cogs, opex, other, tax, mode) => {
    if (mode === 'pricing') {
      setCost(rev.toString());
      setDesiredMargin(cogs.toString());
    } else {
      setRevenue(rev.toString());
      setCostOfGoods(cogs.toString());
      setOperatingExpenses(opex.toString());
      setOtherExpenses(other.toString());
      setTaxes(tax.toString());
    }
    setCalculationMode(mode);
  };

  return (
    <div className="profit-margin-calculator">
      <div className="calculator-header">
        <h2>Profit Margin Calculator</h2>
        <p className="calculator-description">
          Calculate profit margins and determine optimal pricing for your products
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="mode-selector-container">
            <label className="input-label">Calculation Mode</label>
            <div className="mode-selector">
              <button
                className={`mode-btn ${calculationMode === 'margin' ? 'active' : ''}`}
                onClick={() => setCalculationMode('margin')}
              >
                Margin Analysis
                <span className="mode-desc">Analyze existing margins</span>
              </button>
              <button
                className={`mode-btn ${calculationMode === 'pricing' ? 'active' : ''}`}
                onClick={() => setCalculationMode('pricing')}
              >
                Price Calculator
                <span className="mode-desc">Set price for desired margin</span>
              </button>
            </div>
          </div>

          {calculationMode === 'margin' ? (
            <>
              <div className="input-group">
                <label className="input-label">Total Revenue (Sales)</label>
                <div className="input-wrapper">
                  <span className="input-prefix">{currencySymbol}</span>
                  <input
                    type="text"
                    value={revenue}
                    onChange={(e) => setRevenue(formatIndianNumberInput(e.target.value))}
                    placeholder="1000000"
                    className="calculator-input"
                    min="0"
                  />
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">Cost of Goods Sold (COGS)</label>
                <div className="input-wrapper">
                  <span className="input-prefix">{currencySymbol}</span>
                  <input
                    type="text"
                    value={costOfGoods}
                    onChange={(e) => setCostOfGoods(formatIndianNumberInput(e.target.value))}
                    placeholder="600000"
                    className="calculator-input"
                    min="0"
                  />
                </div>
                <div className="input-hint">Direct costs of producing goods/services</div>
              </div>

              <div className="input-group">
                <label className="input-label">Operating Expenses (Optional)</label>
                <div className="input-wrapper">
                  <span className="input-prefix">{currencySymbol}</span>
                  <input
                    type="text"
                    value={operatingExpenses}
                    onChange={(e) => setOperatingExpenses(formatIndianNumberInput(e.target.value))}
                    placeholder="0"
                    className="calculator-input"
                    min="0"
                  />
                </div>
                <div className="input-hint">Rent, salaries, utilities, marketing</div>
              </div>

              <div className="input-group">
                <label className="input-label">Other Expenses (Optional)</label>
                <div className="input-wrapper">
                  <span className="input-prefix">{currencySymbol}</span>
                  <input
                    type="text"
                    value={otherExpenses}
                    onChange={(e) => setOtherExpenses(formatIndianNumberInput(e.target.value))}
                    placeholder="0"
                    className="calculator-input"
                    min="0"
                  />
                </div>
                <div className="input-hint">Interest, depreciation, one-time costs</div>
              </div>

              <div className="input-group">
                <label className="input-label">Taxes (Optional)</label>
                <div className="input-wrapper">
                  <span className="input-prefix">{currencySymbol}</span>
                  <input
                    type="text"
                    value={taxes}
                    onChange={(e) => setTaxes(formatIndianNumberInput(e.target.value))}
                    placeholder="0"
                    className="calculator-input"
                    min="0"
                  />
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="input-group">
                <label className="input-label">Product/Service Cost</label>
                <div className="input-wrapper">
                  <span className="input-prefix">{currencySymbol}</span>
                  <input
                    type="text"
                    value={cost}
                    onChange={(e) => setCost(formatIndianNumberInput(e.target.value))}
                    placeholder="1000"
                    className="calculator-input"
                    min="0"
                  />
                </div>
                <div className="input-hint">Your cost to produce/acquire</div>
              </div>

              <div className="input-group">
                <label className="input-label">Desired Profit Margin</label>
                <div className="input-wrapper">
                  <input
                    type="text"
                    value={desiredMargin}
                    onChange={(e) => setDesiredMargin(formatIndianNumberInput(e.target.value))}
                    placeholder="30"
                    className="calculator-input"
                    min="0"
                    max="99"
                    step="0.1"
                  />
                  <span className="input-suffix">%</span>
                </div>
                <div className="input-hint">Target profit margin percentage</div>
              </div>
            </>
          )}
        </div>

        {result && !result.error && result.mode === 'analysis' && (
          <div className="calculator-results">
            <div className={`result-card primary ${result.isProfitable ? 'profitable' : 'loss'}`}>
              <div className="result-label">Net Profit Margin</div>
              <div className="result-value primary-value">{result.netMargin.toFixed(2)}%</div>
              <div className="margin-badge">
                {result.isProfitable ? `Profit: ${formatCurrency(result.netProfit)}` : `Loss: ${formatCurrency(Math.abs(result.netProfit))}`}
              </div>
            </div>

            <div className="margins-grid">
              <div className="margin-card">
                <div className="margin-label">Gross Margin</div>
                <div className="margin-percentage">{result.grossMargin.toFixed(2)}%</div>
                <div className="margin-amount">{formatCurrency(result.grossProfit)}</div>
                <div className={`margin-rating ${getMarginRating(result.grossMargin).class}`}>
                  {getMarginRating(result.grossMargin).label}
                </div>
              </div>

              <div className="margin-card">
                <div className="margin-label">Operating Margin</div>
                <div className="margin-percentage">{result.operatingMargin.toFixed(2)}%</div>
                <div className="margin-amount">{formatCurrency(result.operatingProfit)}</div>
                <div className={`margin-rating ${getMarginRating(result.operatingMargin).class}`}>
                  {getMarginRating(result.operatingMargin).label}
                </div>
              </div>

              <div className="margin-card">
                <div className="margin-label">EBITDA Margin</div>
                <div className="margin-percentage">{result.ebitdaMargin.toFixed(2)}%</div>
                <div className="margin-amount">{formatCurrency(result.ebitda)}</div>
                <div className={`margin-rating ${getMarginRating(result.ebitdaMargin).class}`}>
                  {getMarginRating(result.ebitdaMargin).label}
                </div>
              </div>

              <div className="margin-card highlight">
                <div className="margin-label">Markup Percentage</div>
                <div className="margin-percentage">{result.markup.toFixed(2)}%</div>
                <div className="margin-desc">On cost of goods</div>
              </div>
            </div>

            <div className="breakdown-section">
              <h3 className="breakdown-title">Financial Breakdown</h3>
              <div className="waterfall-chart">
                <div className="waterfall-item revenue">
                  <div className="waterfall-label">Revenue</div>
                  <div className="waterfall-value">{formatCurrency(result.revenue)}</div>
                  <div className="waterfall-bar" style={{ height: '100%', background: 'linear-gradient(135deg, #3498db 0%, #2980b9 100%)' }}></div>
                </div>
                <div className="waterfall-item cost">
                  <div className="waterfall-label">COGS</div>
                  <div className="waterfall-value">-{formatCurrency(result.costOfGoods)}</div>
                  <div className="waterfall-bar" style={{ height: `${(result.costOfGoods / result.revenue) * 100}%`, background: 'linear-gradient(135deg, #e74c3c 0%, #c0392b 100%)' }}></div>
                </div>
                <div className="waterfall-item profit">
                  <div className="waterfall-label">Gross Profit</div>
                  <div className="waterfall-value">{formatCurrency(result.grossProfit)}</div>
                  <div className="waterfall-bar" style={{ height: `${(result.grossProfit / result.revenue) * 100}%`, background: 'linear-gradient(135deg, #27ae60 0%, #229954 100%)' }}></div>
                </div>
                {result.operatingExpenses > 0 && (
                  <div className="waterfall-item cost">
                    <div className="waterfall-label">Operating Exp.</div>
                    <div className="waterfall-value">-{formatCurrency(result.operatingExpenses)}</div>
                    <div className="waterfall-bar" style={{ height: `${(result.operatingExpenses / result.revenue) * 100}%`, background: 'linear-gradient(135deg, #e67e22 0%, #d68910 100%)' }}></div>
                  </div>
                )}
                <div className="waterfall-item final">
                  <div className="waterfall-label">Net Profit</div>
                  <div className="waterfall-value">{formatCurrency(result.netProfit)}</div>
                  <div className="waterfall-bar" style={{
                    height: `${Math.abs(result.netProfit / result.revenue) * 100}%`,
                    background: result.isProfitable ? 'linear-gradient(135deg, #f39c12 0%, #e67e22 100%)' : 'linear-gradient(135deg, #95a5a6 0%, #7f8c8d 100%)'
                  }}></div>
                </div>
              </div>
            </div>

            <div className="breakdown-section">
              <h3 className="breakdown-title">Margin Comparison</h3>
              <div className="comparison-bars">
                <div className="comparison-item">
                  <div className="comparison-header">
                    <span className="comparison-label">Gross Margin</span>
                    <span className="comparison-value">{result.grossMargin.toFixed(1)}%</span>
                  </div>
                  <div className="comparison-bar-container">
                    <div className="comparison-bar gross" style={{ width: `${Math.min(result.grossMargin, 100)}%` }}></div>
                  </div>
                </div>
                <div className="comparison-item">
                  <div className="comparison-header">
                    <span className="comparison-label">Operating Margin</span>
                    <span className="comparison-value">{result.operatingMargin.toFixed(1)}%</span>
                  </div>
                  <div className="comparison-bar-container">
                    <div className="comparison-bar operating" style={{ width: `${Math.min(Math.max(result.operatingMargin, 0), 100)}%` }}></div>
                  </div>
                </div>
                <div className="comparison-item">
                  <div className="comparison-header">
                    <span className="comparison-label">Net Margin</span>
                    <span className="comparison-value">{result.netMargin.toFixed(1)}%</span>
                  </div>
                  <div className="comparison-bar-container">
                    <div className="comparison-bar net" style={{ width: `${Math.min(Math.max(result.netMargin, 0), 100)}%` }}></div>
                  </div>
                </div>
              </div>
            </div>

            <div className="formula-section">
              <h3 className="formula-title">Key Metrics Summary</h3>
              <div className="metrics-grid">
                <div className="metric-item">
                  <span className="metric-label">Revenue</span>
                  <span className="metric-value">{formatCurrency(result.revenue)}</span>
                </div>
                <div className="metric-item">
                  <span className="metric-label">Total Costs</span>
                  <span className="metric-value">{formatCurrency(result.totalCosts)}</span>
                </div>
                <div className="metric-item">
                  <span className="metric-label">Gross Profit</span>
                  <span className="metric-value">{formatCurrency(result.grossProfit)}</span>
                </div>
                <div className="metric-item">
                  <span className="metric-label">Net Profit</span>
                  <span className="metric-value">{formatCurrency(result.netProfit)}</span>
                </div>
                <div className="metric-item">
                  <span className="metric-label">Break-Even Revenue</span>
                  <span className="metric-value">{formatCurrency(result.breakEvenRevenue)}</span>
                </div>
                <div className="metric-item">
                  <span className="metric-label">Markup %</span>
                  <span className="metric-value">{result.markup.toFixed(2)}%</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {result && !result.error && result.mode === 'pricing' && (
          <div className="calculator-results">
            <div className="result-card primary pricing">
              <div className="result-label">Recommended Selling Price</div>
              <div className="result-value primary-value">{formatCurrency(result.sellingPrice)}</div>
              <div className="margin-badge">
                {result.desiredMargin.toFixed(1)}% Margin • {formatCurrency(result.profit)} Profit
              </div>
            </div>

            <div className="result-grid">
              <div className="result-card">
                <div className="result-label">Your Cost</div>
                <div className="result-value cost-value">{formatCurrency(result.cost)}</div>
                <div className="result-meta">Base cost</div>
              </div>

              <div className="result-card">
                <div className="result-label">Profit per Unit</div>
                <div className="result-value profit-value">{formatCurrency(result.profit)}</div>
                <div className="result-meta">{result.desiredMargin.toFixed(1)}% margin</div>
              </div>

              <div className="result-card">
                <div className="result-label">Markup Percentage</div>
                <div className="result-value markup-value">{result.markup.toFixed(2)}%</div>
                <div className="result-meta">On cost</div>
              </div>
            </div>

            <div className="breakdown-section">
              <h3 className="breakdown-title">Pricing Scenarios</h3>
              <div className="scenarios-grid">
                {result.pricingScenarios.map((scenario, index) => (
                  <div key={index} className="scenario-card">
                    <div className="scenario-margin">{scenario.margin}% Margin</div>
                    <div className="scenario-price">{formatCurrency(scenario.price)}</div>
                    <div className="scenario-details">
                      <div className="scenario-detail">
                        <span>Profit:</span>
                        <span>{formatCurrency(scenario.profit)}</span>
                      </div>
                      <div className="scenario-detail">
                        <span>Markup:</span>
                        <span>{scenario.markup.toFixed(1)}%</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="formula-section">
              <h3 className="formula-title">Margin vs Markup</h3>
              <div className="formula-description">
                <div className="formula-comparison">
                  <div className="formula-item">
                    <h4>Profit Margin</h4>
                    <div className="formula-box">Margin = (Price - Cost) / Price × 100</div>
                    <p>Percentage of selling price that is profit</p>
                  </div>
                  <div className="formula-item">
                    <h4>Markup</h4>
                    <div className="formula-box">Markup = (Price - Cost) / Cost × 100</div>
                    <p>Percentage added to cost to get price</p>
                  </div>
                </div>
                <div className="formula-note">
                  <strong>Note:</strong> Margin and markup are different! A 50% markup equals a 33.3% margin. Always clarify which metric you're using when setting prices or analyzing profitability.
                </div>
              </div>
            </div>
          </div>
        )}

        {result && !result.error && (
          <div className="formula-section">
            <h3 className="formula-title">Understanding Profit Margins</h3>
            <div className="formula-description">
              <ul>
                <li><strong>Gross Margin:</strong> Revenue minus direct costs (COGS). Shows production efficiency.</li>
                <li><strong>Operating Margin:</strong> Gross profit minus operating expenses. Shows operational efficiency.</li>
                <li><strong>Net Margin:</strong> Final profit after all expenses and taxes. Shows overall profitability.</li>
                <li><strong>EBITDA Margin:</strong> Operating profit excluding depreciation. Used for comparing companies.</li>
                <li><strong>Industry Benchmarks:</strong> Retail: 2-5%, SaaS: 70-80%, Manufacturing: 10-20%</li>
              </ul>
            </div>
          </div>
        )}
      </div>

      <div className="quick-examples">
        <p className="examples-title">Quick Examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={() => handleExampleClick(1000000, 600000, 200000, 50000, 30000, 'margin')}>
            ₹10L revenue business
          </button>
          <button className="example-button" onClick={() => handleExampleClick(500, 30, 0, 0, 0, 'pricing')}>
            Price ₹500 product (30% margin)
          </button>
          <button className="example-button" onClick={() => handleExampleClick(5000000, 3000000, 1000000, 200000, 150000, 'margin')}>
            ₹50L revenue analysis
          </button>
          <button className="example-button" onClick={() => handleExampleClick(1000, 40, 0, 0, 0, 'pricing')}>
            Price ₹1K product (40% margin)
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProfitMarginCalculator;
