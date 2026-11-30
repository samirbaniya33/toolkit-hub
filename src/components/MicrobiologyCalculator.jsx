import { useState, useRef, useEffect } from 'react';
import './EducationCalculator.css';

const MicrobiologyCalculator = () => {
    const [mode, setMode] = useState('growth'); // growth, cfu, plotter

    // Growth Rate & Generation Time
    const [n0, setN0] = useState(100);
    const [nt, setNt] = useState(100000);
    const [time, setTime] = useState(4); // hours

    // Global inputs for serial dilution/CFU
    const [colonies, setColonies] = useState(45);
    const [dilution, setDilution] = useState(10000); // 1:10000 -> Factor 10^4
    const [platedVol, setPlatedVol] = useState(0.1); // mL (e.g. 100uL)

    // Growth Plotter
    const [lagTime, setLagTime] = useState(2);
    const [growthRate, setGrowthRate] = useState(1.5);
    const [carryingCap, setCarryingCap] = useState(1000000);

    const [result, setResult] = useState(null);
    const canvasRef = useRef(null);

    const calculate = () => {
        if (mode === 'growth') {
            const N0 = parseFloat(n0);
            const Nt = parseFloat(nt);
            const t = parseFloat(time);

            // Number of generations n = (log Nt - log N0) / log 2
            const n = (Math.log10(Nt) - Math.log10(N0)) / 0.301;
            // Growth rate constant k = n / t
            const k = n / t;
            // Generation time g = t / n = 1 / k
            const g = t / n; // measure in hours

            setResult({ mode: 'growth', n, k, g });

        } else if (mode === 'cfu') {
            const count = parseFloat(colonies);
            const dilResult = parseFloat(dilution); // Input as 10000 for 1:10^4 dilution
            const vol = parseFloat(platedVol);

            // CFU/mL = (Count * Dilution Factor) / Volume
            // If user inputs dilution as "10^-4", Factor is 10^4. Let's assume input is Factor.
            const cfu = (count * dilResult) / vol;

            setResult({ mode: 'cfu', cfu });
        } else if (mode === 'plotter') {
            // Visualize
            setResult({ mode: 'plotter', lagTime, growthRate, carryingCap });
        }
    };

    // Plot Growth Curve
    useEffect(() => {
        if (mode === 'plotter' && canvasRef.current) {
            const ctx = canvasRef.current.getContext('2d');
            const w = canvasRef.current.width;
            const h = canvasRef.current.height;
            ctx.clearRect(0, 0, w, h);

            const padding = 40;
            const graphW = w - padding * 2;
            const graphH = h - padding * 2;

            // Model: Logistic with Lag?
            // Simple model: 
            // Phase 1: Lag (N ~ N0) for t < lagTime
            // Phase 2: Log (Exponential) until approach K
            // Logistic Eq: N(t) = K / (1 + ((K-N0)/N0) * e^(-r(t-lag))) ?

            const N0_plot = 100; // Fixed start for viz
            const K = parseFloat(carryingCap);
            const r = parseFloat(growthRate);
            const lag = parseFloat(lagTime);

            const maxTime = 24; // Fixed 24h view
            const points = [];

            for (let t = 0; t <= maxTime; t += 0.5) {
                let val = N0_plot;
                if (t > lag) {
                    // Logistic Growth
                    // N(t) = K / (1 + ( (K - N0)/N0 ) * exp( -r * (t - lag) ) )
                    const num = K;
                    const den = 1 + ((K - N0_plot) / N0_plot) * Math.exp(-r * (t - lag));
                    val = num / den;
                }
                points.push({ t, val });
            }

            const maxVal = K * 1.1; // scale Y

            const scaleX = (t) => padding + (t / maxTime) * graphW;
            const scaleY = (v) => (h - padding) - (Math.log10(Math.max(v, 1)) / Math.log10(maxVal)) * graphH; // Log scale Y is better for bacterial growth? Or linear? 
            // Standard curves are Log N vs t. Let's plot Log N on linear Y axis.

            // Axes
            ctx.beginPath();
            ctx.strokeStyle = '#666';
            ctx.moveTo(padding, 10); ctx.lineTo(padding, h - padding); ctx.lineTo(w - 10, h - padding);
            ctx.stroke();

            // Labels
            ctx.fillStyle = '#000';
            ctx.fillText('Time (h)', w - 40, h - 5);
            ctx.fillText('Log CFU', 5, 20);

            // Curve
            ctx.beginPath();
            ctx.strokeStyle = '#2ebd59';
            ctx.lineWidth = 2;
            points.forEach((p, i) => {
                const x = scaleX(p.t);
                // Plot Log10(N) on linear y-axis
                const logVal = Math.log10(p.val);
                const maxLog = Math.log10(maxVal);
                const y = (h - padding) - (logVal / maxLog) * graphH;

                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            });
            ctx.stroke();

            // Phase markers
            const lagX = scaleX(lag);
            ctx.setLineDash([5, 5]);
            ctx.strokeStyle = '#ccc';
            ctx.beginPath();
            ctx.moveTo(lagX, 10); ctx.lineTo(lagX, h - padding);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillText('Lag', lagX + 5, h - padding - 5);

        }
    }, [mode, result, lagTime, growthRate, carryingCap]);

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2> Microbiology Calculator</h2>
                <div className="mode-toggle">
                    <button className={mode === 'growth' ? 'active' : ''} onClick={() => { setMode('growth'); setResult(null); }}>Growth Stats</button>
                    <button className={mode === 'cfu' ? 'active' : ''} onClick={() => { setMode('cfu'); setResult(null); }}>CFU Calc</button>
                    <button className={mode === 'plotter' ? 'active' : ''} onClick={() => { setMode('plotter'); setResult(null); }}>Curve Plotter</button>
                </div>
            </div>

            <div className="calculator-body">
                {mode === 'growth' && (
                    <>
                        <div className="edu-row">
                            <div className="input-group"><label>Initial N₀</label><input type="number" value={n0} onChange={(e) => setN0(e.target.value)} /></div>
                            <div className="input-group"><label>Final Nt</label><input type="number" value={nt} onChange={(e) => setNt(e.target.value)} /></div>
                        </div>
                        <div className="edu-row">
                            <div className="input-group"><label>Time t (hours)</label><input type="number" value={time} onChange={(e) => setTime(e.target.value)} /></div>
                        </div>
                    </>
                )}

                {mode === 'cfu' && (
                    <>
                        <div className="edu-row">
                            <div className="input-group"><label>Colony Count</label><input type="number" value={colonies} onChange={(e) => setColonies(e.target.value)} /></div>
                            <div className="input-group"><label>Plated Vol (mL)</label><input type="number" value={platedVol} onChange={(e) => setPlatedVol(e.target.value)} step="0.1" /></div>
                        </div>
                        <div className="input-group full-width">
                            <label>Dilution Factor (e.g. 10000 for 10⁻⁴)</label>
                            <input type="number" value={dilution} onChange={(e) => setDilution(e.target.value)} />
                        </div>
                    </>
                )}

                {mode === 'plotter' && (
                    <>
                        <div className="edu-row">
                            <div className="input-group"><label>Lag Time (h)</label><input type="number" value={lagTime} onChange={(e) => setLagTime(e.target.value)} /></div>
                            <div className="input-group"><label>Growth Rate r</label><input type="number" value={growthRate} onChange={(e) => setGrowthRate(e.target.value)} step="0.1" /></div>
                        </div>
                        <div className="input-group full-width">
                            <label>Carrying Capacity K (CFU)</label>
                            <input type="number" value={carryingCap} onChange={(e) => setCarryingCap(e.target.value)} />
                        </div>
                        <div className="plot-container" style={{ marginTop: '15px' }}>
                            <canvas ref={canvasRef} width={400} height={250} style={{ border: '1px solid #ccc', background: '#fff' }} />
                        </div>
                    </>
                )}

                {mode !== 'plotter' && <button onClick={calculate} className="edu-action">Calculate</button>}

                {result && (
                    <div className="calculator-results">
                        {mode === 'growth' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Generation Time (g)</div>
                                    <div className="result-value primary-value">{(result.g * 60).toFixed(1)} min</div>
                                    <div className="result-meta">{result.g.toFixed(2)} h</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Generations (n)</div>
                                    <div className="result-value">{result.n.toFixed(2)}</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Growth Rate (k)</div>
                                    <div className="result-value">{result.k.toFixed(3)} gen/h</div>
                                </div>
                            </div>
                        )}
                        {mode === 'cfu' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Concentration</div>
                                    <div className="result-value primary-value">{result.cfu.toExponential(2)} CFU/mL</div>
                                    <div className="result-meta">{result.cfu.toLocaleString()} CFU/mL</div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MicrobiologyCalculator;
