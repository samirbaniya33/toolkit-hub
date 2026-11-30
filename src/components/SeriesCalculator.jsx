import { useState, useEffect } from 'react';
import './EducationCalculator.css';

const SeriesCalculator = () => {
    const [funcStr, setFuncStr] = useState('sin(x)');
    const [center, setCenter] = useState(0); // Maclaurin if 0
    const [order, setOrder] = useState(4);
    const [xEval, setXEval] = useState(0.5);
    const [result, setResult] = useState(null);

    const parseFunc = (str) => {
        try {
            let jsStr = str.replace(/\^/g, '**');
            const mathFuncs = ['sin', 'cos', 'tan', 'exp', 'log', 'sqrt', 'pow', 'abs', 'PI', 'E'];
            mathFuncs.forEach(fn => {
                const regex = new RegExp(`\\b${fn}\\b`, 'g');
                jsStr = jsStr.replace(regex, `Math.${fn}`);
            });
            return new Function('x', `return ${jsStr};`);
        } catch (e) {
            return null;
        }
    };

    const fact = (n) => {
        if (n <= 1) return 1;
        let r = 1;
        for (let i = 2; i <= n; i++) r *= i;
        return r;
    };

    const calculate = () => {
        const f = parseFunc(funcStr);
        const a = parseFloat(center);
        const n = parseInt(order);
        const x = parseFloat(xEval);

        if (!f || isNaN(a) || isNaN(n) || isNaN(x)) { setResult({ error: "Invalid Input" }); return; }

        // Numerical derivatives at x=a
        const h = 0.001;
        // Finite difference coefficients (central)
        // 0: f(a)
        // 1: (f(a+h) - f(a-h))/2h
        // 2: (f(a+h) - 2f(a) + f(a-h))/h^2
        // 3: (f(a+2h) - 2f(a+h) + 2f(a-h) - f(a-2h))/2h^3
        // 4: (f(a+2h) - 4f(a+h) + 6f(a) - 4f(a-h) + f(a-2h))/h^4

        let derivs = [];
        derivs[0] = f(a);
        derivs[1] = (f(a + h) - f(a - h)) / (2 * h);
        derivs[2] = (f(a + h) - 2 * f(a) + f(a - h)) / (h * h);
        derivs[3] = (f(a + 2 * h) - 2 * f(a + h) + 2 * f(a - h) - f(a - 2 * h)) / (2 * h * h * h);
        derivs[4] = (f(a + 2 * h) - 4 * f(a + h) + 6 * f(a) - 4 * f(a - h) + f(a - 2 * h)) / (Math.pow(h, 4));

        // Construct terms
        let terms = [];
        let sum = 0;

        for (let i = 0; i <= Math.min(n, 4); i++) {
            const coinc = derivs[i] / fact(i);
            const val = coinc * Math.pow(x - a, i);
            sum += val;

            let termStr = "";
            if (i === 0) termStr = coinc.toFixed(4);
            else if (i === 1) termStr = `${coinc.toFixed(4)}(x - ${a})`;
            else termStr = `${coinc.toFixed(4)}(x - ${a})^${i}`;

            terms.push({
                order: i,
                coeff: coinc,
                valAtX: val,
                str: termStr
            });
        }

        setResult({ terms, sum, actual: f(x) });
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Taylor/Maclaurin Series Calculator</h2>
                <p className="calculator-description">Generate series expansion terms (up to order 4)</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="input-group">
                        <label>Function f(x)</label>
                        <input value={funcStr} onChange={(e) => setFuncStr(e.target.value)} className="calculator-input" />
                    </div>
                    <div className="edu-row">
                        <div className="input-group">
                            <label>Center (a)</label>
                            <input type="number" value={center} onChange={(e) => setCenter(e.target.value)} />
                            <small>0 for Maclaurin</small>
                        </div>
                        <div className="input-group">
                            <label>Order (n)</label>
                            <select value={order} onChange={(e) => setOrder(e.target.value)} className="calculator-input">
                                <option value="1">1</option>
                                <option value="2">2</option>
                                <option value="3">3</option>
                                <option value="4">4</option>
                            </select>
                        </div>
                        <div className="input-group">
                            <label>Evaluate at x=</label>
                            <input type="number" value={xEval} onChange={(e) => setXEval(e.target.value)} />
                        </div>
                    </div>
                    <button onClick={calculate} className="edu-action">Generate Expansion</button>
                </div>

                {result && (
                    <div className="calculator-results">
                        {result.error ? (
                            <div className="result-card error">{result.error}</div>
                        ) : (
                            <>
                                <div className="result-card primary">
                                    <div className="result-label">Series Sum at x={xEval}</div>
                                    <div className="result-value primary-value">{result.sum.toFixed(5)}</div>
                                    <div className="result-meta">Actual Value: {result.actual.toFixed(5)}</div>
                                    <div className="result-meta">Error: {Math.abs(result.sum - result.actual).toFixed(6)}</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Expansion Terms</div>
                                    <div style={{ fontFamily: 'monospace', fontSize: '0.9em' }}>
                                        f(x) ≈ {result.terms.map((t, i) => (
                                            <span key={i}>
                                                {t.coeff >= 0 ? (i > 0 ? " + " : "") : " - "}
                                                {Math.abs(t.coeff).toFixed(4)}
                                                {i > 0 ? (center == 0 ? `x${i > 1 ? `^${i}` : ''}` : `(x-${center})${i > 1 ? `^${i}` : ''}`) : ""}
                                            </span>
                                        ))}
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

export default SeriesCalculator;
