import { useState } from 'react';
import './EducationCalculator.css';

const ElectrochemistryCalculator = () => {
    const [mode, setMode] = useState('nernst'); // nernst, cell, faraday

    // Nernst Equation: E = E° - (RT/nF)ln(Q) = E° - (0.0592/n)log(Q) at 25°C
    const [eStandard, setEStandard] = useState(1.10); // V
    const [n, setN] = useState(2); // electrons transferred
    const [Q, setQ] = useState(0.01); // reaction quotient
    const [tempNernst, setTempNernst] = useState(298); // K

    // Cell Potential: E°cell = E°cathode - E°anode
    const [eCathode, setECathode] = useState(0.34); // Cu²⁺/Cu
    const [eAnode, setEAnode] = useState(-0.76); // Zn²⁺/Zn

    // Faraday's Law: m = (M × I × t) / (n × F)
    const [molarMass, setMolarMass] = useState(63.55); // g/mol (Cu)
    const [current, setCurrent] = useState(2); // A
    const [time, setTime] = useState(3600); // s (1 hour)
    const [nElectrons, setNElectrons] = useState(2);
    const [solveFor, setSolveFor] = useState('mass');

    const [result, setResult] = useState(null);

    const F = 96485; // Faraday constant (C/mol)
    const R = 8.314; // J/(mol·K)

    // Standard reduction potentials (common half-reactions)
    const standardPotentials = [
        { halfReaction: 'F₂ + 2e⁻ → 2F⁻', E: 2.87 },
        { halfReaction: 'Au³⁺ + 3e⁻ → Au', E: 1.50 },
        { halfReaction: 'Cl₂ + 2e⁻ → 2Cl⁻', E: 1.36 },
        { halfReaction: 'O₂ + 4H⁺ + 4e⁻ → 2H₂O', E: 1.23 },
        { halfReaction: 'Br₂ + 2e⁻ → 2Br⁻', E: 1.07 },
        { halfReaction: 'Ag⁺ + e⁻ → Ag', E: 0.80 },
        { halfReaction: 'Fe³⁺ + e⁻ → Fe²⁺', E: 0.77 },
        { halfReaction: 'Cu²⁺ + 2e⁻ → Cu', E: 0.34 },
        { halfReaction: '2H⁺ + 2e⁻ → H₂', E: 0.00 },
        { halfReaction: 'Pb²⁺ + 2e⁻ → Pb', E: -0.13 },
        { halfReaction: 'Ni²⁺ + 2e⁻ → Ni', E: -0.26 },
        { halfReaction: 'Fe²⁺ + 2e⁻ → Fe', E: -0.44 },
        { halfReaction: 'Zn²⁺ + 2e⁻ → Zn', E: -0.76 },
        { halfReaction: 'Al³⁺ + 3e⁻ → Al', E: -1.66 },
        { halfReaction: 'Mg²⁺ + 2e⁻ → Mg', E: -2.37 },
        { halfReaction: 'Na⁺ + e⁻ → Na', E: -2.71 },
        { halfReaction: 'Li⁺ + e⁻ → Li', E: -3.04 }
    ];

    const calculate = () => {
        if (mode === 'nernst') {
            const E0 = parseFloat(eStandard);
            const nVal = parseFloat(n);
            const QVal = parseFloat(Q);
            const T = parseFloat(tempNernst);

            // Nernst equation: E = E° - (RT/nF)ln(Q)
            const E = E0 - (R * T / (nVal * F)) * Math.log(QVal);

            // Also show the simplified version at 25°C
            const E_25C = E0 - (0.0592 / nVal) * Math.log10(QVal);

            // Gibbs free energy: ΔG = -nFE
            const deltaG = -nVal * F * E / 1000; // kJ/mol

            setResult({
                mode: 'nernst',
                E,
                E_25C,
                E0,
                n: nVal,
                Q: QVal,
                T,
                deltaG,
                spontaneous: E > 0
            });
        } else if (mode === 'cell') {
            const Ecath = parseFloat(eCathode);
            const Eanode = parseFloat(eAnode);

            // E°cell = E°cathode - E°anode
            const Ecell = Ecath - Eanode;

            // Spontaneous if E°cell > 0
            const spontaneous = Ecell > 0;

            // Gibbs free energy (assuming 2 electrons for general case)
            const nDefault = 2;
            const deltaG = -nDefault * F * Ecell / 1000; // kJ/mol

            setResult({
                mode: 'cell',
                Ecell,
                Ecathode: Ecath,
                Eanode: Eanode,
                spontaneous,
                deltaG
            });
        } else if (mode === 'faraday') {
            const M = parseFloat(molarMass);
            const I = parseFloat(current);
            const t = parseFloat(time);
            const nVal = parseFloat(nElectrons);

            if (solveFor === 'mass') {
                // m = (M × I × t) / (n × F)
                const mass = (M * I * t) / (nVal * F);
                const molesDeposited = mass / M;
                const chargeUsed = I * t; // Coulombs

                setResult({
                    mode: 'faraday',
                    solveFor: 'Mass',
                    value: mass,
                    unit: 'g',
                    molesDeposited,
                    chargeUsed
                });
            } else if (solveFor === 'time') {
                // t = (m × n × F) / (M × I)
                const mass = parseFloat(document.getElementById('massInput')?.value) || 1;
                const timeNeeded = (mass * nVal * F) / (M * I);

                setResult({
                    mode: 'faraday',
                    solveFor: 'Time',
                    value: timeNeeded,
                    unit: 's',
                    valueHours: timeNeeded / 3600
                });
            } else if (solveFor === 'current') {
                // I = (m × n × F) / (M × t)
                const mass = parseFloat(document.getElementById('massInput')?.value) || 1;
                const currentNeeded = (mass * nVal * F) / (M * t);

                setResult({
                    mode: 'faraday',
                    solveFor: 'Current',
                    value: currentNeeded,
                    unit: 'A'
                });
            }
        }
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Electrochemistry Calculator</h2>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="edu-row" style={{ justifyContent: 'center', marginBottom: '16px' }}>
                        <button className={`edu-action ${mode === 'nernst' ? '' : 'secondary'}`} onClick={() => { setMode('nernst'); setResult(null); }} style={mode === 'nernst' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Nernst Eq.</button>
                        <button className={`edu-action ${mode === 'cell' ? '' : 'secondary'}`} onClick={() => { setMode('cell'); setResult(null); }} style={mode === 'cell' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Cell Potential</button>
                        <button className={`edu-action ${mode === 'faraday' ? '' : 'secondary'}`} onClick={() => { setMode('faraday'); setResult(null); }} style={mode === 'faraday' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Faraday's Law</button>
                    </div>

                    {mode === 'nernst' && (
                        <>
                            <div className="edu-note">E = E° - (RT/nF)ln(Q)</div>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">E° (V)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={eStandard} onChange={(e) => setEStandard(e.target.value)} step="0.01" />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">n (electrons)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={n} onChange={(e) => setN(e.target.value)} min="1" />
                                    </div>
                                </div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">Q (quotient)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={Q} onChange={(e) => setQ(e.target.value)} step="0.001" />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">T (K)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={tempNernst} onChange={(e) => setTempNernst(e.target.value)} />
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    {mode === 'cell' && (
                        <>
                            <div className="edu-note">E°<sub>cell</sub> = E°<sub>cathode</sub> - E°<sub>anode</sub></div>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">E°cathode (V)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={eCathode} onChange={(e) => setECathode(e.target.value)} step="0.01" />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">E°anode (V)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={eAnode} onChange={(e) => setEAnode(e.target.value)} step="0.01" />
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    {mode === 'faraday' && (
                        <>
                            <div className="edu-note">m = (M × I × t) / (n × F)</div>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">Molar Mass M (g/mol)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={molarMass} onChange={(e) => setMolarMass(e.target.value)} />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">n (electrons)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={nElectrons} onChange={(e) => setNElectrons(e.target.value)} min="1" />
                                    </div>
                                </div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">Current I (A)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={current} onChange={(e) => setCurrent(e.target.value)} />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Time t (s)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={time} onChange={(e) => setTime(e.target.value)} />
                                    </div>
                                </div>
                            </div>
                            <div className="input-group">
                                <label className="input-label">Solve for</label>
                                <div className="input-wrapper">
                                    <select className="calculator-input" value={solveFor} onChange={(e) => setSolveFor(e.target.value)}>
                                        <option value="mass">Mass deposited</option>
                                        <option value="time">Time required</option>
                                        <option value="current">Current needed</option>
                                    </select>
                                </div>
                            </div>
                        </>
                    )}

                    <button onClick={calculate} className="edu-action" style={{ marginTop: '15px' }}>Calculate</button>
                </div>

                {result && (
                    <div className="calculator-results">
                        <div className="edu-grid">
                            {result.mode === 'nernst' && (
                                <>
                                    <div className="result-card primary">
                                        <div className="result-label">Cell Potential E</div>
                                        <div className="result-value primary-value">{result.E.toFixed(4)} V</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">E at 25°C (simplified)</div>
                                        <div className="result-value">{result.E_25C.toFixed(4)} V</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">ΔG</div>
                                        <div className="result-value">{result.deltaG.toFixed(2)} kJ/mol</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Spontaneity</div>
                                        <div className="result-value" style={{ color: result.spontaneous ? '#22c55e' : '#ef4444' }}>
                                            {result.spontaneous ? 'Spontaneous (E > 0)' : 'Non-spontaneous (E < 0)'}
                                        </div>
                                    </div>
                                </>
                            )}
                            {result.mode === 'cell' && (
                                <>
                                    <div className="result-card primary">
                                        <div className="result-label">Standard Cell Potential E°cell</div>
                                        <div className="result-value primary-value">{result.Ecell.toFixed(4)} V</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Spontaneity</div>
                                        <div className="result-value" style={{ color: result.spontaneous ? '#22c55e' : '#ef4444' }}>
                                            {result.spontaneous ? 'Spontaneous' : 'Non-spontaneous'}
                                        </div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">ΔG° (n=2)</div>
                                        <div className="result-value">{result.deltaG.toFixed(2)} kJ/mol</div>
                                    </div>
                                </>
                            )}
                            {result.mode === 'faraday' && (
                                <>
                                    <div className="result-card primary">
                                        <div className="result-label">{result.solveFor}</div>
                                        <div className="result-value primary-value">
                                            {result.value.toFixed(4)} {result.unit}
                                            {result.valueHours && <div style={{ fontSize: '0.8em' }}>({result.valueHours.toFixed(2)} hours)</div>}
                                        </div>
                                    </div>
                                    {result.molesDeposited && (
                                        <>
                                            <div className="result-card">
                                                <div className="result-label">Moles Deposited</div>
                                                <div className="result-value">{result.molesDeposited.toFixed(6)} mol</div>
                                            </div>
                                            <div className="result-card">
                                                <div className="result-label">Charge Used</div>
                                                <div className="result-value">{result.chargeUsed.toFixed(2)} C</div>
                                            </div>
                                        </>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                )}

                {/* Standard Reduction Potentials Table */}
                <div style={{ marginTop: '20px', padding: '15px', background: '#f5f5f5', borderRadius: '8px' }}>
                    <h4 style={{ margin: '0 0 10px 0', fontSize: '0.9em' }}>Standard Reduction Potentials (E° in V)</h4>
                    <table style={{ width: '100%', fontSize: '0.75em', borderCollapse: 'collapse' }}>
                        <tbody>
                            {standardPotentials.map((p, i) => (
                                <tr key={i}>
                                    <td style={{ padding: '4px', borderBottom: '1px solid #ddd' }}>{p.halfReaction}</td>
                                    <td style={{ padding: '4px', borderBottom: '1px solid #ddd', textAlign: 'right', fontWeight: 'bold' }}>
                                        {p.E > 0 ? '+' : ''}{p.E.toFixed(2)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default ElectrochemistryCalculator;
