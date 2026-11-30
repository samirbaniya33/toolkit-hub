import { useEffect, useState } from 'react';
import './BMRCalculator.css';

const BMRCalculator = () => {
  const [unit, setUnit] = useState('metric');
  const [gender, setGender] = useState('male');
  const [age, setAge] = useState('30');
  const [heightCm, setHeightCm] = useState('170');
  const [weightKg, setWeightKg] = useState('70');
  const [heightFt, setHeightFt] = useState('5');
  const [heightIn, setHeightIn] = useState('7');
  const [weightLb, setWeightLb] = useState('154');
  const [activity, setActivity] = useState('1.2');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const a = parseFloat(age);
    if (isNaN(a) || a <= 0) {
      setResult(null);
      return;
    }

    let height = 0;
    let weight = 0;
    if (unit === 'metric') {
      const h = parseFloat(heightCm);
      const w = parseFloat(weightKg);
      if (isNaN(h) || isNaN(w) || h <= 0 || w <= 0) {
        setResult(null);
        return;
      }
      height = h;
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
      height = totalIn * 2.54;
      weight = lb * 0.453592;
    }

    const bmr =
      gender === 'male'
        ? 10 * weight + 6.25 * height - 5 * a + 5
        : 10 * weight + 6.25 * height - 5 * a - 161;
    const tdee = bmr * parseFloat(activity);

    setResult({ bmr, tdee });
  }, [unit, gender, age, heightCm, weightKg, heightFt, heightIn, weightLb, activity]);

  return (
    <div className="bmr-calculator">
      <div className="calculator-header">
        <h2>Basal Metabolic Rate (BMR) Calculator</h2>
        <p className="calculator-description">
          Estimate basal metabolic rate and daily calorie needs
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

          <div className="input-group">
            <label className="input-label">Activity Level</label>
            <div className="input-wrapper">
              <select
                className="calculator-input"
                value={activity}
                onChange={(e) => setActivity(e.target.value)}
              >
                <option value="1.2">Sedentary</option>
                <option value="1.375">Lightly Active</option>
                <option value="1.55">Moderately Active</option>
                <option value="1.725">Very Active</option>
                <option value="1.9">Extra Active</option>
              </select>
            </div>
          </div>
        </div>

        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">BMR</div>
              <div className="result-value primary-value">{result.bmr.toFixed(0)} kcal/day</div>
            </div>
            <div className="result-grid">
              <div className="result-card">
                <div className="result-label">Maintenance Calories</div>
                <div className="result-value">{result.tdee.toFixed(0)} kcal/day</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BMRCalculator;
