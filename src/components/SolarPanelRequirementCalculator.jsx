import { useEffect, useState } from 'react';
import './EducationCalculator.css';

const SolarPanelRequirementCalculator = () => {
  const [dailyUsage, setDailyUsage] = useState('10');
  const [usageUnit, setUsageUnit] = useState('daily');
  const [daysInMonth, setDaysInMonth] = useState('30');
  const [sunHours, setSunHours] = useState('4.5');
  const [systemLoss, setSystemLoss] = useState('20');
  const [panelWattage, setPanelWattage] = useState('540');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const usage = parseFloat(dailyUsage);
    const hours = parseFloat(sunHours);
    const loss = parseFloat(systemLoss);
    const watt = parseFloat(panelWattage);
    const days = parseFloat(daysInMonth);

    if ([usage, hours, loss, watt, days].some((v) => isNaN(v)) || usage <= 0 || hours <= 0 || loss < 0 || loss >= 100 || watt <= 0 || days <= 0) {
      setResult(null);
      return;
    }

    const dailyUsageKwh = usageUnit === 'daily' ? usage : usage / days;
    const effectiveFactor = 1 - loss / 100;
    const systemSizeKw = dailyUsageKwh / (hours * effectiveFactor);
    const panels = Math.ceil((systemSizeKw * 1000) / watt);
    const annualGeneration = dailyUsageKwh * 365;

    setResult({ systemSizeKw, panels, annualGeneration });
  }, [dailyUsage, sunHours, systemLoss, panelWattage, usageUnit, daysInMonth]);

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Solar Panel Requirement Calculator</h2>
        <p className="calculator-description">Estimate system size and panel count</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="edu-row">
            <div className="input-group">
              <label className="input-label">Usage ({usageUnit === 'daily' ? 'kWh/day' : 'kWh/month'})</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={dailyUsage} onChange={(e) => setDailyUsage(e.target.value)} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Usage Unit</label>
              <div className="input-wrapper">
                <select className="calculator-input" value={usageUnit} onChange={(e) => setUsageUnit(e.target.value)}>
                  <option value="daily">kWh per day</option>
                  <option value="monthly">kWh per month</option>
                </select>
              </div>
            </div>
            {usageUnit === 'monthly' && (
              <div className="input-group">
                <label className="input-label">Days in Month</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={daysInMonth} onChange={(e) => setDaysInMonth(e.target.value)} />
                </div>
              </div>
            )}
            <div className="input-group">
              <label className="input-label">Peak Sun Hours</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={sunHours} onChange={(e) => setSunHours(e.target.value)} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">System Losses</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={systemLoss} onChange={(e) => setSystemLoss(e.target.value)} />
                <span className="input-suffix">%</span>
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Panel Wattage</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={panelWattage} onChange={(e) => setPanelWattage(e.target.value)} />
                <span className="input-suffix">W</span>
              </div>
            </div>
          </div>
        </div>
        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Required System Size</div>
              <div className="result-value primary-value">{result.systemSizeKw.toFixed(2)} kW</div>
            </div>
            <div className="result-card">
              <div className="result-label">Estimated Panels</div>
              <div className="result-value">{result.panels}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Annual Energy Need</div>
              <div className="result-value">{result.annualGeneration.toFixed(0)} kWh</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SolarPanelRequirementCalculator;
