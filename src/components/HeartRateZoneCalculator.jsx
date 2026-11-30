import { useEffect, useState } from 'react';
import './HeartRateZoneCalculator.css';

const HeartRateZoneCalculator = () => {
  const [method, setMethod] = useState('max');
  const [age, setAge] = useState('30');
  const [restingHr, setRestingHr] = useState('65');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const a = parseFloat(age);
    const rest = parseFloat(restingHr);
    if (isNaN(a) || a <= 0 || (method === 'karvonen' && (isNaN(rest) || rest <= 0))) {
      setResult(null);
      return;
    }

    const maxHr = 220 - a;
    const reserve = maxHr - rest;
    const zones = [
      { label: 'Zone 1 (50-60%)', low: 0.5, high: 0.6 },
      { label: 'Zone 2 (60-70%)', low: 0.6, high: 0.7 },
      { label: 'Zone 3 (70-80%)', low: 0.7, high: 0.8 },
      { label: 'Zone 4 (80-90%)', low: 0.8, high: 0.9 },
      { label: 'Zone 5 (90-100%)', low: 0.9, high: 1.0 }
    ].map((zone) => {
      if (method === 'karvonen') {
        return {
          ...zone,
          from: Math.round(reserve * zone.low + rest),
          to: Math.round(reserve * zone.high + rest)
        };
      }
      return {
        ...zone,
        from: Math.round(maxHr * zone.low),
        to: Math.round(maxHr * zone.high)
      };
    });

    setResult({ maxHr, zones });
  }, [method, age, restingHr]);

  return (
    <div className="hr-zone-calculator">
      <div className="calculator-header">
        <h2>Heart Rate Zone Calculator</h2>
        <p className="calculator-description">
          Calculate training zones by max HR or Karvonen method
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Method</label>
            <div className="input-wrapper">
              <select
                className="calculator-input"
                value={method}
                onChange={(e) => setMethod(e.target.value)}
              >
                <option value="max">Max HR (220 - age)</option>
                <option value="karvonen">Karvonen (HRR)</option>
              </select>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Age</label>
            <div className="input-wrapper">
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="calculator-input"
                min="0"
              />
              <span className="input-suffix">Years</span>
            </div>
          </div>

          {method === 'karvonen' && (
            <div className="input-group">
              <label className="input-label">Resting Heart Rate</label>
              <div className="input-wrapper">
                <input
                  type="number"
                  value={restingHr}
                  onChange={(e) => setRestingHr(e.target.value)}
                  className="calculator-input"
                  min="0"
                />
                <span className="input-suffix">bpm</span>
              </div>
            </div>
          )}
        </div>

        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Estimated Max HR</div>
              <div className="result-value primary-value">{result.maxHr} bpm</div>
            </div>
            <div className="zone-grid">
              {result.zones.map((zone) => (
                <div key={zone.label} className="zone-card">
                  <div className="zone-title">{zone.label}</div>
                  <div className="zone-range">
                    {zone.from} - {zone.to} bpm
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HeartRateZoneCalculator;
