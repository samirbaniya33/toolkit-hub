import { useEffect, useState } from 'react';
import './BMICalculator.css';

const BMICalculator = () => {
  const [unit, setUnit] = useState('metric');
  const [heightCm, setHeightCm] = useState('170');
  const [weightKg, setWeightKg] = useState('70');
  const [heightFt, setHeightFt] = useState('5');
  const [heightIn, setHeightIn] = useState('7');
  const [weightLb, setWeightLb] = useState('154');
  const [result, setResult] = useState(null);

  useEffect(() => {
    let heightM = 0;
    let weight = 0;

    if (unit === 'metric') {
      const h = parseFloat(heightCm);
      const w = parseFloat(weightKg);
      if (isNaN(h) || isNaN(w) || h <= 0 || w <= 0) {
        setResult(null);
        return;
      }
      heightM = h / 100;
      weight = w;
    } else {
      const ft = parseFloat(heightFt);
      const inches = parseFloat(heightIn);
      const lb = parseFloat(weightLb);
      if ([ft, inches, lb].some((v) => isNaN(v)) || lb <= 0 || ft <= 0) {
        setResult(null);
        return;
      }
      const totalIn = ft * 12 + inches;
      heightM = totalIn * 0.0254;
      weight = lb * 0.453592;
    }

    const bmi = weight / (heightM * heightM);
    let category = 'Normal';
    if (bmi < 18.5) category = 'Underweight';
    else if (bmi < 25) category = 'Normal';
    else if (bmi < 30) category = 'Overweight';
    else category = 'Obese';

    setResult({ bmi, category });
  }, [unit, heightCm, weightKg, heightFt, heightIn, weightLb]);

  return (
    <div className="bmi-calculator">
      <div className="calculator-header">
        <h2>Body Mass Index (BMI) Calculator</h2>
        <p className="calculator-description">
          Calculate Body Mass Index with metric or imperial units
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
                <option value="metric">Metric (cm, kg)</option>
                <option value="imperial">Imperial (ft/in, lb)</option>
              </select>
            </div>
          </div>

          {unit === 'metric' ? (
            <>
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
            </>
          ) : (
            <>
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
            </>
          )}
        </div>

        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">BMI</div>
              <div className="result-value primary-value">{result.bmi.toFixed(1)}</div>
            </div>
            <div className="result-grid">
              <div className="result-card">
                <div className="result-label">Category</div>
                <div className="result-value">{result.category}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BMICalculator;
