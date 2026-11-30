import { useState, useEffect } from 'react';
import './EducationCalculator.css';

const TriangleSolver = () => {
    const [mode, setMode] = useState('SSS');

    // Inputs
    // a, b, c (Sides)
    // A, B, C (Angles in degrees)
    const [sA, setSA] = useState(3);
    const [sB, setSB] = useState(4);
    const [sC, setSC] = useState(5);
    const [angA, setAngA] = useState(36.87);
    const [angB, setAngB] = useState(53.13);
    const [angC, setAngC] = useState(90);

    const [result, setResult] = useState(null);

    const toRad = deg => deg * Math.PI / 180;
    const toDeg = rad => rad * 180 / Math.PI;

    const calculate = () => {
        let a, b, c, A, B, C, Area;

        try {
            if (mode === 'SSS') {
                a = parseFloat(sA); b = parseFloat(sB); c = parseFloat(sC);
                if (a + b <= c || a + c <= b || b + c <= a) { setResult({ error: "Invalid Triangle (Triangle Inequality Violated)" }); return; }

                // Law of Cosines
                A = Math.acos(Math.min(1, Math.max(-1, (b * b + c * c - a * a) / (2 * b * c))));
                B = Math.acos(Math.min(1, Math.max(-1, (a * a + c * c - b * b) / (2 * a * c))));
                C = Math.PI - A - B;
            } else if (mode === 'SAS') {
                // Side a, Angle C, Side b
                a = parseFloat(sA); b = parseFloat(sB); C = toRad(parseFloat(angC));

                // Law of Cosines for c
                c = Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(C));

                // Law of Sines for A
                // sinA / a = sinC / c
                A = Math.asin((a * Math.sin(C)) / c);
                B = Math.PI - A - C;
            } else if (mode === 'ASA') {
                // Angle A, Side c, Angle B
                A = toRad(parseFloat(angA)); c = parseFloat(sC); B = toRad(parseFloat(angB));
                C = Math.PI - A - B;
                if (C <= 0) { setResult({ error: "Angles must sum to 180" }); return; }

                // Law of Sines
                a = c * Math.sin(A) / Math.sin(C);
                b = c * Math.sin(B) / Math.sin(C);
            } else if (mode === 'AAS') {
                // Angle A, Angle B, Side a
                A = toRad(parseFloat(angA)); B = toRad(parseFloat(angB)); a = parseFloat(sA);
                C = Math.PI - A - B;
                if (C <= 0) { setResult({ error: "Angles must sum to 180" }); return; }

                b = a * Math.sin(B) / Math.sin(A);
                c = a * Math.sin(C) / Math.sin(A);
            }

            // Calculate Area (Heron's)
            const s = (a + b + c) / 2;
            Area = Math.sqrt(s * (s - a) * (s - b) * (s - c));

            setResult({
                a, b, c,
                A: toDeg(A), B: toDeg(B), C: toDeg(C),
                Area,
                Perimeter: a + b + c
            });

        } catch (e) {
            setResult({ error: "Calculation Error" });
        }
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Triangle Solver</h2>
                <div className="mode-toggle">
                    <button className={mode === 'SSS' ? 'active' : ''} onClick={() => { setMode('SSS'); setResult(null); }}>SSS</button>
                    <button className={mode === 'SAS' ? 'active' : ''} onClick={() => { setMode('SAS'); setResult(null); }}>SAS</button>
                    <button className={mode === 'ASA' ? 'active' : ''} onClick={() => { setMode('ASA'); setResult(null); }}>ASA</button>
                    <button className={mode === 'AAS' ? 'active' : ''} onClick={() => { setMode('AAS'); setResult(null); }}>AAS</button>
                </div>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    {mode === 'SSS' && (
                        <div className="edu-row">
                            <div className="input-group"><label>Side a</label><input type="number" value={sA} onChange={e => setSA(e.target.value)} /></div>
                            <div className="input-group"><label>Side b</label><input type="number" value={sB} onChange={e => setSB(e.target.value)} /></div>
                            <div className="input-group"><label>Side c</label><input type="number" value={sC} onChange={e => setSC(e.target.value)} /></div>
                        </div>
                    )}
                    {mode === 'SAS' && (
                        <div className="edu-row">
                            <div className="input-group"><label>Side a</label><input type="number" value={sA} onChange={e => setSA(e.target.value)} /></div>
                            <div className="input-group"><label>Angle C (°)</label><input type="number" value={angC} onChange={e => setAngC(e.target.value)} /></div>
                            <div className="input-group"><label>Side b</label><input type="number" value={sB} onChange={e => setSB(e.target.value)} /></div>
                            <small>Order: Side-Angle-Side</small>
                        </div>
                    )}
                    {mode === 'ASA' && (
                        <div className="edu-row">
                            <div className="input-group"><label>Angle A (°)</label><input type="number" value={angA} onChange={e => setAngA(e.target.value)} /></div>
                            <div className="input-group"><label>Side c</label><input type="number" value={sC} onChange={e => setSC(e.target.value)} /></div>
                            <div className="input-group"><label>Angle B (°)</label><input type="number" value={angB} onChange={e => setAngB(e.target.value)} /></div>
                            <small>Order: Angle-Side-Angle</small>
                        </div>
                    )}
                    {mode === 'AAS' && (
                        <div className="edu-row">
                            <div className="input-group"><label>Angle A (°)</label><input type="number" value={angA} onChange={e => setAngA(e.target.value)} /></div>
                            <div className="input-group"><label>Angle B (°)</label><input type="number" value={angB} onChange={e => setAngB(e.target.value)} /></div>
                            <div className="input-group"><label>Side a (Opp to A)</label><input type="number" value={sA} onChange={e => setSA(e.target.value)} /></div>
                        </div>
                    )}
                    <button onClick={calculate} className="edu-action">Solve Triangle</button>
                </div>

                {result && (
                    <div className="calculator-results">
                        {result.error ? (
                            <div className="result-card error">{result.error}</div>
                        ) : (
                            <div className="edu-grid">
                                <div className="result-card">
                                    <div className="result-label">Side a</div>
                                    <div className="result-value">{result.a.toFixed(3)}</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Side b</div>
                                    <div className="result-value">{result.b.toFixed(3)}</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Side c</div>
                                    <div className="result-value">{result.c.toFixed(3)}</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Angle A</div>
                                    <div className="result-value">{result.A.toFixed(2)}°</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Angle B</div>
                                    <div className="result-value">{result.B.toFixed(2)}°</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Angle C</div>
                                    <div className="result-value">{result.C.toFixed(2)}°</div>
                                </div>
                                <div className="result-card primary">
                                    <div className="result-label">Area</div>
                                    <div className="result-value primary-value">{result.Area.toFixed(3)}</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Perimeter</div>
                                    <div className="result-value">{result.Perimeter.toFixed(3)}</div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default TriangleSolver;
