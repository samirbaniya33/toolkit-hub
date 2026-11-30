import { useState, useRef, useEffect } from 'react';
import './EducationCalculator.css';

const SpectrophotometryCalculator = () => {
    const [mode, setMode] = useState('beer'); // beer, transmittance, concentration, calibration

    // Beer-Lambert: A = εbc
    const [absorbance, setAbsorbance] = useState(0.5);
    const [molarAbsorptivity, setMolarAbsorptivity] = useState(1000); // L/(mol·cm)
    const [pathLength, setPathLength] = useState(1); // cm
    const [concentration, setConcentration] = useState(0.0005); // M
    const [solveFor, setSolveFor] = useState('A'); // A, ε, b, c

    // Transmittance
    const [transmittance, setTransmittance] = useState(50); // %T

    // Calibration curve data
    const [calibrationData, setCalibrationData] = useState([
        { conc: 0, abs: 0 },
        { conc: 0.1, abs: 0.15 },
        { conc: 0.2, abs: 0.32 },
        { conc: 0.3, abs: 0.45 },
        { conc: 0.4, abs: 0.61 },
        { conc: 0.5, abs: 0.78 }
    ]);
    const [unknownAbs, setUnknownAbs] = useState(0.4);

    const [result, setResult] = useState(null);
    const canvasRef = useRef(null);

    // Linear regression
    const linearRegression = (data) => {
        const n = data.length;
        let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0, sumY2 = 0;

        for (const point of data) {
            sumX += point.conc;
            sumY += point.abs;
            sumXY += point.conc * point.abs;
            sumX2 += point.conc * point.conc;
            sumY2 += point.abs * point.abs;
        }

        const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
        const intercept = (sumY - slope * sumX) / n;

        // R² calculation
        const yMean = sumY / n;
        let ssRes = 0, ssTot = 0;
        for (const point of data) {
            const predicted = slope * point.conc + intercept;
            ssRes += Math.pow(point.abs - predicted, 2);
            ssTot += Math.pow(point.abs - yMean, 2);
        }
        const rSquared = 1 - (ssRes / ssTot);

        return { slope, intercept, rSquared };
    };

    const calculate = () => {
        if (mode === 'beer') {
            const A = parseFloat(absorbance);
            const eps = parseFloat(molarAbsorptivity);
            const b = parseFloat(pathLength);
            const c = parseFloat(concentration);

            let answer, unit;
            if (solveFor === 'A') {
                answer = eps * b * c;
                unit = '(unitless)';
                setResult({ mode: 'beer', solveFor: 'Absorbance (A)', value: answer, unit, formula: 'A = εbc' });
            } else if (solveFor === 'ε') {
                answer = A / (b * c);
                unit = 'L/(mol·cm)';
                setResult({ mode: 'beer', solveFor: 'Molar Absorptivity (ε)', value: answer, unit, formula: 'ε = A/(bc)' });
            } else if (solveFor === 'b') {
                answer = A / (eps * c);
                unit = 'cm';
                setResult({ mode: 'beer', solveFor: 'Path Length (b)', value: answer, unit, formula: 'b = A/(εc)' });
            } else if (solveFor === 'c') {
                answer = A / (eps * b);
                unit = 'M';
                setResult({ mode: 'beer', solveFor: 'Concentration (c)', value: answer, unit, formula: 'c = A/(εb)' });
            }
        } else if (mode === 'transmittance') {
            const T = parseFloat(transmittance) / 100; // Convert %T to decimal
            const A = -Math.log10(T);

            // Additional calculations
            const percentAbsorbance = (1 - T) * 100;

            setResult({
                mode: 'transmittance',
                T: parseFloat(transmittance),
                absorbance: A,
                percentAbsorbance,
                relationship: 'A = -log₁₀(T) = -log₁₀(%T/100)'
            });
        } else if (mode === 'concentration') {
            const A = parseFloat(absorbance);
            const eps = parseFloat(molarAbsorptivity);
            const b = parseFloat(pathLength);

            const c = A / (eps * b);
            const cMM = c * 1000; // mM
            const cUM = c * 1e6; // μM

            setResult({
                mode: 'concentration',
                A,
                epsilon: eps,
                b,
                c,
                cMM,
                cUM
            });
        } else if (mode === 'calibration') {
            const validData = calibrationData.filter(d => !isNaN(d.conc) && !isNaN(d.abs));
            if (validData.length < 2) {
                setResult({ error: 'Need at least 2 data points' });
                return;
            }

            const { slope, intercept, rSquared } = linearRegression(validData);

            // Calculate unknown concentration
            const unknownConc = (parseFloat(unknownAbs) - intercept) / slope;

            setResult({
                mode: 'calibration',
                slope,
                intercept,
                rSquared,
                equation: `A = ${slope.toFixed(4)}c + ${intercept.toFixed(4)}`,
                unknownAbs: parseFloat(unknownAbs),
                unknownConc,
                data: validData
            });
        }
    };

    // Draw calibration curve
    useEffect(() => {
        if (result?.mode === 'calibration' && canvasRef.current) {
            const canvas = canvasRef.current;
            const ctx = canvas.getContext('2d');
            const W = canvas.width;
            const H = canvas.height;
            const padding = 40;

            ctx.clearRect(0, 0, W, H);

            const data = result.data;
            const maxC = Math.max(...data.map(d => d.conc)) * 1.1;
            const maxA = Math.max(...data.map(d => d.abs), result.unknownAbs) * 1.1;

            const scaleX = (c) => padding + (c / maxC) * (W - 2 * padding);
            const scaleY = (a) => H - padding - (a / maxA) * (H - 2 * padding);

            // Draw axes
            ctx.strokeStyle = '#333';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(padding, padding);
            ctx.lineTo(padding, H - padding);
            ctx.lineTo(W - padding, H - padding);
            ctx.stroke();

            // Labels
            ctx.fillStyle = '#333';
            ctx.font = '12px sans-serif';
            ctx.fillText('Concentration', W / 2 - 40, H - 5);
            ctx.save();
            ctx.translate(12, H / 2);
            ctx.rotate(-Math.PI / 2);
            ctx.fillText('Absorbance', -30, 0);
            ctx.restore();

            // Draw regression line
            ctx.strokeStyle = '#3b82f6';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(scaleX(0), scaleY(result.intercept));
            ctx.lineTo(scaleX(maxC), scaleY(result.slope * maxC + result.intercept));
            ctx.stroke();

            // Draw data points
            ctx.fillStyle = '#22c55e';
            for (const point of data) {
                ctx.beginPath();
                ctx.arc(scaleX(point.conc), scaleY(point.abs), 5, 0, Math.PI * 2);
                ctx.fill();
            }

            // Draw unknown point
            if (result.unknownConc > 0) {
                ctx.fillStyle = '#ef4444';
                ctx.beginPath();
                ctx.arc(scaleX(result.unknownConc), scaleY(result.unknownAbs), 7, 0, Math.PI * 2);
                ctx.fill();

                // Dashed lines to axes
                ctx.setLineDash([4, 4]);
                ctx.strokeStyle = '#ef4444';
                ctx.beginPath();
                ctx.moveTo(scaleX(result.unknownConc), scaleY(result.unknownAbs));
                ctx.lineTo(scaleX(result.unknownConc), H - padding);
                ctx.moveTo(scaleX(result.unknownConc), scaleY(result.unknownAbs));
                ctx.lineTo(padding, scaleY(result.unknownAbs));
                ctx.stroke();
                ctx.setLineDash([]);
            }
        }
    }, [result]);

    const updateCalibrationPoint = (idx, field, val) => {
        const newData = [...calibrationData];
        newData[idx][field] = parseFloat(val) || 0;
        setCalibrationData(newData);
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Spectrophotometry Calculator</h2>
                <div className="calculator-inputs">
                    <div className="edu-row" style={{ justifyContent: 'center', marginBottom: '16px' }}>
                        <button className={`edu-action ${mode === 'beer' ? '' : 'secondary'}`} onClick={() => { setMode('beer'); setResult(null); }} style={mode === 'beer' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Beer-Lambert</button>
                        <button className={`edu-action ${mode === 'transmittance' ? '' : 'secondary'}`} onClick={() => { setMode('transmittance'); setResult(null); }} style={mode === 'transmittance' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Transmittance</button>
                        <button className={`edu-action ${mode === 'concentration' ? '' : 'secondary'}`} onClick={() => { setMode('concentration'); setResult(null); }} style={mode === 'concentration' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Concentration</button>
                        <button className={`edu-action ${mode === 'calibration' ? '' : 'secondary'}`} onClick={() => { setMode('calibration'); setResult(null); }} style={mode === 'calibration' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Axis Setup</button>
                    </div>

                    {mode === 'beer' && (
                        <>
                            <div className="edu-note">A = εbc (Beer-Lambert Law)</div>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">Absorbance (A)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={absorbance} onChange={(e) => setAbsorbance(e.target.value)} step="0.01" disabled={solveFor === 'A'} />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">ε (L/mol·cm)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={molarAbsorptivity} onChange={(e) => setMolarAbsorptivity(e.target.value)} disabled={solveFor === 'ε'} />
                                    </div>
                                </div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">Path Length b (cm)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={pathLength} onChange={(e) => setPathLength(e.target.value)} step="0.1" disabled={solveFor === 'b'} />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Concentration c (M)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={concentration} onChange={(e) => setConcentration(e.target.value)} step="0.0001" disabled={solveFor === 'c'} />
                                    </div>
                                </div>
                            </div>
                            <div className="input-group">
                                <label className="input-label">Solve for</label>
                                <div className="input-wrapper">
                                    <select className="calculator-input" value={solveFor} onChange={(e) => setSolveFor(e.target.value)}>
                                        <option value="A">Absorbance (A)</option>
                                        <option value="ε">Molar Absorptivity (ε)</option>
                                        <option value="b">Path Length (b)</option>
                                        <option value="c">Concentration (c)</option>
                                    </select>
                                </div>
                            </div>
                        </>
                    )}

                    {mode === 'transmittance' && (
                        <>
                            <div className="edu-note">A = -log₁₀(T) where T = %T/100</div>
                            <div className="input-group">
                                <label className="input-label">Percent Transmittance (%T)</label>
                                <div className="input-wrapper">
                                    <input className="calculator-input" type="number" value={transmittance} onChange={(e) => setTransmittance(e.target.value)} min="0.01" max="100" step="0.1" />
                                </div>
                            </div>
                        </>
                    )}

                    {mode === 'concentration' && (
                        <>
                            <div className="edu-note">c = A / (εb)</div>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">Absorbance (A)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={absorbance} onChange={(e) => setAbsorbance(e.target.value)} step="0.01" />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">ε (L/mol·cm)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={molarAbsorptivity} onChange={(e) => setMolarAbsorptivity(e.target.value)} />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Path Length (cm)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={pathLength} onChange={(e) => setPathLength(e.target.value)} step="0.1" />
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    {mode === 'calibration' && (
                        <>
                            <div className="edu-note">Enter standard curve data (Concentration vs Absorbance)</div>
                            <div style={{ maxHeight: '200px', overflowY: 'auto', marginBottom: '10px', background: '#fafafa', padding: '10px', borderRadius: '4px' }}>
                                <div className="edu-row" style={{ fontWeight: 'bold', marginBottom: '5px' }}>
                                    <span style={{ flex: 1, textAlign: 'center' }}>Conc</span>
                                    <span style={{ flex: 1, textAlign: 'center' }}>Abs</span>
                                    <span style={{ width: '30px' }}></span>
                                </div>
                                {calibrationData.map((point, i) => (
                                    <div key={i} className="edu-row" style={{ marginBottom: '5px', alignItems: 'center' }}>
                                        <div className="input-wrapper" style={{ flex: 1, marginRight: '5px' }}>
                                            <input className="calculator-input" type="number" value={point.conc} onChange={(e) => updateCalibrationPoint(i, 'conc', e.target.value)} placeholder="Conc" style={{ textAlign: 'center' }} />
                                        </div>
                                        <div className="input-wrapper" style={{ flex: 1, marginRight: '5px' }}>
                                            <input className="calculator-input" type="number" value={point.abs} onChange={(e) => updateCalibrationPoint(i, 'abs', e.target.value)} placeholder="Abs" step="0.01" style={{ textAlign: 'center' }} />
                                        </div>
                                        <button onClick={() => setCalibrationData(calibrationData.filter((_, idx) => idx !== i))} style={{
                                            background: '#fff0f0',
                                            border: '1px solid #ffcdd2',
                                            color: '#d32f2f',
                                            borderRadius: '8px',
                                            width: '32px',
                                            height: '32px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            cursor: 'pointer'
                                        }}>×</button>
                                    </div>
                                ))}
                            </div>
                            <button onClick={() => setCalibrationData([...calibrationData, { conc: 0, abs: 0 }])} className="edu-action secondary" style={{ fontSize: '0.9em', marginBottom: '10px', padding: '8px' }}>+ Add Point</button>
                            <div className="input-group">
                                <label className="input-label">Unknown Sample Absorbance</label>
                                <div className="input-wrapper">
                                    <input className="calculator-input" type="number" value={unknownAbs} onChange={(e) => setUnknownAbs(e.target.value)} step="0.01" />
                                </div>
                            </div>
                        </>
                    )}

                    <button onClick={calculate} className="edu-action" style={{ marginTop: '15px' }}>Calculate</button>
                </div>

                {result && (
                    <div className="calculator-results">
                        {result.error ? (
                            <div className="result-card error">{result.error}</div>
                        ) : (
                            <div className="edu-grid">
                                {result.mode === 'beer' && (
                                    <>
                                        <div className="result-card primary">
                                            <div className="result-label">{result.solveFor}</div>
                                            <div className="result-value primary-value">{result.value.toExponential(4)} {result.unit}</div>
                                        </div>
                                        <div className="result-card">
                                            <div className="result-label">Formula Used</div>
                                            <div className="result-value">{result.formula}</div>
                                        </div>
                                    </>
                                )}
                                {result.mode === 'transmittance' && (
                                    <>
                                        <div className="result-card primary">
                                            <div className="result-label">Absorbance</div>
                                            <div className="result-value primary-value">{result.absorbance.toFixed(4)}</div>
                                        </div>
                                        <div className="result-card">
                                            <div className="result-label">% Transmittance</div>
                                            <div className="result-value">{result.T}%</div>
                                        </div>
                                        <div className="result-card">
                                            <div className="result-label">% Absorbance</div>
                                            <div className="result-value">{result.percentAbsorbance.toFixed(2)}%</div>
                                        </div>
                                    </>
                                )}
                                {result.mode === 'concentration' && (
                                    <>
                                        <div className="result-card primary">
                                            <div className="result-label">Concentration</div>
                                            <div className="result-value primary-value">{result.c.toExponential(4)} M</div>
                                        </div>
                                        <div className="result-card">
                                            <div className="result-label">In mM</div>
                                            <div className="result-value">{result.cMM.toFixed(4)} mM</div>
                                        </div>
                                        <div className="result-card">
                                            <div className="result-label">In μM</div>
                                            <div className="result-value">{result.cUM.toFixed(4)} μM</div>
                                        </div>
                                    </>
                                )}
                                {result.mode === 'calibration' && (
                                    <>
                                        <div className="result-card primary">
                                            <div className="result-label">Unknown Concentration</div>
                                            <div className="result-value primary-value">{result.unknownConc.toFixed(4)}</div>
                                            <div className="result-meta">at A = {result.unknownAbs}</div>
                                        </div>
                                        <div className="result-card">
                                            <div className="result-label">Equation</div>
                                            <div className="result-value">{result.equation}</div>
                                        </div>
                                        <div className="result-card">
                                            <div className="result-label">R²</div>
                                            <div className="result-value">{result.rSquared.toFixed(4)}</div>
                                        </div>
                                        <div className="result-card full-width">
                                            <div className="result-label">Calibration Curve</div>
                                            <canvas ref={canvasRef} width={400} height={250} style={{ border: '1px solid #ddd', borderRadius: '4px', marginTop: '10px' }}></canvas>
                                        </div>
                                    </>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default SpectrophotometryCalculator;
