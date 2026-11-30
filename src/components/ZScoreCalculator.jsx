import { useState, useEffect } from 'react';
import './EducationCalculator.css';

const ZScoreCalculator = () => {
    const [x, setX] = useState(85);
    const [mu, setMu] = useState(70);
    const [sigma, setSigma] = useState(10);
    const [result, setResult] = useState(null);

    // Error function approximation
    const erf = (x) => {
        // constants
        const a1 = 0.254829592;
        const a2 = -0.284496736;
        const a3 = 1.421413741;
        const a4 = -1.453152027;
        const a5 = 1.061405429;
        const p = 0.3275911;

        // Save the sign of x
        let sign = 1;
        if (x < 0) {
            sign = -1;
        }
        x = Math.abs(x);

        // A&S formula 7.1.26
        const t = 1.0 / (1.0 + p * x);
        const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);

        return sign * y;
    };

    useEffect(() => {
        const valX = parseFloat(x);
        const valMu = parseFloat(mu);
        const valSigma = parseFloat(sigma);

        if (isNaN(valX) || isNaN(valMu) || isNaN(valSigma) || valSigma <= 0) {
            setResult(null);
            return;
        }

        const z = (valX - valMu) / valSigma;

        // Calculate p-values based on Normal Cumulative Distribution Function (CDF)
        // CDF(z) = 0.5 * (1 + erf(z / sqrt(2)))
        const cdf = 0.5 * (1 + erf(z / Math.sqrt(2)));

        setResult({
            z,
            cdf, // P(Z < z)
            pdf: (1 / Math.sqrt(2 * Math.PI)) * Math.exp(-0.5 * z * z) // Standard Normal PDF
        });
    }, [x, mu, sigma]);

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Z-Score Calculator</h2>
                <p className="calculator-description">Calculate Z-Score and Probability</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="input-group">
                        <label>Raw Score (x)</label>
                        <input className="calculator-input" type="number" value={x} onChange={(e) => setX(e.target.value)} />
                    </div>
                    <div className="edu-row">
                        <div className="input-group">
                            <label>Mean (μ)</label>
                            <input className="calculator-input" type="number" value={mu} onChange={(e) => setMu(e.target.value)} />
                        </div>
                        <div className="input-group">
                            <label>Std Dev (σ)</label>
                            <input className="calculator-input" type="number" value={sigma} onChange={(e) => setSigma(e.target.value)} />
                        </div>
                    </div>
                </div>
                {result && (
                    <div className="calculator-results">
                        <div className="result-card primary">
                            <div className="result-label">Z-Score</div>
                            <div className="result-value primary-value">{result.z.toFixed(4)}</div>
                        </div>
                        <div className="edu-grid">
                            <div className="result-card">
                                <div className="result-label">P(Z &lt; {result.z.toFixed(2)})</div>
                                <div className="result-value">{(result.cdf).toFixed(4)}</div>
                                <div className="result-meta">{(result.cdf * 100).toFixed(2)}%</div>
                            </div>
                            <div className="result-card">
                                <div className="result-label">P(Z &gt; {result.z.toFixed(2)})</div>
                                <div className="result-value">{(1 - result.cdf).toFixed(4)}</div>
                                <div className="result-meta">{((1 - result.cdf) * 100).toFixed(2)}%</div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ZScoreCalculator;
