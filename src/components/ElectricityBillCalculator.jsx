import { useEffect, useState } from 'react';
import './EducationCalculator.css';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';

const ElectricityBillCalculator = () => {
  const [units, setUnits] = useState('250');
  const [unitPeriod, setUnitPeriod] = useState('month');
  const [daysInMonth, setDaysInMonth] = useState('30');
  const [currency, setCurrency] = useState('INR');
  const [ratePerUnit, setRatePerUnit] = useState('7');
  const [fixedCharge, setFixedCharge] = useState('100');
  const [taxPercent, setTaxPercent] = useState('5');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const u = parseFormattedNumber(units);
    const rate = parseFormattedNumber(ratePerUnit);
    const fixed = parseFormattedNumber(fixedCharge);
    const tax = parseFormattedNumber(taxPercent);
    const days = parseFormattedNumber(daysInMonth);

    if ([u, rate, fixed, tax, days].some((v) => isNaN(v)) || u < 0 || rate < 0 || fixed < 0 || tax < 0 || days <= 0) {
      setResult(null);
      return;
    }

    const monthlyUnits = unitPeriod === 'day' ? u * days : u;
    const energyCharge = monthlyUnits * rate;
    const subtotal = energyCharge + fixed;
    const taxAmount = (subtotal * tax) / 100;
    const total = subtotal + taxAmount;

    setResult({ energyCharge, subtotal, taxAmount, total, monthlyUnits });
  }, [units, ratePerUnit, fixedCharge, taxPercent, unitPeriod, daysInMonth]);

  const formatCurrency = (amount) =>
    new Intl.NumberFormat(currency === 'USD' ? 'en-US' : 'en-IN', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(amount);

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Electricity Bill Calculator</h2>
        <p className="calculator-description">Estimate your bill from usage and tariffs</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="edu-row">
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
              <label className="input-label">Units Consumed ({unitPeriod === 'day' ? 'kWh/day' : 'kWh/month'})</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="text" value={units} onChange={(e) => setUnits(formatIndianNumberInput(e.target.value))} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Unit Period</label>
              <div className="input-wrapper">
                <select className="calculator-input" value={unitPeriod} onChange={(e) => setUnitPeriod(e.target.value)}>
                  <option value="month">kWh per month</option>
                  <option value="day">kWh per day</option>
                </select>
              </div>
            </div>
            {unitPeriod === 'day' && (
              <div className="input-group">
                <label className="input-label">Days in Month</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="text" value={daysInMonth} onChange={(e) => setDaysInMonth(formatIndianNumberInput(e.target.value))} />
                </div>
              </div>
            )}
            <div className="input-group">
              <label className="input-label">Rate per Unit</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="text" value={ratePerUnit} onChange={(e) => setRatePerUnit(formatIndianNumberInput(e.target.value))} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Fixed Charge</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="text" value={fixedCharge} onChange={(e) => setFixedCharge(formatIndianNumberInput(e.target.value))} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Taxes / Surcharge</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="text" value={taxPercent} onChange={(e) => setTaxPercent(formatIndianNumberInput(e.target.value))} />
                <span className="input-suffix">%</span>
              </div>
            </div>
          </div>
        </div>
        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Estimated Bill</div>
              <div className="result-value primary-value">{formatCurrency(result.total)}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Monthly Units</div>
              <div className="result-value">{result.monthlyUnits.toFixed(0)} kWh</div>
            </div>
            <div className="result-card">
              <div className="result-label">Energy Charges</div>
              <div className="result-value">{formatCurrency(result.energyCharge)}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Fixed Charges</div>
              <div className="result-value">{formatCurrency(parseFormattedNumber(fixedCharge) || 0)}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Taxes / Surcharge</div>
              <div className="result-value">{formatCurrency(result.taxAmount)}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ElectricityBillCalculator;
