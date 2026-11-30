import { useEffect, useState } from 'react';
import './EducationCalculator.css';

const StatisticsCalculator = () => {
  const [values, setValues] = useState('10, 12, 12, 15, 20');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const nums = values
      .split(',')
      .map((v) => parseFloat(v.trim()))
      .filter((v) => !isNaN(v));
    if (nums.length === 0) {
      setResult(null);
      return;
    }
    const sorted = [...nums].sort((a, b) => a - b);
    const sum = nums.reduce((a, b) => a + b, 0);
    const mean = sum / nums.length;
    const median = sorted.length % 2 === 0
      ? (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2
      : sorted[Math.floor(sorted.length / 2)];
    const freq = {};
    nums.forEach((n) => { freq[n] = (freq[n] || 0) + 1; });
    const maxFreq = Math.max(...Object.values(freq));
    const modes = Object.keys(freq).filter((k) => freq[k] === maxFreq).map(Number);
    const sumSq = nums.reduce((acc, n) => acc + Math.pow(n - mean, 2), 0);
    const varPop = sumSq / nums.length;
    const sdPop = Math.sqrt(varPop);
    const varSamp = nums.length > 1 ? sumSq / (nums.length - 1) : 0;
    const sdSamp = Math.sqrt(varSamp);

    setResult({
      count: nums.length,
      mean,
      median,
      modes,
      min: sorted[0],
      max: sorted[sorted.length - 1],
      varPop,
      sdPop,
      varSamp,
      sdSamp
    });
  }, [values]);

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Statistics Calculator</h2>
        <p className="calculator-description">Mean, median, mode, variance, and more</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Values (comma separated)</label>
            <div className="input-wrapper">
              <input className="calculator-input" value={values} onChange={(e) => setValues(e.target.value)} />
            </div>
          </div>
        </div>
        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Mean</div>
              <div className="result-value primary-value">{result.mean.toFixed(3)}</div>
            </div>
            <div className="edu-grid">
              <div className="result-card"><div className="result-label">Median</div><div className="result-value">{result.median.toFixed(3)}</div></div>
              <div className="result-card"><div className="result-label">Mode</div><div className="result-value">{result.modes.join(', ')}</div></div>
              <div className="result-card"><div className="result-label">Std Dev (Sample)</div><div className="result-value">{result.sdSamp.toFixed(3)}</div></div>
              <div className="result-card"><div className="result-label">Variance (Sample)</div><div className="result-value">{result.varSamp.toFixed(3)}</div></div>
              <div className="result-card"><div className="result-label">Std Dev (Pop)</div><div className="result-value">{result.sdPop.toFixed(3)}</div></div>
              <div className="result-card"><div className="result-label">Variance (Pop)</div><div className="result-value">{result.varPop.toFixed(3)}</div></div>
              <div className="result-card"><div className="result-label">Min</div><div className="result-value">{result.min}</div></div>
              <div className="result-card"><div className="result-label">Max</div><div className="result-value">{result.max}</div></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StatisticsCalculator;
