import { useState } from 'react';
import './EducationCalculator.css';

const GasLawCalculator = () => {
    const [mode, setMode] = useState('ideal'); // ideal, combined, dalton

    // Ideal Gas: PV = nRT
    // R = 8.314 J/(mol·K) or 0.0821 L·atm/(mol·K)
    const [pressure, setPressure] = useState(1); // atm
    const [volume, setVolume] = useState(22.4); // L
    const [moles, setMoles] = useState(1);
    const [temperature, setTemperature] = useState(273.15); // K
    const [solveFor, setSolveFor] = useState('V'); // P, V, n, T

    // Combined Gas: P1V1/T1 = P2V2/T2
    const [p1, setP1] = useState(1);
    const [v1, setV1] = useState(10);
    const [t1, setT1] = useState(300);
    const [p2, setP2] = useState(2);
    const [v2, setV2] = useState(5);
    const [t2, setT2] = useState(300);
    const [combinedSolve, setCombinedSolve] = useState('V2');

    // Dalton's Law
    const [partialPressures, setPartialPressures] = useState([1, 0.5, 0.3]);

    const [result, setResult] = useState(null);

    const R = 0.0821; // L·atm/(mol·K)

    const calculate = () => {
        if (mode === 'ideal') {
            const P = parseFloat(pressure);
            const V = parseFloat(volume);
            const n = parseFloat(moles);
            const T = parseFloat(temperature);

            let answer;
            if (solveFor === 'P') {
                answer = (n * R * T) / V;
                setResult({ solveFor: 'P', value: answer, unit: 'atm', formula: 'P = nRT/V' });
            } else if (solveFor === 'V') {
                answer = (n * R * T) / P;
                setResult({ solveFor: 'V', value: answer, unit: 'L', formula: 'V = nRT/P' });
            } else if (solveFor === 'n') {
                answer = (P * V) / (R * T);
                setResult({ solveFor: 'n', value: answer, unit: 'mol', formula: 'n = PV/RT' });
            } else if (solveFor === 'T') {
                answer = (P * V) / (n * R);
                setResult({ solveFor: 'T', value: answer, unit: 'K', formula: 'T = PV/nR' });
            }
        } else if (mode === 'combined') {
            const P1 = parseFloat(p1);
            const V1 = parseFloat(v1);
            const T1 = parseFloat(t1);
            const P2 = parseFloat(p2);
            const V2 = parseFloat(v2);
            const T2 = parseFloat(t2);

            let answer;
            // P1V1/T1 = P2V2/T2
            if (combinedSolve === 'P2') {
                answer = (P1 * V1 * T2) / (T1 * V2);
                setResult({ solveFor: 'P₂', value: answer, unit: 'atm' });
            } else if (combinedSolve === 'V2') {
                answer = (P1 * V1 * T2) / (T1 * P2);
                setResult({ solveFor: 'V₂', value: answer, unit: 'L' });
            } else if (combinedSolve === 'T2') {
                answer = (P2 * V2 * T1) / (P1 * V1);
                setResult({ solveFor: 'T₂', value: answer, unit: 'K' });
            }
        } else if (mode === 'dalton') {
            const pressures = partialPressures.map(p => parseFloat(p) || 0);
            const total = pressures.reduce((a, b) => a + b, 0);
            const moleFractions = pressures.map(p => p / total);

            setResult({
                totalPressure: total,
                partials: pressures,
                moleFractions
            });
        }
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Gas Law Calculator</h2>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="edu-row" style={{ justifyContent: 'center', marginBottom: '16px' }}>
                        <button className={`edu-action ${mode === 'ideal' ? '' : 'secondary'}`} onClick={() => { setMode('ideal'); setResult(null); }} style={mode === 'ideal' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Ideal Gas</button>
                        <button className={`edu-action ${mode === 'combined' ? '' : 'secondary'}`} onClick={() => { setMode('combined'); setResult(null); }} style={mode === 'combined' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Combined Gas</button>
                        <button className={`edu-action ${mode === 'dalton' ? '' : 'secondary'}`} onClick={() => { setMode('dalton'); setResult(null); }} style={mode === 'dalton' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Dalton's Law</button>
                    </div>

                    {mode === 'ideal' && (
                        <>
                            <div className="edu-note">PV = nRT (R = 0.0821 L·atm/mol·K)</div>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">Pressure P (atm)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={pressure} onChange={(e) => setPressure(e.target.value)} disabled={solveFor === 'P'} />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Volume V (L)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={volume} onChange={(e) => setVolume(e.target.value)} disabled={solveFor === 'V'} />
                                    </div>
                                </div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">Moles n</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={moles} onChange={(e) => setMoles(e.target.value)} disabled={solveFor === 'n'} />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Temperature T (K)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={temperature} onChange={(e) => setTemperature(e.target.value)} disabled={solveFor === 'T'} />
                                    </div>
                                </div>
                            </div>
                            <div className="input-group">
                                <label className="input-label">Solve for</label>
                                <div className="input-wrapper">
                                    <select className="calculator-input" value={solveFor} onChange={(e) => setSolveFor(e.target.value)}>
                                        <option value="P">Pressure (P)</option>
                                        <option value="V">Volume (V)</option>
                                        <option value="n">Moles (n)</option>
                                        <option value="T">Temperature (T)</option>
                                    </select>
                                </div>
                            </div>
                        </>
                    )}

                    {mode === 'combined' && (
                        <>
                            <div className="edu-note">P₁V₁/T₁ = P₂V₂/T₂</div>
                            <div className="edu-row">
                                <div className="input-group"><label className="input-label">P₁ (atm)</label><div className="input-wrapper"><input className="calculator-input" type="number" value={p1} onChange={(e) => setP1(e.target.value)} /></div></div>
                                <div className="input-group"><label className="input-label">V₁ (L)</label><div className="input-wrapper"><input className="calculator-input" type="number" value={v1} onChange={(e) => setV1(e.target.value)} /></div></div>
                                <div className="input-group"><label className="input-label">T₁ (K)</label><div className="input-wrapper"><input className="calculator-input" type="number" value={t1} onChange={(e) => setT1(e.target.value)} /></div></div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group"><label className="input-label">P₂ (atm)</label><div className="input-wrapper"><input className="calculator-input" type="number" value={p2} onChange={(e) => setP2(e.target.value)} disabled={combinedSolve === 'P2'} /></div></div>
                                <div className="input-group"><label className="input-label">V₂ (L)</label><div className="input-wrapper"><input className="calculator-input" type="number" value={v2} onChange={(e) => setV2(e.target.value)} disabled={combinedSolve === 'V2'} /></div></div>
                                <div className="input-group"><label className="input-label">T₂ (K)</label><div className="input-wrapper"><input className="calculator-input" type="number" value={t2} onChange={(e) => setT2(e.target.value)} disabled={combinedSolve === 'T2'} /></div></div>
                            </div>
                            <div className="input-group">
                                <label className="input-label">Solve for</label>
                                <div className="input-wrapper">
                                    <select className="calculator-input" value={combinedSolve} onChange={(e) => setCombinedSolve(e.target.value)}>
                                        <option value="P2">P₂</option>
                                        <option value="V2">V₂</option>
                                        <option value="T2">T₂</option>
                                    </select>
                                </div>
                            </div>
                        </>
                    )}

                    {mode === 'dalton' && (
                        <>
                            <div className="edu-note">P<sub>total</sub> = P₁ + P₂ + P₃ + ...</div>
                            <label className="input-label" style={{ marginBottom: '5px', display: 'block' }}>Partial Pressures (atm)</label>
                            {partialPressures.map((p, i) => (
                                <div key={i} className="edu-row" style={{ marginBottom: '5px', alignItems: 'center' }}>
                                    <div className="input-wrapper" style={{ flex: 1 }}>
                                        <input
                                            className="calculator-input"
                                            type="number"
                                            value={p}
                                            onChange={(e) => {
                                                const newP = [...partialPressures];
                                                newP[i] = e.target.value;
                                                setPartialPressures(newP);
                                            }}
                                        />
                                    </div>
                                    <button
                                        onClick={() => setPartialPressures(partialPressures.filter((_, idx) => idx !== i))}
                                        style={{
                                            background: '#fff0f0',
                                            border: '1px solid #ffcdd2',
                                            color: '#d32f2f',
                                            borderRadius: '8px',
                                            width: '42px',
                                            height: '42px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            cursor: 'pointer',
                                            fontSize: '20px',
                                            flexShrink: 0,
                                            marginLeft: '10px'
                                        }}
                                    >×</button>
                                </div>
                            ))}
                            <button onClick={() => setPartialPressures([...partialPressures, 0])} className="edu-action secondary" style={{ fontSize: '0.9em', marginTop: '10px' }}>+ Add Gas</button>
                        </>
                    )}

                    <button onClick={calculate} className="edu-action" style={{ marginTop: '15px' }}>Calculate</button>
                </div>

                {result && (
                    <div className="calculator-results">
                        <div className="edu-grid">
                            {(mode === 'ideal' || mode === 'combined') && (
                                <div className="result-card primary">
                                    <div className="result-label">{result.solveFor}</div>
                                    <div className="result-value primary-value">{result.value.toFixed(4)} {result.unit}</div>
                                    {result.formula && <div className="result-meta">{result.formula}</div>}
                                </div>
                            )}
                            {mode === 'dalton' && (
                                <>
                                    <div className="result-card primary">
                                        <div className="result-label">Total Pressure</div>
                                        <div className="result-value primary-value">{result.totalPressure.toFixed(4)} atm</div>
                                    </div>
                                    <div className="result-card full-width">
                                        <div className="result-label">Mole Fractions</div>
                                        <div className="result-value" style={{ fontSize: '0.9em' }}>
                                            {result.moleFractions.map((x, i) => (
                                                <span key={i} style={{ marginRight: '15px' }}>
                                                    Gas {i + 1}: <strong>{(x * 100).toFixed(2)}%</strong>
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default GasLawCalculator;
