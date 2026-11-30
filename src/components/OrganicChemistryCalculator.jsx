import { useState } from 'react';
import './EducationCalculator.css';

const OrganicChemistryCalculator = () => {
    const [mode, setMode] = useState('dou'); // dou, functional, isomer, reaction

    // Degree of Unsaturation: DBE = (2C + 2 + N - H - X) / 2
    const [carbon, setCarbon] = useState(6);
    const [hydrogen, setHydrogen] = useState(6);
    const [nitrogen, setNitrogen] = useState(0);
    const [halogen, setHalogen] = useState(0);
    const [oxygen, setOxygen] = useState(0); // Oxygen doesn't affect DBE

    // Functional Group Identifier
    const [moleculeInput, setMoleculeInput] = useState('CH3COOH');

    // Isomer Counter
    const [carbonCount, setCarbonCount] = useState(5);

    // Reaction Predictor
    const [reactantType, setReactantType] = useState('alkene');
    const [reagent, setReagent] = useState('H2');

    const [result, setResult] = useState(null);

    // Functional groups database
    const functionalGroups = [
        { name: 'Carboxylic Acid', pattern: /COOH|CO2H/, suffix: '-oic acid', example: 'CH3COOH' },
        { name: 'Ester', pattern: /COO[A-Z]|CO2[A-Z]/, suffix: '-oate', example: 'CH3COOCH3' },
        { name: 'Aldehyde', pattern: /CHO|C=O.*H$/, suffix: '-al', example: 'CH3CHO' },
        { name: 'Ketone', pattern: /[A-Z]CO[A-Z]|C\(=O\)/, suffix: '-one', example: 'CH3COCH3' },
        { name: 'Alcohol', pattern: /OH(?!$)|[A-Z]OH/, suffix: '-ol', example: 'CH3OH' },
        { name: 'Ether', pattern: /[A-Z]O[A-Z](?!H)/, suffix: 'ether', example: 'CH3OCH3' },
        { name: 'Amine', pattern: /NH2|NH[A-Z]|N\([A-Z]/, suffix: '-amine', example: 'CH3NH2' },
        { name: 'Amide', pattern: /CONH|CONR/, suffix: '-amide', example: 'CH3CONH2' },
        { name: 'Nitrile', pattern: /CN|C≡N/, suffix: '-nitrile', example: 'CH3CN' },
        { name: 'Alkene', pattern: /C=C|CH=CH/, suffix: '-ene', example: 'CH2=CH2' },
        { name: 'Alkyne', pattern: /C≡C|C#C/, suffix: '-yne', example: 'HC≡CH' },
        { name: 'Alkyl Halide', pattern: /Cl|Br|I|F/, suffix: 'halide', example: 'CH3Cl' },
        { name: 'Nitro', pattern: /NO2/, suffix: 'nitro-', example: 'CH3NO2' },
        { name: 'Thiol', pattern: /SH/, suffix: '-thiol', example: 'CH3SH' },
    ];

    // Alkane isomer counts (empirical data)
    const alkaneIsomers = {
        1: 1, 2: 1, 3: 1, 4: 2, 5: 3, 6: 5, 7: 9, 8: 18, 9: 35, 10: 75,
        11: 159, 12: 355, 13: 802, 14: 1858, 15: 4347
    };

    // Reaction database
    const reactions = {
        alkene: {
            'H2': { product: 'Alkane', conditions: 'Pd/C or Pt catalyst', type: 'Hydrogenation' },
            'HBr': { product: 'Alkyl Bromide', conditions: 'Markovnikov addition', type: 'Hydrohalogenation' },
            'HCl': { product: 'Alkyl Chloride', conditions: 'Markovnikov addition', type: 'Hydrohalogenation' },
            'H2O': { product: 'Alcohol', conditions: 'H2SO4 catalyst, Markovnikov', type: 'Hydration' },
            'Br2': { product: 'Vicinal Dibromide', conditions: 'CCl4 solvent', type: 'Halogenation' },
            'O3': { product: 'Carbonyl compounds', conditions: 'Ozonolysis, then Zn/H2O', type: 'Oxidative cleavage' },
            'KMnO4': { product: 'Diol (cold) or Cleavage (hot)', conditions: 'Cold dilute vs hot conc.', type: 'Oxidation' },
        },
        alkyne: {
            'H2': { product: 'Alkene (1 eq) or Alkane (2 eq)', conditions: 'Lindlar catalyst (cis) or Na/NH3 (trans)', type: 'Hydrogenation' },
            'HBr': { product: 'Vinyl Bromide → Geminal Dibromide', conditions: 'Markovnikov', type: 'Hydrohalogenation' },
            'H2O': { product: 'Enol → Ketone', conditions: 'H2SO4, HgSO4', type: 'Hydration' },
        },
        alcohol: {
            'HBr': { product: 'Alkyl Bromide', conditions: 'Substitution', type: 'Substitution' },
            'PBr3': { product: 'Alkyl Bromide', conditions: 'Inversion', type: 'Substitution' },
            'SOCl2': { product: 'Alkyl Chloride', conditions: 'Pyridine', type: 'Substitution' },
            'H2SO4': { product: 'Alkene', conditions: 'Heat, dehydration', type: 'Elimination' },
            'CrO3': { product: 'Aldehyde/Ketone or Carboxylic Acid', conditions: 'Jones oxidation', type: 'Oxidation' },
            'PCC': { product: 'Aldehyde', conditions: 'Mild oxidation', type: 'Oxidation' },
        },
        aldehyde: {
            'NaBH4': { product: 'Primary Alcohol', conditions: 'Reduction', type: 'Reduction' },
            'LiAlH4': { product: 'Primary Alcohol', conditions: 'Strong reduction', type: 'Reduction' },
            'Ag(NH3)2+': { product: 'Carboxylic Acid + Ag mirror', conditions: 'Tollens test', type: 'Oxidation' },
        },
        ketone: {
            'NaBH4': { product: 'Secondary Alcohol', conditions: 'Reduction', type: 'Reduction' },
            'LiAlH4': { product: 'Secondary Alcohol', conditions: 'Strong reduction', type: 'Reduction' },
        }
    };

    const calculate = () => {
        if (mode === 'dou') {
            const C = parseInt(carbon) || 0;
            const H = parseInt(hydrogen) || 0;
            const N = parseInt(nitrogen) || 0;
            const X = parseInt(halogen) || 0;

            // DBE = (2C + 2 + N - H - X) / 2
            const dbe = (2 * C + 2 + N - H - X) / 2;

            // Interpret DBE
            let interpretation = [];
            if (dbe === 0) interpretation.push('Saturated (no rings or double bonds)');
            if (dbe === 1) interpretation.push('1 double bond OR 1 ring');
            if (dbe === 2) interpretation.push('2 double bonds, 1 triple bond, 2 rings, or combinations');
            if (dbe === 4) interpretation.push('Possibly a benzene ring');
            if (dbe >= 4) interpretation.push(`${Math.floor(dbe)} degrees - likely aromatic or multiple unsaturations`);

            setResult({
                mode: 'dou',
                dbe,
                formula: `C${C}H${H}${N > 0 ? 'N' + N : ''}${X > 0 ? 'X' + X : ''}${parseInt(oxygen) > 0 ? 'O' + oxygen : ''}`,
                interpretation
            });
        } else if (mode === 'functional') {
            const input = moleculeInput.toUpperCase();
            const found = [];

            for (const fg of functionalGroups) {
                if (fg.pattern.test(input)) {
                    found.push(fg);
                }
            }

            setResult({
                mode: 'functional',
                input: moleculeInput,
                groups: found.length > 0 ? found : [{ name: 'No common functional group detected', suffix: '', example: '' }]
            });
        } else if (mode === 'isomer') {
            const n = parseInt(carbonCount);
            const count = alkaneIsomers[n] || 'Unknown (> C15)';

            setResult({
                mode: 'isomer',
                carbons: n,
                isomerCount: count,
                formula: `C${n}H${2 * n + 2}`,
                note: n <= 3 ? 'No structural isomers possible' : `${count} structural isomers`
            });
        } else if (mode === 'reaction') {
            const rxns = reactions[reactantType];
            if (rxns && rxns[reagent]) {
                setResult({
                    mode: 'reaction',
                    reactant: reactantType,
                    reagent,
                    ...rxns[reagent]
                });
            } else {
                setResult({
                    mode: 'reaction',
                    error: 'Reaction not found in database'
                });
            }
        }
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Organic Chemistry Calculator</h2>
                <div className="calculator-inputs">
                    <div className="edu-row" style={{ justifyContent: 'center', marginBottom: '16px' }}>
                        <button className={`edu-action ${mode === 'dou' ? '' : 'secondary'}`} onClick={() => { setMode('dou'); setResult(null); }} style={mode === 'dou' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Degree of Unsat.</button>
                        <button className={`edu-action ${mode === 'functional' ? '' : 'secondary'}`} onClick={() => { setMode('functional'); setResult(null); }} style={mode === 'functional' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Functional Groups</button>
                        <button className={`edu-action ${mode === 'isomer' ? '' : 'secondary'}`} onClick={() => { setMode('isomer'); setResult(null); }} style={mode === 'isomer' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Isomers</button>
                        <button className={`edu-action ${mode === 'reaction' ? '' : 'secondary'}`} onClick={() => { setMode('reaction'); setResult(null); }} style={mode === 'reaction' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Reactions</button>
                    </div>

                    {mode === 'dou' && (
                        <>
                            <div className="edu-note">DBE = (2C + 2 + N - H - X) / 2</div>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">Carbon (C)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={carbon} onChange={(e) => setCarbon(e.target.value)} min="0" />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Hydrogen (H)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={hydrogen} onChange={(e) => setHydrogen(e.target.value)} min="0" />
                                    </div>
                                </div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">Nitrogen (N)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={nitrogen} onChange={(e) => setNitrogen(e.target.value)} min="0" />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Halogen (X)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={halogen} onChange={(e) => setHalogen(e.target.value)} min="0" />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Oxygen (O)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={oxygen} onChange={(e) => setOxygen(e.target.value)} min="0" />
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    {mode === 'functional' && (
                        <div className="input-group">
                            <label className="input-label">Enter molecular formula or structure</label>
                            <div className="input-wrapper">
                                <input
                                    value={moleculeInput}
                                    onChange={(e) => setMoleculeInput(e.target.value)}
                                    className="calculator-input"
                                    placeholder="e.g., CH3COOH, CH3OH, CH2=CH2"
                                />
                            </div>
                        </div>
                    )}

                    {mode === 'isomer' && (
                        <div className="input-group">
                            <label className="input-label">Number of Carbons (alkane)</label>
                            <div className="input-wrapper">
                                <input className="calculator-input" type="number" value={carbonCount} onChange={(e) => setCarbonCount(e.target.value)} min="1" max="15" />
                            </div>
                        </div>
                    )}

                    {mode === 'reaction' && (
                        <>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">Reactant Type</label>
                                    <div className="input-wrapper">
                                        <select className="calculator-input" value={reactantType} onChange={(e) => setReactantType(e.target.value)}>
                                            <option value="alkene">Alkene</option>
                                            <option value="alkyne">Alkyne</option>
                                            <option value="alcohol">Alcohol</option>
                                            <option value="aldehyde">Aldehyde</option>
                                            <option value="ketone">Ketone</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Reagent</label>
                                    <div className="input-wrapper">
                                        <select className="calculator-input" value={reagent} onChange={(e) => setReagent(e.target.value)}>
                                            {reactantType === 'alkene' && <>
                                                <option value="H2">H₂ (Hydrogenation)</option>
                                                <option value="HBr">HBr</option>
                                                <option value="HCl">HCl</option>
                                                <option value="H2O">H₂O (Hydration)</option>
                                                <option value="Br2">Br₂</option>
                                                <option value="O3">O₃ (Ozonolysis)</option>
                                                <option value="KMnO4">KMnO₄</option>
                                            </>}
                                            {reactantType === 'alkyne' && <>
                                                <option value="H2">H₂</option>
                                                <option value="HBr">HBr</option>
                                                <option value="H2O">H₂O</option>
                                            </>}
                                            {reactantType === 'alcohol' && <>
                                                <option value="HBr">HBr</option>
                                                <option value="PBr3">PBr₃</option>
                                                <option value="SOCl2">SOCl₂</option>
                                                <option value="H2SO4">H₂SO₄ (Dehydration)</option>
                                                <option value="CrO3">CrO₃ (Jones)</option>
                                                <option value="PCC">PCC</option>
                                            </>}
                                            {(reactantType === 'aldehyde' || reactantType === 'ketone') && <>
                                                <option value="NaBH4">NaBH₄</option>
                                                <option value="LiAlH4">LiAlH₄</option>
                                                {reactantType === 'aldehyde' && <option value="Ag(NH3)2+">Tollens</option>}
                                            </>}
                                        </select>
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
                            {result.mode === 'dou' && (
                                <>
                                    <div className="result-card primary">
                                        <div className="result-label">Degree of Unsaturation (DBE)</div>
                                        <div className="result-value primary-value">{result.dbe}</div>
                                        <div className="result-meta">{result.formula}</div>
                                    </div>
                                    <div className="result-card full-width">
                                        <div className="result-label">Interpretation</div>
                                        <ul style={{ margin: '5px 0', paddingLeft: '20px' }}>
                                            {result.interpretation.map((i, idx) => <li key={idx}>{i}</li>)}
                                        </ul>
                                    </div>
                                </>
                            )}
                            {result.mode === 'functional' && (
                                <div className="result-card full-width">
                                    <div className="result-label">Functional Groups in "{result.input}"</div>
                                    <div style={{ marginTop: '10px' }}>
                                        {result.groups.map((g, i) => (
                                            <div key={i} style={{ padding: '8px', background: '#f0f0f0', borderRadius: '4px', marginBottom: '5px' }}>
                                                <strong>{g.name}</strong>
                                                {g.suffix && <span style={{ marginLeft: '10px', color: '#666' }}>Suffix: {g.suffix}</span>}
                                                {g.example && <span style={{ marginLeft: '10px', color: '#888' }}>e.g., {g.example}</span>}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                            {result.mode === 'isomer' && (
                                <>
                                    <div className="result-card primary">
                                        <div className="result-label">Structural Isomers of {result.formula}</div>
                                        <div className="result-value primary-value">{result.isomerCount}</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Note</div>
                                        <div className="result-value">{result.note}</div>
                                    </div>
                                </>
                            )}
                            {result.mode === 'reaction' && !result.error && (
                                <>
                                    <div className="result-card primary full-width">
                                        <div className="result-label">{result.reactant} + {result.reagent}</div>
                                        <div className="result-value primary-value">→ {result.product}</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Reaction Type</div>
                                        <div className="result-value">{result.type}</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Conditions</div>
                                        <div className="result-value">{result.conditions}</div>
                                    </div>
                                </>
                            )}
                            {result.error && <div className="result-card error">{result.error}</div>}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default OrganicChemistryCalculator;
