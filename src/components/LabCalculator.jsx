import { useState } from 'react';
import './EducationCalculator.css';

const LabCalculator = () => {
    const [mode, setMode] = useState('solution'); // solution, dilution, centrifuge

    // Molarity / Solution Prep
    const [solMW, setSolMW] = useState(58.44); // NaCl default
    const [solVol, setSolVol] = useState(1); // L
    const [solMolarity, setSolMolarity] = useState(1); // M (mol/L)
    const [solMass, setSolMass] = useState(0);

    // Dilution (M1V1 = M2V2)
    const [dilM1, setDilM1] = useState(10); // Stock conc
    const [dilV1, setDilV1] = useState(0);  // Stock vol needed
    const [dilM2, setDilM2] = useState(1);  // Target conc
    const [dilV2, setDilV2] = useState(100); // Target vol

    // Centrifuge
    const [rpm, setRpm] = useState(3000);
    const [rcf, setRcf] = useState(0);
    const [radius, setRadius] = useState(10); // cm

    const [result, setResult] = useState(null);

    const calculate = () => {
        if (mode === 'solution') {
            // Mass = Molarity * Volume * MW
            // m (g) = mol/L * L * g/mol
            const m = parseFloat(solMolarity) * parseFloat(solVol) * parseFloat(solMW);
            setSolMass(m);
            setResult({ mode: 'solution', m });

        } else if (mode === 'dilution') {
            // V1 = (M2 * V2) / M1
            const m1 = parseFloat(dilM1);
            const m2 = parseFloat(dilM2);
            const v2 = parseFloat(dilV2);

            if (m1 === 0) return;
            const v1 = (m2 * v2) / m1;

            setDilV1(v1); // Update input field if desired, or just show result
            setResult({ mode: 'dilution', v1, solvent: v2 - v1 });

        } else if (mode === 'centrifuge') {
            const r = parseFloat(radius); // cm
            const speed = parseFloat(rpm);
            // RCF (g) = 1.118 * 10^-5 * r * rpm^2
            const g = 1.118e-5 * r * Math.pow(speed, 2);
            setRcf(g);
            setResult({ mode: 'centrifuge', g });
        }
    };

    // Reverse calc for centrifuge (g -> rpm)
    const calcRPM = () => {
        const r = parseFloat(radius);
        const g = parseFloat(rcf); // User input or state
        if (r === 0 || g < 0) return;
        // g = k * r * rpm^2 => rpm = sqrt(g / (k * r))
        const speed = Math.sqrt(g / (1.118e-5 * r));
        setRpm(speed);
        setResult({ mode: 'centrifuge', rpm: speed });
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2> Laboratory Tools</h2>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="edu-row" style={{ justifyContent: 'center', marginBottom: '16px' }}>
                        <button className={`edu-action ${mode === 'solution' ? '' : 'secondary'}`} onClick={() => { setMode('solution'); setResult(null); }} style={mode === 'solution' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Solution Prep</button>
                        <button className={`edu-action ${mode === 'dilution' ? '' : 'secondary'}`} onClick={() => { setMode('dilution'); setResult(null); }} style={mode === 'dilution' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Dilution</button>
                        <button className={`edu-action ${mode === 'centrifuge' ? '' : 'secondary'}`} onClick={() => { setMode('centrifuge'); setResult(null); }} style={mode === 'centrifuge' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Centrifuge</button>
                    </div>

                    {mode === 'solution' && (
                        <>
                            <div className="edu-note">Calculate mass required for Molar solution</div>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">MW (g/mol)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={solMW} onChange={(e) => setSolMW(e.target.value)} />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Volume (L)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={solVol} onChange={(e) => setSolVol(e.target.value)} />
                                    </div>
                                </div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">Molarity (M)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={solMolarity} onChange={(e) => setSolMolarity(e.target.value)} />
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    {mode === 'dilution' && (
                        <>
                            <div className="edu-note">M₁V₁ = M₂V₂ (Units must be consistent)</div>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">Stock Conc (M1)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={dilM1} onChange={(e) => setDilM1(e.target.value)} />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Target Conc (M2)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={dilM2} onChange={(e) => setDilM2(e.target.value)} />
                                    </div>
                                </div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">Target Vol (V2)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={dilV2} onChange={(e) => setDilV2(e.target.value)} />
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    {mode === 'centrifuge' && (
                        <>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">Radius (cm)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={radius} onChange={(e) => setRadius(e.target.value)} />
                                    </div>
                                </div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">Speed (RPM)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={rpm} onChange={(e) => setRpm(e.target.value)} />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Force (RCF/g)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={rcf} onChange={(e) => setRcf(e.target.value)} />
                                    </div>
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                                <button onClick={calculate} className="edu-action">RPM → RCF</button>
                                <button onClick={calcRPM} className="edu-action secondary">RCF → RPM</button>
                            </div>
                        </>
                    )}

                    {mode !== 'centrifuge' && <button onClick={calculate} className="edu-action" style={{ marginTop: '15px' }}>Calculate</button>}
                </div>

                {result && (
                    <div className="calculator-results">
                        {mode === 'solution' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Mass Required</div>
                                    <div className="result-value primary-value">{result.m.toFixed(4)} g</div>
                                </div>
                            </div>
                        )}
                        {mode === 'dilution' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Stock Volume (V1)</div>
                                    <div className="result-value primary-value">{result.v1.toFixed(3)} units</div>
                                    <div className="result-meta">Add {result.solvent.toFixed(3)} solvent</div>
                                </div>
                            </div>
                        )}
                        {mode === 'centrifuge' && (
                            <div className="edu-grid">
                                {result.g ? (
                                    <div className="result-card primary">
                                        <div className="result-label">RCF (g-force)</div>
                                        <div className="result-value primary-value">{result.g.toFixed(0)} x g</div>
                                    </div>
                                ) : (
                                    <div className="result-card primary">
                                        <div className="result-label">Speed</div>
                                        <div className="result-value primary-value">{result.rpm.toFixed(0)} RPM</div>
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

export default LabCalculator;
