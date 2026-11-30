import { useEffect, useState } from 'react';
import './EducationCalculator.css';

const fact = (n) => {
  let r = 1;
  for (let i = 2; i <= n; i += 1) r *= i;
  return r;
};

const ProbabilityCalculator = () => {
  const [mode, setMode] = useState('comb');
  const [n, setN] = useState('5');
  const [r, setR] = useState('2');
  const [success, setSuccess] = useState('1');
  const [total, setTotal] = useState('6');
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (mode === 'comb' || mode === 'perm') {
      const N = parseInt(n, 10);
      const R = parseInt(r, 10);
      if (isNaN(N) || isNaN(R) || N < 0 || R < 0 || R > N) {
        setResult(null);
        return;
      }
      const value = mode === 'comb'
        ? fact(N) / (fact(R) * fact(N - R))
        : fact(N) / fact(N - R);
      setResult({ value });
    } else {
      const s = parseFloat(success);
      const t = parseFloat(total);
      if (isNaN(s) || isNaN(t) || t <= 0 || s < 0) {
        setResult(null);
        return;
      }
      setResult({ value: (s / t) * 100 });
    }
  }, [mode, n, r, success, total]);

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Probability Calculator</h2>
        <p className="calculator-description">Combinations, permutations, or simple probability</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Mode</label>
            <div className="input-wrapper">
              <select className="calculator-input" value={mode} onChange={(e) => setMode(e.target.value)}>
                <option value="comb">nCr (Combinations)</option>
                <option value="perm">nPr (Permutations)</option>
                <option value="simple">Simple Probability</option>
              </select>
            </div>
          </div>
          {mode === 'simple' ? (
            <div className="edu-row">
              <div className="input-group">
                <label className="input-label">Successes</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={success} onChange={(e) => setSuccess(e.target.value)} />
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Total</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={total} onChange={(e) => setTotal(e.target.value)} />
                </div>
              </div>
            </div>
          ) : (
            <div className="edu-row">
              <div className="input-group">
                <label className="input-label">n</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={n} onChange={(e) => setN(e.target.value)} />
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">r</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={r} onChange={(e) => setR(e.target.value)} />
                </div>
              </div>
            </div>
          )}
        </div>
        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Result</div>
              <div className="result-value primary-value">
                {mode === 'simple' ? `${result.value.toFixed(2)}%` : result.value}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProbabilityCalculator;
