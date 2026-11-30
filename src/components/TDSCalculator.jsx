import { useEffect, useState } from 'react';
import './TDSCalculator.css';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const sections = [
  { value: '194A', label: '194A - Interest (Bank/FD)' },
  { value: '194C', label: '194C - Contractor Payments' },
  { value: '194H', label: '194H - Commission/Brokerage' },
  { value: '194I', label: '194I - Rent' },
  { value: '194J', label: '194J - Professional Fees' },
  { value: 'custom', label: 'Custom Rate' }
];

const defaultRates = {
  '194A': 10,
  '194C': 1,
  '194H': 5,
  '194I': 10,
  '194J': 10,
  custom: 10
};

const TDSCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [section, setSection] = useState('194A');
  const [amount, setAmount] = useState(formatIndianNumberInput('100000'));
  const [rate, setRate] = useState(defaultRates['194A']);
  const [result, setResult] = useState(null);

  useEffect(() => {
    setRate(defaultRates[section] ?? 10);
  }, [section]);

  useEffect(() => {
    const amt = parseFormattedNumber(amount);
    const r = parseFormattedNumber(rate);
    if (isNaN(amt) || isNaN(r) || amt < 0) {
      setResult(null);
      return;
    }
    const tds = (amt * r) / 100;
    const net = amt - tds;
    setResult({ tds, net, rate: r });
  }, [amount, rate]);

  const formatCurrency = (value) =>
    fmtCurrency(value, { maximumFractionDigits: 0 });

  return (
    <div className="tds-calculator">
      <div className="calculator-header">
        <h2>Tax Deducted at Source (TDS) Calculator</h2>
        <p className="calculator-description">
          Estimate TDS amount for common sections (India defaults)
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Section</label>
            <div className="input-wrapper">
              <select
                className="calculator-input"
                value={section}
                onChange={(e) => setSection(e.target.value)}
              >
                {sections.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Amount</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={amount}
                onChange={(e) => setAmount(formatIndianNumberInput(e.target.value))}
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">TDS Rate</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={rate}
                onChange={(e) => setRate(formatIndianNumberInput(e.target.value))}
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
            <div className="result-card primary">
              <div className="result-label">TDS Amount</div>
              <div className="result-value primary-value">
                {formatCurrency(result.tds)}
              </div>
            </div>
            <div className="result-grid">
              <div className="result-card">
                <div className="result-label">Net Amount</div>
                <div className="result-value">{formatCurrency(result.net)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Applied Rate</div>
                <div className="result-value">{result.rate.toFixed(2)}%</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TDSCalculator;
