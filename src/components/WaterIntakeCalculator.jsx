import { useEffect, useState } from 'react';
import './WaterIntakeCalculator.css';

const WaterIntakeCalculator = () => {
  const [unit, setUnit] = useState('metric');
  const [weightKg, setWeightKg] = useState('70');
  const [weightLb, setWeightLb] = useState('154');
  const [active, setActive] = useState(true);
  const [result, setResult] = useState(null);

  useEffect(() => {
    let weight = 0;
    if (unit === 'metric') {
      const w = parseFloat(weightKg);
      if (isNaN(w) || w <= 0) {
        setResult(null);
        return;
      }
      weight = w;
    } else {
      const lb = parseFloat(weightLb);
      if (isNaN(lb) || lb <= 0) {
        setResult(null);
        return;
      }
      weight = lb * 0.453592;
    }

    const baseLiters = (weight * 35) / 1000;
    const activityBonus = active ? 0.5 : 0;
    const totalLiters = baseLiters + activityBonus;
    const cups = totalLiters * 4.22675; // 1 liter = 4.22675 cups

    setResult({ totalLiters, cups });
  }, [unit, weightKg, weightLb, active]);

  return (
    <div className="water-intake-calculator">
      <div className="calculator-header">
        <h2>Water Intake Calculator</h2>
        <p className="calculator-description">
          Estimate daily water intake based on body weight
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Units</label>
            <div className="input-wrapper">
              <select
                className="calculator-input"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
              >
                <option value="metric">Metric (kg)</option>
                <option value="imperial">Imperial (lb)</option>
              </select>
            </div>
          </div>

          {unit === 'metric' ? (
            <div className="input-group">
              <label className="input-label">Weight</label>
              <div className="input-wrapper">
                <input
                  type="number"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  className="calculator-input"
                  min="0"
                />
                <span className="input-suffix">kg</span>
              </div>
            </div>
          ) : (
            <div className="input-group">
              <label className="input-label">Weight</label>
              <div className="input-wrapper">
                <input
                  type="number"
                  value={weightLb}
                  onChange={(e) => setWeightLb(e.target.value)}
                  className="calculator-input"
                  min="0"
                />
                <span className="input-suffix">lb</span>
              </div>
            </div>
          )}

          <div className="input-group">
            <label className="input-label">Activity Level</label>
            <div className="toggle-row">
              <label className="toggle-pill">
                <input
                  type="checkbox"
                  checked={active}
                  onChange={(e) => setActive(e.target.checked)}
                />
                <span>Active lifestyle</span>
              </label>
            </div>
          </div>
        </div>

        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Daily Water Intake</div>
              <div className="result-value primary-value">
                {result.totalLiters.toFixed(2)} L
              </div>
            </div>
            <div className="result-grid">
              <div className="result-card">
                <div className="result-label">In Cups</div>
                <div className="result-value">{result.cups.toFixed(1)} cups</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default WaterIntakeCalculator;
