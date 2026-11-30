import { useEffect, useState } from 'react';
import './NetWorthCalculator.css';
import FinanceMiniChart from './FinanceMiniChart';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const NetWorthCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [cash, setCash] = useState('');
  const [investments, setInvestments] = useState('');
  const [property, setProperty] = useState('');
  const [otherAssets, setOtherAssets] = useState('');
  const [loans, setLoans] = useState('');
  const [creditCard, setCreditCard] = useState('');
  const [otherLiabilities, setOtherLiabilities] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const assets = sumNumbers([cash, investments, property, otherAssets]);
    const liabilities = sumNumbers([loans, creditCard, otherLiabilities]);
    if (assets > 0 || liabilities > 0) {
      setResult({
        assets,
        liabilities,
        netWorth: assets - liabilities
      });
    } else {
      setResult(null);
    }
  }, [cash, investments, property, otherAssets, loans, creditCard, otherLiabilities]);

  const sumNumbers = (values) =>
    values.reduce((sum, val) => sum + (parseFormattedNumber(val) || 0), 0);

  const formatCurrency = (amount) => {
    return fmtCurrency(amount, { maximumFractionDigits: 0 });
  };

  return (
    <div className="net-worth-calculator">
      <div className="calculator-header">
        <h2>Net Worth Calculator</h2>
        <p className="calculator-description">
          Calculate your net worth by subtracting liabilities from assets
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="section-title">Assets</div>
          <div className="input-grid">
            <div className="input-group">
              <label className="input-label">Cash & Bank</label>
              <div className="input-wrapper">
                <span className="input-prefix">{currencySymbol}</span>
                <input
                  type="text"
                  value={cash}
                  onChange={(e) => setCash(formatIndianNumberInput(e.target.value))}
                  placeholder="200000"
                  className="calculator-input"
                  min="0"
                />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Investments</label>
              <div className="input-wrapper">
                <span className="input-prefix">{currencySymbol}</span>
                <input
                  type="text"
                  value={investments}
                  onChange={(e) => setInvestments(formatIndianNumberInput(e.target.value))}
                  placeholder="800000"
                  className="calculator-input"
                  min="0"
                />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Property</label>
              <div className="input-wrapper">
                <span className="input-prefix">{currencySymbol}</span>
                <input
                  type="text"
                  value={property}
                  onChange={(e) => setProperty(formatIndianNumberInput(e.target.value))}
                  placeholder="3000000"
                  className="calculator-input"
                  min="0"
                />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Other Assets</label>
              <div className="input-wrapper">
                <span className="input-prefix">{currencySymbol}</span>
                <input
                  type="text"
                  value={otherAssets}
                  onChange={(e) => setOtherAssets(formatIndianNumberInput(e.target.value))}
                  placeholder="100000"
                  className="calculator-input"
                  min="0"
                />
              </div>
            </div>
          </div>

          <div className="section-title">Liabilities</div>
          <div className="input-grid">
            <div className="input-group">
              <label className="input-label">Loans</label>
              <div className="input-wrapper">
                <span className="input-prefix">{currencySymbol}</span>
                <input
                  type="text"
                  value={loans}
                  onChange={(e) => setLoans(formatIndianNumberInput(e.target.value))}
                  placeholder="500000"
                  className="calculator-input"
                  min="0"
                />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Credit Card</label>
              <div className="input-wrapper">
                <span className="input-prefix">{currencySymbol}</span>
                <input
                  type="text"
                  value={creditCard}
                  onChange={(e) => setCreditCard(formatIndianNumberInput(e.target.value))}
                  placeholder="50000"
                  className="calculator-input"
                  min="0"
                />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Other Liabilities</label>
              <div className="input-wrapper">
                <span className="input-prefix">{currencySymbol}</span>
                <input
                  type="text"
                  value={otherLiabilities}
                  onChange={(e) => setOtherLiabilities(formatIndianNumberInput(e.target.value))}
                  placeholder="20000"
                  className="calculator-input"
                  min="0"
                />
              </div>
            </div>
          </div>
        </div>

        {result && (
          <div className="calculator-results">
            <div className={`result-card primary ${result.netWorth < 0 ? 'negative' : ''}`}>
              <div className="result-label">Net Worth</div>
              <div className="result-value primary-value">{formatCurrency(result.netWorth)}</div>
            </div>
            <div className="result-grid">
              <div className="result-card">
                <div className="result-label">Total Assets</div>
                <div className="result-value">{formatCurrency(result.assets)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Total Liabilities</div>
                <div className="result-value">{formatCurrency(result.liabilities)}</div>
              </div>
            </div>
            {/* <FinanceMiniChart
              title="Net Worth Snapshot"
              valueFormatter={formatCurrency}
              items={[
                { label: 'Assets', value: result.assets, color: 'linear-gradient(180deg, #16a085 0%, #117c68 100%)' },
                { label: 'Liabilities', value: result.liabilities, color: 'linear-gradient(180deg, #e67e22 0%, #d26912 100%)' },
                { label: 'Net Worth', value: Math.max(result.netWorth, 0), color: 'linear-gradient(180deg, #2f80ed 0%, #1f5bb3 100%)' },
              ]}
            /> */}
          </div>
        )}
      </div>
    </div>
  );
};

export default NetWorthCalculator;
