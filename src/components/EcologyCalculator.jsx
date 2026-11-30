import { useState, useRef, useEffect } from 'react';
import './EducationCalculator.css';

const EcologyCalculator = () => {
    const [mode, setMode] = useState('growth'); // growth, diversity, mark-recapture
    const canvasRef = useRef(null);

    // Population Growth
    const [growthType, setGrowthType] = useState('logistic'); // exponential, logistic
    const [popN0, setPopN0] = useState(10);
    const [popK, setPopK] = useState(1000);
    const [popR, setPopR] = useState(0.5);
    const [popT, setPopT] = useState(20);

    // Diversity
    const [countsInput, setCountsInput] = useState('10, 20, 5, 15'); // Species counts

    // Mark-Recapture
    const [markM, setMarkM] = useState(50); // Marked initially
    const [captureC, setCaptureC] = useState(40); // Captured in round 2
    const [recaptureR, setRecaptureR] = useState(5); // Recaptured marks

    const [result, setResult] = useState(null);

    const calculate = () => {
        if (mode === 'growth') {
            const N0 = parseFloat(popN0);
            const K = parseFloat(popK);
            const r = parseFloat(popR);
            const t = parseFloat(popT);

            let Nt = 0;
            if (growthType === 'exponential') {
                Nt = N0 * Math.exp(r * t);
            } else {
                // Logistic: K / (1 + ((K-N0)/N0)e^-rt)
                const denom = 1 + ((K - N0) / N0) * Math.exp(-r * t);
                Nt = K / denom;
            }

            setResult({ mode: 'growth', Nt, type: growthType });

        } else if (mode === 'diversity') {
            // Parse counts
            const counts = countsInput.split(/[,\s]+/).map(Number).filter(n => !isNaN(n) && n > 0);
            const N = counts.reduce((a, b) => a + b, 0); // Total individuals (abundance)
            const S = counts.length; // Richness

            if (N === 0) return;

            // Simpson's Index D = 1 - sum( (n/N)^2 )
            // Often D is sum, and Index is 1-D or 1/D.
            // Let's use 1 - D (Index of Diversity)
            const sumSq = counts.reduce((sum, n) => sum + Math.pow(n / N, 2), 0);
            const simpsonsD = sumSq;
            const simpsonsIndex = 1 - sumSq; // 0 to 1 (1 is ideal)
            const simpsonsReciprocal = 1 / sumSq;

            // Shannon Index H' = - sum( p * ln(p) )
            const shannonH = -counts.reduce((sum, n) => {
                const p = n / N;
                return sum + (p * Math.log(p));
            }, 0);

            // Evenness E = H' / ln(S)
            const evenness = S > 1 ? shannonH / Math.log(S) : 0;

            setResult({
                mode: 'diversity',
                N, S,
                simpsonsIndex,
                simpsonsReciprocal,
                shannonH,
                evenness
            });

        } else if (mode === 'mark-recapture') {
            const M = parseFloat(markM);
            const C = parseFloat(captureC);
            const R = parseFloat(recaptureR);

            // Lincoln-Petersen Index: N = (M * C) / R
            // Adjusted (Chapman): N = ((M+1)(C+1) / (R+1)) - 1  (less biased for small samples)

            if (R === 0) return;

            const estN = (M * C) / R;
            const estChapman = ((M + 1) * (C + 1) / (R + 1)) - 1;

            setResult({ mode: 'mark-recapture', estN, estChapman });
        }
    };

    // Plot Growth Logic
    useEffect(() => {
        if (mode === 'growth' && canvasRef.current) {
            const ctx = canvasRef.current.getContext('2d');
            const w = canvasRef.current.width;
            const h = canvasRef.current.height;
            ctx.clearRect(0, 0, w, h);

            const N0 = parseFloat(popN0);
            const K = parseFloat(popK);
            const r = parseFloat(popR);
            const maxT = parseFloat(popT) * 1.5 || 20; // Extend view slightly

            const padding = 30;
            const graphW = w - padding * 2;
            const graphH = h - padding * 2;

            // Generate points
            const points = [];
            let maxY = 0;

            for (let t = 0; t <= maxT; t += (maxT / 50)) {
                let val = 0;
                if (growthType === 'exponential') {
                    val = N0 * Math.exp(r * t);
                } else {
                    val = K / (1 + ((K - N0) / N0) * Math.exp(-r * t));
                }
                if (val > maxY) maxY = val;
                points.push({ t, val });
            }

            if (growthType === 'logistic') maxY = K * 1.1; // Fix Y for logistic
            if (growthType === 'exponential' && maxY > N0 * 100) maxY = N0 * 100; // Cap exponential viz

            const scaleX = (t) => padding + (t / maxT) * graphW;
            const scaleY = (v) => (h - padding) - (v / maxY) * graphH;

            // Draw Axes
            ctx.beginPath();
            ctx.strokeStyle = '#888';
            ctx.moveTo(padding, 10); ctx.lineTo(padding, h - padding); ctx.lineTo(w - 10, h - padding);
            ctx.stroke();

            // Curve
            ctx.beginPath();
            ctx.strokeStyle = '#00bcd4';
            ctx.lineWidth = 2;
            points.forEach((p, i) => {
                const x = scaleX(p.t);
                const y = scaleY(p.val);
                // Clip output to canvas bounds
                const yClamped = Math.max(10, Math.min(h - padding, y));

                if (i === 0) ctx.moveTo(x, yClamped);
                else ctx.lineTo(x, yClamped);
            });
            ctx.stroke();

            // K line for logistic
            if (growthType === 'logistic') {
                const ky = scaleY(K);
                ctx.beginPath();
                ctx.setLineDash([5, 5]);
                ctx.strokeStyle = '#aaa';
                ctx.moveTo(padding, ky); ctx.lineTo(w - 10, ky);
                ctx.stroke();
                ctx.fillText(`K=${K}`, w - 40, ky - 5);
                ctx.setLineDash([]);
            }

        }
    }, [mode, growthType, popN0, popK, popR, popT]);

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2> Ecology Calculator</h2>
                <div className="mode-toggle">
                    <button className={mode === 'growth' ? 'active' : ''} onClick={() => { setMode('growth'); setResult(null); }}>Pop. Growth</button>
                    <button className={mode === 'diversity' ? 'active' : ''} onClick={() => { setMode('diversity'); setResult(null); }}>Diversity</button>
                    <button className={mode === 'mark-recapture' ? 'active' : ''} onClick={() => { setMode('mark-recapture'); setResult(null); }}>Mark-Recapture</button>
                </div>
            </div>

            <div className="calculator-body">
                {mode === 'growth' && (
                    <>
                        <div className="edu-row">
                            <div className="input-group">
                                <label>Model</label>
                                <select value={growthType} onChange={(e) => setGrowthType(e.target.value)}>
                                    <option value="logistic">Logistic (Sigmoidal)</option>
                                    <option value="exponential">Exponential (J-Curve)</option>
                                </select>
                            </div>
                            <div className="input-group"><label>Initial N₀</label><input type="number" value={popN0} onChange={(e) => setPopN0(e.target.value)} /></div>
                        </div>
                        <div className="edu-row">
                            <div className="input-group"><label>Growth Rate r</label><input type="number" value={popR} onChange={(e) => setPopR(e.target.value)} step="0.01" /></div>
                            <div className="input-group"><label>Time t</label><input type="number" value={popT} onChange={(e) => setPopT(e.target.value)} /></div>
                        </div>
                        {growthType === 'logistic' && (
                            <div className="input-group full-width"><label>Carrying Capacity K</label><input type="number" value={popK} onChange={(e) => setPopK(e.target.value)} /></div>
                        )}
                        <div className="plot-container" style={{ marginTop: '15px' }}>
                            <canvas ref={canvasRef} width={400} height={200} style={{ border: '1px solid #ccc', background: '#fff' }} />
                        </div>
                    </>
                )}

                {mode === 'diversity' && (
                    <>
                        <div className="input-group full-width">
                            <label>Species Counts (comma separated)</label>
                            <input type="text" value={countsInput} onChange={(e) => setCountsInput(e.target.value)} placeholder="e.g. 10, 25, 4, 1" />
                        </div>
                        <p style={{ fontSize: '0.85em', color: '#666' }}>Calculates Simpson's Index (1-D) and Shannon Entropy (H')</p>
                    </>
                )}

                {mode === 'mark-recapture' && (
                    <div className="edu-row">
                        <div className="input-group"><label>Initial Marked (M)</label><input type="number" value={markM} onChange={(e) => setMarkM(e.target.value)} /></div>
                        <div className="input-group"><label>Sample Size (C)</label><input type="number" value={captureC} onChange={(e) => setCaptureC(e.target.value)} /></div>
                        <div className="input-group"><label>Recaptured (R)</label><input type="number" value={recaptureR} onChange={(e) => setRecaptureR(e.target.value)} /></div>
                    </div>
                )}

                <button onClick={calculate} className="edu-action">Calculate</button>

                {result && (
                    <div className="calculator-results">
                        {mode === 'growth' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Population N(t)</div>
                                    <div className="result-value primary-value">{Math.round(result.Nt).toLocaleString()}</div>
                                </div>
                            </div>
                        )}
                        {mode === 'diversity' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Shannon Index H'</div>
                                    <div className="result-value primary-value">{result.shannonH.toFixed(3)}</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Simpson's (1-D)</div>
                                    <div className="result-value">{result.simpsonsIndex.toFixed(3)}</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Evenness (E)</div>
                                    <div className="result-value">{result.evenness.toFixed(3)}</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Richness (S)</div>
                                    <div className="result-value">{result.S}</div>
                                </div>
                            </div>
                        )}
                        {mode === 'mark-recapture' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Population Est. (N)</div>
                                    <div className="result-value primary-value">{Math.round(result.estN)}</div>
                                    <div className="result-meta">Lincoln Index</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Chapman Est.</div>
                                    <div className="result-value">{Math.round(result.estChapman)}</div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default EcologyCalculator;
