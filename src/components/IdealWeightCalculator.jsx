import { useEffect, useState } from 'react';
import './IdealWeightCalculator.css';

const IdealWeightCalculator = () => {
  const [unit, setUnit] = useState('metric');
  const [gender, setGender] = useState('male');
  const [heightCm, setHeightCm] = useState('170');
  const [heightFt, setHeightFt] = useState('5');
  const [heightIn, setHeightIn] = useState('7');
  const [result, setResult] = useState(null);

  useEffect(() => {
    let heightIn = 0;
    if (unit === 'metric') {
      const h = parseFloat(heightCm);
      if (isNaN(h) || h <= 0) {
        setResult(null);
        return;
      }
      heightIn = h / 2.54;
    } else {
      const ft = parseFloat(heightFt);
      const inches = parseFloat(heightIn);
      if (isNaN(ft) || isNaN(inches) || ft <= 0) {
        setResult(null);
        return;
      }
      heightIn = ft * 12 + inches;
    }

    const base = gender === 'male' ? 50 : 45.5;
    const idealKg = base + 2.3 * Math.max(0, heightIn - 60);
    const idealLb = idealKg / 0.453592;
    setResult({ idealKg, idealLb });
  }, [unit, gender, heightCm, heightFt, heightIn]);

  return (
    <div className="ideal-weight-calculator">
      <div className="calculator-header">
        <h2>Ideal Weight Calculator</h2>
        <p className="calculator-description">
          Estimate ideal body weight (Devine formula)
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
                <option value="metric">Metric (cm)</option>
                <option value="imperial">Imperial (ft/in)</option>
              </select>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Gender</label>
            <div className="input-wrapper">
              <select
                className="calculator-input"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>
          </div>

          {unit === 'metric' ? (
            <div className="input-group">
              <label className="input-label">Height</label>
              <div className="input-wrapper">
                <input
                  type="number"
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                  className="calculator-input"
                  min="0"
                />
                <span className="input-suffix">cm</span>
              </div>
            </div>
          ) : (
            <div className="input-group">
              <label className="input-label">Height</label>
              <div className="input-wrapper">
                <input
                  type="number"
                  value={heightFt}
                  onChange={(e) => setHeightFt(e.target.value)}
                  className="calculator-input"
                  min="0"
                />
                <span className="input-suffix">ft</span>
                <input
                  type="number"
                  value={heightIn}
                  onChange={(e) => setHeightIn(e.target.value)}
                  className="calculator-input"
                  min="0"
                />
                <span className="input-suffix">in</span>
              </div>
            </div>
          )}
        </div>

        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Ideal Weight</div>
              <div className="result-value primary-value">
                {result.idealKg.toFixed(1)} kg
              </div>
            </div>
            <div className="result-grid">
              <div className="result-card">
                <div className="result-label">In Pounds</div>
                <div className="result-value">{result.idealLb.toFixed(1)} lb</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default IdealWeightCalculator;
