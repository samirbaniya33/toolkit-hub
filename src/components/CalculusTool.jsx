import { useState, useEffect } from 'react';
import './EducationCalculator.css';

const CalculusTool = () => {
    const [mode, setMode] = useState('derivative');
    const [funcStr, setFuncStr] = useState('x^2');

    // Derivative & Limit
    const [xVal, setXVal] = useState(1);
    const [hVal, setHVal] = useState(0.0001);

    // Integral
    const [aLim, setALim] = useState(0);
    const [bLim, setBLim] = useState(1);
    const [nSteps, setNSteps] = useState(1000);

    // Partial Derivative
    const [multiFuncStr, setMultiFuncStr] = useState('x^2 + y^2');
    const [varToDiff, setVarToDiff] = useState('x');
    const [yVal, setYVal] = useState(1);

    const [result, setResult] = useState(null);

    const parseFunc = (str) => {
        try {
            // Replace ^ with ** for JS
            let jsStr = str.replace(/\^/g, '**');
            // Support sin, cos, etc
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

    const parseMultiFunc = (str) => {
        try {
            let jsStr = str.replace(/\^/g, '**');
            const mathFuncs = ['sin', 'cos', 'tan', 'exp', 'log', 'sqrt', 'pow', 'abs', 'PI', 'E'];
            mathFuncs.forEach(fn => {
                const regex = new RegExp(`\\b${fn}\\b`, 'g');
                jsStr = jsStr.replace(regex, `Math.${fn}`);
            });
            return new Function('x', 'y', `return ${jsStr};`);
        } catch (e) {
            return null;
        }
    };

    const calculate = () => {
        const h = parseFloat(hVal);

        if (mode === 'derivative') {
            const f = parseFunc(funcStr);
            const x = parseFloat(xVal);
            if (!f || isNaN(x) || isNaN(h)) { setResult({ error: "Invalid Input" }); return; }

            try {
                // Central Difference: (f(x+h) - f(x-h)) / 2h
                const val = (f(x + h) - f(x - h)) / (2 * h);
                setResult({ value: val, type: 'derivative' });
            } catch (e) { setResult({ error: "Evaluation Error" }); }

        } else if (mode === 'integral') {
            const f = parseFunc(funcStr);
            const a = parseFloat(aLim);
            const b = parseFloat(bLim);
            const n = parseInt(nSteps);
            if (!f || isNaN(a) || isNaN(b) || isNaN(n) || n <= 0) { setResult({ error: "Invalid Input" }); return; }

            try {
                // Simpson's Rule
                const dx = (b - a) / n;
                let sum = f(a) + f(b);
                for (let i = 1; i < n; i++) {
                    const x = a + i * dx;
                    sum += (i % 2 === 0 ? 2 : 4) * f(x);
                }
                const val = (dx / 3) * sum;
                setResult({ value: val, type: 'integral' });
            } catch (e) { setResult({ error: "Evaluation Error" }); }

        } else if (mode === 'limit') {
            const f = parseFunc(funcStr);
            const x = parseFloat(xVal);
            if (!f || isNaN(x)) { setResult({ error: "Invalid Input" }); return; }

            try {
                // Check Left and Right limits
                const left = f(x - h);
                const right = f(x + h);
                const val = f(x); // Might be undefined or NaN

                let limitVal = (left + right) / 2;
                let continuity = "Continuous";

                if (Math.abs(left - right) > 1e-4) {
                    continuity = "Discontinuous (Jump)";
                    limitVal = "Undefined (L != R)";
                } else if (Math.abs(left) > 1e6 && Math.abs(right) > 1e6) {
                    limitVal = (left > 0) ? "+Infinity" : "-Infinity";
                    continuity = "Infinite Discontinuity";
                }

                setResult({ left, right, limit: limitVal, continuity, type: 'limit' });
            } catch (e) { setResult({ error: "Evaluation Error (Function might be undefined at point)" }); }

        } else if (mode === 'partial') {
            const f = parseMultiFunc(multiFuncStr);
            const x = parseFloat(xVal);
            const y = parseFloat(yVal);
            if (!f || isNaN(x) || isNaN(y)) { setResult({ error: "Invalid Input" }); return; }

            try {
                let val = 0;
                if (varToDiff === 'x') {
                    val = (f(x + h, y) - f(x - h, y)) / (2 * h);
                } else {
                    val = (f(x, y + h) - f(x, y - h)) / (2 * h);
                }
                setResult({ value: val, type: 'partial' });
            } catch (e) { setResult({ error: "Evaluation Error" }); }
        }
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Calculus Calculator</h2>
                <div className="mode-toggle">
                    <button className={mode === 'derivative' ? 'active' : ''} onClick={() => { setMode('derivative'); setResult(null); }}>Derivative</button>
                    <button className={mode === 'integral' ? 'active' : ''} onClick={() => { setMode('integral'); setResult(null); }}>Integral</button>
                    <button className={mode === 'limit' ? 'active' : ''} onClick={() => { setMode('limit'); setResult(null); }}>Limit</button>
                    <button className={mode === 'partial' ? 'active' : ''} onClick={() => { setMode('partial'); setResult(null); }}>Partial Diff</button>
                </div>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    {mode === 'partial' ? (
                        <>
                            <div className="input-group">
                                <label>Function f(x, y)</label>
                                <input value={multiFuncStr} onChange={(e) => setMultiFuncStr(e.target.value)} className="calculator-input" />
                            </div>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label>x Value</label>
                                    <input type="number" value={xVal} onChange={(e) => setXVal(e.target.value)} />
                                </div>
                                <div className="input-group">
                                    <label>y Value</label>
                                    <input type="number" value={yVal} onChange={(e) => setYVal(e.target.value)} />
                                </div>
                                <div className="input-group">
                                    <label>Diff w.r.t</label>
                                    <select value={varToDiff} onChange={(e) => setVarToDiff(e.target.value)} className="calculator-input">
                                        <option value="x">x</option>
                                        <option value="y">y</option>
                                    </select>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="input-group">
                            <label>Function f(x)</label>
                            <input value={funcStr} onChange={(e) => setFuncStr(e.target.value)} className="calculator-input" />
                            <small style={{ color: '#666' }}>Use standard JS math: sin(x), exp(x), x^2, etc.</small>
                        </div>
                    )}

                    {mode === 'derivative' && (
                        <div className="edu-row">
                            <div className="input-group">
                                <label>Point (x)</label>
                                <input type="number" value={xVal} onChange={(e) => setXVal(e.target.value)} />
                            </div>
                            <div className="input-group">
                                <label>Step (h)</label>
                                <input type="number" value={hVal} step="0.00001" onChange={(e) => setHVal(e.target.value)} />
                            </div>
                        </div>
                    )}

                    {mode === 'limit' && (
                        <div className="edu-row">
                            <div className="input-group">
                                <label>Limit at x →</label>
                                <input type="number" value={xVal} onChange={(e) => setXVal(e.target.value)} />
                            </div>
                            <div className="input-group">
                                <label>Close Delta (h)</label>
                                <input type="number" value={hVal} step="0.00001" onChange={(e) => setHVal(e.target.value)} />
                            </div>
                        </div>
                    )}

                    {mode === 'integral' && (
                        <div className="edu-row">
                            <div className="input-group">
                                <label>Lower (a)</label>
                                <input type="number" value={aLim} onChange={(e) => setALim(e.target.value)} />
                            </div>
                            <div className="input-group">
                                <label>Upper (b)</label>
                                <input type="number" value={bLim} onChange={(e) => setBLim(e.target.value)} />
                            </div>
                            <div className="input-group">
                                <label>Steps (n)</label>
                                <input type="number" value={nSteps} onChange={(e) => setNSteps(e.target.value)} />
                            </div>
                        </div>
                    )}

                    <button onClick={calculate} className="edu-action">Calculate</button>
                </div>

                {result && (
                    <div className="calculator-results">
                        {result.error ? (
                            <div className="result-card error">{result.error}</div>
                        ) : (
                            <>
                                {result.type === 'limit' ? (
                                    <div className="edu-grid">
                                        <div className="result-card primary">
                                            <div className="result-label">Limit Value</div>
                                            <div className="result-value primary-value">
                                                {typeof result.limit === 'string' ? result.limit : result.limit.toFixed(5)}
                                            </div>
                                        </div>
                                        <div className="result-card">
                                            <div className="result-label">Left Limit</div>
                                            <div className="result-value">{result.left.toFixed(5)}</div>
                                        </div>
                                        <div className="result-card">
                                            <div className="result-label">Right Limit</div>
                                            <div className="result-value">{result.right.toFixed(5)}</div>
                                        </div>
                                        <div className="result-card">
                                            <div className="result-label">Continuity</div>
                                            <div className="result-value">{result.continuity}</div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="result-card primary">
                                        <div className="result-label">
                                            {result.type === 'derivative' ? "f'(x) Value" :
                                                result.type === 'partial' ? `∂f/∂${varToDiff} Value` :
                                                    "Definite Integral Result"}
                                        </div>
                                        <div className="result-value big-number">{result.value.toFixed(5)}</div>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default CalculusTool;
