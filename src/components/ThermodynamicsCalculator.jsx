import { useState } from 'react';
import './EducationCalculator.css';

const ThermodynamicsCalculator = () => {
    const [mode, setMode] = useState('gibbs'); // gibbs, heat, hess

    // Gibbs Free Energy: ΔG = ΔH - TΔS
    const [deltaH, setDeltaH] = useState(-100); // kJ/mol
    const [deltaS, setDeltaS] = useState(-200); // J/(mol·K)
    const [tempGibbs, setTempGibbs] = useState(298); // K

    // Heat Transfer: q = mcΔT
    const [mass, setMass] = useState(100); // g
    const [specificHeat, setSpecificHeat] = useState(4.184); // J/(g·K) (water)
    const [tempChange, setTempChange] = useState(10); // K or °C

    // Hess's Law: Sum of reaction enthalpies
    const [reactions, setReactions] = useState([
        { name: 'Reaction 1', deltaH: -285.8 },
        { name: 'Reaction 2', deltaH: -393.5 }
    ]);

    const [result, setResult] = useState(null);

    const calculate = () => {
        if (mode === 'gibbs') {
            const H = parseFloat(deltaH); // kJ/mol
            const S = parseFloat(deltaS) / 1000; // Convert J to kJ
            const T = parseFloat(tempGibbs);

            const G = H - T * S; // kJ/mol

            // Determine spontaneity
            let spontaneity = 'Non-spontaneous (ΔG > 0)';
            if (G < 0) spontaneity = 'Spontaneous (ΔG < 0)';
            else if (G === 0) spontaneity = 'At equilibrium (ΔG = 0)';

            // Calculate equilibrium constant K if ΔG known
            // ΔG = -RT ln(K) → K = exp(-ΔG/RT)
            const R = 8.314 / 1000; // kJ/(mol·K)
            const K = Math.exp(-G / (R * T));

            setResult({
                mode: 'gibbs',
                deltaG: G,
                deltaH: H,
                deltaS: parseFloat(deltaS),
                T,
                spontaneity,
                K
            });
        } else if (mode === 'heat') {
            const m = parseFloat(mass);
            const c = parseFloat(specificHeat);
            const dT = parseFloat(tempChange);

            const q = m * c * dT; // Joules
            const qkJ = q / 1000;

            let direction = 'Heat absorbed (endothermic)';
            if (q < 0) direction = 'Heat released (exothermic)';

            setResult({
                mode: 'heat',
                q,
                qkJ,
                mass: m,
                specificHeat: c,
                deltaT: dT,
                direction
            });
        } else if (mode === 'hess') {
            const totalH = reactions.reduce((sum, r) => sum + (parseFloat(r.deltaH) || 0), 0);

            setResult({
                mode: 'hess',
                totalH,
                reactions: reactions.map(r => ({ ...r, deltaH: parseFloat(r.deltaH) }))
            });
        }
    };

    const updateReaction = (idx, field, val) => {
        const newReactions = [...reactions];
        newReactions[idx][field] = val;
        setReactions(newReactions);
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Thermodynamics Calculator</h2>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="edu-row" style={{ justifyContent: 'center', marginBottom: '16px' }}>
                        <button className={`edu-action ${mode === 'gibbs' ? '' : 'secondary'}`} onClick={() => { setMode('gibbs'); setResult(null); }} style={mode === 'gibbs' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Gibbs Energy</button>
                        <button className={`edu-action ${mode === 'heat' ? '' : 'secondary'}`} onClick={() => { setMode('heat'); setResult(null); }} style={mode === 'heat' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Heat Transfer</button>
                        <button className={`edu-action ${mode === 'hess' ? '' : 'secondary'}`} onClick={() => { setMode('hess'); setResult(null); }} style={mode === 'hess' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Hess's Law</button>
                    </div>

                    {mode === 'gibbs' && (
                        <>
                            <div className="edu-note">ΔG = ΔH - TΔS</div>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">ΔH (kJ/mol)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={deltaH} onChange={(e) => setDeltaH(e.target.value)} />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">ΔS (J/mol·K)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={deltaS} onChange={(e) => setDeltaS(e.target.value)} />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">T (K)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={tempGibbs} onChange={(e) => setTempGibbs(e.target.value)} />
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    {mode === 'heat' && (
                        <>
                            <div className="edu-note">q = mcΔT</div>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">Mass m (g)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={mass} onChange={(e) => setMass(e.target.value)} />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Specific Heat c (J/g·K)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={specificHeat} onChange={(e) => setSpecificHeat(e.target.value)} step="0.001" />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">ΔT (K or °C)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={tempChange} onChange={(e) => setTempChange(e.target.value)} />
                                    </div>
                                </div>
                            </div>
                            <div style={{ fontSize: '0.8em', color: '#666', marginTop: '5px' }}>
                                Common specific heats: Water: 4.184, Ice: 2.09, Aluminum: 0.897, Iron: 0.449
                            </div>
                        </>
                    )}

                    {mode === 'hess' && (
                        <>
                            <div className="edu-note">ΔH°<sub>rxn</sub> = Σ ΔH°<sub>steps</sub></div>
                            {reactions.map((r, i) => (
                                <div key={i} className="edu-row" style={{ marginBottom: '5px', alignItems: 'center' }}>
                                    <div className="input-wrapper" style={{ flex: 2, marginRight: '10px' }}>
                                        <input
                                            className="calculator-input"
                                            value={r.name}
                                            onChange={(e) => updateReaction(i, 'name', e.target.value)}
                                            placeholder="Reaction name"
                                        />
                                    </div>
                                    <div className="input-wrapper" style={{ flex: 1, marginRight: '10px' }}>
                                        <input
                                            className="calculator-input"
                                            type="number"
                                            value={r.deltaH}
                                            onChange={(e) => updateReaction(i, 'deltaH', e.target.value)}
                                            placeholder="ΔH"
                                        />
                                    </div>
                                    <span style={{ fontSize: '0.9em', color: '#666' }}>kJ/mol</span>
                                    <button
                                        onClick={() => setReactions(reactions.filter((_, idx) => idx !== i))}
                                        style={{
                                            background: '#fff0f0',
                                            border: '1px solid #ffcdd2',
                                            color: '#d32f2f',
                                            borderRadius: '8px',
                                            width: '32px',
                                            height: '32px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            cursor: 'pointer',
                                            marginLeft: '10px'
                                        }}
                                    >×</button>
                                </div>
                            ))}
                            <button onClick={() => setReactions([...reactions, { name: `Reaction ${reactions.length + 1}`, deltaH: 0 }])} className="edu-action secondary" style={{ fontSize: '0.9em', marginTop: '10px' }}>+ Add Reaction</button>
                        </>
                    )}

                    <button onClick={calculate} className="edu-action" style={{ marginTop: '15px' }}>Calculate</button>
                </div>

                {result && (
                    <div className="calculator-results">
                        <div className="edu-grid">
                            {result.mode === 'gibbs' && (
                                <>
                                    <div className="result-card primary">
                                        <div className="result-label">Gibbs Free Energy (ΔG)</div>
                                        <div className="result-value primary-value">{result.deltaG.toFixed(4)} kJ/mol</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Spontaneity</div>
                                        <div className="result-value" style={{
                                            color: result.deltaG < 0 ? '#22c55e' : result.deltaG > 0 ? '#ef4444' : '#f59e0b'
                                        }}>
                                            {result.spontaneity}
                                        </div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Equilibrium Constant (K)</div>
                                        <div className="result-value">{result.K.toExponential(3)}</div>
                                    </div>
                                    <div className="result-card full-width">
                                        <div className="result-label">Calculation</div>
                                        <div className="result-value" style={{ fontFamily: 'monospace', fontSize: '0.9em' }}>
                                            ΔG = {result.deltaH} - ({result.T} × {result.deltaS}/1000) = {result.deltaG.toFixed(4)} kJ/mol
                                        </div>
                                    </div>
                                </>
                            )}
                            {result.mode === 'heat' && (
                                <>
                                    <div className="result-card primary">
                                        <div className="result-label">Heat (q)</div>
                                        <div className="result-value primary-value">{result.q.toFixed(2)} J</div>
                                        <div className="result-meta">{result.qkJ.toFixed(4)} kJ</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Direction</div>
                                        <div className="result-value" style={{
                                            color: result.q > 0 ? '#3b82f6' : '#ef4444'
                                        }}>
                                            {result.direction}
                                        </div>
                                    </div>
                                </>
                            )}
                            {result.mode === 'hess' && (
                                <>
                                    <div className="result-card primary">
                                        <div className="result-label">Total ΔH°<sub>rxn</sub></div>
                                        <div className="result-value primary-value">{result.totalH.toFixed(2)} kJ/mol</div>
                                    </div>
                                    <div className="result-card full-width">
                                        <div className="result-label">Reaction Steps</div>
                                        <div className="result-value" style={{ fontSize: '0.9em' }}>
                                            {result.reactions.map((r, i) => (
                                                <div key={i}>{r.name}: {r.deltaH} kJ/mol</div>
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

export default ThermodynamicsCalculator;
