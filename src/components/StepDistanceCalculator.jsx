import { useEffect, useState } from 'react';
import './StepDistanceCalculator.css';

const StepDistanceCalculator = () => {
  const [unit, setUnit] = useState('metric');
  const [steps, setSteps] = useState('10000');
  const [strideCm, setStrideCm] = useState('70');
  const [strideIn, setStrideIn] = useState('28');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const s = parseFloat(steps);
    if (isNaN(s) || s <= 0) {
      setResult(null);
      return;
    }
    let strideM = 0;
    if (unit === 'metric') {
      const cm = parseFloat(strideCm);
      if (isNaN(cm) || cm <= 0) {
        setResult(null);
        return;
      }
      strideM = cm / 100;
    } else {
      const inches = parseFloat(strideIn);
      if (isNaN(inches) || inches <= 0) {
        setResult(null);
        return;
      }
      strideM = inches * 0.0254;
    }
    const distanceM = s * strideM;
    const distanceKm = distanceM / 1000;
    const distanceMi = distanceM / 1609.34;

    setResult({ distanceKm, distanceMi });
  }, [unit, steps, strideCm, strideIn]);

  return (
    <div className="step-distance-calculator">
      <div className="calculator-header">
        <h2>Step / Distance Calculator</h2>
        <p className="calculator-description">
          Convert steps to distance using stride length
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
                <option value="imperial">Imperial (in)</option>
              </select>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Steps</label>
            <div className="input-wrapper">
              <input
                type="number"
                value={steps}
                onChange={(e) => setSteps(e.target.value)}
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          {unit === 'metric' ? (
            <div className="input-group">
              <label className="input-label">Stride Length</label>
              <div className="input-wrapper">
                <input
                  type="number"
                  value={strideCm}
                  onChange={(e) => setStrideCm(e.target.value)}
                  className="calculator-input"
                  min="0"
                />
                <span className="input-suffix">cm</span>
              </div>
            </div>
          ) : (
            <div className="input-group">
              <label className="input-label">Stride Length</label>
              <div className="input-wrapper">
                <input
                  type="number"
                  value={strideIn}
                  onChange={(e) => setStrideIn(e.target.value)}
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
              <div className="result-label">Distance (km)</div>
              <div className="result-value primary-value">{result.distanceKm.toFixed(2)} km</div>
            </div>
            <div className="result-grid">
              <div className="result-card">
                <div className="result-label">Distance (mi)</div>
                <div className="result-value">{result.distanceMi.toFixed(2)} mi</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StepDistanceCalculator;
