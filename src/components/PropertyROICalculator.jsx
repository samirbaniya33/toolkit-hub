import { useEffect, useState } from 'react';
import './PropertyROICalculator.css';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const PropertyROICalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [purchasePrice, setPurchasePrice] = useState(formatIndianNumberInput('5000000'));
  const [downPayment, setDownPayment] = useState(formatIndianNumberInput('1000000'));
  const [annualRent, setAnnualRent] = useState(formatIndianNumberInput('300000'));
  const [annualExpenses, setAnnualExpenses] = useState(formatIndianNumberInput('60000'));
  const [annualAppreciation, setAnnualAppreciation] = useState('4');
  const [holdingYears, setHoldingYears] = useState('5');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const price = parseFormattedNumber(purchasePrice);
    const down = parseFormattedNumber(downPayment);
    const rent = parseFormattedNumber(annualRent);
    const exp = parseFormattedNumber(annualExpenses);
    const appr = parseFormattedNumber(annualAppreciation);
    const years = parseFormattedNumber(holdingYears);

    if ([price, down, rent, exp, appr, years].some((v) => isNaN(v)) || price <= 0 || years <= 0) {
      setResult(null);
      return;
    }

    const netIncome = rent - exp;
    const capRate = (netIncome / price) * 100;
    const futureValue = price * Math.pow(1 + appr / 100, years);
    const appreciationGain = futureValue - price;
    const cashInvested = down;
    const totalCashflow = netIncome * years + appreciationGain;
    const roi = cashInvested > 0 ? (totalCashflow / cashInvested) * 100 : 0;

    setResult({
      netIncome,
      capRate,
      futureValue,
      appreciationGain,
      totalCashflow,
      roi
    });
  }, [purchasePrice, downPayment, annualRent, annualExpenses, annualAppreciation, holdingYears]);

  const formatCurrency = (amount) =>
    fmtCurrency(amount, { maximumFractionDigits: 0 });

  return (
    <div className="property-roi-calculator">
      <div className="calculator-header">
        <h2>Property Return on Investment (ROI) Calculator</h2>
        <p className="calculator-description">
          Estimate ROI based on rental income and appreciation
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Purchase Price</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input className="calculator-input" type="text" value={purchasePrice} onChange={(e) => setPurchasePrice(formatIndianNumberInput(e.target.value))} />
            </div>
          </div>
          <div className="input-group">
            <label className="input-label">Down Payment</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input className="calculator-input" type="text" value={downPayment} onChange={(e) => setDownPayment(formatIndianNumberInput(e.target.value))} />
            </div>
          </div>
          <div className="input-group">
            <label className="input-label">Annual Rent</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input className="calculator-input" type="text" value={annualRent} onChange={(e) => setAnnualRent(formatIndianNumberInput(e.target.value))} />
            </div>
          </div>
          <div className="input-group">
            <label className="input-label">Annual Expenses</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input className="calculator-input" type="text" value={annualExpenses} onChange={(e) => setAnnualExpenses(formatIndianNumberInput(e.target.value))} />
            </div>
          </div>
          <div className="input-group">
            <label className="input-label">Annual Appreciation</label>
            <div className="input-wrapper">
              <input className="calculator-input" type="text" value={annualAppreciation} onChange={(e) => setAnnualAppreciation(formatIndianNumberInput(e.target.value))} />
              <span className="input-suffix">%</span>
            </div>
          </div>
          <div className="input-group">
            <label className="input-label">Holding Period</label>
            <div className="input-wrapper">
              <input className="calculator-input" type="text" value={holdingYears} onChange={(e) => setHoldingYears(formatIndianNumberInput(e.target.value))} />
              <span className="input-suffix">Years</span>
            </div>
          </div>
        </div>

        {result && (
          <div className="calculator-results">
            <div className="results-top-grid">
              <div className="result-card primary property-roi-hero-card">
                <div className="result-label">ROI</div>
                <div className="result-value primary-value">{result.roi.toFixed(1)}%</div>
              </div>
              <div className="result-grid compact-stats-grid">
                <div className="result-card">
                  <div className="result-label">Net Rental Income</div>
                  <div className="result-value">{formatCurrency(result.netIncome)}</div>
                </div>
                <div className="result-card">
                  <div className="result-label">Cap Rate</div>
                  <div className="result-value">{result.capRate.toFixed(2)}%</div>
                </div>
                <div className="result-card">
                  <div className="result-label">Future Value</div>
                  <div className="result-value">{formatCurrency(result.futureValue)}</div>
                </div>
                <div className="result-card">
                  <div className="result-label">Appreciation Gain</div>
                  <div className="result-value">{formatCurrency(result.appreciationGain)}</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PropertyROICalculator;
