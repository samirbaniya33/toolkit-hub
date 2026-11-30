import { useEffect, useState } from 'react';
import './EducationCalculator.css';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';

const FuelConsumptionCalculator = () => {
  const [country, setCountry] = useState('india');
  const [fuelType, setFuelType] = useState('petrol');
  const [distance, setDistance] = useState('500');
  const [distanceUnit, setDistanceUnit] = useState('km');
  const [efficiencyUnit, setEfficiencyUnit] = useState('kml');
  const [mileage, setMileage] = useState('15');
  const [priceUnit, setPriceUnit] = useState('per_liter');
  const [volumeUnit, setVolumeUnit] = useState('liters');
  const [currency, setCurrency] = useState('INR');
  const [fuelPrice, setFuelPrice] = useState('100');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const dist = parseFormattedNumber(distance);
    const mil = parseFormattedNumber(mileage);
    const price = parseFormattedNumber(fuelPrice);

    if ([dist, mil, price].some((v) => isNaN(v)) || dist < 0 || mil <= 0 || price < 0) {
      setResult(null);
      return;
    }

    const distanceKm = distanceUnit === 'km' ? dist : dist * 1.60934;
    const effectiveKml = efficiencyUnit === 'kml' ? mil : 100 / mil;
    if (effectiveKml <= 0 || !isFinite(effectiveKml)) {
      setResult(null);
      return;
    }

    const fuelNeeded = distanceKm / effectiveKml;
    const pricePerLiter = priceUnit === 'per_liter' ? price : price / 3.78541;
    const totalCost = fuelNeeded * pricePerLiter;

    setResult({ fuelNeeded, totalCost });
  }, [distance, mileage, fuelPrice, efficiencyUnit, distanceUnit, priceUnit, volumeUnit]);

  const fuelPriceByCountry = {
    india: { petrol: 100, diesel: 90, cng: 70 },
    usa: { petrol: 80, diesel: 85, cng: 60 },
    eu: { petrol: 160, diesel: 150, cng: 110 },
    uk: { petrol: 170, diesel: 165, cng: 120 },
    australia: { petrol: 130, diesel: 120, cng: 95 },
  };

  const handleCountryChange = (value) => {
    setCountry(value);
    const map = fuelPriceByCountry[value];
    if (map && map[fuelType]) {
      setFuelPrice(formatIndianNumberInput(map[fuelType].toString()));
    }
  };

  const handleFuelTypeChange = (value) => {
    setFuelType(value);
    const map = fuelPriceByCountry[country];
    if (map && map[value]) {
      setFuelPrice(formatIndianNumberInput(map[value].toString()));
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
        <h2>Fuel Consumption Calculator</h2>
        <p className="calculator-description">Estimate fuel needed and travel cost</p>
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
              <label className="input-label">Fuel Type</label>
              <div className="input-wrapper">
                <select className="calculator-input" value={fuelType} onChange={(e) => handleFuelTypeChange(e.target.value)}>
                  <option value="petrol">Petrol</option>
                  <option value="diesel">Diesel</option>
                  <option value="cng">CNG</option>
                </select>
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Distance ({distanceUnit === 'km' ? 'km' : 'miles'})</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="text" value={distance} onChange={(e) => setDistance(formatIndianNumberInput(e.target.value))} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Distance Unit</label>
              <div className="input-wrapper">
                <select className="calculator-input" value={distanceUnit} onChange={(e) => setDistanceUnit(e.target.value)}>
                  <option value="km">km</option>
                  <option value="miles">miles</option>
                </select>
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Efficiency ({efficiencyUnit === 'kml' ? 'km/l' : 'l/100km'})</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="text" value={mileage} onChange={(e) => setMileage(formatIndianNumberInput(e.target.value))} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Efficiency Unit</label>
              <div className="input-wrapper">
                <select className="calculator-input" value={efficiencyUnit} onChange={(e) => setEfficiencyUnit(e.target.value)}>
                  <option value="kml">km/l</option>
                  <option value="l100">l/100km</option>
                </select>
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Fuel Price ({priceUnit === 'per_liter' ? 'per liter' : 'per gallon'})</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="text" value={fuelPrice} onChange={(e) => setFuelPrice(formatIndianNumberInput(e.target.value))} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Price Unit</label>
              <div className="input-wrapper">
                <select className="calculator-input" value={priceUnit} onChange={(e) => setPriceUnit(e.target.value)}>
                  <option value="per_liter">per liter</option>
                  <option value="per_gallon">per gallon</option>
                </select>
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Fuel Volume Unit</label>
              <div className="input-wrapper">
                <select className="calculator-input" value={volumeUnit} onChange={(e) => setVolumeUnit(e.target.value)}>
                  <option value="liters">Liters</option>
                  <option value="gallons">Gallons</option>
                </select>
              </div>
            </div>
          </div>
        </div>
        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Fuel Needed</div>
              <div className="result-value primary-value">
                {volumeUnit === 'liters'
                  ? `${result.fuelNeeded.toFixed(2)} L`
                  : `${(result.fuelNeeded / 3.78541).toFixed(2)} gal`}
              </div>
            </div>
            <div className="result-card">
              <div className="result-label">Estimated Cost</div>
              <div className="result-value">{formatCurrency(result.totalCost)}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FuelConsumptionCalculator;
