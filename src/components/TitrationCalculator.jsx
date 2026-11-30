import { useState } from 'react';
import './EducationCalculator.css';

const TitrationCalculator = () => {
    const [mode, setMode] = useState('findConc'); // findConc, findVol, ionic

    // Standard titration: MaVa = MbVb (for monoprotic)
    const [acidMolarity, setAcidMolarity] = useState(0.1);
    const [acidVolume, setAcidVolume] = useState(25);
    const [baseMolarity, setBaseMolarity] = useState(0.1);
    const [baseVolume, setBaseVolume] = useState(25);
    const [acidEquiv, setAcidEquiv] = useState(1); // n factor (H+ per molecule)
    const [baseEquiv, setBaseEquiv] = useState(1); // n factor (OH- per molecule)

    // Ionic strength
    const [ions, setIons] = useState([
        { conc: 0.1, charge: 1 },
        { conc: 0.1, charge: -1 }
    ]);

    const [result, setResult] = useState(null);

    const calculate = () => {
        if (mode === 'findConc') {
            // Find acid concentration given base titrant
            // Ma * Va * na = Mb * Vb * nb
            const Mb = parseFloat(baseMolarity);
            const Vb = parseFloat(baseVolume);
            const Va = parseFloat(acidVolume);
            const na = parseFloat(acidEquiv);
            const nb = parseFloat(baseEquiv);

            const Ma = (Mb * Vb * nb) / (Va * na);

            setResult({
                mode: 'findConc',
                acidMolarity: Ma,
                acidVolume: Va,
                baseMolarity: Mb,
                baseVolume: Vb,
                equivalencePoint: true,
                molesAcid: Ma * Va / 1000 * na,
                molesBase: Mb * Vb / 1000 * nb
            });
        } else if (mode === 'findVol') {
            // Find volume of titrant needed
            const Ma = parseFloat(acidMolarity);
            const Va = parseFloat(acidVolume);
            const Mb = parseFloat(baseMolarity);
            const na = parseFloat(acidEquiv);
            const nb = parseFloat(baseEquiv);

            const Vb = (Ma * Va * na) / (Mb * nb);

            setResult({
                mode: 'findVol',
                acidMolarity: Ma,
                acidVolume: Va,
                baseMolarity: Mb,
                baseVolume: Vb,
                equivalencePoint: true
            });
        } else if (mode === 'ionic') {
            // Ionic strength: I = 0.5 * Σ(ci * zi^2)
            let I = 0;
            for (const ion of ions) {
                const c = parseFloat(ion.conc) || 0;
                const z = parseFloat(ion.charge) || 0;
                I += c * z * z;
            }
            I *= 0.5;

            setResult({
                mode: 'ionic',
                ionicStrength: I,
                ions: ions.map(i => ({ conc: parseFloat(i.conc), charge: parseFloat(i.charge) }))
            });
        }
    };

    const updateIon = (idx, field, val) => {
        const newIons = [...ions];
        newIons[idx][field] = val;
        setIons(newIons);
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Titration Calculator</h2>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="edu-row" style={{ justifyContent: 'center', marginBottom: '16px' }}>
                        <button className={`edu-action ${mode === 'findConc' ? '' : 'secondary'}`} onClick={() => { setMode('findConc'); setResult(null); }} style={mode === 'findConc' ? {} : { padding: '8px 16px', fontSize: '14px', background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Find Conc.</button>
                        <button className={`edu-action ${mode === 'findVol' ? '' : 'secondary'}`} onClick={() => { setMode('findVol'); setResult(null); }} style={mode === 'findVol' ? {} : { padding: '8px 16px', fontSize: '14px', background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Find Volume</button>
                        <button className={`edu-action ${mode === 'ionic' ? '' : 'secondary'}`} onClick={() => { setMode('ionic'); setResult(null); }} style={mode === 'ionic' ? {} : { padding: '8px 16px', fontSize: '14px', background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Ionic Strength</button>
                    </div>

                    {(mode === 'findConc' || mode === 'findVol') && (
                        <>
                            <div className="edu-note">M<sub>a</sub>V<sub>a</sub>n<sub>a</sub> = M<sub>b</sub>V<sub>b</sub>n<sub>b</sub></div>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">{mode === 'findConc' ? 'Acid Vol (mL)' : 'Acid [M]'}</label>
                                    <div className="input-wrapper">
                                        <input
                                            className="calculator-input"
                                            type="number"
                                            value={mode === 'findConc' ? acidVolume : acidMolarity}
                                            onChange={(e) => mode === 'findConc' ? setAcidVolume(e.target.value) : setAcidMolarity(e.target.value)}
                                        />
                                    </div>
                                </div>
                                {mode === 'findVol' && (
                                    <div className="input-group">
                                        <label className="input-label">Acid Vol (mL)</label>
                                        <div className="input-wrapper">
                                            <input className="calculator-input" type="number" value={acidVolume} onChange={(e) => setAcidVolume(e.target.value)} />
                                        </div>
                                    </div>
                                )}
                                <div className="input-group">
                                    <label className="input-label">n (acid)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={acidEquiv} onChange={(e) => setAcidEquiv(e.target.value)} min="1" />
                                    </div>
                                </div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">Base [M]</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={baseMolarity} onChange={(e) => setBaseMolarity(e.target.value)} />
                                    </div>
                                </div>
                                {mode === 'findConc' && (
                                    <div className="input-group">
                                        <label className="input-label">Base Vol (mL)</label>
                                        <div className="input-wrapper">
                                            <input className="calculator-input" type="number" value={baseVolume} onChange={(e) => setBaseVolume(e.target.value)} />
                                        </div>
                                    </div>
                                )}
                                <div className="input-group">
                                    <label className="input-label">n (base)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={baseEquiv} onChange={(e) => setBaseEquiv(e.target.value)} min="1" />
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    {mode === 'ionic' && (
                        <>
                            <div className="edu-note">I = ½ Σ(c × z²)</div>
                            {ions.map((ion, idx) => (
                                <div key={idx} className="edu-row" style={{ marginBottom: '5px', alignItems: 'end' }}>
                                    <div className="input-group">
                                        <label className="input-label" style={{ fontSize: '0.8em' }}>Conc (M)</label>
                                        <div className="input-wrapper">
                                            <input className="calculator-input" type="number" placeholder="Conc" value={ion.conc} onChange={(e) => updateIon(idx, 'conc', e.target.value)} />
                                        </div>
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label" style={{ fontSize: '0.8em' }}>Charge</label>
                                        <div className="input-wrapper">
                                            <input className="calculator-input" type="number" placeholder="z" value={ion.charge} onChange={(e) => updateIon(idx, 'charge', e.target.value)} />
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => setIons(ions.filter((_, i) => i !== idx))}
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
                                            flexShrink: 0
                                        }}
                                    >×</button>
                                </div>
                            ))}
                            <button onClick={() => setIons([...ions, { conc: 0.1, charge: 1 }])} className="edu-action secondary" style={{ fontSize: '0.9em', marginTop: '10px' }}>+ Add Ion</button>
                        </>
                    )}

                    <button onClick={calculate} className="edu-action" style={{ marginTop: '15px' }}>Calculate</button>
                </div>

                {result && (
                    <div className="calculator-results">
                        <div className="edu-grid">
                            {result.mode === 'findConc' && (
                                <>
                                    <div className="result-card primary">
                                        <div className="result-label">Acid Molarity</div>
                                        <div className="result-value primary-value">{result.acidMolarity.toFixed(4)} M</div>
                                    </div>
                                    <div className="result-card full-width">
                                        <div className="result-label">At Equivalence Point</div>
                                        <div className="result-value" style={{ fontSize: '0.9em' }}>
                                            {result.acidMolarity.toFixed(4)} M × {result.acidVolume} mL = {result.baseMolarity} M × {result.baseVolume} mL
                                        </div>
                                    </div>
                                </>
                            )}
                            {result.mode === 'findVol' && (
                                <>
                                    <div className="result-card primary">
                                        <div className="result-label">Base Volume Needed</div>
                                        <div className="result-value primary-value">{result.baseVolume.toFixed(2)} mL</div>
                                    </div>
                                </>
                            )}
                            {result.mode === 'ionic' && (
                                <div className="result-card primary">
                                    <div className="result-label">Ionic Strength (I)</div>
                                    <div className="result-value primary-value">{result.ionicStrength.toFixed(4)} M</div>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TitrationCalculator;
