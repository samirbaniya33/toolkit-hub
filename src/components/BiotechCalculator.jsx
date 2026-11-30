import { useState, useRef, useEffect } from 'react';
import './EducationCalculator.css';

const BiotechCalculator = () => {
    const [mode, setMode] = useState('pcr'); // pcr, cloning, gel, immuno
    const canvasRef = useRef(null);

    // PCR
    const [initCopies, setInitCopies] = useState(1);
    const [cycles, setCycles] = useState(30);
    const [efficiency, setEfficiency] = useState(100); // %

    // Cloning (Ligation)
    const [vectorSize, setVectorSize] = useState(3000); // bp
    const [insertSize, setInsertSize] = useState(500); // bp
    const [vectorMass, setVectorMass] = useState(50); // ng
    const [molarRatio, setMolarRatio] = useState(3); // 3:1 usually

    // Gel Electrophoresis
    const [ladder, setLadder] = useState([100, 200, 500, 1000, 2000, 5000]); // bp
    const [migration, setMigration] = useState([90, 80, 60, 45, 30, 15]); // mm
    const [unknownDist, setUnknownDist] = useState(50); // mm

    // Immunology
    const [c1, setC1] = useState(10); // mg/mL
    const [v1, setV1] = useState(0); // to calculate
    const [c2, setC2] = useState(0.5); // mg/mL
    const [v2, setV2] = useState(20); // mL

    const [result, setResult] = useState(null);

    const calculate = () => {
        if (mode === 'pcr') {
            // N = N0 * (1 + E)^n
            const E = parseFloat(efficiency) / 100;
            const n = parseFloat(cycles);
            const N0 = parseFloat(initCopies);

            const total = N0 * Math.pow(1 + E, n);
            setResult({ mode: 'pcr', total });

        } else if (mode === 'cloning') {
            // ng Insert = (ng Vector * kb Insert / kb Vector) * (Insert/Vector Ratio)
            const ngV = parseFloat(vectorMass);
            const kbI = parseFloat(insertSize) / 1000;
            const kbV = parseFloat(vectorSize) / 1000;
            const ratio = parseFloat(molarRatio);

            if (kbV === 0) return;

            const ngI = (ngV * kbI / kbV) * ratio;
            setResult({ mode: 'cloning', ngI });

        } else if (mode === 'gel') {
            // Log(MW) vs Distance is approximately linear
            // Simple Linear Regression: y = mx + c
            // y = log10(bp), x = distance
            const n = ladder.length;
            let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;

            for (let i = 0; i < n; i++) {
                const x = parseFloat(migration[i]);
                const y = Math.log10(parseFloat(ladder[i]));
                sumX += x;
                sumY += y;
                sumXY += x * y;
                sumXX += x * x;
            }

            const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
            const intercept = (sumY - slope * sumX) / n;

            // Calculate Unknown
            const xU = parseFloat(unknownDist);
            const logMW = slope * xU + intercept;
            const mw = Math.pow(10, logMW);

            setResult({ mode: 'gel', mw, slope, intercept, r2: 'N/A' });

        } else if (mode === 'immuno') {
            // C1V1 = C2V2
            // Calculate missing
            // Let's assume calculate V1
            const conc1 = parseFloat(c1);
            const conc2 = parseFloat(c2);
            const vol2 = parseFloat(v2);

            if (conc1 === 0) return;
            const vol1 = (conc2 * vol2) / conc1;
            setResult({ mode: 'immuno', v1: vol1 });
        }
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2> Biotech & Immuno</h2>
                <div className="mode-toggle">
                    <button className={mode === 'pcr' ? 'active' : ''} onClick={() => { setMode('pcr'); setResult(null); }}>PCR</button>
                    <button className={mode === 'cloning' ? 'active' : ''} onClick={() => { setMode('cloning'); setResult(null); }}>Cloning</button>
                    <button className={mode === 'gel' ? 'active' : ''} onClick={() => { setMode('gel'); setResult(null); }}>Gel Electrophoresis</button>
                    <button className={mode === 'immuno' ? 'active' : ''} onClick={() => { setMode('immuno'); setResult(null); }}>Dilution</button>
                </div>
            </div>

            <div className="calculator-body">
                {mode === 'pcr' && (
                    <div className="edu-row">
                        <div className="input-group"><label>Initial Copies (N₀)</label><input type="number" value={initCopies} onChange={(e) => setInitCopies(e.target.value)} /></div>
                        <div className="input-group"><label>Cycles (n)</label><input type="number" value={cycles} onChange={(e) => setCycles(e.target.value)} /></div>
                        <div className="input-group"><label>Efficiency (%)</label><input type="number" value={efficiency} onChange={(e) => setEfficiency(e.target.value)} /></div>
                    </div>
                )}

                {mode === 'cloning' && (
                    <>
                        <div className="edu-row">
                            <div className="input-group"><label>Vector Size (bp)</label><input type="number" value={vectorSize} onChange={(e) => setVectorSize(e.target.value)} /></div>
                            <div className="input-group"><label>Insert Size (bp)</label><input type="number" value={insertSize} onChange={(e) => setInsertSize(e.target.value)} /></div>
                        </div>
                        <div className="edu-row">
                            <div className="input-group"><label>Vector Mass (ng)</label><input type="number" value={vectorMass} onChange={(e) => setVectorMass(e.target.value)} /></div>
                            <div className="input-group"><label>Molar Ratio (I:V)</label><input type="number" value={molarRatio} onChange={(e) => setMolarRatio(e.target.value)} /></div>
                        </div>
                    </>
                )}

                {mode === 'gel' && (
                    <>
                        <p style={{ fontSize: '0.85em', color: '#666' }}>Enter Ladder Standard (bp) and Migration Dist (mm)</p>
                        <textarea
                            value={ladder.map(l => l).join(', ')}
                            onChange={(e) => setLadder(e.target.value.split(',').map(n => n.trim()))}
                            placeholder="100, 200, 500..."
                            style={{ width: '100%', marginBottom: '5px' }}
                        />
                        <textarea
                            value={migration.map(m => m).join(', ')}
                            onChange={(e) => setMigration(e.target.value.split(',').map(n => n.trim()))}
                            placeholder="Distances matching ladder..."
                            style={{ width: '100%', marginBottom: '10px' }}
                        />
                        <div className="input-group full-width"><label>Unknown Band Dist (mm)</label><input type="number" value={unknownDist} onChange={(e) => setUnknownDist(e.target.value)} /></div>
                    </>
                )}

                {mode === 'immuno' && (
                    <div className="edu-row">
                        <div className="input-group"><label>Stock C₁ (mg/mL)</label><input type="number" value={c1} onChange={(e) => setC1(e.target.value)} /></div>
                        <div className="input-group"><label>Final C₂ (mg/mL)</label><input type="number" value={c2} onChange={(e) => setC2(e.target.value)} /></div>
                        <div className="input-group"><label>Final Vol V₂ (mL)</label><input type="number" value={v2} onChange={(e) => setV2(e.target.value)} /></div>
                    </div>
                )}

                <button onClick={calculate} className="edu-action">Calculate</button>

                {result && (
                    <div className="calculator-results">
                        {mode === 'pcr' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Total Copies</div>
                                    <div className="result-value primary-value">{result.total.toExponential(2)}</div>
                                    <div className="result-meta">~{Math.round(Math.log10(result.total))} logs</div>
                                </div>
                            </div>
                        )}
                        {mode === 'cloning' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Required Insert Mass</div>
                                    <div className="result-value primary-value">{result.ngI.toFixed(2)} ng</div>
                                    <div className="result-meta">For {molarRatio}:1 ratio</div>
                                </div>
                            </div>
                        )}
                        {mode === 'gel' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Est. Molecular Weight</div>
                                    <div className="result-value primary-value">{Math.round(result.mw)} bp</div>
                                    <div className="result-meta">Based on log-linear fit</div>
                                </div>
                            </div>
                        )}
                        {mode === 'immuno' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Add Stock (V₁)</div>
                                    <div className="result-value primary-value">{result.v1.toFixed(3)} mL</div>
                                    <div className="result-meta">{(result.v1 * 1000).toFixed(1)} µL</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Add Diluent</div>
                                    <div className="result-value">{(v2 - result.v1).toFixed(3)} mL</div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default BiotechCalculator;
