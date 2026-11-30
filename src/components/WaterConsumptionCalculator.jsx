import { useEffect, useState } from 'react';
import './EducationCalculator.css';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';

const WaterConsumptionCalculator = () => {
  const [perPersonLiters, setPerPersonLiters] = useState('135');
  const [volumeUnit, setVolumeUnit] = useState('liters');
  const [currency, setCurrency] = useState('INR');
  const [costPerLiter, setCostPerLiter] = useState('0');
  const [householdSize, setHouseholdSize] = useState('4');
  const [daysInMonth, setDaysInMonth] = useState('30');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const perPerson = parseFormattedNumber(perPersonLiters);
    const people = parseFormattedNumber(householdSize);
    const days = parseFormattedNumber(daysInMonth);
    const cost = parseFormattedNumber(costPerLiter);

    if ([perPerson, people, days, cost].some((v) => isNaN(v)) || perPerson < 0 || people <= 0 || days <= 0 || cost < 0) {
      setResult(null);
      return;
    }

    const perPersonLitersValue = volumeUnit === 'liters' ? perPerson : perPerson * 3.78541;
    const dailyTotal = perPersonLitersValue * people;
    const monthlyTotal = dailyTotal * days;
    const yearlyTotal = dailyTotal * 365;
    const monthlyCost = monthlyTotal * cost;

    setResult({ dailyTotal, monthlyTotal, yearlyTotal, monthlyCost });
  }, [perPersonLiters, householdSize, daysInMonth, volumeUnit, costPerLiter]);

  const formatCurrency = (amount) =>
    new Intl.NumberFormat(currency === 'USD' ? 'en-US' : 'en-IN', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(amount);

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Water Consumption Calculator</h2>
        <p className="calculator-description">Estimate household water usage</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="edu-row">
            <div className="input-group">
              <label className="input-label">Per Person per Day ({volumeUnit === 'liters' ? 'liters' : 'gallons'})</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="text" value={perPersonLiters} onChange={(e) => setPerPersonLiters(formatIndianNumberInput(e.target.value))} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Volume Unit</label>
              <div className="input-wrapper">
                <select className="calculator-input" value={volumeUnit} onChange={(e) => setVolumeUnit(e.target.value)}>
                  <option value="liters">Liters</option>
                  <option value="gallons">Gallons</option>
                </select>
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Currency</label>
              <div className="input-wrapper">
                <select className="calculator-input" value={currency} onChange={(e) => setCurrency(e.target.value)}>
                  <option value="INR">INR (₹)</option>
                  <option value="USD">USD ($)</option>
                </select>
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Cost per Liter</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="text" value={costPerLiter} onChange={(e) => setCostPerLiter(formatIndianNumberInput(e.target.value))} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Household Size</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="text" value={householdSize} onChange={(e) => setHouseholdSize(formatIndianNumberInput(e.target.value))} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Days in Month</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="text" value={daysInMonth} onChange={(e) => setDaysInMonth(formatIndianNumberInput(e.target.value))} />
              </div>
            </div>
          </div>
        </div>
        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Daily Water Use</div>
              <div className="result-value primary-value">{result.dailyTotal.toFixed(0)} L</div>
            </div>
            <div className="result-card">
              <div className="result-label">Monthly Water Use</div>
              <div className="result-value">{result.monthlyTotal.toFixed(0)} L</div>
            </div>
            <div className="result-card">
              <div className="result-label">Estimated Monthly Cost</div>
              <div className="result-value">{formatCurrency(result.monthlyCost)}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Annual Water Use</div>
              <div className="result-value">{result.yearlyTotal.toFixed(0)} L</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default WaterConsumptionCalculator;
