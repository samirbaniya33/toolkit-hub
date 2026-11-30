import { useState } from 'react';
import './EducationCalculator.css';

const RootFindingCalculator = () => {
    const [method, setMethod] = useState('newton');
    const [funcStr, setFuncStr] = useState('x^3 - x - 2');
    const [derivStr, setDerivStr] = useState('3*x^2 - 1');
    const [x0, setX0] = useState(1.5);
    const [x1, setX1] = useState(2); // For Secant
    const [a, setA] = useState(1);
    const [b, setB] = useState(2);
    const [tol, setTol] = useState(0.0001);
    const [maxIter, setMaxIter] = useState(50);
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
        if (!f) { setResult({ error: "Invalid function" }); return; }

        const tolerance = parseFloat(tol);
        const maxIterations = parseInt(maxIter);
        const iterations = [];

        try {
            if (method === 'newton') {
                const df = parseFunc(derivStr);
                if (!df) { setResult({ error: "Invalid derivative" }); return; }

                let x = parseFloat(x0);
                for (let i = 0; i < maxIterations; i++) {
                    const fx = f(x);
                    const dfx = df(x);
                    if (Math.abs(dfx) < 1e-12) { setResult({ error: "Derivative too small" }); return; }

                    const xNew = x - fx / dfx;
                    iterations.push({ i: i + 1, x: x.toFixed(8), fx: fx.toFixed(8), xNew: xNew.toFixed(8) });

                    if (Math.abs(xNew - x) < tolerance) {
                        setResult({ root: xNew, iterations, converged: true });
                        return;
                    }
                    x = xNew;
                }
                setResult({ root: x, iterations, converged: false });

            } else if (method === 'bisection') {
                let left = parseFloat(a);
                let right = parseFloat(b);

                if (f(left) * f(right) > 0) {
                    setResult({ error: "f(a) and f(b) must have opposite signs" });
                    return;
                }

                for (let i = 0; i < maxIterations; i++) {
                    const mid = (left + right) / 2;
                    const fMid = f(mid);
                    iterations.push({ i: i + 1, a: left.toFixed(6), b: right.toFixed(6), mid: mid.toFixed(8), fMid: fMid.toFixed(8) });

                    if (Math.abs(fMid) < tolerance || (right - left) / 2 < tolerance) {
                        setResult({ root: mid, iterations, converged: true });
                        return;
                    }

                    if (f(left) * fMid < 0) right = mid;
                    else left = mid;
                }
                setResult({ root: (left + right) / 2, iterations, converged: false });

            } else if (method === 'secant') {
                let xPrev = parseFloat(x0);
                let xCurr = parseFloat(x1);

                for (let i = 0; i < maxIterations; i++) {
                    const fPrev = f(xPrev);
                    const fCurr = f(xCurr);

                    if (Math.abs(fCurr - fPrev) < 1e-12) {
                        setResult({ error: "Division by zero in secant" });
                        return;
                    }

                    const xNew = xCurr - fCurr * (xCurr - xPrev) / (fCurr - fPrev);
                    iterations.push({ i: i + 1, xPrev: xPrev.toFixed(6), xCurr: xCurr.toFixed(6), xNew: xNew.toFixed(8) });

                    if (Math.abs(xNew - xCurr) < tolerance) {
                        setResult({ root: xNew, iterations, converged: true });
                        return;
                    }

                    xPrev = xCurr;
                    xCurr = xNew;
                }
                setResult({ root: xCurr, iterations, converged: false });
            }
        } catch (e) {
            setResult({ error: "Calculation error" });
        }
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Root Finding Calculator</h2>
                <div className="mode-toggle">
                    <button className={method === 'newton' ? 'active' : ''} onClick={() => setMethod('newton')}>Newton-Raphson</button>
                    <button className={method === 'bisection' ? 'active' : ''} onClick={() => setMethod('bisection')}>Bisection</button>
                    <button className={method === 'secant' ? 'active' : ''} onClick={() => setMethod('secant')}>Secant</button>
                </div>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="input-group">
                        <label>f(x) =</label>
                        <input value={funcStr} onChange={(e) => setFuncStr(e.target.value)} className="calculator-input" />
                    </div>

                    {method === 'newton' && (
                        <>
                            <div className="input-group">
                                <label>f'(x) =</label>
                                <input value={derivStr} onChange={(e) => setDerivStr(e.target.value)} className="calculator-input" />
                            </div>
                            <div className="input-group">
                                <label>Initial Guess (x₀)</label>
                                <input type="number" value={x0} onChange={(e) => setX0(e.target.value)} />
                            </div>
                        </>
                    )}

                    {method === 'bisection' && (
                        <div className="edu-row">
                            <div className="input-group"><label>a (left)</label><input type="number" value={a} onChange={(e) => setA(e.target.value)} /></div>
                            <div className="input-group"><label>b (right)</label><input type="number" value={b} onChange={(e) => setB(e.target.value)} /></div>
                        </div>
                    )}

                    {method === 'secant' && (
                        <div className="edu-row">
                            <div className="input-group"><label>x₀</label><input type="number" value={x0} onChange={(e) => setX0(e.target.value)} /></div>
                            <div className="input-group"><label>x₁</label><input type="number" value={x1} onChange={(e) => setX1(e.target.value)} /></div>
                        </div>
                    )}

                    <div className="edu-row">
                        <div className="input-group"><label>Tolerance</label><input type="number" value={tol} onChange={(e) => setTol(e.target.value)} step="0.0001" /></div>
                        <div className="input-group"><label>Max Iterations</label><input type="number" value={maxIter} onChange={(e) => setMaxIter(e.target.value)} /></div>
                    </div>

                    <button onClick={calculate} className="edu-action">Find Root</button>
                </div>

                {result && (
                    <div className="calculator-results">
                        {result.error ? (
                            <div className="result-card error">{result.error}</div>
                        ) : (
                            <>
                                <div className="result-card primary">
                                    <div className="result-label">Root Found</div>
                                    <div className="result-value primary-value">{result.root.toFixed(8)}</div>
                                    <div className="result-meta">{result.converged ? ' Converged' : ' Max iterations reached'} in {result.iterations.length} steps</div>
                                </div>
                                <div className="result-card full-width" style={{ maxHeight: '150px', overflowY: 'auto' }}>
                                    <div className="result-label">Iterations</div>
                                    <table style={{ width: '100%', fontSize: '0.75em', borderCollapse: 'collapse' }}>
                                        <thead>
                                            <tr>{Object.keys(result.iterations[0]).map(k => <th key={k} style={{ border: '1px solid #ddd', padding: '4px' }}>{k}</th>)}</tr>
                                        </thead>
                                        <tbody>
                                            {result.iterations.slice(0, 20).map((row, idx) => (
                                                <tr key={idx}>{Object.values(row).map((v, i) => <td key={i} style={{ border: '1px solid #ddd', padding: '4px' }}>{v}</td>)}</tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default RootFindingCalculator;
