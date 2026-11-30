import { useState } from 'react';
import './EducationCalculator.css';

const ComplexNumberCalculator = () => {
    const [mode, setMode] = useState('arithmetic');

    // Arithmetic
    const [z1Re, setZ1Re] = useState(3);
    const [z1Im, setZ1Im] = useState(4);
    const [z2Re, setZ2Re] = useState(1);
    const [z2Im, setZ2Im] = useState(2);
    const [operation, setOperation] = useState('add');

    // Polar conversion
    const [polarR, setPolarR] = useState(5);
    const [polarTheta, setPolarTheta] = useState(53.13);

    const [result, setResult] = useState(null);

    const calculate = () => {
        const a1 = parseFloat(z1Re), b1 = parseFloat(z1Im);
        const a2 = parseFloat(z2Re), b2 = parseFloat(z2Im);

        if (mode === 'arithmetic') {
            let re = 0, im = 0;

            switch (operation) {
                case 'add':
                    re = a1 + a2;
                    im = b1 + b2;
                    break;
                case 'subtract':
                    re = a1 - a2;
                    im = b1 - b2;
                    break;
                case 'multiply':
                    re = a1 * a2 - b1 * b2;
                    im = a1 * b2 + b1 * a2;
                    break;
                case 'divide':
                    const denom = a2 * a2 + b2 * b2;
                    if (denom === 0) { setResult({ error: "Division by zero" }); return; }
                    re = (a1 * a2 + b1 * b2) / denom;
                    im = (b1 * a2 - a1 * b2) / denom;
                    break;
            }

            // Also compute properties of z1
            const mag1 = Math.sqrt(a1 * a1 + b1 * b1);
            const arg1 = Math.atan2(b1, a1) * 180 / Math.PI;
            const conj1 = { re: a1, im: -b1 };

            setResult({ re, im, mag1, arg1, conj1 });

        } else if (mode === 'polar') {
            const r = parseFloat(polarR);
            const theta = parseFloat(polarTheta) * Math.PI / 180;

            const re = r * Math.cos(theta);
            const im = r * Math.sin(theta);

            setResult({ re, im, r, thetaDeg: parseFloat(polarTheta) });

        } else if (mode === 'powers') {
            // z^n using De Moivre's theorem
            const r = Math.sqrt(a1 * a1 + b1 * b1);
            const theta = Math.atan2(b1, a1);
            const n = parseInt(z2Re); // Use z2Re as power

            const rn = Math.pow(r, n);
            const re = rn * Math.cos(n * theta);
            const im = rn * Math.sin(n * theta);

            setResult({ re, im, power: n, originalMag: r, originalArg: theta * 180 / Math.PI });
        }
    };

    const formatComplex = (re, im) => {
        const sign = im >= 0 ? '+' : '-';
        return `${re.toFixed(4)} ${sign} ${Math.abs(im).toFixed(4)}i`;
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Complex Number Calculator</h2>
                <div className="mode-toggle">
                    <button className={mode === 'arithmetic' ? 'active' : ''} onClick={() => { setMode('arithmetic'); setResult(null); }}>Arithmetic</button>
                    <button className={mode === 'polar' ? 'active' : ''} onClick={() => { setMode('polar'); setResult(null); }}>Polar  Rect</button>
                    <button className={mode === 'powers' ? 'active' : ''} onClick={() => { setMode('powers'); setResult(null); }}>Powers</button>
                </div>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    {mode === 'arithmetic' && (
                        <>
                            <div className="edu-row">
                                <div className="input-group"><label>z₁ Real</label><input type="number" value={z1Re} onChange={(e) => setZ1Re(e.target.value)} /></div>
                                <div className="input-group"><label>z₁ Imag</label><input type="number" value={z1Im} onChange={(e) => setZ1Im(e.target.value)} /></div>
                            </div>
                            <div className="input-group">
                                <label>Operation</label>
                                <select value={operation} onChange={(e) => setOperation(e.target.value)}>
                                    <option value="add">Add (+)</option>
                                    <option value="subtract">Subtract (−)</option>
                                    <option value="multiply">Multiply (×)</option>
                                    <option value="divide">Divide (÷)</option>
                                </select>
                            </div>
                            <div className="edu-row">
                                <div className="input-group"><label>z₂ Real</label><input type="number" value={z2Re} onChange={(e) => setZ2Re(e.target.value)} /></div>
                                <div className="input-group"><label>z₂ Imag</label><input type="number" value={z2Im} onChange={(e) => setZ2Im(e.target.value)} /></div>
                            </div>
                        </>
                    )}

                    {mode === 'polar' && (
                        <div className="edu-row">
                            <div className="input-group"><label>Magnitude (r)</label><input type="number" value={polarR} onChange={(e) => setPolarR(e.target.value)} /></div>
                            <div className="input-group"><label>Angle θ (degrees)</label><input type="number" value={polarTheta} onChange={(e) => setPolarTheta(e.target.value)} /></div>
                        </div>
                    )}

                    {mode === 'powers' && (
                        <>
                            <div className="edu-row">
                                <div className="input-group"><label>z Real</label><input type="number" value={z1Re} onChange={(e) => setZ1Re(e.target.value)} /></div>
                                <div className="input-group"><label>z Imag</label><input type="number" value={z1Im} onChange={(e) => setZ1Im(e.target.value)} /></div>
                            </div>
                            <div className="input-group"><label>Power (n)</label><input type="number" value={z2Re} onChange={(e) => setZ2Re(e.target.value)} /></div>
                        </>
                    )}

                    <button onClick={calculate} className="edu-action">Calculate</button>
                </div>

                {result && (
                    <div className="calculator-results">
                        {result.error ? (
                            <div className="result-card error">{result.error}</div>
                        ) : (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Result</div>
                                    <div className="result-value primary-value" style={{ fontSize: '1.1em' }}>{formatComplex(result.re, result.im)}</div>
                                </div>
                                {mode === 'arithmetic' && (
                                    <>
                                        <div className="result-card">
                                            <div className="result-label">|z₁| (Magnitude)</div>
                                            <div className="result-value">{result.mag1.toFixed(4)}</div>
                                        </div>
                                        <div className="result-card">
                                            <div className="result-label">arg(z₁) (Argument)</div>
                                            <div className="result-value">{result.arg1.toFixed(2)}°</div>
                                        </div>
                                        <div className="result-card">
                                            <div className="result-label">z₁* (Conjugate)</div>
                                            <div className="result-value">{formatComplex(result.conj1.re, result.conj1.im)}</div>
                                        </div>
                                    </>
                                )}
                                {mode === 'polar' && (
                                    <div className="result-card">
                                        <div className="result-label">Polar Form</div>
                                        <div className="result-value">{result.r}(cos {result.thetaDeg}° + i sin {result.thetaDeg}°)</div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ComplexNumberCalculator;
