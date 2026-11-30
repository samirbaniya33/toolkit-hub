import { useState, useEffect } from 'react';
import './BreakEvenCalculator.css';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const BreakEvenCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [fixedCosts, setFixedCosts] = useState('');
  const [variableCostPerUnit, setVariableCostPerUnit] = useState('');
  const [pricePerUnit, setPricePerUnit] = useState('');
  const [targetProfit, setTargetProfit] = useState('0');
  const [actualUnits, setActualUnits] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (fixedCosts && variableCostPerUnit && pricePerUnit) {
      const fixed = parseFormattedNumber(fixedCosts);
      const variable = parseFormattedNumber(variableCostPerUnit);
      const price = parseFormattedNumber(pricePerUnit);
      const profit = parseFormattedNumber(targetProfit) || 0;
      const units = parseFormattedNumber(actualUnits) || 0;

      if (!isNaN(fixed) && !isNaN(variable) && !isNaN(price) &&
          fixed >= 0 && variable >= 0 && price > variable) {
        calculateBreakEven(fixed, variable, price, profit, units);
      } else {
        setResult(null);
      }
    } else {
      setResult(null);
    }
  }, [fixedCosts, variableCostPerUnit, pricePerUnit, targetProfit, actualUnits]);

  const calculateBreakEven = (fixed, variable, price, profit, units) => {
    // Contribution Margin per Unit = Price - Variable Cost
    const contributionMargin = price - variable;
    const contributionMarginRatio = (contributionMargin / price) * 100;

    // Break-Even Point (Units) = Fixed Costs / Contribution Margin
    const breakEvenUnits = Math.ceil(fixed / contributionMargin);

    // Break-Even Point (Revenue) = Break-Even Units × Price
    const breakEvenRevenue = breakEvenUnits * price;

    // Units needed for target profit
    const unitsForProfit = profit > 0 ? Math.ceil((fixed + profit) / contributionMargin) : breakEvenUnits;
    const revenueForProfit = unitsForProfit * price;

    // If actual units are provided, calculate current position
    let currentRevenue = 0;
    let currentTotalCost = 0;
    let currentProfit = 0;
    let marginOfSafety = 0;
    let marginOfSafetyPercent = 0;
    let hasActualUnits = false;

    if (units > 0) {
      hasActualUnits = true;
      currentRevenue = units * price;
      currentTotalCost = fixed + (variable * units);
      currentProfit = currentRevenue - currentTotalCost;

      // Margin of Safety = Actual Sales - Break-Even Sales
      marginOfSafety = currentRevenue - breakEvenRevenue;
      marginOfSafetyPercent = (marginOfSafety / currentRevenue) * 100;
    }

    // Calculate data points for chart
    const chartData = [];
    const maxUnits = Math.max(breakEvenUnits * 2, unitsForProfit * 1.2, units * 1.2);
    const steps = 10;
    const stepSize = Math.ceil(maxUnits / steps);

    for (let i = 0; i <= steps; i++) {
      const unitsSold = i * stepSize;
      const revenue = unitsSold * price;
      const totalCost = fixed + (variable * unitsSold);
      const profitLoss = revenue - totalCost;

      chartData.push({
        units: unitsSold,
        revenue,
        totalCost,
        fixedCost: fixed,
        variableCost: variable * unitsSold,
        profitLoss
      });
    }

    // Operating Leverage
    const operatingLeverage = hasActualUnits && currentProfit > 0
      ? (contributionMargin * units) / currentProfit
      : 0;

    setResult({
      error: false,
      fixedCosts: fixed,
      variableCostPerUnit: variable,
      pricePerUnit: price,
      targetProfit: profit,
      contributionMargin,
      contributionMarginRatio,
      breakEvenUnits,
      breakEvenRevenue,
      unitsForProfit,
      revenueForProfit,
      actualUnits: units,
      currentRevenue,
      currentTotalCost,
      currentProfit,
      marginOfSafety,
      marginOfSafetyPercent,
      hasActualUnits,
      chartData,
      operatingLeverage,
      isProfitable: hasActualUnits ? currentProfit > 0 : false,
      isAboveBreakEven: hasActualUnits ? units >= breakEvenUnits : false
    });
  };

  const formatCurrency = (amount) => {
    return fmtCurrency(amount, { maximumFractionDigits: 0 });
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat('en-IN').format(Math.round(num));
  };

  const handleExampleClick = (fixed, variable, price, profit, units) => {
    setFixedCosts(fixed.toString());
    setVariableCostPerUnit(variable.toString());
    setPricePerUnit(price.toString());
    setTargetProfit(profit.toString());
    setActualUnits(units.toString());
  };

  return (
    <div className="break-even-calculator">
      <div className="calculator-header">
        <h2>Break-Even Calculator</h2>
        <p className="calculator-description">
          Calculate the break-even point and analyze profitability for your business
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Fixed Costs (Monthly/Annual)</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={fixedCosts}
                onChange={(e) => setFixedCosts(formatIndianNumberInput(e.target.value))}
                placeholder="500000"
                className="calculator-input"
                min="0"
              />
            </div>
            <div className="input-hint">Rent, salaries, insurance, utilities (costs that don't change with units)</div>
          </div>

          <div className="input-group">
            <label className="input-label">Variable Cost per Unit</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={variableCostPerUnit}
                onChange={(e) => setVariableCostPerUnit(formatIndianNumberInput(e.target.value))}
                placeholder="500"
                className="calculator-input"
                min="0"
                step="0.01"
              />
            </div>
            <div className="input-hint">Materials, labor, packaging (costs per unit produced/sold)</div>
          </div>

          <div className="input-group">
            <label className="input-label">Selling Price per Unit</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={pricePerUnit}
                onChange={(e) => setPricePerUnit(formatIndianNumberInput(e.target.value))}
                placeholder="1000"
                className="calculator-input"
                min="0"
                step="0.01"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Target Profit (Optional)</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={targetProfit}
                onChange={(e) => setTargetProfit(formatIndianNumberInput(e.target.value))}
                placeholder="0"
                className="calculator-input"
                min="0"
              />
            </div>
            <div className="input-hint">Desired profit amount (leave 0 for break-even only)</div>
          </div>

          <div className="input-group">
            <label className="input-label">Actual/Projected Units Sold (Optional)</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={actualUnits}
                onChange={(e) => setActualUnits(formatIndianNumberInput(e.target.value))}
                placeholder="0"
                className="calculator-input"
                min="0"
              />
              <span className="input-suffix">Units</span>
            </div>
            <div className="input-hint">For margin of safety and profitability analysis</div>
          </div>
        </div>

        {result && !result.error && (
          <div className="calculator-results">
            <div className="break-even-summary-layout">
              <div className="result-card primary">
                <div className="result-label">Break-Even Point</div>
                <div className="result-value primary-value">{formatNumber(result.breakEvenUnits)} Units</div>
                <div className="breakeven-badge">
                  {formatCurrency(result.breakEvenRevenue)} Revenue
                </div>
              </div>

              <div className="result-grid">
                <div className="result-card">
                  <div className="result-label">Contribution Margin</div>
                  <div className="result-value contribution-value">{formatCurrency(result.contributionMargin)}</div>
                  <div className="result-meta">{result.contributionMarginRatio.toFixed(1)}% per unit</div>
                </div>

                {result.targetProfit > 0 && (
                  <div className="result-card">
                    <div className="result-label">Units for Target Profit</div>
                    <div className="result-value target-value">{formatNumber(result.unitsForProfit)} Units</div>
                    <div className="result-meta">{formatCurrency(result.revenueForProfit)} revenue</div>
                  </div>
                )}

                {result.hasActualUnits && (
                  <div className={`result-card ${result.isProfitable ? 'profit' : 'loss'}`}>
                    <div className="result-label">Current Profit/Loss</div>
                    <div className="result-value">{formatCurrency(result.currentProfit)}</div>
                    <div className="result-meta">
                      {result.isAboveBreakEven ? 'Above break-even' : 'Below break-even'}
                    </div>
                  </div>
                )}
              </div>

              {result.hasActualUnits && (
                <div className="breakdown-section">
                  <h3 className="breakdown-title">Current Position Analysis</h3>
                  <div className="position-grid">
                    <div className="position-item">
                      <span className="position-label">Units Sold</span>
                      <span className="position-value">{formatNumber(result.actualUnits)}</span>
                    </div>
                    <div className="position-item">
                      <span className="position-label">Total Revenue</span>
                      <span className="position-value">{formatCurrency(result.currentRevenue)}</span>
                    </div>
                    <div className="position-item">
                      <span className="position-label">Total Costs</span>
                      <span className="position-value">{formatCurrency(result.currentTotalCost)}</span>
                    </div>
                    <div className={`position-item highlight ${result.isProfitable ? 'profit' : 'loss'}`}>
                      <span className="position-label">Net Profit/Loss</span>
                      <span className="position-value">{formatCurrency(result.currentProfit)}</span>
                    </div>
                    {result.marginOfSafety !== 0 && (
                      <>
                        <div className="position-item">
                          <span className="position-label">Margin of Safety</span>
                          <span className="position-value">{formatCurrency(result.marginOfSafety)}</span>
                        </div>
                        <div className="position-item">
                          <span className="position-label">Safety Margin %</span>
                          <span className="position-value">{result.marginOfSafetyPercent.toFixed(1)}%</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="break-even-analysis-layout">
              <div className="breakdown-section">
                <h3 className="breakdown-title">Cost Structure</h3>
                <div className="cost-breakdown">
                  <div className="cost-item fixed">
                    <div className="cost-header">
                      <span className="cost-label">Fixed Costs</span>
                      <span className="cost-value">{formatCurrency(result.fixedCosts)}</span>
                    </div>
                    <div className="cost-desc">Monthly/Annual costs that remain constant</div>
                  </div>

                  <div className="cost-item variable">
                    <div className="cost-header">
                      <span className="cost-label">Variable Cost per Unit</span>
                      <span className="cost-value">{formatCurrency(result.variableCostPerUnit)}</span>
                    </div>
                    <div className="cost-desc">Cost that varies with production volume</div>
                  </div>

                  <div className="cost-item price">
                    <div className="cost-header">
                      <span className="cost-label">Selling Price per Unit</span>
                      <span className="cost-value">{formatCurrency(result.pricePerUnit)}</span>
                    </div>
                    <div className="cost-desc">Revenue generated per unit sold</div>
                  </div>

                  <div className="cost-item contribution">
                    <div className="cost-header">
                      <span className="cost-label">Contribution Margin</span>
                      <span className="cost-value">{formatCurrency(result.contributionMargin)}</span>
                    </div>
                    <div className="cost-desc">Amount available to cover fixed costs & profit</div>
                  </div>
                </div>
              </div>

              <div className="breakdown-section break-even-chart-card">
                <h3 className="breakdown-title">Break-Even Chart</h3>
                <div className="chart-container">
                  <div className="chart-legend">
                    <div className="legend-item">
                      <div className="legend-color revenue"></div>
                      <span>Total Revenue</span>
                    </div>
                    <div className="legend-item">
                      <div className="legend-color cost"></div>
                      <span>Total Costs</span>
                    </div>
                    <div className="legend-item">
                      <div className="legend-marker breakeven"></div>
                      <span>Break-Even Point</span>
                    </div>
                  </div>
                  <div className="chart">
                    <div className="chart-y-axis">
                      <div className="y-label">Revenue / Costs (₹)</div>
                    </div>
                    <div className="chart-plot">
                      {result.chartData.map((point, index) => {
                        const maxValue = Math.max(...result.chartData.map(p => Math.max(p.revenue, p.totalCost)));
                        const revenueHeight = (point.revenue / maxValue) * 100;
                        const costHeight = (point.totalCost / maxValue) * 100;
                        const isBreakEven = point.units >= result.breakEvenUnits &&
                                           result.chartData[index - 1]?.units < result.breakEvenUnits;

                        return (
                          <div key={index} className="chart-bar-group">
                            {isBreakEven && <div className="breakeven-marker">Break-Even</div>}
                            <div className="chart-bars">
                              <div
                                className="chart-bar revenue-bar"
                                style={{ height: `${revenueHeight}%` }}
                                title={`Revenue: ${formatCurrency(point.revenue)}`}
                              ></div>
                              <div
                                className="chart-bar cost-bar"
                                style={{ height: `${costHeight}%` }}
                                title={`Cost: ${formatCurrency(point.totalCost)}`}
                              ></div>
                            </div>
                            <div className="chart-x-label">{formatNumber(point.units)}</div>
                          </div>
                        );
                      })}
                    </div>
                    <div className="chart-x-axis">
                      <div className="x-label">Units Sold</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="break-even-info-layout">
              <div className="formula-section">
                <h3 className="formula-title">Break-Even Formulas</h3>
                <div className="formula-grid">
                  <div className="formula-card">
                    <div className="formula-name">Contribution Margin</div>
                    <div className="formula-box">CM = Selling Price - Variable Cost</div>
                    <div className="formula-example">
                      = {formatCurrency(result.pricePerUnit)} - {formatCurrency(result.variableCostPerUnit)}
                      = {formatCurrency(result.contributionMargin)}
                    </div>
                  </div>

                  <div className="formula-card">
                    <div className="formula-name">Break-Even Units</div>
                    <div className="formula-box">BEP (Units) = Fixed Costs ÷ CM per Unit</div>
                    <div className="formula-example">
                      = {formatCurrency(result.fixedCosts)} ÷ {formatCurrency(result.contributionMargin)}
                      = {formatNumber(result.breakEvenUnits)} units
                    </div>
                  </div>

                  <div className="formula-card">
                    <div className="formula-name">Break-Even Revenue</div>
                    <div className="formula-box">BEP (₹) = BEP Units × Selling Price</div>
                    <div className="formula-example">
                      = {formatNumber(result.breakEvenUnits)} × {formatCurrency(result.pricePerUnit)}
                      = {formatCurrency(result.breakEvenRevenue)}
                    </div>
                  </div>

                  {result.targetProfit > 0 && (
                    <div className="formula-card">
                      <div className="formula-name">Units for Target Profit</div>
                      <div className="formula-box">Units = (Fixed Costs + Target Profit) ÷ CM</div>
                      <div className="formula-example">
                        = ({formatCurrency(result.fixedCosts)} + {formatCurrency(result.targetProfit)}) ÷ {formatCurrency(result.contributionMargin)}
                        = {formatNumber(result.unitsForProfit)} units
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="formula-section">
                <h3 className="formula-title">Key Insights</h3>
                <div className="insights-grid">
                  <div className="insight-card">
                    <div className="insight-icon"></div>
                    <div className="insight-title">Break-Even Point</div>
                    <div className="insight-desc">
                      You need to sell <strong>{formatNumber(result.breakEvenUnits)} units</strong> to cover all costs.
                      Any sales beyond this point generate profit.
                    </div>
                  </div>

                  <div className="insight-card">
                    <div className="insight-icon"></div>
                    <div className="insight-title">Contribution Margin</div>
                    <div className="insight-desc">
                      Each unit contributes <strong>{formatCurrency(result.contributionMargin)}</strong> ({result.contributionMarginRatio.toFixed(1)}%)
                      towards covering fixed costs and generating profit.
                    </div>
                  </div>

                  {result.hasActualUnits && result.marginOfSafety > 0 && (
                    <div className="insight-card">
                      <div className="insight-icon"></div>
                      <div className="insight-title">Margin of Safety</div>
                      <div className="insight-desc">
                        Sales can drop by <strong>{formatCurrency(result.marginOfSafety)}</strong> ({result.marginOfSafetyPercent.toFixed(1)}%)
                        before reaching break-even. Higher is better for business stability.
                      </div>
                    </div>
                  )}

                  {result.targetProfit > 0 && (
                    <div className="insight-card">
                      <div className="insight-icon"></div>
                      <div className="insight-title">Profit Target</div>
                      <div className="insight-desc">
                        To achieve <strong>{formatCurrency(result.targetProfit)}</strong> profit, you need to sell
                        <strong> {formatNumber(result.unitsForProfit)} units</strong> ({formatNumber(result.unitsForProfit - result.breakEvenUnits)} above break-even).
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="formula-section">
                <h3 className="formula-title">Understanding Break-Even Analysis</h3>
                <div className="formula-description">
                  <ul>
                    <li><strong>Fixed Costs:</strong> Expenses that don't change with production (rent, salaries, insurance)</li>
                    <li><strong>Variable Costs:</strong> Expenses that increase with each unit (materials, packaging, commissions)</li>
                    <li><strong>Contribution Margin:</strong> Portion of each sale that contributes to covering fixed costs</li>
                    <li><strong>Margin of Safety:</strong> Buffer between current sales and break-even point</li>
                    <li><strong>Operating Leverage:</strong> Higher fixed costs increase both risk and profit potential</li>
                  </ul>
                  <div className="formula-note">
                    <strong>Note:</strong> Break-even analysis assumes linear cost and revenue relationships. In reality, economies of scale, volume discounts, and market conditions may affect actual results. Regular review and adjustment of assumptions is recommended.
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="quick-examples">
        <p className="examples-title">Quick Examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={() => handleExampleClick(500000, 500, 1000, 0, 0)}>
            Service Business
          </button>
          <button className="example-button" onClick={() => handleExampleClick(1000000, 200, 500, 500000, 5000)}>
            Product Business (with target)
          </button>
          <button className="example-button" onClick={() => handleExampleClick(300000, 100, 300, 0, 2000)}>
            Small Retail Store
          </button>
          <button className="example-button" onClick={() => handleExampleClick(2000000, 1000, 2500, 1000000, 0)}>
            Manufacturing Unit
          </button>
        </div>
      </div>
    </div>
  );
};

export default BreakEvenCalculator;
