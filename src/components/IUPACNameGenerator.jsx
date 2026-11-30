import { useState } from 'react';
import './EducationCalculator.css';

const IUPACNameGenerator = () => {
    const [mode, setMode] = useState('alkane'); // alkane, functional, common

    // Alkane naming
    const [carbonCount, setCarbonCount] = useState(5);
    const [branches, setBranches] = useState([]);

    // Functional group
    const [functionalGroup, setFunctionalGroup] = useState('ol'); // ol, al, one, oic acid, etc.
    const [position, setPosition] = useState(1);

    const [result, setResult] = useState(null);

    // Alkane prefixes (1-20 carbons)
    const alkanePrefix = {
        1: 'meth', 2: 'eth', 3: 'prop', 4: 'but', 5: 'pent',
        6: 'hex', 7: 'hept', 8: 'oct', 9: 'non', 10: 'dec',
        11: 'undec', 12: 'dodec', 13: 'tridec', 14: 'tetradec', 15: 'pentadec',
        16: 'hexadec', 17: 'heptadec', 18: 'octadec', 19: 'nonadec', 20: 'icos'
    };

    // Functional group suffixes and prefixes
    const functionalGroups = {
        'ane': { suffix: 'ane', prefix: '', name: 'Alkane', formula: 'CₙH₂ₙ₊₂', priority: 0 },
        'ene': { suffix: 'ene', prefix: '', name: 'Alkene', formula: 'CₙH₂ₙ', priority: 1 },
        'yne': { suffix: 'yne', prefix: '', name: 'Alkyne', formula: 'CₙH₂ₙ₋₂', priority: 2 },
        'ol': { suffix: 'ol', prefix: 'hydroxy-', name: 'Alcohol', formula: '-OH', priority: 3 },
        'al': { suffix: 'al', prefix: 'formyl-', name: 'Aldehyde', formula: '-CHO', priority: 4 },
        'one': { suffix: 'one', prefix: 'oxo-', name: 'Ketone', formula: '=O', priority: 5 },
        'oic acid': { suffix: 'oic acid', prefix: 'carboxy-', name: 'Carboxylic Acid', formula: '-COOH', priority: 6 },
        'oate': { suffix: 'oate', prefix: '', name: 'Ester', formula: '-COO-', priority: 7 },
        'amine': { suffix: 'amine', prefix: 'amino-', name: 'Amine', formula: '-NH₂', priority: 8 },
        'amide': { suffix: 'amide', prefix: '', name: 'Amide', formula: '-CONH₂', priority: 9 },
        'nitrile': { suffix: 'nitrile', prefix: 'cyano-', name: 'Nitrile', formula: '-CN', priority: 10 },
        'thiol': { suffix: 'thiol', prefix: 'mercapto-', name: 'Thiol', formula: '-SH', priority: 11 },
    };

    // Common names database
    const commonNames = {
        'CH4': { iupac: 'methane', common: 'Marsh gas' },
        'C2H6': { iupac: 'ethane', common: 'Dimethyl' },
        'C3H8': { iupac: 'propane', common: 'LPG component' },
        'CH3OH': { iupac: 'methanol', common: 'Wood alcohol, Methyl alcohol' },
        'C2H5OH': { iupac: 'ethanol', common: 'Grain alcohol, Ethyl alcohol' },
        'CH3COOH': { iupac: 'ethanoic acid', common: 'Acetic acid, Vinegar' },
        'HCOOH': { iupac: 'methanoic acid', common: 'Formic acid' },
        'C6H6': { iupac: 'benzene', common: 'Benzol' },
        'C6H5OH': { iupac: 'phenol', common: 'Carbolic acid' },
        'CH3COCH3': { iupac: 'propan-2-one', common: 'Acetone, Dimethyl ketone' },
        'HCHO': { iupac: 'methanal', common: 'Formaldehyde, Formalin' },
        'CH3CHO': { iupac: 'ethanal', common: 'Acetaldehyde' },
        'CH3OCH3': { iupac: 'methoxymethane', common: 'Dimethyl ether' },
        'C2H4': { iupac: 'ethene', common: 'Ethylene' },
        'C2H2': { iupac: 'ethyne', common: 'Acetylene' },
        'C3H6': { iupac: 'propene', common: 'Propylene' },
        'CHCl3': { iupac: 'trichloromethane', common: 'Chloroform' },
        'CCl4': { iupac: 'tetrachloromethane', common: 'Carbon tetrachloride' },
        'CH2Cl2': { iupac: 'dichloromethane', common: 'Methylene chloride' },
        'C6H5CH3': { iupac: 'methylbenzene', common: 'Toluene' },
        'CH3NH2': { iupac: 'methanamine', common: 'Methylamine' },
        'C6H5NH2': { iupac: 'phenylamine', common: 'Aniline' },
    };

    // Branch prefixes
    const branchNames = {
        1: 'methyl', 2: 'ethyl', 3: 'propyl', 4: 'butyl', 5: 'pentyl'
    };

    const calculate = () => {
        if (mode === 'alkane') {
            const n = parseInt(carbonCount);
            const prefix = alkanePrefix[n] || `C${n}`;

            let name = prefix + 'ane';
            let formula = `C${n}H${2 * n + 2}`;

            // Handle branches
            let branchStr = '';
            if (branches.length > 0) {
                const sortedBranches = [...branches].sort((a, b) => a.position - b.position);
                const branchGroups = {};

                sortedBranches.forEach(b => {
                    const bName = branchNames[b.carbons] || `C${b.carbons}`;
                    if (!branchGroups[bName]) branchGroups[bName] = [];
                    branchGroups[bName].push(b.position);
                });

                const branchParts = [];
                const multipliers = { 2: 'di', 3: 'tri', 4: 'tetra', 5: 'penta' };

                Object.entries(branchGroups).forEach(([bName, positions]) => {
                    const mult = multipliers[positions.length] || '';
                    branchParts.push(`${positions.join(',')}-${mult}${bName}`);
                });

                branchStr = branchParts.join('-');
                name = branchStr + prefix + 'ane';
            }

            setResult({
                mode: 'alkane',
                name,
                formula,
                carbons: n,
                prefix,
                branches: branches.length
            });
        } else if (mode === 'functional') {
            const n = parseInt(carbonCount);
            const pos = parseInt(position);
            const prefix = alkanePrefix[n] || `C${n}`;
            const fg = functionalGroups[functionalGroup];

            let name;
            if (functionalGroup === 'ane' || functionalGroup === 'ene' || functionalGroup === 'yne') {
                name = prefix + fg.suffix;
                if (functionalGroup !== 'ane' && n > 2) {
                    name = prefix + `-${pos}-` + fg.suffix;
                }
            } else if (functionalGroup === 'oic acid') {
                name = prefix + 'anoic acid';
            } else if (functionalGroup === 'al') {
                name = prefix + 'anal';
            } else if (functionalGroup === 'amine') {
                name = prefix + 'anamine';
            } else if (functionalGroup === 'amide') {
                name = prefix + 'anamide';
            } else if (functionalGroup === 'nitrile') {
                name = prefix + 'anenitrile';
            } else {
                name = n > 2 ? `${prefix}an-${pos}-${fg.suffix}` : prefix + 'an' + fg.suffix;
            }

            setResult({
                mode: 'functional',
                name,
                carbons: n,
                position: pos,
                functionalGroup: fg.name,
                formula: fg.formula,
                prefix: fg.prefix
            });
        } else if (mode === 'common') {
            setResult({
                mode: 'common',
                compounds: Object.entries(commonNames).map(([formula, names]) => ({
                    formula,
                    iupac: names.iupac,
                    common: names.common
                }))
            });
        }
    };

    const addBranch = () => {
        setBranches([...branches, { position: 2, carbons: 1 }]);
    };

    const updateBranch = (idx, field, val) => {
        const newBranches = [...branches];
        newBranches[idx][field] = parseInt(val);
        setBranches(newBranches);
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>IUPAC Name Generator</h2>
                <div className="mode-toggle">
                    <button className={mode === 'alkane' ? 'active' : ''} onClick={() => { setMode('alkane'); setResult(null); }}>Alkanes</button>
                    <button className={mode === 'functional' ? 'active' : ''} onClick={() => { setMode('functional'); setResult(null); }}>Functional Groups</button>
                    <button className={mode === 'common' ? 'active' : ''} onClick={() => { setMode('common'); setResult(null); }}>Common Names</button>
                </div>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    {(mode === 'alkane' || mode === 'functional') && (
                        <div className="edu-row">
                            <div className="input-group">
                                <label>Carbon Chain Length</label>
                                <input type="number" value={carbonCount} onChange={(e) => setCarbonCount(e.target.value)} min="1" max="20" />
                            </div>
                        </div>
                    )}

                    {mode === 'alkane' && (
                        <>
                            <div className="input-group">
                                <label>Branches (substituents)</label>
                                {branches.map((b, i) => (
                                    <div key={i} className="edu-row" style={{ marginBottom: '5px' }}>
                                        <input type="number" value={b.position} onChange={(e) => updateBranch(i, 'position', e.target.value)} min="2" max={carbonCount - 1} style={{ width: '60px' }} placeholder="Pos" />
                                        <select value={b.carbons} onChange={(e) => updateBranch(i, 'carbons', e.target.value)}>
                                            <option value="1">Methyl</option>
                                            <option value="2">Ethyl</option>
                                            <option value="3">Propyl</option>
                                        </select>
                                        <button onClick={() => setBranches(branches.filter((_, idx) => idx !== i))}>×</button>
                                    </div>
                                ))}
                                <button onClick={addBranch} style={{ fontSize: '0.9em' }}>+ Add Branch</button>
                            </div>
                        </>
                    )}

                    {mode === 'functional' && (
                        <div className="edu-row">
                            <div className="input-group">
                                <label>Functional Group</label>
                                <select value={functionalGroup} onChange={(e) => setFunctionalGroup(e.target.value)}>
                                    {Object.entries(functionalGroups).map(([key, fg]) => (
                                        <option key={key} value={key}>{fg.name} (-{fg.suffix})</option>
                                    ))}
                                </select>
                            </div>
                            <div className="input-group">
                                <label>Position</label>
                                <input type="number" value={position} onChange={(e) => setPosition(e.target.value)} min="1" max={carbonCount} />
                            </div>
                        </div>
                    )}

                    <button onClick={calculate} className="edu-action">Generate Name</button>
                </div>

                {result && (
                    <div className="calculator-results">
                        <div className="edu-grid">
                            {(result.mode === 'alkane' || result.mode === 'functional') && (
                                <>
                                    <div className="result-card primary full-width">
                                        <div className="result-label">IUPAC Name</div>
                                        <div className="result-value primary-value" style={{ fontSize: '1.4em', textTransform: 'capitalize' }}>{result.name}</div>
                                    </div>
                                    {result.formula && (
                                        <div className="result-card">
                                            <div className="result-label">Molecular Formula</div>
                                            <div className="result-value">{result.formula}</div>
                                        </div>
                                    )}
                                    <div className="result-card">
                                        <div className="result-label">Carbon Chain</div>
                                        <div className="result-value">{result.carbons} carbons</div>
                                    </div>
                                    {result.functionalGroup && (
                                        <div className="result-card">
                                            <div className="result-label">Functional Group</div>
                                            <div className="result-value">{result.functionalGroup}</div>
                                        </div>
                                    )}
                                </>
                            )}
                            {result.mode === 'common' && (
                                <div className="result-card full-width">
                                    <div className="result-label">Common vs IUPAC Names</div>
                                    <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                                        <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px', fontSize: '0.9em' }}>
                                            <thead><tr style={{ background: '#f0f0f0' }}><th style={{ padding: '8px' }}>Formula</th><th>IUPAC Name</th><th>Common Name(s)</th></tr></thead>
                                            <tbody>
                                                {result.compounds.map((c, i) => (
                                                    <tr key={i}>
                                                        <td style={{ padding: '6px', border: '1px solid #ddd', fontFamily: 'monospace' }}>{c.formula}</td>
                                                        <td style={{ border: '1px solid #ddd', textTransform: 'capitalize' }}>{c.iupac}</td>
                                                        <td style={{ border: '1px solid #ddd' }}>{c.common}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                <div style={{ marginTop: '20px', padding: '15px', background: '#f5f5f5', borderRadius: '8px', fontSize: '0.85em' }}>
                    <h4 style={{ margin: '0 0 10px 0' }}>IUPAC Naming Rules</h4>
                    <ol style={{ margin: 0, paddingLeft: '20px', lineHeight: '1.6' }}>
                        <li>Find the <strong>longest carbon chain</strong> containing the principal functional group</li>
                        <li>Number from the end nearest to the functional group</li>
                        <li>Name substituents with position numbers</li>
                        <li>Arrange substituents alphabetically (ignore di-, tri-, etc.)</li>
                        <li>Use lowest locant set for substituents</li>
                    </ol>
                </div>
            </div>
        </div>
    );
};

export default IUPACNameGenerator;
