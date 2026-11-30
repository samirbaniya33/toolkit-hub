import { useEffect, useState } from 'react';
import './CAGRCalculator.css';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const CAGRCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [initialValue, setInitialValue] = useState('');
  const [finalValue, setFinalValue] = useState('');
  const [timeYears, setTimeYears] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const initial = parseFormattedNumber(initialValue);
    const final = parseFormattedNumber(finalValue);
    const years = parseFormattedNumber(timeYears);

    if (initial > 0 && final > 0 && years > 0) {
      const cagr = Math.pow(final / initial, 1 / years) - 1;
      const totalReturn = (final - initial) / initial;
      setResult({
        initial,
        final,
        years,
        cagr,
        totalReturn
      });
    } else {
      setResult(null);
    }
  }, [initialValue, finalValue, timeYears]);

  const formatCurrency = (amount) => {
    return fmtCurrency(amount, { maximumFractionDigits: 0 });
  };

  return (
    <div className="cagr-calculator">
      <div className="calculator-header">
        <h2>Compound Annual Growth Rate (CAGR) Calculator</h2>
        <p className="calculator-description">
          Calculate compound annual growth rate for an investment
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Initial Value</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={initialValue}
                onChange={(e) => setInitialValue(formatIndianNumberInput(e.target.value))}
                placeholder="100000"
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Final Value</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={finalValue}
                onChange={(e) => setFinalValue(formatIndianNumberInput(e.target.value))}
                placeholder="175000"
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Time Period (Years)</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={timeYears}
                onChange={(e) => setTimeYears(formatIndianNumberInput(e.target.value))}
                placeholder="5"
                className="calculator-input"
                min="0"
                step="0.1"
              />
              <span className="input-suffix">Years</span>
            </div>
          </div>
        </div>

        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">CAGR</div>
              <div className="result-value primary-value">
                {(result.cagr * 100).toFixed(2)}%
              </div>
            </div>

            <div className="result-grid">
              <div className="result-card">
                <div className="result-label">Initial Value</div>
                <div className="result-value">{formatCurrency(result.initial)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Final Value</div>
                <div className="result-value">{formatCurrency(result.final)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Total Return</div>
                <div className="result-value">{(result.totalReturn * 100).toFixed(2)}%</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CAGRCalculator;
