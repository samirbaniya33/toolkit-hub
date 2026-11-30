import { useEffect, useState } from 'react';
import './MacroNutrientCalculator.css';

const MacroNutrientCalculator = () => {
  const [calories, setCalories] = useState('2000');
  const [preset, setPreset] = useState('balanced');
  const [proteinPct, setProteinPct] = useState('30');
  const [fatPct, setFatPct] = useState('30');
  const [carbPct, setCarbPct] = useState('40');
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (preset === 'balanced') {
      setProteinPct('30');
      setFatPct('30');
      setCarbPct('40');
    } else if (preset === 'high-protein') {
      setProteinPct('35');
      setFatPct('25');
      setCarbPct('40');
    } else if (preset === 'low-carb') {
      setProteinPct('30');
      setFatPct('40');
      setCarbPct('30');
    }
  }, [preset]);

  useEffect(() => {
    const cal = parseFloat(calories);
    const p = parseFloat(proteinPct);
    const f = parseFloat(fatPct);
    const c = parseFloat(carbPct);
    if ([cal, p, f, c].some((v) => isNaN(v)) || cal <= 0) {
      setResult(null);
      return;
    }
    const totalPct = p + f + c;
    if (totalPct <= 0) {
      setResult(null);
      return;
    }
    const proteinGrams = (cal * (p / 100)) / 4;
    const fatGrams = (cal * (f / 100)) / 9;
    const carbGrams = (cal * (c / 100)) / 4;

    setResult({
      proteinGrams,
      fatGrams,
      carbGrams,
      totalPct
    });
  }, [calories, proteinPct, fatPct, carbPct]);

  return (
    <div className="macro-calculator">
      <div className="calculator-header">
        <h2>Macro Nutrient Calculator</h2>
        <p className="calculator-description">
          Split calories into protein, fat, and carbs
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Daily Calories</label>
            <div className="input-wrapper">
              <input
                type="number"
                value={calories}
                onChange={(e) => setCalories(e.target.value)}
                className="calculator-input"
                min="0"
              />
              <span className="input-suffix">kcal</span>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Preset</label>
            <div className="input-wrapper">
              <select
                className="calculator-input"
                value={preset}
                onChange={(e) => setPreset(e.target.value)}
              >
                <option value="balanced">Balanced</option>
                <option value="high-protein">High Protein</option>
                <option value="low-carb">Low Carb</option>
                <option value="custom">Custom</option>
              </select>
            </div>
          </div>

          <div className="macro-split">
            <div className="input-group">
              <label className="input-label">Protein %</label>
              <div className="input-wrapper">
                <input
                  type="number"
                  value={proteinPct}
                  onChange={(e) => setProteinPct(e.target.value)}
                  className="calculator-input"
                  min="0"
                />
                <span className="input-suffix">%</span>
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Fat %</label>
              <div className="input-wrapper">
                <input
                  type="number"
                  value={fatPct}
                  onChange={(e) => setFatPct(e.target.value)}
                  className="calculator-input"
                  min="0"
                />
                <span className="input-suffix">%</span>
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Carbs %</label>
              <div className="input-wrapper">
                <input
                  type="number"
                  value={carbPct}
                  onChange={(e) => setCarbPct(e.target.value)}
                  className="calculator-input"
                  min="0"
                />
                <span className="input-suffix">%</span>
              </div>
            </div>
          </div>
        </div>

        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Protein</div>
              <div className="result-value primary-value">{result.proteinGrams.toFixed(0)} g</div>
            </div>
            <div className="result-grid">
              <div className="result-card">
                <div className="result-label">Carbs</div>
                <div className="result-value">{result.carbGrams.toFixed(0)} g</div>
              </div>
              <div className="result-card">
                <div className="result-label">Fat</div>
                <div className="result-value">{result.fatGrams.toFixed(0)} g</div>
              </div>
              <div className="result-card">
                <div className="result-label">Total %</div>
                <div className="result-value">{result.totalPct.toFixed(0)}%</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MacroNutrientCalculator;
