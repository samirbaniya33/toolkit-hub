import { useState, useEffect } from 'react';
import './EducationCalculator.css';

const MolecularBiologyCalculator = () => {
    const [mode, setMode] = useState('molWeight'); // molWeight, pcr, restriction, concentration

    // Sequence Input (Shared)
    const [sequence, setSequence] = useState('');
    const [cleanSeq, setCleanSeq] = useState('');

    // Molecular Weight
    const [isDoubleStranded, setIsDoubleStranded] = useState(true);
    const [moleculeType, setMoleculeType] = useState('DNA'); // DNA, RNA, Protein

    // PCR / Tm
    const [primerConc, setPrimerConc] = useState(50); // nM
    const [saltConc, setSaltConc] = useState(50); // mM Na+
    const [mgConc, setMgConc] = useState(1.5); // mM Mg2+

    // Concentration (A260)
    const [absorbance, setAbsorbance] = useState(0.5);
    const [dilutionFactor, setDilutionFactor] = useState(1);
    const [pathLength, setPathLength] = useState(1); // cm
    const [volume, setVolume] = useState(50); // µL for yield

    // Restriction Enzymes
    const [enzymesFound, setEnzymesFound] = useState([]);

    const [result, setResult] = useState(null);

    // Common Restriction Sites
    const restrictionSites = {
        'EcoRI': 'GAATTC',
        'BamHI': 'GGATCC',
        'HindIII': 'AAGCTT',
        'NotI': 'GCGGCCGC',
        'XhoI': 'CTCGAG',
        'PstI': 'CTGCAG',
        'SmaI': 'CCCGGG',
        'KpnI': 'GGTACC',
        'EcoRV': 'GATATC',
        'ClaI': 'ATCGAT'
    };

    // Auto-clean sequence
    useEffect(() => {
        if (sequence) {
            const clean = sequence.toUpperCase().replace(/[^ATCGU]/g, '');
            setCleanSeq(clean);
        } else {
            setCleanSeq('');
        }
    }, [sequence]);

    const calculate = () => {
        if (mode === 'molWeight') {
            let mw = 0;
            const len = cleanSeq.length;

            if (len === 0) {
                // If no sequence, allow quick estimate by length input? 
                // For now, require sequence or length could be added later.
                // Estimations:
                // dsDNA: 650 g/mol per bp
                // ssDNA: 330 g/mol per base
                // RNA: 340 g/mol per base
                // Protein: 110 g/mol per aa
                return;
            }

            if (moleculeType === 'DNA') {
                if (isDoubleStranded) {
                    // Exact: A=613.2, T=613.2, G=629.2, C=589.2 (approx with phosphate/sugar)
                    // Simple average: 650 * len
                    // Let's do exact count + 5'-P / 3'-OH corrections?
                    // Standard approx: MW = (A x 313.2) + (T x 304.2) + (G x 329.2) + (C x 289.2) + 79.0 - 61.96... 
                    // Let's use the commonly cited approximation:
                    mw = len * 607.4 + 157.9; // Agilent formula for dsDNA? No.
                    // Promega: MW = (An x 313.21) + (Tn x 304.2) + (Cn x 289.18) + (Gn x 329.21) - 61.96
                    // dsDNA MW = 2 * ssDNA approx? Or usually 650 * N
                    mw = 650 * len;
                } else {
                    mw = 330 * len;
                }
            } else if (moleculeType === 'RNA') {
                mw = 340 * len;
            } else if (moleculeType === 'Protein') {
                // Sequence is amino acids?
                // Assume avg aa MW = 110 Da
                mw = 110 * sequence.length; // Raw length, not cleaned for ATCG
            }

            setResult({ mode: 'molWeight', mw, length: cleanSeq.length });

        } else if (mode === 'pcr') {
            const len = cleanSeq.length;
            if (len === 0) return;

            // GC Content
            const g = (cleanSeq.match(/G/g) || []).length;
            const c = (cleanSeq.match(/C/g) || []).length;
            const a = (cleanSeq.match(/A/g) || []).length;
            const t = (cleanSeq.match(/T/g) || []).length;
            const gcPercent = ((g + c) / len) * 100;

            // Basic Tm (Wallace Rule) for < 14bp: 2(A+T) + 4(G+C)
            let tmBasic = 0;
            if (len < 14) {
                tmBasic = 2 * (a + t) + 4 * (g + c);
            } else {
                // Approximate for longer: 64.9 + 41 * (G + C - 16.4) / N
                tmBasic = 64.9 + 41 * (g + c - 16.4) / len;
            }

            // Salt Adjusted Tm (SantaLucia 1998 / Breslauer)
            // T_m = 100.5 + (41 * (G+C)/N) - (820/N) + 16.6*log10([Na+])
            // [Na+] in Molar. Input is mM.
            const Na = parseFloat(saltConc) / 1000;
            const tmSalt = 100.5 + (41 * (g + c) / len) - (820 / len) + 16.6 * Math.log10(Na);

            // Annealing Temp: Ta = Tm - 5 (Rule of thumb)
            const ta = tmSalt - 5;

            setResult({
                mode: 'pcr',
                gcPercent,
                tmBasic,
                tmSalt,
                ta,
                len
            });

        } else if (mode === 'restriction') {
            const found = [];

            Object.entries(restrictionSites).forEach(([name, site]) => {
                let pos = cleanSeq.indexOf(site);
                while (pos !== -1) {
                    found.push({ name, site, position: pos + 1 }); // 1-based index
                    pos = cleanSeq.indexOf(site, pos + 1);
                }
            });

            found.sort((a, b) => a.position - b.position);
            setResult({ mode: 'restriction', found });

        } else if (mode === 'concentration') {
            const A = parseFloat(absorbance);
            const D = parseFloat(dilutionFactor);
            const L = parseFloat(pathLength);

            // Beer-Lambert: C = A / (ε * L)
            // But usually we use factors:
            // dsDNA: 1 A260 = 50 µg/mL
            // ssDNA: 1 A260 = 33 µg/mL
            // RNA: 1 A260 = 40 µg/mL

            let factor = 50; // default DNA
            if (moleculeType === 'DNA' && !isDoubleStranded) factor = 33;
            if (moleculeType === 'RNA') factor = 40;
            if (moleculeType === 'Protein') factor = 1; // Handled differently usually (A280)

            const conc = (A * factor * D) / L; // µg/mL
            // Yield = Conc (µg/mL or ng/µL) * Vol (µL) / 1000 => µg
            // Since 1 µg/mL = 1 ng/µL:
            // Total Mass (ng) = Conc * Vol
            // Total Mass (µg) = Conc * Vol / 1000

            const totalYield = (conc * parseFloat(volume)) / 1000; // µg

            setResult({ mode: 'concentration', conc, factor, totalYield });
        }
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2> Molecular Biology Tools</h2>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="edu-row" style={{ justifyContent: 'center', marginBottom: '16px', flexWrap: 'wrap' }}>
                        <button className={`edu-action ${mode === 'molWeight' ? '' : 'secondary'}`} onClick={() => { setMode('molWeight'); setResult(null); }} style={mode === 'molWeight' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>MW & Convert</button>
                        <button className={`edu-action ${mode === 'pcr' ? '' : 'secondary'}`} onClick={() => { setMode('pcr'); setResult(null); }} style={mode === 'pcr' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>PCR & Tm</button>
                        <button className={`edu-action ${mode === 'restriction' ? '' : 'secondary'}`} onClick={() => { setMode('restriction'); setResult(null); }} style={mode === 'restriction' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Enzyme Finder</button>
                        <button className={`edu-action ${mode === 'concentration' ? '' : 'secondary'}`} onClick={() => { setMode('concentration'); setResult(null); }} style={mode === 'concentration' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>DNA Conc.</button>
                    </div>

                    {['molWeight', 'pcr', 'restriction'].includes(mode) && (
                        <div className="input-group full-width" style={{ marginBottom: '15px' }}>
                            <label className="input-label">Sequence {mode === 'pcr' ? '(Primer)' : ''}</label>
                            <div className="input-wrapper">
                                <textarea
                                    className="calculator-input"
                                    value={sequence}
                                    onChange={(e) => setSequence(e.target.value)}
                                    placeholder="ATGC..."
                                    rows="3"
                                    style={{ fontFamily: 'monospace', width: '100%', padding: '8px', height: 'auto' }}
                                />
                            </div>
                            <div style={{ fontSize: '0.8em', color: '#666', marginTop: '4px' }}>Length: {cleanSeq.length} bp</div>
                        </div>
                    )}

                    {mode === 'molWeight' && (
                        <div className="edu-row">
                            <div className="input-group">
                                <label className="input-label">Molecule Type</label>
                                <div className="input-wrapper">
                                    <select className="calculator-input" value={moleculeType} onChange={(e) => setMoleculeType(e.target.value)}>
                                        <option value="DNA">DNA</option>
                                        <option value="RNA">RNA</option>
                                        <option value="Protein">Protein</option>
                                    </select>
                                </div>
                            </div>
                            {moleculeType === 'DNA' && (
                                <div className="input-group">
                                    <label className="input-label">Strandedness</label>
                                    <div className="input-wrapper">
                                        <select className="calculator-input" value={isDoubleStranded} onChange={(e) => setIsDoubleStranded(e.target.value === 'true')}>
                                            <option value={true}>Double (dsDNA)</option>
                                            <option value={false}>Single (ssDNA)</option>
                                        </select>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {mode === 'pcr' && (
                        <div className="edu-row">
                            <div className="input-group">
                                <label className="input-label">[Na+] (mM)</label>
                                <div className="input-wrapper">
                                    <input className="calculator-input" type="number" value={saltConc} onChange={(e) => setSaltConc(e.target.value)} />
                                </div>
                            </div>
                            <div className="input-group">
                                <label className="input-label">Primer (nM)</label>
                                <div className="input-wrapper">
                                    <input className="calculator-input" type="number" value={primerConc} onChange={(e) => setPrimerConc(e.target.value)} />
                                </div>
                            </div>
                        </div>
                    )}

                    {mode === 'concentration' && (
                        <>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">Absorbance A₂₆₀</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={absorbance} onChange={(e) => setAbsorbance(e.target.value)} step="0.01" />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Dilution Factor</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={dilutionFactor} onChange={(e) => setDilutionFactor(e.target.value)} />
                                    </div>
                                </div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">Type</label>
                                    <div className="input-wrapper">
                                        <select className="calculator-input" value={moleculeType} onChange={(e) => setMoleculeType(e.target.value)}>
                                            <option value="DNA">dsDNA</option>
                                            <option value="RNA">RNA</option>
                                            <option value="ssDNA">ssDNA</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Path Length (cm)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={pathLength} onChange={(e) => setPathLength(e.target.value)} />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Total Vol (µL)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={volume} onChange={(e) => setVolume(e.target.value)} />
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    <button onClick={calculate} className="edu-action" style={{ marginTop: '15px' }}>Calculate</button>
                </div>

                {result && (
                    <div className="calculator-results">
                        {mode === 'molWeight' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Molecular Weight</div>
                                    <div className="result-value primary-value">~{result.mw.toLocaleString()} Da</div>
                                    <div className="result-meta">{(result.mw / 1000).toFixed(2)} kDa</div>
                                </div>
                            </div>
                        )}

                        {mode === 'pcr' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Melting Temp (Tm)</div>
                                    <div className="result-value primary-value">{result.tmSalt.toFixed(1)} °C</div>
                                    <div className="result-meta">Basic: {result.tmBasic.toFixed(1)} °C</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Annealing (Ta)</div>
                                    <div className="result-value">{result.ta.toFixed(1)} °C</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">GC Content</div>
                                    <div className="result-value">{result.gcPercent.toFixed(1)} %</div>
                                </div>
                            </div>
                        )}

                        {mode === 'restriction' && (
                            <div className="restriction-results">
                                <h4 style={{ margin: '0 0 10px 0' }}>Restriction Sites Found ({result.found.length})</h4>
                                {result.found.length === 0 ? (
                                    <div style={{ color: '#666', fontStyle: 'italic' }}>No sites found from common list.</div>
                                ) : (
                                    <div className="sites-list" style={{ maxHeight: '200px', overflowY: 'auto' }}>
                                        {result.found.map((s, i) => (
                                            <div key={i} style={{ borderBottom: '1px solid #eee', padding: '4px', display: 'flex', justifyContent: 'space-between' }}>
                                                <span style={{ fontWeight: 'bold', color: '#d946ef' }}>{s.name}</span>
                                                <span style={{ fontFamily: 'monospace' }}>{s.site}</span>
                                                <span>Pos: {s.position}</span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {mode === 'concentration' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Concentration</div>
                                    <div className="result-value primary-value">{result.conc.toFixed(2)} µg/mL</div>
                                    <div className="result-meta">{result.conc.toFixed(2)} ng/µL</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Total Yield</div>
                                    <div className="result-value">{result.totalYield.toFixed(2)} µg</div>
                                    <div className="result-meta">{(result.totalYield * 1000).toFixed(0)} ng</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Conversion Factor</div>
                                    <div className="result-value">{result.factor} µg/mL·A₂₆₀</div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div >
    );
};

export default MolecularBiologyCalculator;
