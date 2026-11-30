import { useEffect, useState } from 'react';
import './StockReturnCalculator.css';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const StockReturnCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [buyPrice, setBuyPrice] = useState('');
  const [sellPrice, setSellPrice] = useState('');
  const [shares, setShares] = useState('1');
  const [dividends, setDividends] = useState('0');
  const [holdingYears, setHoldingYears] = useState('1');
  const [splitRatio, setSplitRatio] = useState('1');
  const [taxRate, setTaxRate] = useState('0');
  const [taxMode, setTaxMode] = useState('manual'); // manual | india-equity | india-debt | india-etf-equity | india-etf-debt
  const [result, setResult] = useState(null);

  useEffect(() => {
    const buy = parseFormattedNumber(buyPrice);
    const sell = parseFormattedNumber(sellPrice);
    const qty = parseFormattedNumber(shares);
    const div = parseFormattedNumber(dividends) || 0;
    const years = parseFormattedNumber(holdingYears);
    const split = parseFormattedNumber(splitRatio) || 1;
    const manualTax = parseFormattedNumber(taxRate) || 0;
    const isLtcg = years >= 1;
    let appliedTax = manualTax;
    if (taxMode === 'india-equity' || taxMode === 'india-etf-equity') {
      appliedTax = isLtcg ? 10 : 15;
    } else if (taxMode === 'india-debt' || taxMode === 'india-etf-debt') {
      appliedTax = manualTax; // use slab rate input
    }

    if (buy > 0 && sell >= 0 && qty > 0) {
      const adjustedShares = qty * split;
      const adjustedBuy = buy / split;
      const invested = adjustedBuy * adjustedShares;
      const proceeds = sell * adjustedShares;
      const grossReturn = proceeds + div - invested;
      const taxAmount = grossReturn > 0 ? (grossReturn * appliedTax) / 100 : 0;
      const netReturn = grossReturn - taxAmount;
      const totalReturnPct = (grossReturn / invested) * 100;
      const netReturnPct = (netReturn / invested) * 100;
      const cagr = years > 0 ? (Math.pow((proceeds + div) / invested, 1 / years) - 1) * 100 : null;
      const netCagr = years > 0 ? (Math.pow((proceeds + div - taxAmount) / invested, 1 / years) - 1) * 100 : null;

      setResult({
        invested,
        proceeds,
        dividends: div,
        grossReturn,
        netReturn,
        taxAmount,
        totalReturnPct,
        netReturnPct,
        cagr,
        netCagr,
        adjustedShares,
        adjustedBuy,
        appliedTax
      });
    } else {
      setResult(null);
    }
  }, [buyPrice, sellPrice, shares, dividends, holdingYears, splitRatio, taxRate, taxMode]);

  const formatCurrency = (amount) => {
    return fmtCurrency(amount, { maximumFractionDigits: 0 });
  };

  return (
    <div className="stock-return-calculator">
      <div className="calculator-header">
        <h2>Stock Return Calculator</h2>
        <p className="calculator-description">
          Calculate total return and CAGR for a stock investment
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Buy Price</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={buyPrice}
                onChange={(e) => setBuyPrice(formatIndianNumberInput(e.target.value))}
                placeholder="100"
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Sell Price</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={sellPrice}
                onChange={(e) => setSellPrice(formatIndianNumberInput(e.target.value))}
                placeholder="150"
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Shares</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={shares}
                onChange={(e) => setShares(formatIndianNumberInput(e.target.value))}
                placeholder="10"
                className="calculator-input"
                min="1"
              />
              <span className="input-suffix">Qty</span>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Dividends Received</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={dividends}
                onChange={(e) => setDividends(formatIndianNumberInput(e.target.value))}
                placeholder="500"
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Holding Period (Years)</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={holdingYears}
                onChange={(e) => setHoldingYears(formatIndianNumberInput(e.target.value))}
                placeholder="2"
                className="calculator-input"
                min="0"
                step="0.1"
              />
              <span className="input-suffix">Years</span>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Stock Split Ratio (New/Old)</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={splitRatio}
                onChange={(e) => setSplitRatio(formatIndianNumberInput(e.target.value))}
                placeholder="1"
                className="calculator-input"
                min="0.1"
                step="0.1"
              />
              <span className="input-suffix">x</span>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Tax Rate (on gains)</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={taxRate}
                onChange={(e) => setTaxRate(formatIndianNumberInput(e.target.value))}
                placeholder="0"
                className="calculator-input"
                min="0"
                step="0.1"
              />
              <span className="input-suffix">%</span>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Tax Mode (India)</label>
            <div className="input-wrapper">
              <select
                className="calculator-input"
                value={taxMode}
                onChange={(e) => setTaxMode(e.target.value)}
              >
                <option value="manual">Manual rate</option>
                <option value="india-equity">India Equity (LTCG/STCG)</option>
                <option value="india-debt">India Debt/Non-Equity (Slab)</option>
                <option value="india-etf-equity">India ETF (Equity)</option>
                <option value="india-etf-debt">India ETF (Debt/Gold)</option>
              </select>
            </div>
            {taxMode === 'india-equity' && (
              <div className="input-hint">
                Applies 15% STCG (&lt; 12 months) and 10% LTCG (≥ 12 months).
              </div>
            )}
            {taxMode === 'india-etf-equity' && (
              <div className="input-hint">
                Uses equity rules: 15% STCG (&lt; 12 months) and 10% LTCG (≥ 12 months).
              </div>
            )}
            {(taxMode === 'india-debt' || taxMode === 'india-etf-debt') && (
              <div className="input-hint">
                Uses slab rate. Enter your applicable tax rate above.
              </div>
            )}
          </div>
        </div>

        {result && (
          <div className="calculator-results">
            <div className="results-top-grid">
              <div className="result-card primary stock-return-hero-card">
                <div className="result-label">Net Return</div>
                <div className="result-value primary-value">{formatCurrency(result.netReturn)}</div>
              </div>
              <div className="result-grid compact-stats-grid">
                <div className="result-card">
                  <div className="result-label">Invested</div>
                  <div className="result-value">{formatCurrency(result.invested)}</div>
                </div>
                <div className="result-card">
                  <div className="result-label">Proceeds</div>
                  <div className="result-value">{formatCurrency(result.proceeds)}</div>
                </div>
                <div className="result-card">
                  <div className="result-label">Gross Return %</div>
                  <div className="result-value">{result.totalReturnPct.toFixed(2)}%</div>
                </div>
                <div className="result-card">
                  <div className="result-label">CAGR</div>
                  <div className="result-value">{result.cagr === null ? '—' : `${result.cagr.toFixed(2)}%`}</div>
                </div>
                <div className="result-card">
                  <div className="result-label">Tax on Gains</div>
                  <div className="result-value">{formatCurrency(result.taxAmount)}</div>
                </div>
                <div className="result-card">
                  <div className="result-label">Applied Tax Rate</div>
                  <div className="result-value">{result.appliedTax.toFixed(2)}%</div>
                </div>
              </div>
            </div>
            <div className="result-grid stock-return-detail-grid">
              <div className="result-card">
                <div className="result-label">Net Return %</div>
                <div className="result-value">{result.netReturnPct.toFixed(2)}%</div>
              </div>
              <div className="result-card">
                <div className="result-label">Net CAGR</div>
                <div className="result-value">{result.netCagr === null ? '—' : `${result.netCagr.toFixed(2)}%`}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Adjusted Shares</div>
                <div className="result-value">{result.adjustedShares.toFixed(2)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Adjusted Buy Price</div>
                <div className="result-value">{formatCurrency(result.adjustedBuy)}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StockReturnCalculator;
