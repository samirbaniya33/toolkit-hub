import { useState } from 'react';
import './EducationCalculator.css';

const NumericalIntegrationCalculator = () => {
    const [funcStr, setFuncStr] = useState('x^2');
    const [a, setA] = useState(0);
    const [b, setB] = useState(1);
    const [n, setN] = useState(10);
    const [result, setResult] = useState(null);

    const parseFunc = (str) => {
        try {
            let jsStr = str.replace(/\^/g, '**');
            const mathFuncs = ['sin', 'cos', 'tan', 'exp', 'log', 'sqrt', 'abs', 'PI', 'E'];
            mathFuncs.forEach(fn => {
                jsStr = jsStr.replace(new RegExp(`\\b${fn}\\b`, 'g'), `Math.${fn}`);
            });
            return new Function('x', `return ${jsStr};`);
        } catch (e) { return null; }
    };

    const calculate = () => {
        const f = parseFunc(funcStr);
        const lower = parseFloat(a);
        const upper = parseFloat(b);
        const steps = parseInt(n);

        if (!f || isNaN(lower) || isNaN(upper) || isNaN(steps) || steps < 1) {
            setResult({ error: "Invalid input" });
            return;
        }

        const h = (upper - lower) / steps;

        // Trapezoidal Rule: h/2 * [f(a) + 2*sum(f(xi)) + f(b)]
        let trapSum = f(lower) + f(upper);
        for (let i = 1; i < steps; i++) {
            trapSum += 2 * f(lower + i * h);
        }
        const trapezoidal = (h / 2) * trapSum;

        // Simpson's Rule (needs even n): h/3 * [f(a) + 4*sum(odd) + 2*sum(even) + f(b)]
        let simpson = 0;
        const evenN = steps % 2 === 0 ? steps : steps + 1;
        const hS = (upper - lower) / evenN;
        let simpSum = f(lower) + f(upper);
        for (let i = 1; i < evenN; i++) {
            const coeff = (i % 2 === 0) ? 2 : 4;
            simpSum += coeff * f(lower + i * hS);
        }
        simpson = (hS / 3) * simpSum;

        // Midpoint Rule: h * sum(f(midpoints))
        let midSum = 0;
        for (let i = 0; i < steps; i++) {
            const mid = lower + (i + 0.5) * h;
            midSum += f(mid);
        }
        const midpoint = h * midSum;

        // Exact (for comparison if simple)
        let exact = null;

        setResult({
            trapezoidal,
            simpson,
            midpoint,
            h,
            steps
        });
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Numerical Integration Calculator</h2>
                <p className="calculator-description">Trapezoidal, Simpson's, and Midpoint Rules</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="input-group">
                        <label>∫ f(x) dx, where f(x) =</label>
                        <input value={funcStr} onChange={(e) => setFuncStr(e.target.value)} className="calculator-input" />
                    </div>
                    <div className="edu-row">
                        <div className="input-group"><label>Lower Bound (a)</label><input type="number" value={a} onChange={(e) => setA(e.target.value)} /></div>
                        <div className="input-group"><label>Upper Bound (b)</label><input type="number" value={b} onChange={(e) => setB(e.target.value)} /></div>
                        <div className="input-group"><label>Subintervals (n)</label><input type="number" value={n} onChange={(e) => setN(e.target.value)} min="1" /></div>
                    </div>
                    <button onClick={calculate} className="edu-action">Calculate</button>
                </div>

                {result && (
                    <div className="calculator-results">
                        {result.error ? (
                            <div className="result-card error">{result.error}</div>
                        ) : (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Simpson's Rule</div>
                                    <div className="result-value primary-value">{result.simpson.toFixed(8)}</div>
                                    <div className="result-meta">Most accurate for smooth functions</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Trapezoidal Rule</div>
                                    <div className="result-value">{result.trapezoidal.toFixed(8)}</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Midpoint Rule</div>
                                    <div className="result-value">{result.midpoint.toFixed(8)}</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Step Size (h)</div>
                                    <div className="result-value">{result.h.toFixed(6)}</div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default NumericalIntegrationCalculator;
