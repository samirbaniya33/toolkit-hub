import { useState } from 'react';
import './EducationCalculator.css';

const PhysicalChemistryCalculator = () => {
    const [mode, setMode] = useState('colligative'); // colligative, osmotic, partition

    // Colligative Properties
    const [molality, setMolality] = useState(1); // mol/kg
    const [vanHoffFactor, setVanHoffFactor] = useState(1); // i
    const [solvent, setSolvent] = useState('water');

    // Partition Coefficient
    const [concOrganic, setConcOrganic] = useState(10);
    const [concAqueous, setConcAqueous] = useState(2);

    // Osmotic Pressure: π = iMRT
    const [molarity, setMolarity] = useState(0.1); // M
    const [temperature, setTemperature] = useState(298); // K

    const [result, setResult] = useState(null);

    const R = 0.0821; // L·atm/(mol·K)
    const R_SI = 8.314; // J/(mol·K)

    // Solvent constants (Kb, Kf, boiling point, freezing point)
    const solvents = {
        water: { name: 'Water', Kb: 0.512, Kf: 1.86, Tb: 100, Tf: 0 },
        benzene: { name: 'Benzene', Kb: 2.53, Kf: 5.12, Tb: 80.1, Tf: 5.5 },
        ethanol: { name: 'Ethanol', Kb: 1.22, Kf: 1.99, Tb: 78.4, Tf: -114.1 },
        acetic_acid: { name: 'Acetic Acid', Kb: 3.07, Kf: 3.90, Tb: 118.1, Tf: 16.6 },
        cyclohexane: { name: 'Cyclohexane', Kb: 2.79, Kf: 20.0, Tb: 80.7, Tf: 6.5 },
        camphor: { name: 'Camphor', Kb: 5.95, Kf: 40.0, Tb: 204, Tf: 178.8 },
        chloroform: { name: 'Chloroform', Kb: 3.63, Kf: 4.68, Tb: 61.2, Tf: -63.5 }
    };

    // Common van't Hoff factors
    const vanHoffFactors = [
        { compound: 'Non-electrolyte (glucose, sucrose)', i: 1 },
        { compound: 'NaCl, KBr (1:1 electrolyte)', i: 2 },
        { compound: 'MgCl₂, CaCl₂ (1:2 electrolyte)', i: 3 },
        { compound: 'Na₂SO₄, K₂CO₃ (2:1 electrolyte)', i: 3 },
        { compound: 'AlCl₃, FeCl₃ (1:3 electrolyte)', i: 4 },
    ];

    const calculate = () => {
        if (mode === 'colligative') {
            const m = parseFloat(molality);
            const i = parseFloat(vanHoffFactor);
            const solventData = solvents[solvent];

            // Boiling Point Elevation: ΔTb = i × Kb × m
            const deltaTb = i * solventData.Kb * m;
            const newBp = solventData.Tb + deltaTb;

            // Freezing Point Depression: ΔTf = i × Kf × m
            const deltaTf = i * solventData.Kf * m;
            const newFp = solventData.Tf - deltaTf;

            // Vapor Pressure Lowering (Raoult's Law): ΔP/P° = Xsolute
            // For dilute solutions: Xsolute ≈ n_solute / n_solvent
            // Approximate mole fraction for 1 kg solvent
            const molarMassSolvent = 18.015; // Assume water for simplicity
            const nSolvent = 1000 / molarMassSolvent;
            const nSolute = m;
            const Xsolute = nSolute / (nSolvent + nSolute);
            const vaporPressureLowering = Xsolute * 100; // as percentage

            setResult({
                mode: 'colligative',
                solvent: solventData.name,
                deltaTb,
                newBp,
                deltaTf,
                newFp,
                Kb: solventData.Kb,
                Kf: solventData.Kf,
                vaporPressureLowering,
                i,
                m
            });
        } else if (mode === 'osmotic') {
            const M = parseFloat(molarity);
            const T = parseFloat(temperature);
            const i = parseFloat(vanHoffFactor);

            // π = iMRT
            const pi_atm = i * M * R * T;
            const pi_kPa = pi_atm * 101.325;
            const pi_bar = pi_atm * 1.01325;
            const pi_mmHg = pi_atm * 760;

            // Calculate concentration needed for isotonic solution
            const isotonicConc = 7.4 / (i * R * 310); // ~0.31 M for NaCl at 37°C

            setResult({
                mode: 'osmotic',
                pi_atm,
                pi_kPa,
                pi_bar,
                pi_mmHg,
                M,
                T,
                i,
                isotonicConc
            });
        } else if (mode === 'partition') {
            const Corg = parseFloat(concOrganic);
            const Caq = parseFloat(concAqueous);

            // Partition coefficient K = [solute]org / [solute]aq
            const K = Corg / Caq;
            const logK = Math.log10(K);

            // Describe lipophilicity
            let description = 'Hydrophilic (prefers aqueous phase)';
            if (K > 1) description = 'Lipophilic (prefers organic phase)';
            if (K > 10) description = 'Highly lipophilic';
            if (K < 0.1) description = 'Highly hydrophilic';

            // Fraction in each phase
            const fracOrg = K / (K + 1);
            const fracAq = 1 / (K + 1);

            setResult({
                mode: 'partition',
                K,
                logK,
                description,
                fracOrg,
                fracAq,
                Corg,
                Caq
            });
        }
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Physical Chemistry Calculator</h2>
                <div className="calculator-inputs">
                    <div className="edu-row" style={{ justifyContent: 'center', marginBottom: '16px' }}>
                        <button className={`edu-action ${mode === 'colligative' ? '' : 'secondary'}`} onClick={() => { setMode('colligative'); setResult(null); }} style={mode === 'colligative' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Colligative</button>
                        <button className={`edu-action ${mode === 'osmotic' ? '' : 'secondary'}`} onClick={() => { setMode('osmotic'); setResult(null); }} style={mode === 'osmotic' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Osmotic Pressure</button>
                        <button className={`edu-action ${mode === 'partition' ? '' : 'secondary'}`} onClick={() => { setMode('partition'); setResult(null); }} style={mode === 'partition' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Partition Coeff.</button>
                    </div>

                    {mode === 'colligative' && (
                        <>
                            <div className="edu-note">ΔTb = iKbm, ΔTf = iKfm</div>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">Solvent</label>
                                    <div className="input-wrapper">
                                        <select className="calculator-input" value={solvent} onChange={(e) => setSolvent(e.target.value)}>
                                            {Object.keys(solvents).map(s => (
                                                <option key={s} value={s}>{solvents[s].name}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Molality (m)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={molality} onChange={(e) => setMolality(e.target.value)} step="0.1" />
                                    </div>
                                </div>
                            </div>
                            <div className="input-group">
                                <label className="input-label">van't Hoff Factor (i)</label>
                                <div className="input-wrapper">
                                    <input className="calculator-input" type="number" value={vanHoffFactor} onChange={(e) => setVanHoffFactor(e.target.value)} step="1" min="1" />
                                </div>
                            </div>
                            <div style={{ fontSize: '0.8em', color: '#666', marginTop: '5px' }}>
                                Common i values: Non-electrolyte=1, NaCl=2, CaCl₂=3, AlCl₃=4
                            </div>
                        </>
                    )}

                    {mode === 'osmotic' && (
                        <>
                            <div className="edu-note">π = iMRT</div>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">Molarity (M)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={molarity} onChange={(e) => setMolarity(e.target.value)} step="0.01" />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Temperature (K)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={temperature} onChange={(e) => setTemperature(e.target.value)} />
                                    </div>
                                </div>
                            </div>
                            <div className="input-group">
                                <label className="input-label">van't Hoff Factor (i)</label>
                                <div className="input-wrapper">
                                    <input className="calculator-input" type="number" value={vanHoffFactor} onChange={(e) => setVanHoffFactor(e.target.value)} step="1" min="1" />
                                </div>
                            </div>
                        </>
                    )}

                    {mode === 'partition' && (
                        <>
                            <div className="edu-note">K = [solute]<sub>org</sub> / [solute]<sub>aq</sub></div>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">[Solute] in Organic Phase</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={concOrganic} onChange={(e) => setConcOrganic(e.target.value)} step="0.1" />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">[Solute] in Aqueous Phase</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={concAqueous} onChange={(e) => setConcAqueous(e.target.value)} step="0.1" />
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    <button onClick={calculate} className="edu-action" style={{ marginTop: '15px' }}>Calculate</button>
                </div>

                {result && (
                    <div className="calculator-results">
                        <div className="edu-grid">
                            {result.mode === 'colligative' && (
                                <>
                                    <div className="result-card primary">
                                        <div className="result-label">Boiling Point Elevation (ΔTb)</div>
                                        <div className="result-value primary-value">{result.deltaTb.toFixed(4)} °C</div>
                                        <div className="result-meta">New BP: {result.newBp.toFixed(2)} °C</div>
                                    </div>
                                    <div className="result-card primary">
                                        <div className="result-label">Freezing Point Depression (ΔTf)</div>
                                        <div className="result-value primary-value">{result.deltaTf.toFixed(4)} °C</div>
                                        <div className="result-meta">New FP: {result.newFp.toFixed(2)} °C</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Vapor Pressure Lowering</div>
                                        <div className="result-value">≈ {result.vaporPressureLowering.toFixed(4)}%</div>
                                    </div>
                                    <div className="result-card full-width">
                                        <div className="result-label">Constants for {result.solvent}</div>
                                        <div className="result-value">Kb = {result.Kb} °C/m, Kf = {result.Kf} °C/m</div>
                                    </div>
                                </>
                            )}
                            {result.mode === 'osmotic' && (
                                <>
                                    <div className="result-card primary">
                                        <div className="result-label">Osmotic Pressure (π)</div>
                                        <div className="result-value primary-value">{result.pi_atm.toFixed(4)} atm</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">In kPa</div>
                                        <div className="result-value">{result.pi_kPa.toFixed(2)} kPa</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">In mmHg</div>
                                        <div className="result-value">{result.pi_mmHg.toFixed(2)} mmHg</div>
                                    </div>
                                    <div className="result-card full-width">
                                        <div className="result-label">Formula</div>
                                        <div className="result-value">π = iMRT = {result.i} × {result.M} × 0.0821 × {result.T}</div>
                                    </div>
                                </>
                            )}
                            {result.mode === 'partition' && (
                                <>
                                    <div className="result-card primary">
                                        <div className="result-label">Partition Coefficient (K)</div>
                                        <div className="result-value primary-value">{result.K.toFixed(4)}</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">log K</div>
                                        <div className="result-value">{result.logK.toFixed(4)}</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Character</div>
                                        <div className="result-value">{result.description}</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">% in Organic Phase</div>
                                        <div className="result-value">{(result.fracOrg * 100).toFixed(2)}%</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">% in Aqueous Phase</div>
                                        <div className="result-value">{(result.fracAq * 100).toFixed(2)}%</div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                )}

                {mode === 'colligative' && (
                    <div style={{ marginTop: '20px', padding: '15px', background: '#f5f5f5', borderRadius: '8px', fontSize: '0.85em' }}>
                        <h4 style={{ margin: '0 0 10px 0' }}>Solvent Constants (Kb, Kf in °C/m)</h4>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead><tr style={{ background: '#e0e0e0' }}><th style={{ padding: '5px' }}>Solvent</th><th>Kb</th><th>Kf</th><th>BP (°C)</th><th>FP (°C)</th></tr></thead>
                            <tbody>
                                {Object.values(solvents).map((s, i) => (
                                    <tr key={i}><td style={{ padding: '5px', border: '1px solid #ddd' }}>{s.name}</td><td style={{ border: '1px solid #ddd', textAlign: 'center' }}>{s.Kb}</td><td style={{ border: '1px solid #ddd', textAlign: 'center' }}>{s.Kf}</td><td style={{ border: '1px solid #ddd', textAlign: 'center' }}>{s.Tb}</td><td style={{ border: '1px solid #ddd', textAlign: 'center' }}>{s.Tf}</td></tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PhysicalChemistryCalculator;
