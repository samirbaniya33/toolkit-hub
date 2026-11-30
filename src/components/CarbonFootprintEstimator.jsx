import { useEffect, useState } from 'react';
import './EducationCalculator.css';

const CarbonFootprintEstimator = () => {
  const [electricityKwh, setElectricityKwh] = useState('250');
  const [country, setCountry] = useState('india');
  const [electricityFactor, setElectricityFactor] = useState('0.82');
  const [fuelType, setFuelType] = useState('petrol');
  const [fuelFactor, setFuelFactor] = useState('2.31');
  const [fuelLiters, setFuelLiters] = useState('40');
  const [lpgKg, setLpgKg] = useState('12');
  const [currency, setCurrency] = useState('INR');
  const [offsetCost, setOffsetCost] = useState('10');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const kwh = parseFloat(electricityKwh);
    const elecFactor = parseFloat(electricityFactor);
    const liters = parseFloat(fuelLiters);
    const lpg = parseFloat(lpgKg);

    const offset = parseFloat(offsetCost);

    if ([kwh, elecFactor, liters, lpg, offset].some((v) => isNaN(v)) || kwh < 0 || elecFactor < 0 || liters < 0 || lpg < 0 || offset < 0) {
      setResult(null);
      return;
    }

    const electricityEmissions = kwh * elecFactor;
    const fuelEmissions = liters * parseFloat(fuelFactor || 0);
    const lpgEmissions = lpg * 2.98;
    const monthlyTotal = electricityEmissions + fuelEmissions + lpgEmissions;
    const annualTotal = monthlyTotal * 12;
    const monthlyOffsetCost = monthlyTotal * offset;
    const annualOffsetCost = annualTotal * offset;

    setResult({
      electricityEmissions,
      fuelEmissions,
      lpgEmissions,
      monthlyTotal,
      annualTotal,
      monthlyOffsetCost,
      annualOffsetCost,
    });
  }, [electricityKwh, electricityFactor, fuelFactor, fuelLiters, lpgKg, offsetCost]);

  const countryFactors = {
    india: 0.82,
    usa: 0.39,
    eu: 0.25,
    uk: 0.18,
    australia: 0.69,
  };

  const fuelFactorsByCountry = {
    india: { petrol: 2.31, diesel: 2.68, cng: 2.75 },
    usa: { petrol: 2.31, diesel: 2.68, cng: 2.75 },
    eu: { petrol: 2.31, diesel: 2.68, cng: 2.75 },
    uk: { petrol: 2.31, diesel: 2.68, cng: 2.75 },
    australia: { petrol: 2.31, diesel: 2.68, cng: 2.75 },
  };

  const handleCountryChange = (value) => {
    setCountry(value);
    const factor = countryFactors[value];
    if (factor !== undefined) {
      setElectricityFactor(factor.toString());
    }
    const fuelSet = fuelFactorsByCountry[value];
    if (fuelSet && fuelSet[fuelType]) {
      setFuelFactor(fuelSet[fuelType].toString());
    }
  };

  const handleFuelTypeChange = (value) => {
    setFuelType(value);
    const fuelSet = fuelFactorsByCountry[country];
    if (fuelSet && fuelSet[value]) {
      setFuelFactor(fuelSet[value].toString());
    }
  };

  const formatCurrency = (amount) =>
    new Intl.NumberFormat(currency === 'USD' ? 'en-US' : 'en-IN', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(amount);

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Carbon Footprint Estimator</h2>
        <p className="calculator-description">Estimate monthly and annual CO₂ emissions</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="edu-row">
            <div className="input-group">
              <label className="input-label">Country</label>
              <div className="input-wrapper">
                <select className="calculator-input" value={country} onChange={(e) => handleCountryChange(e.target.value)}>
                  <option value="india">India</option>
                  <option value="usa">United States</option>
                  <option value="eu">EU Average</option>
                  <option value="uk">United Kingdom</option>
                  <option value="australia">Australia</option>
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
              <label className="input-label">Electricity Usage (kWh / month)</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={electricityKwh} onChange={(e) => setElectricityKwh(e.target.value)} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Grid Emission Factor</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={electricityFactor} onChange={(e) => setElectricityFactor(e.target.value)} />
                <span className="input-suffix">kg/kWh</span>
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Vehicle Fuel Type</label>
              <div className="input-wrapper">
                <select className="calculator-input" value={fuelType} onChange={(e) => handleFuelTypeChange(e.target.value)}>
                  <option value="petrol">Petrol</option>
                  <option value="diesel">Diesel</option>
                  <option value="cng">CNG</option>
                </select>
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Fuel Usage (liters / month)</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={fuelLiters} onChange={(e) => setFuelLiters(e.target.value)} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Fuel Emission Factor</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={fuelFactor} onChange={(e) => setFuelFactor(e.target.value)} />
                <span className="input-suffix">kg/L</span>
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">LPG Usage (kg / month)</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={lpgKg} onChange={(e) => setLpgKg(e.target.value)} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Offset Cost per kg CO₂</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={offsetCost} onChange={(e) => setOffsetCost(e.target.value)} />
              </div>
            </div>
          </div>
        </div>
        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Monthly CO₂ Emissions</div>
              <div className="result-value primary-value">{result.monthlyTotal.toFixed(1)} kg</div>
            </div>
            <div className="result-card">
              <div className="result-label">Monthly Offset Cost</div>
              <div className="result-value">{formatCurrency(result.monthlyOffsetCost)}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Annual CO₂ Emissions</div>
              <div className="result-value">{result.annualTotal.toFixed(1)} kg</div>
            </div>
            <div className="result-card">
              <div className="result-label">Annual Offset Cost</div>
              <div className="result-value">{formatCurrency(result.annualOffsetCost)}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Electricity Emissions</div>
              <div className="result-value">{result.electricityEmissions.toFixed(1)} kg</div>
            </div>
            <div className="result-card">
              <div className="result-label">Vehicle Fuel Emissions</div>
              <div className="result-value">{result.fuelEmissions.toFixed(1)} kg</div>
            </div>
            <div className="result-card">
              <div className="result-label">LPG Emissions</div>
              <div className="result-value">{result.lpgEmissions.toFixed(1)} kg</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CarbonFootprintEstimator;
