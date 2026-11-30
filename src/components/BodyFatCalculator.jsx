import { useEffect, useState } from 'react';
import './BodyFatCalculator.css';

const BodyFatCalculator = () => {
  const [unit, setUnit] = useState('metric');
  const [gender, setGender] = useState('male');
  const [heightCm, setHeightCm] = useState('170');
  const [heightIn, setHeightIn] = useState('67');
  const [neckCm, setNeckCm] = useState('38');
  const [neckIn, setNeckIn] = useState('15');
  const [waistCm, setWaistCm] = useState('85');
  const [waistIn, setWaistIn] = useState('33');
  const [hipCm, setHipCm] = useState('95');
  const [hipIn, setHipIn] = useState('37');
  const [result, setResult] = useState(null);

  useEffect(() => {
    let h = 0;
    let n = 0;
    let w = 0;
    let hip = 0;

    if (unit === 'metric') {
      h = parseFloat(heightCm);
      n = parseFloat(neckCm);
      w = parseFloat(waistCm);
      hip = parseFloat(hipCm);
    } else {
      h = parseFloat(heightIn);
      n = parseFloat(neckIn);
      w = parseFloat(waistIn);
      hip = parseFloat(hipIn);
    }

    if ([h, n, w].some((v) => isNaN(v) || v <= 0) || (gender === 'female' && (isNaN(hip) || hip <= 0))) {
      setResult(null);
      return;
    }

    let bodyFat = 0;
    if (gender === 'male') {
      bodyFat = 86.010 * Math.log10(w - n) - 70.041 * Math.log10(h) + 36.76;
    } else {
      bodyFat =
        163.205 * Math.log10(w + hip - n) -
        97.684 * Math.log10(h) -
        78.387;
    }

    setResult({ bodyFat });
  }, [unit, gender, heightCm, heightIn, neckCm, neckIn, waistCm, waistIn, hipCm, hipIn]);

  return (
    <div className="body-fat-calculator">
      <div className="calculator-header">
        <h2>Body Fat Calculator</h2>
        <p className="calculator-description">
          Estimate body fat using US Navy measurements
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
                <label className="input-label">Neck</label>
                <div className="input-wrapper">
                  <input
                    type="number"
                    value={neckCm}
                    onChange={(e) => setNeckCm(e.target.value)}
                    className="calculator-input"
                    min="0"
                  />
                  <span className="input-suffix">cm</span>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Waist</label>
                <div className="input-wrapper">
                  <input
                    type="number"
                    value={waistCm}
                    onChange={(e) => setWaistCm(e.target.value)}
                    className="calculator-input"
                    min="0"
                  />
                  <span className="input-suffix">cm</span>
                </div>
              </div>
              {gender === 'female' && (
                <div className="input-group">
                  <label className="input-label">Hip</label>
                  <div className="input-wrapper">
                    <input
                      type="number"
                      value={hipCm}
                      onChange={(e) => setHipCm(e.target.value)}
                      className="calculator-input"
                      min="0"
                    />
                    <span className="input-suffix">cm</span>
                  </div>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="input-group">
                <label className="input-label">Height</label>
                <div className="input-wrapper">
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
                <label className="input-label">Neck</label>
                <div className="input-wrapper">
                  <input
                    type="number"
                    value={neckIn}
                    onChange={(e) => setNeckIn(e.target.value)}
                    className="calculator-input"
                    min="0"
                  />
                  <span className="input-suffix">in</span>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Waist</label>
                <div className="input-wrapper">
                  <input
                    type="number"
                    value={waistIn}
                    onChange={(e) => setWaistIn(e.target.value)}
                    className="calculator-input"
                    min="0"
                  />
                  <span className="input-suffix">in</span>
                </div>
              </div>
              {gender === 'female' && (
                <div className="input-group">
                  <label className="input-label">Hip</label>
                  <div className="input-wrapper">
                    <input
                      type="number"
                      value={hipIn}
                      onChange={(e) => setHipIn(e.target.value)}
                      className="calculator-input"
                      min="0"
                    />
                    <span className="input-suffix">in</span>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Body Fat %</div>
              <div className="result-value primary-value">{result.bodyFat.toFixed(1)}%</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BodyFatCalculator;
