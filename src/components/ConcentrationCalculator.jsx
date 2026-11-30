import { useState } from 'react';
import './EducationCalculator.css';

const ConcentrationCalculator = () => {
    const [mode, setMode] = useState('molarity'); // molarity, molality, normality, dilution

    // Molarity: M = moles / liters
    const [moles, setMoles] = useState(1);
    const [volumeL, setVolumeL] = useState(1);

    // Molality: m = moles / kg solvent
    const [molesM, setMolesM] = useState(1);
    const [massKg, setMassKg] = useState(1);

    // Normality: N = equivalents / liters
    const [equivalents, setEquivalents] = useState(1);
    const [volumeN, setVolumeN] = useState(1);

    // Dilution: C1V1 = C2V2
    const [c1, setC1] = useState(2);
    const [v1, setV1] = useState(100);
    const [c2, setC2] = useState(0.5);
    const [solveFor, setSolveFor] = useState('v2'); // v2 or c2

    const [result, setResult] = useState(null);

    const calculate = () => {
        if (mode === 'molarity') {
            const n = parseFloat(moles);
            const v = parseFloat(volumeL);
            const M = n / v;
            setResult({ molarity: M, moles: n, volume: v });
        } else if (mode === 'molality') {
            const n = parseFloat(molesM);
            const kg = parseFloat(massKg);
            const m = n / kg;
            setResult({ molality: m, moles: n, mass: kg });
        } else if (mode === 'normality') {
            const eq = parseFloat(equivalents);
            const v = parseFloat(volumeN);
            const N = eq / v;
            setResult({ normality: N, equivalents: eq, volume: v });
        } else if (mode === 'dilution') {
            const C1 = parseFloat(c1);
            const V1 = parseFloat(v1);
            const C2 = parseFloat(c2);

            if (solveFor === 'v2') {
                const V2 = (C1 * V1) / C2;
                setResult({ c1: C1, v1: V1, c2: C2, v2: V2, solveFor: 'V2' });
            } else {
                const V2 = parseFloat(document.getElementById('v2Input')?.value) || 200;
                const C2Calc = (C1 * V1) / V2;
                setResult({ c1: C1, v1: V1, c2: C2Calc, v2: V2, solveFor: 'C2' });
            }
        }
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Concentration Calculator</h2>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="edu-row" style={{ justifyContent: 'center', marginBottom: '16px', flexWrap: 'wrap' }}>
                        <button className={`edu-action ${mode === 'molarity' ? '' : 'secondary'}`} onClick={() => { setMode('molarity'); setResult(null); }} style={mode === 'molarity' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Molarity</button>
                        <button className={`edu-action ${mode === 'molality' ? '' : 'secondary'}`} onClick={() => { setMode('molality'); setResult(null); }} style={mode === 'molality' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Molality</button>
                        <button className={`edu-action ${mode === 'normality' ? '' : 'secondary'}`} onClick={() => { setMode('normality'); setResult(null); }} style={mode === 'normality' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Normality</button>
                        <button className={`edu-action ${mode === 'dilution' ? '' : 'secondary'}`} onClick={() => { setMode('dilution'); setResult(null); }} style={mode === 'dilution' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Dilution</button>
                    </div>
                    {mode === 'molarity' && (
                        <>
                            <div className="edu-note">M = moles of solute / liters of solution</div>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">Moles of Solute</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={moles} onChange={(e) => setMoles(e.target.value)} />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Volume (L)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={volumeL} onChange={(e) => setVolumeL(e.target.value)} />
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    {mode === 'molality' && (
                        <>
                            <div className="edu-note">m = moles of solute / kg of solvent</div>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">Moles of Solute</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={molesM} onChange={(e) => setMolesM(e.target.value)} />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Mass of Solvent (kg)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={massKg} onChange={(e) => setMassKg(e.target.value)} />
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    {mode === 'normality' && (
                        <>
                            <div className="edu-note">N = equivalents of solute / liters of solution</div>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">Equivalents</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={equivalents} onChange={(e) => setEquivalents(e.target.value)} />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Volume (L)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={volumeN} onChange={(e) => setVolumeN(e.target.value)} />
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    {mode === 'dilution' && (
                        <>
                            <div className="edu-note">C₁V₁ = C₂V₂</div>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">C₁ (initial conc.)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={c1} onChange={(e) => setC1(e.target.value)} />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">V₁ (initial vol. mL)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={v1} onChange={(e) => setV1(e.target.value)} />
                                    </div>
                                </div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">C₂ (final conc.)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={c2} onChange={(e) => setC2(e.target.value)} />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Solve for</label>
                                    <div className="input-wrapper">
                                        <select className="calculator-input" value={solveFor} onChange={(e) => setSolveFor(e.target.value)}>
                                            <option value="v2">V₂ (final volume)</option>
                                            <option value="c2">C₂ (final conc.)</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    <button onClick={calculate} className="edu-action">Calculate</button>
                </div>

                {result && (
                    <div className="calculator-results">
                        <div className="edu-grid">
                            {mode === 'molarity' && (
                                <div className="result-card primary">
                                    <div className="result-label">Molarity (M)</div>
                                    <div className="result-value primary-value">{result.molarity.toFixed(4)} M</div>
                                    <div className="result-meta">{result.moles} mol / {result.volume} L</div>
                                </div>
                            )}
                            {mode === 'molality' && (
                                <div className="result-card primary">
                                    <div className="result-label">Molality (m)</div>
                                    <div className="result-value primary-value">{result.molality.toFixed(4)} m</div>
                                    <div className="result-meta">{result.moles} mol / {result.mass} kg</div>
                                </div>
                            )}
                            {mode === 'normality' && (
                                <div className="result-card primary">
                                    <div className="result-label">Normality (N)</div>
                                    <div className="result-value primary-value">{result.normality.toFixed(4)} N</div>
                                    <div className="result-meta">{result.equivalents} eq / {result.volume} L</div>
                                </div>
                            )}
                            {mode === 'dilution' && (
                                <>
                                    <div className="result-card primary">
                                        <div className="result-label">{result.solveFor}</div>
                                        <div className="result-value primary-value">
                                            {result.solveFor === 'V2' ? `${result.v2.toFixed(2)} mL` : `${result.c2.toFixed(4)} M`}
                                        </div>
                                    </div>
                                    <div className="result-card full-width">
                                        <div className="result-label">Dilution Equation</div>
                                        <div className="result-value" style={{ fontFamily: 'monospace' }}>
                                            {result.c1} × {result.v1} = {result.c2.toFixed(4)} × {result.v2.toFixed(2)}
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

export default ConcentrationCalculator;
