import { useState, useEffect } from 'react';
import './EducationCalculator.css';

const RegressionCalculator = () => {
    const [xVal, setXVal] = useState('1, 2, 3, 4, 5');
    const [yVal, setYVal] = useState('2, 4, 5, 4, 5');
    const [result, setResult] = useState(null);

    const calculate = () => {
        const xList = xVal.split(',').map(s => parseFloat(s.trim())).filter(n => !isNaN(n));
        const yList = yVal.split(',').map(s => parseFloat(s.trim())).filter(n => !isNaN(n));

        if (xList.length !== yList.length || xList.length < 2) {
            setResult({ error: "Lists must have equal length (>1)" });
            return;
        }

        const n = xList.length;
        const sumX = xList.reduce((a, b) => a + b, 0);
        const sumY = yList.reduce((a, b) => a + b, 0);
        const meanX = sumX / n;
        const meanY = sumY / n;

        let Sxx = 0, Syy = 0, Sxy = 0;
        for (let i = 0; i < n; i++) {
            const dx = xList[i] - meanX;
            const dy = yList[i] - meanY;
            Sxx += dx * dx;
            Syy += dy * dy;
            Sxy += dx * dy;
        }

        const slope = Sxx === 0 ? 0 : Sxy / Sxx;
        const intercept = meanY - slope * meanX;
        const correlation = Syy === 0 ? 0 : Sxy / Math.sqrt(Sxx * Syy);
        const rSquared = correlation * correlation;

        setResult({
            slope,
            intercept,
            correlation,
            rSquared,
            equation: `y = ${slope.toFixed(4)}x ${intercept >= 0 ? '+' : '-'} ${Math.abs(intercept).toFixed(4)}`
        });
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Regression & Correlation Calculator</h2>
                <p className="calculator-description">Linear Regression Line and Pearson Correlation</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="input-group">
                        <label>X Values (comma separated)</label>
                        <input className="calculator-input" value={xVal} onChange={(e) => setXVal(e.target.value)} />
                    </div>
                    <div className="input-group">
                        <label>Y Values (comma separated)</label>
                        <input className="calculator-input" value={yVal} onChange={(e) => setYVal(e.target.value)} />
                    </div>
                    <button onClick={calculate} className="edu-action">Calculate</button>
                </div>
                {result && (
                    <div className="calculator-results">
                        {result.error ? (
                            <div className="result-card error">{result.error}</div>
                        ) : (
                            <>
                                <div className="result-card primary">
                                    <div className="result-label">Regression Equation</div>
                                    <div className="result-value primary-value">{result.equation}</div>
                                </div>
                                <div className="edu-grid">
                                    <div className="result-card">
                                        <div className="result-label">Slope (m)</div>
                                        <div className="result-value">{result.slope.toFixed(4)}</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Intercept (c)</div>
                                        <div className="result-value">{result.intercept.toFixed(4)}</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Correlation (r)</div>
                                        <div className="result-value">{result.correlation.toFixed(4)}</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Coeff of Determination (R²)</div>
                                        <div className="result-value">{result.rSquared.toFixed(4)}</div>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default RegressionCalculator;
