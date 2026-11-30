import { useState, useEffect } from 'react';
import './EducationCalculator.css';

const GeometryCoordinateCalculator = () => {
    const [mode, setMode] = useState('line');

    // Line Inputs
    const [x1, setX1] = useState(0);
    const [y1, setY1] = useState(0);
    const [x2, setX2] = useState(1);
    const [y2, setY2] = useState(1);

    // Circle Inputs (General Form: x^2 + y^2 + Dx + Ey + F = 0)
    const [cD, setCD] = useState(0);
    const [cE, setCE] = useState(0);
    const [cF, setCF] = useState(-1);

    // Parabola Inputs (Vertex (h,k), p)
    const [pH, setPH] = useState(0);
    const [pK, setPK] = useState(0);
    const [pP, setPP] = useState(1);

    const [result, setResult] = useState(null);

    const calculate = () => {
        if (mode === 'line') {
            const dx = parseFloat(x2) - parseFloat(x1);
            const dy = parseFloat(y2) - parseFloat(y1);

            const dist = Math.sqrt(dx * dx + dy * dy);
            const mid = { x: (parseFloat(x1) + parseFloat(x2)) / 2, y: (parseFloat(y1) + parseFloat(y2)) / 2 };

            let slope = "Undefined";
            let eq = "";
            const m = dy / dx;

            if (Math.abs(dx) < 1e-9) {
                eq = `x = ${x1}`;
            } else {
                slope = m.toFixed(4);
                // y - y1 = m(x - x1) => y = mx - mx1 + y1
                const c = parseFloat(y1) - m * parseFloat(x1);
                eq = `y = ${m.toFixed(2)}x ${c >= 0 ? '+' : '-'} ${Math.abs(c).toFixed(2)}`;
            }

            setResult({ dist, mid, slope, eq });

        } else if (mode === 'circle') {
            // x^2 + y^2 + Dx + Ey + F = 0
            // (x + D/2)^2 + (y + E/2)^2 = -F + D^2/4 + E^2/4
            const D = parseFloat(cD);
            const E = parseFloat(cE);
            const F = parseFloat(cF);

            const h = -D / 2;
            const k = -E / 2;
            const rSq = -F + (D * D) / 4 + (E * E) / 4;

            if (rSq < 0) { setResult({ error: "Standard Equation is imaginary (Negative Radius Squared)" }); return; }

            const r = Math.sqrt(rSq);
            setResult({ center: { x: h, y: k }, radius: r, area: Math.PI * rSq, circum: 2 * Math.PI * r });

        } else if (mode === 'parabola') {
            // Vertex (h,k), distance to focus p.
            // Vertical axis assumed: (x-h)^2 = 4p(y-k)
            const h = parseFloat(pH);
            const k = parseFloat(pK);
            const p = parseFloat(pP);

            setResult({
                vertex: { x: h, y: k },
                focus: { x: h, y: k + p },
                directrix: `y = ${k - p}`,
                eq: `(x - ${h})^2 = ${4 * p}(y - ${k})`
            });
        }
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Coordinate Geometry Solver</h2>
                <div className="mode-toggle">
                    <button className={mode === 'line' ? 'active' : ''} onClick={() => { setMode('line'); setResult(null); }}>Line</button>
                    <button className={mode === 'circle' ? 'active' : ''} onClick={() => { setMode('circle'); setResult(null); }}>Circle</button>
                    <button className={mode === 'parabola' ? 'active' : ''} onClick={() => { setMode('parabola'); setResult(null); }}>Parabola</button>
                </div>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    {mode === 'line' && (
                        <div className="edu-row">
                            <div className="input-group"><label>Point 1 (x1, y1)</label><div style={{ display: 'flex', gap: '5px' }}><input type="number" value={x1} onChange={e => setX1(e.target.value)} placeholder="x1" /><input type="number" value={y1} onChange={e => setY1(e.target.value)} placeholder="y1" /></div></div>
                            <div className="input-group"><label>Point 2 (x2, y2)</label><div style={{ display: 'flex', gap: '5px' }}><input type="number" value={x2} onChange={e => setX2(e.target.value)} placeholder="x2" /><input type="number" value={y2} onChange={e => setY2(e.target.value)} placeholder="y2" /></div></div>
                        </div>
                    )}
                    {mode === 'circle' && (
                        <>
                            <p>From General Eq: x² + y² + Dx + Ey + F = 0</p>
                            <div className="edu-row">
                                <div className="input-group"><label>D</label><input type="number" value={cD} onChange={e => setCD(e.target.value)} /></div>
                                <div className="input-group"><label>E</label><input type="number" value={cE} onChange={e => setCE(e.target.value)} /></div>
                                <div className="input-group"><label>F</label><input type="number" value={cF} onChange={e => setCF(e.target.value)} /></div>
                            </div>
                        </>
                    )}
                    {mode === 'parabola' && (
                        <>
                            <div className="edu-row">
                                <div className="input-group"><label>Vertex h</label><input type="number" value={pH} onChange={e => setPH(e.target.value)} /></div>
                                <div className="input-group"><label>Vertex k</label><input type="number" value={pK} onChange={e => setPK(e.target.value)} /></div>
                                <div className="input-group"><label>Focus Dist p</label><input type="number" value={pP} onChange={e => setPP(e.target.value)} /></div>
                            </div>
                            <small>Vertical Axis Parabola</small>
                        </>
                    )}
                    <button onClick={calculate} className="edu-action">Calculate</button>
                </div>

                {result && (
                    <div className="calculator-results">
                        {result.error ? (
                            <div className="result-card error">{result.error}</div>
                        ) : mode === 'line' ? (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Distance</div>
                                    <div className="result-value primary-value">{result.dist.toFixed(4)}</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Slope (m)</div>
                                    <div className="result-value">{result.slope}</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Midpoint</div>
                                    <div className="result-value">({result.mid.x.toFixed(2)}, {result.mid.y.toFixed(2)})</div>
                                </div>
                                <div className="result-card full-width">
                                    <div className="result-label">Equation</div>
                                    <div className="result-value">{result.eq}</div>
                                </div>
                            </div>
                        ) : mode === 'circle' ? (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Radius</div>
                                    <div className="result-value primary-value">{result.radius.toFixed(4)}</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Center</div>
                                    <div className="result-value">({result.center.x}, {result.center.y})</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Area</div>
                                    <div className="result-value">{result.area.toFixed(4)}</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Circumference</div>
                                    <div className="result-value">{result.circum.toFixed(4)}</div>
                                </div>
                            </div>
                        ) : (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Standard Equation</div>
                                    <div className="result-value primary-value" style={{ fontSize: '0.9em' }}>{result.eq}</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Focus</div>
                                    <div className="result-value">({result.focus.x}, {result.focus.y})</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Directrix</div>
                                    <div className="result-value">{result.directrix}</div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default GeometryCoordinateCalculator;
