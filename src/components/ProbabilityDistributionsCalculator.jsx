import { useState, useEffect } from 'react';
import './EducationCalculator.css';

const ProbabilityDistributionsCalculator = () => {
    const [dist, setDist] = useState('binomial');

    // Binomial Inputs
    const [biN, setBiN] = useState(10);
    const [biP, setBiP] = useState(0.5);
    const [biK, setBiK] = useState(5);

    // Normal Inputs
    const [normMu, setNormMu] = useState(0);
    const [normSigma, setNormSigma] = useState(1);
    const [normX, setNormX] = useState(0);

    const [result, setResult] = useState(null);

    // Factorial helper
    const fact = (n) => {
        if (n < 0) return NaN;
        if (n <= 1) return 1;
        let r = 1;
        for (let i = 2; i <= n; i++) r *= i;
        return r;
    };

    const nCr = (n, r) => fact(n) / (fact(r) * fact(n - r));

    // Error function for Normal CDF
    const erf = (x) => {
        const a1 = 0.254829592; const a2 = -0.284496736;
        const a3 = 1.421413741; const a4 = -1.453152027;
        const a5 = 1.061405429; const p = 0.3275911;
        let sign = x < 0 ? -1 : 1;
        x = Math.abs(x);
        const t = 1.0 / (1.0 + p * x);
        const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);
        return sign * y;
    };

    const normalCDF = (x, mu, sigma) => {
        return 0.5 * (1 + erf((x - mu) / (sigma * Math.sqrt(2))));
    };

    const calculate = () => {
        if (dist === 'binomial') {
            const n = parseInt(biN);
            const k = parseInt(biK);
            const p = parseFloat(biP);

            if (n < 0 || k < 0 || k > n || p < 0 || p > 1) {
                setResult({ error: "Invalid parameters (0 <= p <= 1, 0 <= k <= n)" });
                return;
            }

            // P(X=k)
            const probExact = nCr(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k);

            // P(X<=k)
            let probLe = 0;
            for (let i = 0; i <= k; i++) {
                probLe += nCr(n, i) * Math.pow(p, i) * Math.pow(1 - p, n - i);
            }

            // P(X>=k)
            let probGe = 0;
            for (let i = k; i <= n; i++) {
                probGe += nCr(n, i) * Math.pow(p, i) * Math.pow(1 - p, n - i);
            }

            setResult({
                exact: probExact,
                le: probLe,
                ge: probGe,
                type: 'binomial'
            });

        } else if (dist === 'normal') {
            const mu = parseFloat(normMu);
            const sigma = parseFloat(normSigma);
            const x = parseFloat(normX);

            if (sigma <= 0) { setResult({ error: "Standard Deviation must be > 0" }); return; }

            const probLe = normalCDF(x, mu, sigma);
            const probGe = 1 - probLe;
            const pdf = (1 / (sigma * Math.sqrt(2 * Math.PI))) * Math.exp(-0.5 * Math.pow((x - mu) / sigma, 2));

            setResult({
                le: probLe,
                ge: probGe,
                pdf,
                z: (x - mu) / sigma,
                type: 'normal'
            });
        }
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Probability Distributions</h2>
                <div className="mode-toggle">
                    <button className={dist === 'binomial' ? 'active' : ''} onClick={() => { setDist('binomial'); setResult(null); }}>Binomial</button>
                    <button className={dist === 'normal' ? 'active' : ''} onClick={() => { setDist('normal'); setResult(null); }}>Normal</button>
                </div>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    {dist === 'binomial' && (
                        <div className="edu-row">
                            <div className="input-group">
                                <label>Trials (n)</label>
                                <input type="number" value={biN} onChange={(e) => setBiN(e.target.value)} />
                            </div>
                            <div className="input-group">
                                <label>Prob (p)</label>
                                <input type="number" step="0.1" value={biP} onChange={(e) => setBiP(e.target.value)} />
                            </div>
                            <div className="input-group">
                                <label>Successes (k)</label>
                                <input type="number" value={biK} onChange={(e) => setBiK(e.target.value)} />
                            </div>
                        </div>
                    )}
                    {dist === 'normal' && (
                        <div className="edu-row">
                            <div className="input-group">
                                <label>Mean (μ)</label>
                                <input type="number" value={normMu} onChange={(e) => setNormMu(e.target.value)} />
                            </div>
                            <div className="input-group">
                                <label>Std Dev (σ)</label>
                                <input type="number" value={normSigma} onChange={(e) => setNormSigma(e.target.value)} />
                            </div>
                            <div className="input-group">
                                <label>Value (x)</label>
                                <input type="number" value={normX} onChange={(e) => setNormX(e.target.value)} />
                            </div>
                        </div>
                    )}
                    <button onClick={calculate} className="edu-action">Calculate Probability</button>
                </div>
                {result && (
                    <div className="calculator-results">
                        {result.error ? (
                            <div className="result-card error">{result.error}</div>
                        ) : result.type === 'binomial' ? (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">P(X = {biK})</div>
                                    <div className="result-value primary-value">{result.exact.toFixed(4)}</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">P(X ≤ {biK})</div>
                                    <div className="result-value">{result.le.toFixed(4)}</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">P(X ≥ {biK})</div>
                                    <div className="result-value">{result.ge.toFixed(4)}</div>
                                </div>
                            </div>
                        ) : (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">P(X ≤ {normX})</div>
                                    <div className="result-value primary-value">{result.le.toFixed(4)}</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">P(X ≥ {normX})</div>
                                    <div className="result-value">{result.ge.toFixed(4)}</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Z-Score</div>
                                    <div className="result-value">{result.z.toFixed(2)}</div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProbabilityDistributionsCalculator;
