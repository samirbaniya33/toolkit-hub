import { useState, useEffect } from 'react';
import './EducationCalculator.css';

const SystemSolver = () => {
    const [mode, setMode] = useState('linear2');

    // Linear 2x2
    const [l2, setL2] = useState({ a1: 1, b1: 1, c1: 5, a2: 2, b2: -1, c2: 1 });

    // Linear 3x3
    const [l3, setL3] = useState({
        a1: 1, b1: 1, c1: 1, d1: 6,
        a2: 0, b2: 2, c2: 5, d2: -4,
        a3: 2, b3: 5, c3: -1, d3: 27
    });

    // Nonlinear
    const [nl, setNl] = useState({ f: 'x*x + y*y - 4', g: 'x - y', x0: 1, y0: 1 });

    const [result, setResult] = useState(null);

    const solveLinear2 = () => {
        const { a1, b1, c1, a2, b2, c2 } = l2;
        const det = a1 * b2 - a2 * b1;
        if (Math.abs(det) < 1e-9) {
            setResult({ error: "No unique solution (Determinant is 0)" });
            return;
        }
        const x = (c1 * b2 - c2 * b1) / det;
        const y = (a1 * c2 - a2 * c1) / det;
        setResult({ x, y });
    };

    const solveLinear3 = () => {
        const { a1, b1, c1, d1, a2, b2, c2, d2, a3, b3, c3, d3 } = l3;
        // Cramer's rule or elimination. Let's use Cramer's for simplicity.
        const det = a1 * (b2 * c3 - b3 * c2) - b1 * (a2 * c3 - a3 * c2) + c1 * (a2 * b3 - a3 * b2);

        if (Math.abs(det) < 1e-9) {
            setResult({ error: "No unique solution (Determinant is 0)" });
            return;
        }

        const dx = d1 * (b2 * c3 - b3 * c2) - b1 * (d2 * c3 - d3 * c2) + c1 * (d2 * b3 - d3 * b2);
        const dy = a1 * (d2 * c3 - d3 * c2) - d1 * (a2 * c3 - a3 * c2) + c1 * (a2 * d3 - a3 * d2);
        const dz = a1 * (b2 * d3 - b3 * d2) - b1 * (a2 * d3 - a3 * d2) + d1 * (a2 * b3 - a3 * b2);

        setResult({ x: dx / det, y: dy / det, z: dz / det });
    };

    const solveNonlinear = () => {
        // Newton-Raphson for 2 variables
        const { f, g, x0, y0 } = nl;
        const maxIter = 50;
        const tol = 1e-6;
        const h = 1e-5;

        // Parse functions
        let F, G;
        try {
            // Replace math functions
            const mathFuncs = ['sin', 'cos', 'tan', 'exp', 'log', 'sqrt', 'pow', 'abs'];
            let fStr = f, gStr = g;
            mathFuncs.forEach(fn => {
                fStr = fStr.replace(new RegExp(`\\b${fn}\\b`, 'g'), `Math.${fn}`);
                gStr = gStr.replace(new RegExp(`\\b${fn}\\b`, 'g'), `Math.${fn}`);
            });

            F = new Function('x', 'y', `return ${fStr};`);
            G = new Function('x', 'y', `return ${gStr};`);
        } catch (e) {
            setResult({ error: "Invalid function syntax" });
            return;
        }

        let currX = parseFloat(x0);
        let currY = parseFloat(y0);

        for (let i = 0; i < maxIter; i++) {
            let fVal, gVal;
            try {
                fVal = F(currX, currY);
                gVal = G(currX, currY);
            } catch (e) {
                setResult({ error: "Evaluation error" });
                return;
            }

            if (isNaN(fVal) || isNaN(gVal)) {
                setResult({ error: "Values became NaN. Try different guess." });
                return;
            }

            if (Math.abs(fVal) < tol && Math.abs(gVal) < tol) {
                setResult({ x: currX, y: currY, iter: i });
                return;
            }

            // Jacobian
            // df/dx ~ (F(x+h, y) - F(x,y))/h
            const dfdx = (F(currX + h, currY) - fVal) / h;
            const dfdy = (F(currX, currY + h) - fVal) / h;
            const dgdx = (G(currX + h, currY) - gVal) / h;
            const dgdy = (G(currX, currY + h) - gVal) / h;

            const detJ = dfdx * dgdy - dfdy * dgdx;
            if (Math.abs(detJ) < 1e-12) {
                setResult({ error: "Jacobian is singular (det=0). Try different guess." });
                return;
            }

            const deltaX = (fVal * dgdy - gVal * dfdy) / detJ;
            const deltaY = (gVal * dfdx - fVal * dgdx) / detJ;

            currX -= deltaX;
            currY -= deltaY;
        }

        setResult({ error: "Method did not converge within 50 iterations" });
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>System of Equations Solver</h2>
                <div className="mode-toggle">
                    <button className={mode === 'linear2' ? 'active' : ''} onClick={() => { setMode('linear2'); setResult(null); }}>Linear 2x2</button>
                    <button className={mode === 'linear3' ? 'active' : ''} onClick={() => { setMode('linear3'); setResult(null); }}>Linear 3x3</button>
                    <button className={mode === 'nonlinear' ? 'active' : ''} onClick={() => { setMode('nonlinear'); setResult(null); }}>Nonlinear</button>
                </div>
            </div>

            <div className="calculator-body">
                {mode === 'linear2' && (
                    <div className="system-inputs">
                        <div className="edu-row">
                            <input type="number" value={l2.a1} onChange={(e) => setL2({ ...l2, a1: e.target.value })} className="short-input" /> x +
                            <input type="number" value={l2.b1} onChange={(e) => setL2({ ...l2, b1: e.target.value })} className="short-input" /> y =
                            <input type="number" value={l2.c1} onChange={(e) => setL2({ ...l2, c1: e.target.value })} className="short-input" />
                        </div>
                        <div className="edu-row">
                            <input type="number" value={l2.a2} onChange={(e) => setL2({ ...l2, a2: e.target.value })} className="short-input" /> x +
                            <input type="number" value={l2.b2} onChange={(e) => setL2({ ...l2, b2: e.target.value })} className="short-input" /> y =
                            <input type="number" value={l2.c2} onChange={(e) => setL2({ ...l2, c2: e.target.value })} className="short-input" />
                        </div>
                        <button onClick={solveLinear2} className="edu-action">Solve</button>
                    </div>
                )}

                {mode === 'linear3' && (
                    <div className="system-inputs">
                        <div className="edu-row">
                            <input type="number" value={l3.a1} onChange={(e) => setL3({ ...l3, a1: e.target.value })} className="short-input" /> x +
                            <input type="number" value={l3.b1} onChange={(e) => setL3({ ...l3, b1: e.target.value })} className="short-input" /> y +
                            <input type="number" value={l3.c1} onChange={(e) => setL3({ ...l3, c1: e.target.value })} className="short-input" /> z =
                            <input type="number" value={l3.d1} onChange={(e) => setL3({ ...l3, d1: e.target.value })} className="short-input" />
                        </div>
                        <div className="edu-row">
                            <input type="number" value={l3.a2} onChange={(e) => setL3({ ...l3, a2: e.target.value })} className="short-input" /> x +
                            <input type="number" value={l3.b2} onChange={(e) => setL3({ ...l3, b2: e.target.value })} className="short-input" /> y +
                            <input type="number" value={l3.c2} onChange={(e) => setL3({ ...l3, c2: e.target.value })} className="short-input" /> z =
                            <input type="number" value={l3.d2} onChange={(e) => setL3({ ...l3, d2: e.target.value })} className="short-input" />
                        </div>
                        <div className="edu-row">
                            <input type="number" value={l3.a3} onChange={(e) => setL3({ ...l3, a3: e.target.value })} className="short-input" /> x +
                            <input type="number" value={l3.b3} onChange={(e) => setL3({ ...l3, b3: e.target.value })} className="short-input" /> y +
                            <input type="number" value={l3.c3} onChange={(e) => setL3({ ...l3, c3: e.target.value })} className="short-input" /> z =
                            <input type="number" value={l3.d3} onChange={(e) => setL3({ ...l3, d3: e.target.value })} className="short-input" />
                        </div>
                        <button onClick={solveLinear3} className="edu-action">Solve</button>
                    </div>
                )}

                {mode === 'nonlinear' && (
                    <div className="system-inputs">
                        <p>Enter functions f(x,y) = 0 and g(x,y) = 0</p>
                        <div className="input-group">
                            <label>f(x, y) = 0</label>
                            <input type="text" value={nl.f} onChange={(e) => setNl({ ...nl, f: e.target.value })} className="calculator-input" placeholder="e.g. x*x + y*y - 4" />
                        </div>
                        <div className="input-group">
                            <label>g(x, y) = 0</label>
                            <input type="text" value={nl.g} onChange={(e) => setNl({ ...nl, g: e.target.value })} className="calculator-input" placeholder="e.g. x - y" />
                        </div>
                        <div className="edu-row">
                            <div className="input-group">
                                <label>Initial Guess X</label>
                                <input type="number" value={nl.x0} onChange={(e) => setNl({ ...nl, x0: e.target.value })} />
                            </div>
                            <div className="input-group">
                                <label>Initial Guess Y</label>
                                <input type="number" value={nl.y0} onChange={(e) => setNl({ ...nl, y0: e.target.value })} />
                            </div>
                        </div>
                        <button onClick={solveNonlinear} className="edu-action">Solve (Newton-Raphson)</button>
                    </div>
                )}

                {result && (
                    <div className="calculator-results">
                        {result.error ? (
                            <div className="result-card error">{result.error}</div>
                        ) : (
                            <div className="result-card">
                                <div className="result-label">Solution</div>
                                <div className="result-value">
                                    {result.x !== undefined && <div>x = {result.x.toFixed(4)}</div>}
                                    {result.y !== undefined && <div>y = {result.y.toFixed(4)}</div>}
                                    {result.z !== undefined && <div>z = {result.z.toFixed(4)}</div>}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default SystemSolver;
