import { useState, useRef, useEffect } from 'react';
import './EducationCalculator.css';

const BiochemistryCalculator = () => {
    const [mode, setMode] = useState('kinetics'); // kinetics, buffer, protein, gibbs
    const canvasRef = useRef(null);

    // Enzyme Kinetics (Michaelis-Menten)
    const [vmax, setVmax] = useState(100);
    const [km, setKm] = useState(10);
    const [substrate, setSubstrate] = useState(5); // [S]
    // Lineweaver-Burk Data Input
    const [kineticData, setKineticData] = useState('1,10\n2,16\n5,33\n10,50\n20,66'); // [S],V pairs

    // Buffer (Henderson-Hasselbalch)
    const [pKa, setPKa] = useState(4.76); // Acetic acid
    const [acidConc, setAcidConc] = useState(0.1); // [HA]
    const [baseConc, setBaseConc] = useState(0.1); // [A-]
    const [targetPH, setTargetPH] = useState(7.4); // For reverse calc

    // Protein Properties
    const [proteinSeq, setProteinSeq] = useState('');
    const [protAbs, setProtAbs] = useState(0.5);
    const [protPath, setProtPath] = useState(1); // cm

    // Gibbs Free Energy
    const [gibbsH, setGibbsH] = useState(-5000); // J/mol
    const [gibbsS, setGibbsS] = useState(10); // J/mol K
    const [gibbsT, setGibbsT] = useState(298); // K
    const [gibbsType, setGibbsType] = useState('standard'); // standard, reaction
    const [gibbsG0, setGibbsG0] = useState(-3000); // Standard Delta G
    const [gibbsQ, setGibbsQ] = useState(0.5); // Reaction Quotient

    const [result, setResult] = useState(null);

    const calculate = () => {
        if (mode === 'kinetics') {
            // 1. Single Point MM
            const V = (vmax * substrate) / (parseFloat(km) + parseFloat(substrate));

            // 2. Lineweaver-Burk Fit
            // Parse data
            const points = kineticData.trim().split('\n').map(line => {
                const [s, v] = line.split(/[,\t ]+/).map(Number);
                return { s, v };
            }).filter(p => !isNaN(p.s) && !isNaN(p.v) && p.v !== 0 && p.s !== 0);

            let fit = null;
            if (points.length >= 2) {
                // Linear regression on 1/V vs 1/S
                // y = mx + c corresponds to 1/V = (Km/Vmax)(1/S) + (1/Vmax)
                // x = 1/S, y = 1/V
                const n = points.length;
                let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;

                const plotPoints = points.map(p => {
                    const x = 1 / p.s;
                    const y = 1 / p.v;
                    sumX += x;
                    sumY += y;
                    sumXY += x * y;
                    sumXX += x * x;
                    return { x: 1 / p.s, y: 1 / p.v }; // store reciprocals for plotting
                });

                const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
                const intercept = (sumY - slope * sumX) / n;

                // 1/Vmax = intercept -> Vmax = 1/intercept
                // Km/Vmax = slope -> Km = slope * Vmax
                const fitVmax = 1 / intercept;
                const fitKm = slope * fitVmax;
                const r2 = 0; // Skip R2 for brevity, simplistic regression

                fit = { vmax: fitVmax, km: fitKm, points: plotPoints, slope, intercept };
            }

            setResult({ mode: 'kinetics', V, fit });

        } else if (mode === 'buffer') {
            const pka = parseFloat(pKa);
            const ha = parseFloat(acidConc);
            const a = parseFloat(baseConc);

            // pH = pKa + log([A-]/[HA])
            const pH = pka + Math.log10(a / ha);

            // Buffer Capacity (beta) approx = 2.303 * (Kw/[H+] + [H+] + C_buf * Ka[H+]/(Ka + [H+])^2)
            // Simplified: beta ≈ 2.303 * [A-][HA] / ([A-] + [HA])
            const beta = 2.303 * ((a * ha) / (a + ha));

            setResult({ mode: 'buffer', pH, beta });

        } else if (mode === 'protein') {
            const seq = proteinSeq.toUpperCase().replace(/[^A-Z]/g, '');
            // Count Trp (W), Tyr (Y), Cys (C)
            // Extinction Coeff (M-1 cm-1) at 280nm ≈ 5500*nW + 1490*nY + 125*nC (disulfide)
            const nW = (seq.match(/W/g) || []).length;
            const nY = (seq.match(/Y/g) || []).length;
            const nC = (seq.match(/C/g) || []).length;

            // Assume all Cys form cystines (oxidized) for max estimation, or ask?
            // Standard: Extinction = 5500*W + 1490*Y + 125*C
            const extCoeff = (nW * 5500) + (nY * 1490) + (nC * 125);

            // MW Calculation (Approx)
            // 110 Da per AA (simple) or more precise sum
            // Let's use simple 110 * N for now or exact if we had weights table.
            // Using average 110 is standard for rough estimates.
            const mw = seq.length * 110;

            // Concentration if Abs given: A = e * c * l -> c = A / (e * l)
            let concM = 0;
            let concMgMl = 0;
            if (extCoeff > 0) {
                concM = protAbs / (extCoeff * protPath); // Molar
                concMgMl = concM * mw * 1000; // g/L or mg/mL? M = mol/L. mol/L * g/mol = g/L = mg/mL. Correct.
            }

            setResult({ mode: 'protein', extCoeff, mw, nW, nY, nC, concM, concMgMl });

        } else if (mode === 'gibbs') {
            // Delta G = Delta H - T Delta S
            // or Delta G = Delta G0 + RT ln Q
            let dG = 0;

            if (gibbsType === 'standard') {
                // Input H in J, S in J/K, T in K
                // dG = dH - TdS
                dG = gibbsH - (gibbsT * gibbsS);
            } else {
                // dG = dG0 + RT ln Q
                const R = 8.314;
                dG = gibbsG0 + (R * gibbsT * Math.log(gibbsQ));
            }

            setResult({ mode: 'gibbs', dG, isSpontaneous: dG < 0 });
        }
    };

    // Draw Lineweaver-Burk Plot
    useEffect(() => {
        if (mode === 'kinetics' && result?.fit && canvasRef.current) {
            const ctx = canvasRef.current.getContext('2d');
            const w = canvasRef.current.width;
            const h = canvasRef.current.height;

            ctx.clearRect(0, 0, w, h);

            // Margins (left bottom)
            const mx = 40, my = 30;
            const plotW = w - mx - 10;
            const plotH = h - my - 10;

            // Find max ranges
            const points = result.fit.points;
            const maxX = Math.max(...points.map(p => p.x)) * 1.1;
            const maxY = Math.max(...points.map(p => p.y)) * 1.1;

            // Scale functions
            const scaleX = (x) => mx + (x / maxX) * plotW;
            const scaleY = (y) => (h - my) - (y / maxY) * plotH;

            // Axes
            ctx.beginPath();
            ctx.strokeStyle = '#000';
            ctx.lineWidth = 1;
            ctx.moveTo(mx, 10); ctx.lineTo(mx, h - my); ctx.lineTo(w - 10, h - my);
            ctx.stroke();

            // Data Points
            ctx.fillStyle = 'red';
            points.forEach(p => {
                ctx.beginPath();
                ctx.arc(scaleX(p.x), scaleY(p.y), 4, 0, 2 * Math.PI);
                ctx.fill();
            });

            // Fit Line
            // Line: y = mx + c. From x=0 to x=maxX
            const y0 = result.fit.intercept; // at x=0 (1/S = 0)
            const yMax = result.fit.slope * maxX + result.fit.intercept;

            ctx.beginPath();
            ctx.strokeStyle = 'blue';
            ctx.lineWidth = 2;
            ctx.moveTo(scaleX(0), scaleY(y0));
            ctx.lineTo(scaleX(maxX), scaleY(yMax));
            ctx.stroke();

            // Intercept Labels
            ctx.fillStyle = 'blue';
            ctx.fillText(`1/Vmax`, scaleX(0) + 5, scaleY(y0));
            // x-intercept = -1/Km = -c/m
            const xInt = -result.fit.intercept / result.fit.slope;
            // This is usually negative x, need to extend axis to show?
            // Canvas doesn't show negative easily without shifting origin.
            // Just show text.
        }
    }, [result, mode]);

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2> Biochemistry Calculator</h2>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="edu-row" style={{ justifyContent: 'center', marginBottom: '16px' }}>
                        <button className={`edu-action ${mode === 'kinetics' ? '' : 'secondary'}`} onClick={() => { setMode('kinetics'); setResult(null); }} style={mode === 'kinetics' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Enzyme Kinetics</button>
                        <button className={`edu-action ${mode === 'buffer' ? '' : 'secondary'}`} onClick={() => { setMode('buffer'); setResult(null); }} style={mode === 'buffer' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Buffer / pH</button>
                        <button className={`edu-action ${mode === 'protein' ? '' : 'secondary'}`} onClick={() => { setMode('protein'); setResult(null); }} style={mode === 'protein' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Protein Props</button>
                        <button className={`edu-action ${mode === 'gibbs' ? '' : 'secondary'}`} onClick={() => { setMode('gibbs'); setResult(null); }} style={mode === 'gibbs' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Gibbs Energy</button>
                    </div>

                    {mode === 'kinetics' && (
                        <>
                            <div className="edu-row">
                                <div style={{ flex: 1 }}>
                                    <div className="edu-note" style={{ marginBottom: '10px' }}>Single Point Calculator</div>
                                    <div className="input-group">
                                        <label className="input-label">Vmax</label>
                                        <div className="input-wrapper">
                                            <input className="calculator-input" type="number" value={vmax} onChange={(e) => setVmax(e.target.value)} />
                                        </div>
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label">Km</label>
                                        <div className="input-wrapper">
                                            <input className="calculator-input" type="number" value={km} onChange={(e) => setKm(e.target.value)} />
                                        </div>
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label">Substrate [S]</label>
                                        <div className="input-wrapper">
                                            <input className="calculator-input" type="number" value={substrate} onChange={(e) => setSubstrate(e.target.value)} />
                                        </div>
                                    </div>
                                </div>
                                <div style={{ flex: 1 }}>
                                    <div className="edu-note" style={{ marginBottom: '10px' }}>Lineweaver-Burk Fit</div>
                                    <div className="input-group full-width">
                                        <label className="input-label">Data ([S], V pairs per line)</label>
                                        <div className="input-wrapper">
                                            <textarea
                                                className="calculator-input"
                                                value={kineticData}
                                                onChange={(e) => setKineticData(e.target.value)}
                                                rows="5"
                                                style={{ fontFamily: 'monospace', width: '100%', height: 'auto' }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            {result && result.fit && (
                                <div className="plot-container" style={{ marginTop: '15px' }}>
                                    <canvas ref={canvasRef} width={400} height={250} style={{ border: '1px solid #ccc', background: '#fff', borderRadius: '4px' }} />
                                    <div style={{ fontSize: '0.85em', textAlign: 'center', marginTop: '5px', color: '#666' }}>Lineweaver-Burk Plot (1/V vs 1/[S])</div>
                                </div>
                            )}
                        </>
                    )}

                    {mode === 'buffer' && (
                        <div className="edu-row">
                            <div className="input-group">
                                <label className="input-label">pKa</label>
                                <div className="input-wrapper">
                                    <input className="calculator-input" type="number" value={pKa} onChange={(e) => setPKa(e.target.value)} />
                                </div>
                            </div>
                            <div className="input-group">
                                <label className="input-label">[HA] (Acid)</label>
                                <div className="input-wrapper">
                                    <input className="calculator-input" type="number" value={acidConc} onChange={(e) => setAcidConc(e.target.value)} />
                                </div>
                            </div>
                            <div className="input-group">
                                <label className="input-label">[A-] (Base)</label>
                                <div className="input-wrapper">
                                    <input className="calculator-input" type="number" value={baseConc} onChange={(e) => setBaseConc(e.target.value)} />
                                </div>
                            </div>
                        </div>
                    )}

                    {mode === 'protein' && (
                        <>
                            <div className="input-group full-width">
                                <label className="input-label">Protein Sequence (One Letter)</label>
                                <div className="input-wrapper">
                                    <textarea
                                        className="calculator-input"
                                        value={proteinSeq}
                                        onChange={(e) => setProteinSeq(e.target.value)}
                                        rows="3"
                                        style={{ width: '100%', fontFamily: 'monospace', textTransform: 'uppercase', height: 'auto' }}
                                        placeholder="e.g. MKTIIALSYIFCLVFADYKDDDDK..."
                                    />
                                </div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">Absorbance (A₂₈₀)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={protAbs} onChange={(e) => setProtAbs(e.target.value)} />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Path Length (cm)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={protPath} onChange={(e) => setProtPath(e.target.value)} />
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    {mode === 'gibbs' && (
                        <>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">Mode</label>
                                    <div className="input-wrapper">
                                        <select className="calculator-input" value={gibbsType} onChange={(e) => setGibbsType(e.target.value)}>
                                            <option value="standard">Standard (H, S)</option>
                                            <option value="reaction">Reaction (G°, Q)</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Temp T (K)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={gibbsT} onChange={(e) => setGibbsT(e.target.value)} />
                                    </div>
                                </div>
                            </div>
                            {gibbsType === 'standard' ? (
                                <div className="edu-row">
                                    <div className="input-group">
                                        <label className="input-label">ΔH (J/mol)</label>
                                        <div className="input-wrapper">
                                            <input className="calculator-input" type="number" value={gibbsH} onChange={(e) => setGibbsH(e.target.value)} />
                                        </div>
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label">ΔS (J/mol·K)</label>
                                        <div className="input-wrapper">
                                            <input className="calculator-input" type="number" value={gibbsS} onChange={(e) => setGibbsS(e.target.value)} />
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="edu-row">
                                    <div className="input-group">
                                        <label className="input-label">ΔG° (J/mol)</label>
                                        <div className="input-wrapper">
                                            <input className="calculator-input" type="number" value={gibbsG0} onChange={(e) => setGibbsG0(e.target.value)} />
                                        </div>
                                    </div>
                                    <div className="input-group">
                                        <label className="input-label">Quotient Q</label>
                                        <div className="input-wrapper">
                                            <input className="calculator-input" type="number" value={gibbsQ} onChange={(e) => setGibbsQ(e.target.value)} />
                                        </div>
                                    </div>
                                </div>
                            )}
                        </>
                    )}

                    <button onClick={calculate} className="edu-action" style={{ marginTop: '15px' }}>Calculate</button>
                </div>

                {result && (
                    <div className="calculator-results">
                        {mode === 'kinetics' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Velocity V</div>
                                    <div className="result-value primary-value">{result.V.toFixed(2)} units</div>
                                </div>
                                {result.fit && (
                                    <>
                                        <div className="result-card">
                                            <div className="result-label">Fitted Vmax</div>
                                            <div className="result-value">{result.fit.vmax.toFixed(2)}</div>
                                        </div>
                                        <div className="result-card">
                                            <div className="result-label">Fitted Km</div>
                                            <div className="result-value">{result.fit.km.toFixed(2)}</div>
                                        </div>
                                    </>
                                )}
                            </div>
                        )}
                        {mode === 'buffer' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">pH</div>
                                    <div className="result-value primary-value">{result.pH.toFixed(2)}</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Buffer Capacity β</div>
                                    <div className="result-value">{result.beta.toFixed(3)}</div>
                                </div>
                            </div>
                        )}
                        {mode === 'protein' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Extinction Coeff ε</div>
                                    <div className="result-value primary-value">{result.extCoeff.toLocaleString()} M⁻¹cm⁻¹</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Concentration</div>
                                    <div className="result-value">{result.concMgMl.toFixed(3)} mg/mL</div>
                                    <div className="result-meta">{result.concM.toExponential(2)} M</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Molecular Weight</div>
                                    <div className="result-value">~{result.mw.toLocaleString()} Da</div>
                                </div>

                                <div className="result-card" style={{ gridColumn: '1 / -1' }}>
                                    <div className="result-label">Residue Counts</div>
                                    <div className="result-value" style={{ fontSize: '0.9em' }}>Trp (W): {result.nW} | Tyr (Y): {result.nY} | Cys (C): {result.nC}</div>
                                </div>
                            </div>
                        )}
                        {mode === 'gibbs' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">ΔG</div>
                                    <div className="result-value primary-value">{(result.dG / 1000).toFixed(2)} kJ/mol</div>
                                    <div className="result-meta" style={{ color: result.isSpontaneous ? 'green' : 'red', fontWeight: 'bold' }}>
                                        {result.isSpontaneous ? 'Spontaneous' : 'Non-Spontaneous'}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default BiochemistryCalculator;
