import { useState, useRef, useEffect } from 'react';
import './EducationCalculator.css';

const MolecularVisualizerCalculator = () => {
    const [mode, setMode] = useState('vsepr'); // vsepr, lewis, hybrid, view3d

    // VSEPR inputs
    const [centralAtom, setCentralAtom] = useState('C');
    const [bondingPairs, setBondingPairs] = useState(4);
    const [lonePairs, setLonePairs] = useState(0);

    // Lewis Structure
    const [formula, setFormula] = useState('H2O');

    const [result, setResult] = useState(null);
    const canvasRef = useRef(null);

    // Valence electrons for common atoms
    const valenceElectrons = {
        H: 1, He: 2, C: 4, N: 5, O: 6, F: 7, Ne: 8,
        S: 6, P: 5, Cl: 7, Br: 7, I: 7, Si: 4, B: 3
    };

    // VSEPR geometry lookup
    const vsperGeometry = {
        '2-0': { geometry: 'Linear', angle: 180, shape: 'linear', hybridization: 'sp', examples: 'BeCl₂, CO₂' },
        '3-0': { geometry: 'Trigonal Planar', angle: 120, shape: 'trigonal', hybridization: 'sp²', examples: 'BF₃, SO₃' },
        '2-1': { geometry: 'Bent', angle: '~117°', shape: 'bent', hybridization: 'sp²', examples: 'SO₂, O₃' },
        '4-0': { geometry: 'Tetrahedral', angle: 109.5, shape: 'tetrahedral', hybridization: 'sp³', examples: 'CH₄, NH₄⁺' },
        '3-1': { geometry: 'Trigonal Pyramidal', angle: '~107°', shape: 'pyramid', hybridization: 'sp³', examples: 'NH₃, PCl₃' },
        '2-2': { geometry: 'Bent', angle: '~104.5°', shape: 'bent2', hybridization: 'sp³', examples: 'H₂O, H₂S' },
        '5-0': { geometry: 'Trigonal Bipyramidal', angle: '90°/120°', shape: 'tbp', hybridization: 'sp³d', examples: 'PCl₅, AsF₅' },
        '4-1': { geometry: 'Seesaw', angle: 'various', shape: 'seesaw', hybridization: 'sp³d', examples: 'SF₄, TeCl₄' },
        '3-2': { geometry: 'T-shaped', angle: '~90°', shape: 't-shape', hybridization: 'sp³d', examples: 'ClF₃, BrF₃' },
        '2-3': { geometry: 'Linear', angle: 180, shape: 'linear', hybridization: 'sp³d', examples: 'XeF₂, I₃⁻' },
        '6-0': { geometry: 'Octahedral', angle: 90, shape: 'octahedral', hybridization: 'sp³d²', examples: 'SF₆, PCl₆⁻' },
        '5-1': { geometry: 'Square Pyramidal', angle: '~85°', shape: 'sqpyr', hybridization: 'sp³d²', examples: 'BrF₅, IF₅' },
        '4-2': { geometry: 'Square Planar', angle: 90, shape: 'sqplanar', hybridization: 'sp³d²', examples: 'XeF₄, ICl₄⁻' },
    };

    // Hybridization based on steric number
    const hybridizationTable = {
        2: { hybrid: 'sp', geometry: 'Linear', orbitals: '2 sp orbitals', angle: 180 },
        3: { hybrid: 'sp²', geometry: 'Trigonal Planar', orbitals: '3 sp² orbitals', angle: 120 },
        4: { hybrid: 'sp³', geometry: 'Tetrahedral', orbitals: '4 sp³ orbitals', angle: 109.5 },
        5: { hybrid: 'sp³d', geometry: 'Trigonal Bipyramidal', orbitals: '5 sp³d orbitals', angle: '90°/120°' },
        6: { hybrid: 'sp³d²', geometry: 'Octahedral', orbitals: '6 sp³d² orbitals', angle: 90 },
    };

    const calculate = () => {
        if (mode === 'vsepr') {
            const bp = parseInt(bondingPairs);
            const lp = parseInt(lonePairs);
            const stericNumber = bp + lp;
            const key = `${bp}-${lp}`;

            const geom = vsperGeometry[key] || {
                geometry: 'Unknown',
                angle: 'N/A',
                shape: 'unknown',
                hybridization: 'N/A',
                examples: 'N/A'
            };

            setResult({
                mode: 'vsepr',
                centralAtom,
                bondingPairs: bp,
                lonePairs: lp,
                stericNumber,
                ...geom
            });
        } else if (mode === 'hybrid') {
            const bp = parseInt(bondingPairs);
            const lp = parseInt(lonePairs);
            const stericNumber = bp + lp;

            const hybrid = hybridizationTable[stericNumber] || {
                hybrid: 'Unknown',
                geometry: 'Unknown',
                orbitals: 'N/A',
                angle: 'N/A'
            };

            setResult({
                mode: 'hybrid',
                centralAtom,
                stericNumber,
                bondingPairs: bp,
                lonePairs: lp,
                ...hybrid
            });
        } else if (mode === 'lewis') {
            // Parse simple formula and generate Lewis structure info
            const atom = formula.replace(/[0-9]/g, '');
            const valence = valenceElectrons[atom] || valenceElectrons[centralAtom] || 4;

            // For water: O has 6 valence, shares 2 with H, has 2 lone pairs
            let totalValence = 0;
            let atoms = [];

            // Simple parsing for molecules like H2O, NH3, CH4
            if (formula === 'H2O') {
                atoms = [{ atom: 'O', valence: 6, bonds: 2, lonePairs: 2 }, { atom: 'H', valence: 1, bonds: 1 }, { atom: 'H', valence: 1, bonds: 1 }];
                totalValence = 8;
            } else if (formula === 'NH3') {
                atoms = [{ atom: 'N', valence: 5, bonds: 3, lonePairs: 1 }, { atom: 'H', valence: 1, bonds: 1 }, { atom: 'H', valence: 1, bonds: 1 }, { atom: 'H', valence: 1, bonds: 1 }];
                totalValence = 8;
            } else if (formula === 'CH4') {
                atoms = [{ atom: 'C', valence: 4, bonds: 4, lonePairs: 0 }, { atom: 'H', valence: 1, bonds: 1 }, { atom: 'H', valence: 1, bonds: 1 }, { atom: 'H', valence: 1, bonds: 1 }, { atom: 'H', valence: 1, bonds: 1 }];
                totalValence = 8;
            } else if (formula === 'CO2') {
                atoms = [{ atom: 'C', valence: 4, bonds: 4, lonePairs: 0, doubleBonds: 2 }, { atom: 'O', valence: 6, bonds: 2, lonePairs: 2 }, { atom: 'O', valence: 6, bonds: 2, lonePairs: 2 }];
                totalValence = 16;
            } else if (formula === 'HCl') {
                atoms = [{ atom: 'H', valence: 1, bonds: 1, lonePairs: 0 }, { atom: 'Cl', valence: 7, bonds: 1, lonePairs: 3 }];
                totalValence = 8;
            } else {
                atoms = [{ atom: formula, valence, bonds: 0, lonePairs: valence / 2 }];
                totalValence = valence;
            }

            setResult({
                mode: 'lewis',
                formula,
                atoms,
                totalValence
            });
        } else if (mode === 'view3d') {
            setResult({
                mode: 'view3d',
                bondingPairs: parseInt(bondingPairs),
                lonePairs: parseInt(lonePairs),
                centralAtom
            });
        }
    };

    // Draw molecular structure
    useEffect(() => {
        if (!canvasRef.current || !result) return;

        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        const W = canvas.width;
        const H = canvas.height;
        const cx = W / 2;
        const cy = H / 2;

        ctx.clearRect(0, 0, W, H);

        if (result.mode === 'vsepr' || result.mode === 'view3d') {
            const bp = result.bondingPairs;
            const lp = result.lonePairs || 0;
            const total = bp + lp;

            // Draw central atom
            ctx.fillStyle = '#3b82f6';
            ctx.beginPath();
            ctx.arc(cx, cy, 25, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 16px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(result.centralAtom || 'X', cx, cy);

            // Draw bonds and lone pairs based on geometry
            const radius = 80;
            let angles = [];

            if (total === 2) angles = [0, Math.PI];
            else if (total === 3) angles = [0, 2 * Math.PI / 3, 4 * Math.PI / 3];
            else if (total === 4) angles = [-Math.PI / 6, Math.PI / 2, Math.PI + Math.PI / 6, -Math.PI / 2]; // Tetrahedral projection
            else if (total === 5) angles = [0, 2 * Math.PI / 5, 4 * Math.PI / 5, 6 * Math.PI / 5, 8 * Math.PI / 5];
            else if (total === 6) angles = [0, Math.PI / 2, Math.PI, 3 * Math.PI / 2, Math.PI / 4, 5 * Math.PI / 4];

            for (let i = 0; i < total && i < angles.length; i++) {
                const angle = angles[i];
                const x2 = cx + radius * Math.cos(angle);
                const y2 = cy + radius * Math.sin(angle);

                if (i < bp) {
                    // Bonding pair - draw bond line and atom
                    ctx.strokeStyle = '#333';
                    ctx.lineWidth = 3;
                    ctx.beginPath();
                    ctx.moveTo(cx + 25 * Math.cos(angle), cy + 25 * Math.sin(angle));
                    ctx.lineTo(x2 - 15 * Math.cos(angle), y2 - 15 * Math.sin(angle));
                    ctx.stroke();

                    // Terminal atom
                    ctx.fillStyle = '#22c55e';
                    ctx.beginPath();
                    ctx.arc(x2, y2, 18, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.fillStyle = '#fff';
                    ctx.font = 'bold 12px sans-serif';
                    ctx.fillText('X', x2, y2);
                } else {
                    // Lone pair - draw electron dots
                    ctx.fillStyle = '#ef4444';
                    const lpX = cx + 40 * Math.cos(angle);
                    const lpY = cy + 40 * Math.sin(angle);
                    ctx.beginPath();
                    ctx.arc(lpX - 5, lpY, 4, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.beginPath();
                    ctx.arc(lpX + 5, lpY, 4, 0, Math.PI * 2);
                    ctx.fill();
                }
            }

            // Label
            ctx.fillStyle = '#333';
            ctx.font = '14px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(result.geometry || '', cx, H - 20);
        } else if (result.mode === 'lewis') {
            // Draw Lewis structure
            const atoms = result.atoms;
            if (atoms.length === 0) return;

            const central = atoms[0];

            // Draw central atom
            ctx.fillStyle = '#3b82f6';
            ctx.font = 'bold 24px serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(central.atom, cx, cy);

            // Draw lone pairs on central atom
            if (central.lonePairs) {
                const lpPositions = [
                    { x: cx, y: cy - 30 },
                    { x: cx, y: cy + 30 },
                    { x: cx - 30, y: cy },
                    { x: cx + 30, y: cy }
                ];
                ctx.fillStyle = '#ef4444';
                for (let i = 0; i < central.lonePairs && i < lpPositions.length; i++) {
                    const pos = lpPositions[i];
                    ctx.beginPath();
                    ctx.arc(pos.x - 4, pos.y, 3, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.beginPath();
                    ctx.arc(pos.x + 4, pos.y, 3, 0, Math.PI * 2);
                    ctx.fill();
                }
            }

            // Draw bonded atoms
            const bondPositions = [
                { x: cx + 70, y: cy },
                { x: cx - 70, y: cy },
                { x: cx, y: cy + 70 },
                { x: cx, y: cy - 70 }
            ];

            for (let i = 1; i < atoms.length && i <= bondPositions.length; i++) {
                const pos = bondPositions[i - 1];
                const atom = atoms[i];

                // Draw bond line
                ctx.strokeStyle = '#333';
                ctx.lineWidth = central.doubleBonds ? 2 : 3;
                ctx.beginPath();
                ctx.moveTo(cx + (pos.x - cx) * 0.3, cy + (pos.y - cy) * 0.3);
                ctx.lineTo(pos.x - (pos.x - cx) * 0.2, pos.y - (pos.y - cy) * 0.2);
                ctx.stroke();

                if (central.doubleBonds) {
                    // Draw second bond line for double bond
                    const offset = 5;
                    ctx.beginPath();
                    ctx.moveTo(cx + (pos.x - cx) * 0.3 + (pos.y === cy ? 0 : offset), cy + (pos.y - cy) * 0.3 + (pos.x === cx ? 0 : offset));
                    ctx.lineTo(pos.x - (pos.x - cx) * 0.2 + (pos.y === cy ? 0 : offset), pos.y - (pos.y - cy) * 0.2 + (pos.x === cx ? 0 : offset));
                    ctx.stroke();
                }

                // Draw atom
                ctx.fillStyle = '#22c55e';
                ctx.font = 'bold 20px serif';
                ctx.fillText(atom.atom, pos.x, pos.y);
            }

            // Label
            ctx.fillStyle = '#333';
            ctx.font = '12px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(`Total Valence Electrons: ${result.totalValence}`, cx, H - 15);
        }
    }, [result]);

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Molecular Visualizer</h2>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="edu-row" style={{ justifyContent: 'center', marginBottom: '16px', flexWrap: 'wrap' }}>
                        <button className={`edu-action ${mode === 'vsepr' ? '' : 'secondary'}`} onClick={() => { setMode('vsepr'); setResult(null); }} style={mode === 'vsepr' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>VSEPR Geometry</button>
                        <button className={`edu-action ${mode === 'hybrid' ? '' : 'secondary'}`} onClick={() => { setMode('hybrid'); setResult(null); }} style={mode === 'hybrid' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Hybridization</button>
                        <button className={`edu-action ${mode === 'lewis' ? '' : 'secondary'}`} onClick={() => { setMode('lewis'); setResult(null); }} style={mode === 'lewis' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Lewis Structure</button>
                        <button className={`edu-action ${mode === 'view3d' ? '' : 'secondary'}`} onClick={() => { setMode('view3d'); setResult(null); }} style={mode === 'view3d' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>3D View</button>
                    </div>

                    {(mode === 'vsepr' || mode === 'hybrid' || mode === 'view3d') && (
                        <>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">Central Atom</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" value={centralAtom} onChange={(e) => setCentralAtom(e.target.value)} style={{ width: '60px' }} />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Bonding Pairs</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={bondingPairs} onChange={(e) => setBondingPairs(e.target.value)} min="0" max="6" />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Lone Pairs</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={lonePairs} onChange={(e) => setLonePairs(e.target.value)} min="0" max="4" />
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    {mode === 'lewis' && (
                        <div className="input-group">
                            <label className="input-label">Molecule Formula</label>
                            <div className="input-wrapper">
                                <select className="calculator-input" value={formula} onChange={(e) => setFormula(e.target.value)}>
                                    <option value="H2O">H₂O (Water)</option>
                                    <option value="NH3">NH₃ (Ammonia)</option>
                                    <option value="CH4">CH₄ (Methane)</option>
                                    <option value="CO2">CO₂ (Carbon Dioxide)</option>
                                    <option value="HCl">HCl (Hydrogen Chloride)</option>
                                </select>
                            </div>
                        </div>
                    )}

                    <button onClick={calculate} className="edu-action" style={{ marginTop: '15px' }}>Visualize</button>
                </div>

                {result && (
                    <div className="calculator-results">
                        <div className="edu-grid">
                            {(result.mode === 'vsepr' || result.mode === 'view3d') && (
                                <>
                                    <canvas ref={canvasRef} width={350} height={280} style={{ border: '1px solid #ddd', borderRadius: '8px', background: '#fafafa' }}></canvas>
                                    <div className="result-card primary">
                                        <div className="result-label">Molecular Geometry</div>
                                        <div className="result-value primary-value">{result.geometry}</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Bond Angle</div>
                                        <div className="result-value">{result.angle}°</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Hybridization</div>
                                        <div className="result-value">{result.hybridization}</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Steric Number</div>
                                        <div className="result-value">{result.stericNumber}</div>
                                    </div>
                                    <div className="result-card full-width">
                                        <div className="result-label">Examples</div>
                                        <div className="result-value">{result.examples}</div>
                                    </div>
                                </>
                            )}
                            {result.mode === 'hybrid' && (
                                <>
                                    <div className="result-card primary">
                                        <div className="result-label">Hybridization</div>
                                        <div className="result-value primary-value" style={{ fontSize: '1.5em' }}>{result.hybrid}</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Steric Number</div>
                                        <div className="result-value">{result.stericNumber}</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Electron Geometry</div>
                                        <div className="result-value">{result.geometry}</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Bond Angle</div>
                                        <div className="result-value">{result.angle}°</div>
                                    </div>
                                    <div className="result-card full-width">
                                        <div className="result-label">Orbitals</div>
                                        <div className="result-value">{result.orbitals}</div>
                                    </div>
                                </>
                            )}
                            {result.mode === 'lewis' && (
                                <>
                                    <canvas ref={canvasRef} width={350} height={250} style={{ border: '1px solid #ddd', borderRadius: '8px', background: '#fafafa' }}></canvas>
                                    <div className="result-card full-width">
                                        <div className="result-label">Structure Info</div>
                                        <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '5px' }}>
                                            <thead><tr style={{ background: '#f0f0f0' }}><th style={{ padding: '5px' }}>Atom</th><th>Valence e⁻</th><th>Bonds</th><th>Lone Pairs</th></tr></thead>
                                            <tbody>
                                                {result.atoms.map((a, i) => (
                                                    <tr key={i}>
                                                        <td style={{ padding: '5px', border: '1px solid #ddd', textAlign: 'center' }}>{a.atom}</td>
                                                        <td style={{ border: '1px solid #ddd', textAlign: 'center' }}>{a.valence}</td>
                                                        <td style={{ border: '1px solid #ddd', textAlign: 'center' }}>{a.bonds}</td>
                                                        <td style={{ border: '1px solid #ddd', textAlign: 'center' }}>{a.lonePairs || 0}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                )}

                <div style={{ marginTop: '20px', padding: '15px', background: '#f5f5f5', borderRadius: '8px', fontSize: '0.85em' }}>
                    <h4 style={{ margin: '0 0 10px 0' }}>VSEPR Quick Reference</h4>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9em' }}>
                        <thead><tr style={{ background: '#e0e0e0' }}><th style={{ padding: '4px' }}>BP</th><th>LP</th><th>Geometry</th><th>Hybridization</th></tr></thead>
                        <tbody>
                            <tr><td style={{ padding: '4px', border: '1px solid #ddd' }}>2</td><td style={{ border: '1px solid #ddd' }}>0</td><td style={{ border: '1px solid #ddd' }}>Linear</td><td style={{ border: '1px solid #ddd' }}>sp</td></tr>
                            <tr><td style={{ padding: '4px', border: '1px solid #ddd' }}>3</td><td style={{ border: '1px solid #ddd' }}>0</td><td style={{ border: '1px solid #ddd' }}>Trigonal Planar</td><td style={{ border: '1px solid #ddd' }}>sp²</td></tr>
                            <tr><td style={{ padding: '4px', border: '1px solid #ddd' }}>4</td><td style={{ border: '1px solid #ddd' }}>0</td><td style={{ border: '1px solid #ddd' }}>Tetrahedral</td><td style={{ border: '1px solid #ddd' }}>sp³</td></tr>
                            <tr><td style={{ padding: '4px', border: '1px solid #ddd' }}>3</td><td style={{ border: '1px solid #ddd' }}>1</td><td style={{ border: '1px solid #ddd' }}>Trigonal Pyramidal</td><td style={{ border: '1px solid #ddd' }}>sp³</td></tr>
                            <tr><td style={{ padding: '4px', border: '1px solid #ddd' }}>2</td><td style={{ border: '1px solid #ddd' }}>2</td><td style={{ border: '1px solid #ddd' }}>Bent</td><td style={{ border: '1px solid #ddd' }}>sp³</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default MolecularVisualizerCalculator;
