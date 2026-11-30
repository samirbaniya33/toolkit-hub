import { useEffect, useState } from 'react';
import './CapitalGainsCalculator.css';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const CapitalGainsCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [purchasePrice, setPurchasePrice] = useState('');
  const [salePrice, setSalePrice] = useState('');
  const [holdingYears, setHoldingYears] = useState('');
  const [taxRate, setTaxRate] = useState('');
  const [country, setCountry] = useState('India');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const buy = parseFormattedNumber(purchasePrice);
    const sell = parseFormattedNumber(salePrice);
    const years = parseFormattedNumber(holdingYears);
    const rate = parseFormattedNumber(taxRate);

    if (buy > 0 && sell >= 0) {
      const gain = sell - buy;
      const gainPct = (gain / buy) * 100;
      const tax = gain > 0 && rate >= 0 ? (gain * rate) / 100 : 0;
      const netGain = gain - tax;
      const annualized = years > 0 ? (Math.pow(sell / buy, 1 / years) - 1) * 100 : null;

      setResult({
        buy,
        sell,
        gain,
        gainPct,
        tax,
        netGain,
        annualized
      });
    } else {
      setResult(null);
    }
  }, [purchasePrice, salePrice, holdingYears, taxRate]);

  const formatCurrency = (amount) => {
    return fmtCurrency(amount, { maximumFractionDigits: 0 });
  };

  return (
    <div className="capital-gains-calculator">
      <div className="calculator-header">
        <h2>Capital Gains Calculator</h2>
        <p className="calculator-description">
          Estimate gains, tax impact, and net profit from a sale
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="location-selector">
            <div className="location-row">
              <div className="location-field">
                <label className="input-label">Country</label>
                <select
                  className="location-select"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                >
                  <option value="India">India</option>
                </select>
              </div>
            </div>
            <div className="location-note">
              Capital gains rules are currently India-wide; state/city selection is not required.
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Purchase Price</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={purchasePrice}
                onChange={(e) => setPurchasePrice(formatIndianNumberInput(e.target.value))}
                placeholder="100000"
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Sale Price</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={salePrice}
                onChange={(e) => setSalePrice(formatIndianNumberInput(e.target.value))}
                placeholder="150000"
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
                placeholder="3"
                className="calculator-input"
                min="0"
                step="0.1"
              />
              <span className="input-suffix">Years</span>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Tax Rate</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={taxRate}
                onChange={(e) => setTaxRate(formatIndianNumberInput(e.target.value))}
                placeholder="10"
                className="calculator-input"
                min="0"
                step="0.1"
              />
              <span className="input-suffix">%</span>
            </div>
          </div>
        </div>

        {result && (
          <div className="calculator-results">
            <div className={`result-card primary ${result.gain < 0 ? 'negative' : ''}`}>
              <div className="result-label">Net Gain</div>
              <div className="result-value primary-value">{formatCurrency(result.netGain)}</div>
            </div>

            <div className="result-grid">
              <div className="result-card">
                <div className="result-label">Capital Gain</div>
                <div className="result-value">{formatCurrency(result.gain)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Gain %</div>
                <div className="result-value">{result.gainPct.toFixed(2)}%</div>
              </div>
              <div className="result-card">
                <div className="result-label">Estimated Tax</div>
                <div className="result-value">{formatCurrency(result.tax)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Annualized Return</div>
                <div className="result-value">
                  {result.annualized === null ? '—' : `${result.annualized.toFixed(2)}%`}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CapitalGainsCalculator;
