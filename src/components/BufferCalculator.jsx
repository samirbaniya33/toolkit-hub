import { useState } from 'react';
import './EducationCalculator.css';

const BufferCalculator = () => {
    const [mode, setMode] = useState('acid'); // acid (acidic buffer), base (basic buffer)

    // Henderson-Hasselbalch for acidic buffer: pH = pKa + log([A-]/[HA])
    // For basic buffer: pOH = pKb + log([BH+]/[B])

    const [pKa, setpKa] = useState(4.76); // Acetic acid
    const [concAcid, setConcAcid] = useState(0.1); // [HA]
    const [concBase, setConcBase] = useState(0.1); // [A-]

    const [pKb, setpKb] = useState(4.75); // Ammonia
    const [concB, setConcB] = useState(0.1); // [B] weak base
    const [concBH, setConcBH] = useState(0.1); // [BH+] conjugate acid

    const [result, setResult] = useState(null);

    const calculate = () => {
        if (mode === 'acid') {
            const pKaVal = parseFloat(pKa);
            const HA = parseFloat(concAcid);
            const A = parseFloat(concBase);

            if (HA <= 0 || A <= 0) {
                setResult({ error: "Concentrations must be positive" });
                return;
            }

            // pH = pKa + log([A-]/[HA])
            const pH = pKaVal + Math.log10(A / HA);
            const pOH = 14 - pH;
            const bufferCapacity = A / HA;

            setResult({
                mode: 'acid',
                pH,
                pOH,
                pKa: pKaVal,
                ratio: bufferCapacity,
                HA,
                A
            });
        } else {
            const pKbVal = parseFloat(pKb);
            const B = parseFloat(concB);
            const BH = parseFloat(concBH);

            if (B <= 0 || BH <= 0) {
                setResult({ error: "Concentrations must be positive" });
                return;
            }

            // pOH = pKb + log([BH+]/[B])
            const pOH = pKbVal + Math.log10(BH / B);
            const pH = 14 - pOH;
            const bufferRatio = BH / B;

            setResult({
                mode: 'base',
                pH,
                pOH,
                pKb: pKbVal,
                ratio: bufferRatio,
                B,
                BH
            });
        }
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Buffer pH Calculator</h2>
                <p className="calculator-description">Henderson-Hasselbalch Equation</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="edu-row" style={{ justifyContent: 'center', marginBottom: '16px' }}>
                        <button className={`edu-action ${mode === 'acid' ? '' : 'secondary'}`} onClick={() => { setMode('acid'); setResult(null); }} style={mode === 'acid' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Acidic Buffer</button>
                        <button className={`edu-action ${mode === 'base' ? '' : 'secondary'}`} onClick={() => { setMode('base'); setResult(null); }} style={mode === 'base' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Basic Buffer</button>
                    </div>

                    {mode === 'acid' && (
                        <>
                            <div className="edu-note">pH = pKa + log([A⁻]/[HA])</div>
                            <div className="input-group">
                                <label className="input-label">pKa of weak acid</label>
                                <div className="input-wrapper">
                                    <input className="calculator-input" type="number" value={pKa} onChange={(e) => setpKa(e.target.value)} step="0.01" />
                                </div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">[HA] - Acid conc. (M)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={concAcid} onChange={(e) => setConcAcid(e.target.value)} step="0.01" />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">[A⁻] - Conjugate base (M)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={concBase} onChange={(e) => setConcBase(e.target.value)} step="0.01" />
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    {mode === 'base' && (
                        <>
                            <div className="edu-note">pOH = pKb + log([BH⁺]/[B])</div>
                            <div className="input-group">
                                <label className="input-label">pKb of weak base</label>
                                <div className="input-wrapper">
                                    <input className="calculator-input" type="number" value={pKb} onChange={(e) => setpKb(e.target.value)} step="0.01" />
                                </div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">[B] - Base conc. (M)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={concB} onChange={(e) => setConcB(e.target.value)} step="0.01" />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">[BH⁺] - Conjugate acid (M)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={concBH} onChange={(e) => setConcBH(e.target.value)} step="0.01" />
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    <button onClick={calculate} className="edu-action" style={{ marginTop: '10px' }}>Calculate Buffer pH</button>
                </div>

                {result && (
                    <div className="calculator-results">
                        {result.error ? (
                            <div className="result-card error">{result.error}</div>
                        ) : (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Buffer pH</div>
                                    <div className="result-value primary-value">{result.pH.toFixed(4)}</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">pOH</div>
                                    <div className="result-value">{result.pOH.toFixed(4)}</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">{result.mode === 'acid' ? 'pKa' : 'pKb'}</div>
                                    <div className="result-value">{result.mode === 'acid' ? result.pKa : result.pKb}</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Ratio</div>
                                    <div className="result-value">{result.ratio.toFixed(4)}</div>
                                    <div className="result-meta">{result.mode === 'acid' ? '[A⁻]/[HA]' : '[BH⁺]/[B]'}</div>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                <div style={{ marginTop: '20px', padding: '15px', background: '#f5f5f5', borderRadius: '8px', fontSize: '0.85em' }}>
                    <strong>Common pKa values:</strong>
                    <ul style={{ margin: '5px 0', paddingLeft: '20px' }}>
                        <li>Acetic acid (CH₃COOH): 4.76</li>
                        <li>Formic acid (HCOOH): 3.75</li>
                        <li>Carbonic acid (H₂CO₃): 6.35</li>
                        <li>Phosphoric acid (H₃PO₄): 2.15, 7.20, 12.35</li>
                    </ul>
                    <strong>Common pKb values:</strong>
                    <ul style={{ margin: '5px 0', paddingLeft: '20px' }}>
                        <li>Ammonia (NH₃): 4.75</li>
                        <li>Methylamine (CH₃NH₂): 3.36</li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default BufferCalculator;
