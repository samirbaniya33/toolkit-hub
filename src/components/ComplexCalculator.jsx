import { useState } from 'react';
import './EducationCalculator.css';

const ComplexCalculator = () => {
    const [mode, setMode] = useState('arithmetic');

    // Arithmetic
    const [z1, setZ1] = useState({ r: 0, i: 0 });
    const [z2, setZ2] = useState({ r: 0, i: 0 });
    const [result, setResult] = useState(null);

    // Conversion
    const [rect, setRect] = useState({ x: 0, y: 0 });
    const [polar, setPolar] = useState({ r: 0, theta: 0 }); // theta in degrees
    const [conversionResult, setConversionResult] = useState(null);

    const handleCalc = (op) => {
        let res = { r: 0, i: 0 };
        if (op === '+') {
            res = { r: z1.r + z2.r, i: z1.i + z2.i };
        } else if (op === '-') {
            res = { r: z1.r - z2.r, i: z1.i - z2.i };
        } else if (op === '*') {
            // (a+bi)(c+di) = (ac-bd) + (ad+bc)i
            res = { r: z1.r * z2.r - z1.i * z2.i, i: z1.r * z2.i + z1.i * z2.r };
        } else if (op === '/') {
            // (a+bi)/(c+di) = ((ac+bd) + (bc-ad)i)/(c^2+d^2)
            const denom = z2.r * z2.r + z2.i * z2.i;
            if (denom === 0) {
                setResult({ error: "Division by zero" });
                return;
            }
            res = {
                r: (z1.r * z2.r + z1.i * z2.i) / denom,
                i: (z1.i * z2.r - z1.r * z2.i) / denom
            };
        }
        setResult(res);
    };

    const toPolar = () => {
        const r = Math.sqrt(rect.x * rect.x + rect.y * rect.y);
        const thetaRad = Math.atan2(rect.y, rect.x);
        const thetaDeg = (thetaRad * 180) / Math.PI;
        setConversionResult({ r, theta: thetaDeg, type: 'polar' });
    };

    const toRect = () => {
        const thetaRad = (polar.theta * Math.PI) / 180;
        const x = polar.r * Math.cos(thetaRad);
        const y = polar.r * Math.sin(thetaRad);
        setConversionResult({ x, y, type: 'rect' });
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Complex Number Calculator</h2>
                <div className="mode-toggle">
                    <button className={mode === 'arithmetic' ? 'active' : ''} onClick={() => setMode('arithmetic')}>Arithmetic</button>
                    <button className={mode === 'conversion' ? 'active' : ''} onClick={() => setMode('conversion')}>Polar  Rect</button>
                </div>
            </div>

            {mode === 'arithmetic' && (
                <div className="calculator-body">
                    <div className="edu-row">
                        <div className="input-group">
                            <label>Z1 Real</label>
                            <input type="number" value={z1.r} onChange={(e) => setZ1({ ...z1, r: parseFloat(e.target.value) || 0 })} />
                        </div>
                        <div className="input-group">
                            <label>Z1 Imag</label>
                            <input type="number" value={z1.i} onChange={(e) => setZ1({ ...z1, i: parseFloat(e.target.value) || 0 })} />
                        </div>
                    </div>
                    <div className="edu-row">
                        <div className="input-group">
                            <label>Z2 Real</label>
                            <input type="number" value={z2.r} onChange={(e) => setZ2({ ...z2, r: parseFloat(e.target.value) || 0 })} />
                        </div>
                        <div className="input-group">
                            <label>Z2 Imag</label>
                            <input type="number" value={z2.i} onChange={(e) => setZ2({ ...z2, i: parseFloat(e.target.value) || 0 })} />
                        </div>
                    </div>
                    <div className="edu-actions">
                        <button onClick={() => handleCalc('+')}>Add (+)</button>
                        <button onClick={() => handleCalc('-')}>Subtract (-)</button>
                        <button onClick={() => handleCalc('*')}>Multiply (*)</button>
                        <button onClick={() => handleCalc('/')}>Divide (/)</button>
                    </div>
                    {result && (
                        <div className="calculator-results">
                            <div className="result-card">
                                {result.error ? (
                                    <span className="error">{result.error}</span>
                                ) : (
                                    <>
                                        <div className="result-label">Result</div>
                                        <div className="result-value">
                                            {result.r.toFixed(4)} {result.i >= 0 ? '+' : '-'} {Math.abs(result.i).toFixed(4)}i
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {mode === 'conversion' && (
                <div className="calculator-body">
                    <div className="edu-section">
                        <h3>Rectangular (a + bi) to Polar (r ∠ θ)</h3>
                        <div className="edu-row">
                            <input type="number" placeholder="Real (x)" value={rect.x} onChange={(e) => setRect({ ...rect, x: parseFloat(e.target.value) || 0 })} />
                            <input type="number" placeholder="Imag (y)" value={rect.y} onChange={(e) => setRect({ ...rect, y: parseFloat(e.target.value) || 0 })} />
                            <button onClick={toPolar}>Convert →</button>
                        </div>
                    </div>
                    <div className="edu-section">
                        <h3>Polar (r ∠ θ) to Rectangular (a + bi)</h3>
                        <div className="edu-row">
                            <input type="number" placeholder="Radius (r)" value={polar.r} onChange={(e) => setPolar({ ...polar, r: parseFloat(e.target.value) || 0 })} />
                            <input type="number" placeholder="Angle (deg)" value={polar.theta} onChange={(e) => setPolar({ ...polar, theta: parseFloat(e.target.value) || 0 })} />
                            <button onClick={toRect}>Convert →</button>
                        </div>
                    </div>
                    {conversionResult && (
                        <div className="calculator-results">
                            <div className="result-card">
                                <div className="result-label">Converted Value</div>
                                <div className="result-value">
                                    {conversionResult.type === 'polar' ? (
                                        `${conversionResult.r.toFixed(4)} ∠ ${conversionResult.theta.toFixed(4)}°`
                                    ) : (
                                        `${conversionResult.x.toFixed(4)} ${conversionResult.y >= 0 ? '+' : '−'} ${Math.abs(conversionResult.y).toFixed(4)}i`
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default ComplexCalculator;
