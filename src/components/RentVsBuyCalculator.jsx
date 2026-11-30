import { useEffect, useState } from 'react';
import './RentVsBuyCalculator.css';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const RentVsBuyCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [homePrice, setHomePrice] = useState(formatIndianNumberInput('6000000'));
  const [downPayment, setDownPayment] = useState(formatIndianNumberInput('1200000'));
  const [interestRate, setInterestRate] = useState('8.5');
  const [loanYears, setLoanYears] = useState('20');
  const [monthlyRent, setMonthlyRent] = useState(formatIndianNumberInput('20000'));
  const [rentGrowth, setRentGrowth] = useState('5');
  const [homeAppreciation, setHomeAppreciation] = useState('4');
  const [holdingYears, setHoldingYears] = useState('7');
  const [annualCosts, setAnnualCosts] = useState(formatIndianNumberInput('60000'));
  const [result, setResult] = useState(null);

  useEffect(() => {
    const price = parseFormattedNumber(homePrice);
    const down = parseFormattedNumber(downPayment);
    const rate = parseFormattedNumber(interestRate);
    const years = parseFormattedNumber(loanYears);
    const rent = parseFormattedNumber(monthlyRent);
    const rentInc = parseFormattedNumber(rentGrowth);
    const appr = parseFormattedNumber(homeAppreciation);
    const hold = parseFormattedNumber(holdingYears);
    const costs = parseFormattedNumber(annualCosts);

    if ([price, down, rate, years, rent, rentInc, appr, hold, costs].some((v) => isNaN(v)) || price <= 0 || hold <= 0) {
      setResult(null);
      return;
    }

    const loanAmount = Math.max(0, price - down);
    const n = Math.round(years * 12);
    const monthlyRate = rate / 100 / 12;
    const emi =
      monthlyRate === 0
        ? loanAmount / n
        : (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, n)) /
          (Math.pow(1 + monthlyRate, n) - 1);

    let totalRent = 0;
    let rentPayment = rent;
    for (let y = 1; y <= hold; y += 1) {
      totalRent += rentPayment * 12;
      rentPayment *= 1 + rentInc / 100;
    }

    const totalEmiPaid = emi * Math.min(n, hold * 12);
    const totalOwnershipCosts = costs * hold;
    const futureHomeValue = price * Math.pow(1 + appr / 100, hold);
    const equity = down + (futureHomeValue - price);
    const buyNet = totalEmiPaid + totalOwnershipCosts - equity;

    setResult({
      totalRent,
      totalEmiPaid,
      totalOwnershipCosts,
      futureHomeValue,
      buyNet
    });
  }, [homePrice, downPayment, interestRate, loanYears, monthlyRent, rentGrowth, homeAppreciation, holdingYears, annualCosts]);

  const formatCurrency = (amount) =>
    fmtCurrency(amount, { maximumFractionDigits: 0 });

  return (
    <div className="rent-buy-calculator">
      <div className="calculator-header">
        <h2>Rent vs Buy Calculator</h2>
        <p className="calculator-description">
          Compare the cost of renting versus buying over time
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Home Price</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input className="calculator-input" type="text" value={homePrice} onChange={(e) => setHomePrice(formatIndianNumberInput(e.target.value))} />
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
            <label className="input-label">Loan Interest Rate</label>
            <div className="input-wrapper">
              <input className="calculator-input" type="text" value={interestRate} onChange={(e) => setInterestRate(formatIndianNumberInput(e.target.value))} />
              <span className="input-suffix">%</span>
            </div>
          </div>
          <div className="input-group">
            <label className="input-label">Loan Tenure</label>
            <div className="input-wrapper">
              <input className="calculator-input" type="text" value={loanYears} onChange={(e) => setLoanYears(formatIndianNumberInput(e.target.value))} />
              <span className="input-suffix">Years</span>
            </div>
          </div>
          <div className="input-group">
            <label className="input-label">Monthly Rent</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input className="calculator-input" type="text" value={monthlyRent} onChange={(e) => setMonthlyRent(formatIndianNumberInput(e.target.value))} />
            </div>
          </div>
          <div className="input-group">
            <label className="input-label">Rent Growth</label>
            <div className="input-wrapper">
              <input className="calculator-input" type="text" value={rentGrowth} onChange={(e) => setRentGrowth(formatIndianNumberInput(e.target.value))} />
              <span className="input-suffix">%</span>
            </div>
          </div>
          <div className="input-group">
            <label className="input-label">Home Appreciation</label>
            <div className="input-wrapper">
              <input className="calculator-input" type="text" value={homeAppreciation} onChange={(e) => setHomeAppreciation(formatIndianNumberInput(e.target.value))} />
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
          <div className="input-group">
            <label className="input-label">Annual Ownership Costs</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input className="calculator-input" type="text" value={annualCosts} onChange={(e) => setAnnualCosts(formatIndianNumberInput(e.target.value))} />
            </div>
          </div>
        </div>

        {result && (
          <div className="calculator-results">
            <div className="results-top-grid">
              <div className="result-card primary rent-buy-hero-card">
                <div className="result-label">Total Rent Cost</div>
                <div className="result-value primary-value">{formatCurrency(result.totalRent)}</div>
              </div>
              <div className="result-grid compact-stats-grid">
                <div className="result-card">
                  <div className="result-label">Total EMI Paid</div>
                  <div className="result-value">{formatCurrency(result.totalEmiPaid)}</div>
                </div>
                <div className="result-card">
                  <div className="result-label">Ownership Costs</div>
                  <div className="result-value">{formatCurrency(result.totalOwnershipCosts)}</div>
                </div>
                <div className="result-card">
                  <div className="result-label">Future Home Value</div>
                  <div className="result-value">{formatCurrency(result.futureHomeValue)}</div>
                </div>
                <div className="result-card">
                  <div className="result-label">Buy Net Cost</div>
                  <div className="result-value">{formatCurrency(result.buyNet)}</div>
                </div>
              </div>
            </div>
            <div className="edu-note">
              Lower net cost indicates the cheaper option over the holding period.
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RentVsBuyCalculator;
