import { useEffect, useState } from 'react';
import './RentalYieldCalculator.css';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const RentalYieldCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [propertyPrice, setPropertyPrice] = useState('');
  const [monthlyRent, setMonthlyRent] = useState('');
  const [annualExpenses, setAnnualExpenses] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const price = parseFormattedNumber(propertyPrice);
    const rent = parseFormattedNumber(monthlyRent);
    const expenses = parseFormattedNumber(annualExpenses) || 0;

    if (price > 0 && rent >= 0) {
      const annualRent = rent * 12;
      const grossYield = (annualRent / price) * 100;
      const netIncome = annualRent - expenses;
      const netYield = (netIncome / price) * 100;

      setResult({
        price,
        annualRent,
        expenses,
        netIncome,
        grossYield,
        netYield
      });
    } else {
      setResult(null);
    }
  }, [propertyPrice, monthlyRent, annualExpenses]);

  const formatCurrency = (amount) => {
    return fmtCurrency(amount, { maximumFractionDigits: 0 });
  };

  return (
    <div className="rental-yield-calculator">
      <div className="calculator-header">
        <h2>Rental Yield Calculator</h2>
        <p className="calculator-description">
          Estimate gross and net rental yield for a property
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Property Price</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={propertyPrice}
                onChange={(e) => setPropertyPrice(formatIndianNumberInput(e.target.value))}
                placeholder="5000000"
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Monthly Rent</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={monthlyRent}
                onChange={(e) => setMonthlyRent(formatIndianNumberInput(e.target.value))}
                placeholder="25000"
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Annual Expenses</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={annualExpenses}
                onChange={(e) => setAnnualExpenses(formatIndianNumberInput(e.target.value))}
                placeholder="40000"
                className="calculator-input"
                min="0"
              />
            </div>
          </div>
        </div>

        {result && (
          <div className="calculator-results">
            <div className="results-top-grid">
              <div className="result-card primary rental-yield-hero-card">
                <div className="result-label">Net Rental Yield</div>
                <div className="result-value primary-value">{result.netYield.toFixed(2)}%</div>
              </div>
              <div className="result-grid compact-stats-grid">
                <div className="result-card">
                  <div className="result-label">Gross Yield</div>
                  <div className="result-value">{result.grossYield.toFixed(2)}%</div>
                </div>
                <div className="result-card">
                  <div className="result-label">Annual Rent</div>
                  <div className="result-value">{formatCurrency(result.annualRent)}</div>
                </div>
                <div className="result-card">
                  <div className="result-label">Annual Expenses</div>
                  <div className="result-value">{formatCurrency(result.expenses)}</div>
                </div>
                <div className="result-card">
                  <div className="result-label">Net Income</div>
                  <div className="result-value">{formatCurrency(result.netIncome)}</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RentalYieldCalculator;
