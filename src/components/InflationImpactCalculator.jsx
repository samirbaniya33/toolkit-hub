import { useEffect, useState } from 'react';
import './InflationImpactCalculator.css';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const InflationImpactCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [currentAmount, setCurrentAmount] = useState(formatIndianNumberInput('500000'));
  const [inflationRate, setInflationRate] = useState('6');
  const [years, setYears] = useState('10');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const amount = parseFormattedNumber(currentAmount);
    const rate = parseFormattedNumber(inflationRate);
    const yrs = parseFormattedNumber(years);

    if (!isNaN(amount) && !isNaN(rate) && !isNaN(yrs) && amount >= 0 && yrs > 0) {
      const futureCost = amount * Math.pow(1 + rate / 100, yrs);
      const purchasingPowerLoss = futureCost - amount;
      const lossPct = amount > 0 ? (purchasingPowerLoss / amount) * 100 : 0;

      setResult({
        amount,
        rate,
        years: yrs,
        futureCost,
        purchasingPowerLoss,
        lossPct
      });
    } else {
      setResult(null);
    }
  }, [currentAmount, inflationRate, years]);

  const formatCurrency = (amount) => {
    return fmtCurrency(amount, { maximumFractionDigits: 0 });
  };

  return (
    <div className="inflation-impact-calculator">
      <div className="calculator-header">
        <h2>Inflation Impact Calculator</h2>
        <p className="calculator-description">
          See how inflation affects the future value of money
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Current Amount</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={currentAmount}
                onChange={(e) => setCurrentAmount(formatIndianNumberInput(e.target.value))}
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Inflation Rate</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={inflationRate}
                onChange={(e) => setInflationRate(formatIndianNumberInput(e.target.value))}
                className="calculator-input"
                min="0"
                step="0.1"
              />
              <span className="input-suffix">%</span>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Years</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={years}
                onChange={(e) => setYears(formatIndianNumberInput(e.target.value))}
                className="calculator-input"
                min="0"
              />
              <span className="input-suffix">Years</span>
            </div>
          </div>
        </div>

        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Future Cost</div>
              <div className="result-value primary-value">
                {formatCurrency(result.futureCost)}
              </div>
            </div>
            <div className="result-grid">
              <div className="result-card">
                <div className="result-label">Purchasing Power Loss</div>
                <div className="result-value">
                  {formatCurrency(result.purchasingPowerLoss)}
                </div>
              </div>
              <div className="result-card">
                <div className="result-label">Loss %</div>
                <div className="result-value">{result.lossPct.toFixed(2)}%</div>
              </div>
              <div className="result-card">
                <div className="result-label">Inflation Rate</div>
                <div className="result-value">{result.rate.toFixed(2)}%</div>
              </div>
              <div className="result-card">
                <div className="result-label">Years</div>
                <div className="result-value">{result.years.toFixed(1)}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default InflationImpactCalculator;
