import { useState } from 'react';
import { periodicTable } from '../data/periodicTable';
import './EducationCalculator.css';

const AtomicCalculator = () => {
    const [mode, setMode] = useState('config'); // config, orbital, quantum, zeff, trends, ion
    const [atomicNumber, setAtomicNumber] = useState(26); // Fe
    const [compareZ1, setCompareZ1] = useState(11); // Na
    const [compareZ2, setCompareZ2] = useState(17); // Cl
    const [result, setResult] = useState(null);

    // Orbital order for Aufbau principle
    const orbitalOrder = [
        '1s', '2s', '2p', '3s', '3p', '4s', '3d', '4p', '5s', '4d', '5p',
        '6s', '4f', '5d', '6p', '7s', '5f', '6d', '7p'
    ];

    // Max electrons per subshell
    const maxElectrons = { s: 2, p: 6, d: 10, f: 14 };

    // Periodic trend data (hardcoded for common elements)
    const trendData = {
        // Electronegativity (Pauling scale)
        electronegativity: {
            1: 2.20, 2: null, 3: 0.98, 4: 1.57, 5: 2.04, 6: 2.55, 7: 3.04, 8: 3.44, 9: 3.98, 10: null,
            11: 0.93, 12: 1.31, 13: 1.61, 14: 1.90, 15: 2.19, 16: 2.58, 17: 3.16, 18: null,
            19: 0.82, 20: 1.00, 26: 1.83, 29: 1.90, 30: 1.65, 35: 2.96, 53: 2.66
        },
        // Atomic radius (pm)
        atomicRadius: {
            1: 53, 2: 31, 3: 167, 4: 112, 5: 87, 6: 77, 7: 75, 8: 73, 9: 71, 10: 69,
            11: 190, 12: 145, 13: 118, 14: 111, 15: 98, 16: 88, 17: 79, 18: 71,
            19: 243, 20: 194, 26: 156, 29: 145, 30: 142, 35: 94, 53: 115
        },
        // First ionization energy (kJ/mol)
        ionizationEnergy: {
            1: 1312, 2: 2372, 3: 520, 4: 900, 5: 801, 6: 1086, 7: 1402, 8: 1314, 9: 1681, 10: 2081,
            11: 496, 12: 738, 13: 578, 14: 786, 15: 1012, 16: 1000, 17: 1251, 18: 1521,
            19: 419, 20: 590, 26: 762, 29: 745, 30: 906, 35: 1140, 53: 1008
        }
    };

    // Common ions data
    const commonIons = {
        1: { ion: 'H⁺', charge: 1 }, 2: { ion: 'He', charge: 0 },
        3: { ion: 'Li⁺', charge: 1 }, 4: { ion: 'Be²⁺', charge: 2 },
        5: { ion: 'B³⁺', charge: 3 }, 6: { ion: 'C⁴⁻ (rare)', charge: -4 },
        7: { ion: 'N³⁻', charge: -3 }, 8: { ion: 'O²⁻', charge: -2 },
        9: { ion: 'F⁻', charge: -1 }, 10: { ion: 'Ne', charge: 0 },
        11: { ion: 'Na⁺', charge: 1 }, 12: { ion: 'Mg²⁺', charge: 2 },
        13: { ion: 'Al³⁺', charge: 3 }, 14: { ion: 'Si⁴⁺/Si⁴⁻', charge: 4 },
        15: { ion: 'P³⁻', charge: -3 }, 16: { ion: 'S²⁻', charge: -2 },
        17: { ion: 'Cl⁻', charge: -1 }, 18: { ion: 'Ar', charge: 0 },
        19: { ion: 'K⁺', charge: 1 }, 20: { ion: 'Ca²⁺', charge: 2 },
        26: { ion: 'Fe²⁺/Fe³⁺', charge: '2/3' }, 29: { ion: 'Cu⁺/Cu²⁺', charge: '1/2' },
        30: { ion: 'Zn²⁺', charge: 2 }, 35: { ion: 'Br⁻', charge: -1 },
        47: { ion: 'Ag⁺', charge: 1 }, 53: { ion: 'I⁻', charge: -1 }
    };

    // Calculate electron configuration
    const getElectronConfig = (Z) => {
        let remaining = Z;
        const config = [];

        for (const orbital of orbitalOrder) {
            if (remaining <= 0) break;
            const type = orbital.slice(-1);
            const max = maxElectrons[type];
            const electrons = Math.min(remaining, max);
            config.push({ orbital, electrons });
            remaining -= electrons;
        }

        return config;
    };

    // Get noble gas core
    const getNobleGasCore = (Z) => {
        const nobleGases = [
            { Z: 2, symbol: 'He' }, { Z: 10, symbol: 'Ne' }, { Z: 18, symbol: 'Ar' },
            { Z: 36, symbol: 'Kr' }, { Z: 54, symbol: 'Xe' }, { Z: 86, symbol: 'Rn' }
        ];
        for (let i = nobleGases.length - 1; i >= 0; i--) {
            if (nobleGases[i].Z < Z) return nobleGases[i];
        }
        return null;
    };

    // Slater's rules for Zeff
    const calculateZeff = (Z) => {
        const config = getElectronConfig(Z);
        const lastOrbital = config[config.length - 1];
        const n = parseInt(lastOrbital.orbital[0]);
        const type = lastOrbital.orbital.slice(-1);

        // Simplified Slater's rules
        let S = 0; // Shielding
        let electronsCounted = 0;

        for (const { orbital, electrons } of config) {
            const orbN = parseInt(orbital[0]);
            const orbType = orbital.slice(-1);

            if (orbital === lastOrbital.orbital) {
                // Same subshell: 0.35 each (except 1s: 0.30)
                S += (electrons - 1) * (orbN === 1 ? 0.30 : 0.35);
            } else if (orbN === n && (orbType === 's' || orbType === 'p') && (type === 's' || type === 'p')) {
                // Same shell s,p: 0.35
                S += electrons * 0.35;
            } else if (orbN === n - 1) {
                // (n-1) shell: 0.85
                S += electrons * 0.85;
            } else if (orbN < n - 1) {
                // Inner shells: 1.00
                S += electrons * 1.00;
            } else if ((type === 'd' || type === 'f') && orbN === n) {
                // d,f in same shell as d,f: 0.35
                S += electrons * 0.35;
            }
        }

        return { Zeff: Z - S, Z, S };
    };

    // Get quantum numbers for last electron
    const getQuantumNumbers = (Z) => {
        const config = getElectronConfig(Z);
        const last = config[config.length - 1];
        const n = parseInt(last.orbital[0]);
        const typeMap = { s: 0, p: 1, d: 2, f: 3 };
        const l = typeMap[last.orbital.slice(-1)];

        // ml ranges from -l to +l
        const mlValues = [];
        for (let ml = -l; ml <= l; ml++) mlValues.push(ml);

        // Determine ml and ms for last electron using Hund's rule
        const electronsInSubshell = last.electrons;
        const maxInSubshell = maxElectrons[last.orbital.slice(-1)];

        let ml, ms;
        if (electronsInSubshell <= mlValues.length) {
            // First pass: spin up
            ml = mlValues[electronsInSubshell - 1];
            ms = +0.5;
        } else {
            // Second pass: spin down
            ml = mlValues[electronsInSubshell - mlValues.length - 1];
            ms = -0.5;
        }

        return { n, l, ml, ms, orbital: last.orbital, lName: ['s', 'p', 'd', 'f'][l] };
    };

    const calculate = () => {
        const Z = parseInt(atomicNumber);
        const elementSymbol = Object.keys(periodicTable).find(sym => periodicTable[sym].atomicNumber === Z);
        const element = elementSymbol ? periodicTable[elementSymbol] : null;

        if (mode === 'config') {
            const config = getElectronConfig(Z);
            const nobleCore = getNobleGasCore(Z);

            // Full notation
            const fullNotation = config.map(c => `${c.orbital}${superscript(c.electrons)}`).join(' ');

            // Noble gas notation
            let nobleNotation = fullNotation;
            if (nobleCore) {
                const coreConfig = getElectronConfig(nobleCore.Z);
                const coreStr = coreConfig.map(c => `${c.orbital}${superscript(c.electrons)}`).join(' ');
                nobleNotation = fullNotation.replace(coreStr, `[${nobleCore.symbol}]`);
            }

            setResult({
                mode: 'config',
                element: element?.name || `Element ${Z}`,
                symbol: elementSymbol,
                Z,
                config,
                fullNotation,
                nobleNotation,
                valenceElectrons: getValenceElectrons(config)
            });
        } else if (mode === 'orbital') {
            const config = getElectronConfig(Z);
            setResult({
                mode: 'orbital',
                element: element?.name || `Element ${Z}`,
                Z,
                config
            });
        } else if (mode === 'quantum') {
            const qn = getQuantumNumbers(Z);
            setResult({
                mode: 'quantum',
                element: element?.name || `Element ${Z}`,
                Z,
                ...qn
            });
        } else if (mode === 'zeff') {
            const zeff = calculateZeff(Z);
            setResult({
                mode: 'zeff',
                element: element?.name || `Element ${Z}`,
                ...zeff
            });
        } else if (mode === 'trends') {
            const Z1 = parseInt(compareZ1);
            const Z2 = parseInt(compareZ2);
            const sym1 = Object.keys(periodicTable).find(sym => periodicTable[sym].atomicNumber === Z1);
            const sym2 = Object.keys(periodicTable).find(sym => periodicTable[sym].atomicNumber === Z2);

            setResult({
                mode: 'trends',
                element1: { Z: Z1, symbol: sym1, name: periodicTable[sym1]?.name },
                element2: { Z: Z2, symbol: sym2, name: periodicTable[sym2]?.name },
                electronegativity: [trendData.electronegativity[Z1], trendData.electronegativity[Z2]],
                atomicRadius: [trendData.atomicRadius[Z1], trendData.atomicRadius[Z2]],
                ionizationEnergy: [trendData.ionizationEnergy[Z1], trendData.ionizationEnergy[Z2]]
            });
        } else if (mode === 'ion') {
            const ionData = commonIons[Z] || { ion: 'Unknown', charge: '?' };
            const valence = getValenceFromZ(Z);
            setResult({
                mode: 'ion',
                element: element?.name || `Element ${Z}`,
                symbol: elementSymbol,
                Z,
                ...ionData,
                valence,
                group: getGroupFromZ(Z)
            });
        }
    };

    const superscript = (n) => {
        const sups = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '10': '¹⁰' };
        return sups[n.toString()] || `^${n}`;
    };

    const getValenceElectrons = (config) => {
        const last = config[config.length - 1];
        const n = parseInt(last.orbital[0]);
        let valence = 0;
        for (const c of config) {
            if (parseInt(c.orbital[0]) === n) valence += c.electrons;
        }
        return valence;
    };

    const getValenceFromZ = (Z) => {
        const config = getElectronConfig(Z);
        return getValenceElectrons(config);
    };

    const getGroupFromZ = (Z) => {
        // Simplified group detection
        if ([1, 3, 11, 19, 37, 55, 87].includes(Z)) return 1;
        if ([2, 4, 12, 20, 38, 56, 88].includes(Z)) return 2;
        if ([9, 17, 35, 53, 85].includes(Z)) return 17;
        if ([2, 10, 18, 36, 54, 86].includes(Z)) return 18;
        return 'Transition/Other';
    };

    // Generate orbital box diagram
    const renderOrbitalDiagram = (config) => {
        return (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '10px' }}>
                {config.map((c, i) => {
                    const type = c.orbital.slice(-1);
                    const boxes = maxElectrons[type] / 2;
                    const arrows = [];

                    for (let b = 0; b < boxes; b++) {
                        const hasUp = c.electrons > b;
                        const hasDown = c.electrons > boxes + b;
                        arrows.push(
                            <div key={b} style={{
                                width: '24px', height: '28px', border: '1px solid #333',
                                display: 'flex', justifyContent: 'center', alignItems: 'center',
                                fontSize: '12px', background: '#fff'
                            }}>
                                {hasUp && <span style={{ color: '#3b82f6' }}>↑</span>}
                                {hasDown && <span style={{ color: '#ef4444' }}>↓</span>}
                            </div>
                        );
                    }

                    return (
                        <div key={i} style={{ textAlign: 'center' }}>
                            <div style={{ display: 'flex' }}>{arrows}</div>
                            <div style={{ fontSize: '0.8em', marginTop: '2px' }}>{c.orbital}</div>
                        </div>
                    );
                })}
            </div>
        );
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Atomic Structure Calculator</h2>
                <div className="calculator-inputs">
                    <div className="edu-row" style={{ justifyContent: 'center', marginBottom: '16px', flexWrap: 'wrap' }}>
                        <button className={`edu-action ${mode === 'config' ? '' : 'secondary'}`} onClick={() => { setMode('config'); setResult(null); }} style={mode === 'config' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Config</button>
                        <button className={`edu-action ${mode === 'orbital' ? '' : 'secondary'}`} onClick={() => { setMode('orbital'); setResult(null); }} style={mode === 'orbital' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Orbitals</button>
                        <button className={`edu-action ${mode === 'quantum' ? '' : 'secondary'}`} onClick={() => { setMode('quantum'); setResult(null); }} style={mode === 'quantum' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Quantum #</button>
                        <button className={`edu-action ${mode === 'zeff' ? '' : 'secondary'}`} onClick={() => { setMode('zeff'); setResult(null); }} style={mode === 'zeff' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Zeff</button>
                        <button className={`edu-action ${mode === 'trends' ? '' : 'secondary'}`} onClick={() => { setMode('trends'); setResult(null); }} style={mode === 'trends' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Trends</button>
                        <button className={`edu-action ${mode === 'ion' ? '' : 'secondary'}`} onClick={() => { setMode('ion'); setResult(null); }} style={mode === 'ion' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Ions</button>
                    </div>

                    {mode !== 'trends' ? (
                        <div className="input-group">
                            <label className="input-label">Atomic Number (Z)</label>
                            <div className="input-wrapper">
                                <input className="calculator-input" type="number" value={atomicNumber} onChange={(e) => setAtomicNumber(e.target.value)} min="1" max="118" />
                            </div>
                        </div>
                    ) : (
                        <div className="edu-row">
                            <div className="input-group">
                                <label className="input-label">Element 1 (Z)</label>
                                <div className="input-wrapper">
                                    <input className="calculator-input" type="number" value={compareZ1} onChange={(e) => setCompareZ1(e.target.value)} min="1" max="118" />
                                </div>
                            </div>
                            <div className="input-group">
                                <label className="input-label">Element 2 (Z)</label>
                                <div className="input-wrapper">
                                    <input className="calculator-input" type="number" value={compareZ2} onChange={(e) => setCompareZ2(e.target.value)} min="1" max="118" />
                                </div>
                            </div>
                        </div>
                    )}
                    <button onClick={calculate} className="edu-action" style={{ marginTop: '15px' }}>Calculate</button>
                </div>

                {result && (
                    <div className="calculator-results">
                        <div className="edu-grid">
                            {result.mode === 'config' && (
                                <>
                                    <div className="result-card primary full-width">
                                        <div className="result-label">{result.element} ({result.symbol}, Z={result.Z})</div>
                                        <div className="result-value primary-value" style={{ fontSize: '1em', fontFamily: 'monospace' }}>{result.fullNotation}</div>
                                    </div>
                                    <div className="result-card full-width">
                                        <div className="result-label">Noble Gas Notation</div>
                                        <div className="result-value" style={{ fontFamily: 'monospace' }}>{result.nobleNotation}</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Valence Electrons</div>
                                        <div className="result-value">{result.valenceElectrons}</div>
                                    </div>
                                </>
                            )}
                            {result.mode === 'orbital' && (
                                <div className="result-card full-width">
                                    <div className="result-label">{result.element} (Z={result.Z}) - Orbital Diagram</div>
                                    {renderOrbitalDiagram(result.config)}
                                </div>
                            )}
                            {result.mode === 'quantum' && (
                                <>
                                    <div className="result-card">
                                        <div className="result-label">n (principal)</div>
                                        <div className="result-value primary-value">{result.n}</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">l (angular) [{result.lName}]</div>
                                        <div className="result-value primary-value">{result.l}</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">mₗ (magnetic)</div>
                                        <div className="result-value primary-value">{result.ml}</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">mₛ (spin)</div>
                                        <div className="result-value primary-value">{result.ms > 0 ? '+½' : '-½'}</div>
                                    </div>
                                    <div className="result-card full-width">
                                        <div className="result-label">Last Electron Orbital</div>
                                        <div className="result-value">{result.orbital}</div>
                                    </div>
                                </>
                            )}
                            {result.mode === 'zeff' && (
                                <>
                                    <div className="result-card primary">
                                        <div className="result-label">Effective Nuclear Charge (Z<sub>eff</sub>)</div>
                                        <div className="result-value primary-value">{result.Zeff.toFixed(2)}</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Nuclear Charge (Z)</div>
                                        <div className="result-value">{result.Z}</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Shielding (S)</div>
                                        <div className="result-value">{result.S.toFixed(2)}</div>
                                    </div>
                                    <div className="result-card full-width">
                                        <div className="result-label">Formula</div>
                                        <div className="result-value">Z<sub>eff</sub> = Z - S = {result.Z} - {result.S.toFixed(2)}</div>
                                    </div>
                                </>
                            )}
                            {result.mode === 'trends' && (
                                <>
                                    <div className="result-card full-width">
                                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                            <thead>
                                                <tr style={{ background: '#f0f0f0' }}>
                                                    <th style={{ padding: '8px', border: '1px solid #ddd' }}>Property</th>
                                                    <th style={{ padding: '8px', border: '1px solid #ddd' }}>{result.element1.symbol}</th>
                                                    <th style={{ padding: '8px', border: '1px solid #ddd' }}>{result.element2.symbol}</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                <tr>
                                                    <td style={{ padding: '8px', border: '1px solid #ddd' }}>Electronegativity</td>
                                                    <td style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'center' }}>{result.electronegativity[0] || 'N/A'}</td>
                                                    <td style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'center' }}>{result.electronegativity[1] || 'N/A'}</td>
                                                </tr>
                                                <tr>
                                                    <td style={{ padding: '8px', border: '1px solid #ddd' }}>Atomic Radius (pm)</td>
                                                    <td style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'center' }}>{result.atomicRadius[0] || 'N/A'}</td>
                                                    <td style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'center' }}>{result.atomicRadius[1] || 'N/A'}</td>
                                                </tr>
                                                <tr>
                                                    <td style={{ padding: '8px', border: '1px solid #ddd' }}>Ionization Energy (kJ/mol)</td>
                                                    <td style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'center' }}>{result.ionizationEnergy[0] || 'N/A'}</td>
                                                    <td style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'center' }}>{result.ionizationEnergy[1] || 'N/A'}</td>
                                                </tr>
                                            </tbody>
                                        </table>
                                    </div>
                                </>
                            )}
                            {result.mode === 'ion' && (
                                <>
                                    <div className="result-card primary">
                                        <div className="result-label">{result.element} ({result.symbol})</div>
                                        <div className="result-value primary-value" style={{ fontSize: '1.3em' }}>{result.ion}</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Common Charge</div>
                                        <div className="result-value">{result.charge}</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Valence Electrons</div>
                                        <div className="result-value">{result.valence}</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Group</div>
                                        <div className="result-value">{result.group}</div>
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

export default AtomicCalculator;
