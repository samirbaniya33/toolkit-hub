import { useState } from 'react';
import './EducationCalculator.css';

const InterpolationCalculator = () => {
    const [xPoints, setXPoints] = useState('0, 1, 2, 3');
    const [yPoints, setYPoints] = useState('1, 2, 4, 8');
    const [xEval, setXEval] = useState(1.5);
    const [result, setResult] = useState(null);

    const parsePoints = (str) => str.split(',').map(s => parseFloat(s.trim())).filter(n => !isNaN(n));

    const calculate = () => {
        const xArr = parsePoints(xPoints);
        const yArr = parsePoints(yPoints);
        const x = parseFloat(xEval);

        if (xArr.length !== yArr.length || xArr.length < 2) {
            setResult({ error: "X and Y must have same length (min 2 points)" });
            return;
        }

        const n = xArr.length;

        // Lagrange Interpolation
        // P(x) = sum( yi * Li(x) ) where Li(x) = prod((x - xj)/(xi - xj)) for j != i
        let lagrangeResult = 0;
        const lagrangeTerms = [];

        for (let i = 0; i < n; i++) {
            let Li = 1;
            let termStr = `${yArr[i]}`;

            for (let j = 0; j < n; j++) {
                if (i !== j) {
                    Li *= (x - xArr[j]) / (xArr[i] - xArr[j]);
                }
            }

            lagrangeTerms.push({ i, yi: yArr[i], Li: Li.toFixed(6), contribution: (yArr[i] * Li).toFixed(6) });
            lagrangeResult += yArr[i] * Li;
        }

        // Newton's Divided Differences (for polynomial coefficients)
        const dd = Array(n).fill(0).map(() => Array(n).fill(0));
        for (let i = 0; i < n; i++) dd[i][0] = yArr[i];

        for (let j = 1; j < n; j++) {
            for (let i = 0; i < n - j; i++) {
                dd[i][j] = (dd[i + 1][j - 1] - dd[i][j - 1]) / (xArr[i + j] - xArr[i]);
            }
        }

        // Newton form evaluation
        let newtonResult = dd[0][0];
        let product = 1;
        for (let j = 1; j < n; j++) {
            product *= (x - xArr[j - 1]);
            newtonResult += dd[0][j] * product;
        }

        // Polynomial coefficients from Newton form
        const newtonCoeffs = dd[0].slice(0, n).map(c => c.toFixed(6));

        setResult({
            lagrange: lagrangeResult,
            newton: newtonResult,
            lagrangeTerms,
            newtonCoeffs,
            degree: n - 1
        });
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Interpolation Calculator</h2>
                <p className="calculator-description">Lagrange & Newton Divided Difference</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="input-group">
                        <label>X Points (comma-separated)</label>
                        <input value={xPoints} onChange={(e) => setXPoints(e.target.value)} className="calculator-input" />
                    </div>
                    <div className="input-group">
                        <label>Y Points (comma-separated)</label>
                        <input value={yPoints} onChange={(e) => setYPoints(e.target.value)} className="calculator-input" />
                    </div>
                    <div className="input-group">
                        <label>Evaluate at x =</label>
                        <input type="number" value={xEval} onChange={(e) => setXEval(e.target.value)} step="0.1" />
                    </div>
                    <button onClick={calculate} className="edu-action">Interpolate</button>
                </div>

                {result && (
                    <div className="calculator-results">
                        {result.error ? (
                            <div className="result-card error">{result.error}</div>
                        ) : (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Interpolated Value P({xEval})</div>
                                    <div className="result-value primary-value">{result.lagrange.toFixed(8)}</div>
                                    <div className="result-meta">Degree {result.degree} polynomial</div>
                                </div>
                                <div className="result-card full-width">
                                    <div className="result-label">Newton Divided Diff Coefficients</div>
                                    <div className="result-value" style={{ fontSize: '0.85em' }}>
                                        [{result.newtonCoeffs.join(', ')}]
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default InterpolationCalculator;
