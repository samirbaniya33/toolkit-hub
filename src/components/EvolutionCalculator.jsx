import { useState, useRef, useEffect } from 'react';
import './EducationCalculator.css';

const EvolutionCalculator = () => {
    const [mode, setMode] = useState('selection'); // selection, drift, inbreeding, mutation, speciation
    const canvasRef = useRef(null);

    // Selection
    const [wAA, setWAA] = useState(1.0);
    const [wAa, setWAa] = useState(0.9);
    const [waa, setWaa] = useState(0.8);

    // Drift Simulator
    const [popSize, setPopSize] = useState(50);
    const [initFreq, setInitFreq] = useState(0.5); // p
    const [generations, setGenerations] = useState(100);
    const [driftRuns, setDriftRuns] = useState(5); // number of simulations

    // Inbreeding
    const [hObs, setHObs] = useState(0.3); // Observed heterozygosity
    const [hExp, setHExp] = useState(0.5); // Expected heterozygosity (2pq)

    // Mutation
    const [mutRate, setMutRate] = useState(1e-5); // 10^-5
    const [mutSel, setMutSel] = useState(0.1); // s against allele
    const [mutDom, setMutDom] = useState('recessive'); // recessive, dominant

    // Speciation (Molecular Clock)
    const [divergence, setDivergence] = useState(0.02); // K (subs per site)
    const [clockRate, setClockRate] = useState(1e-9); // r (subs per site per year)

    const [result, setResult] = useState(null);
    const [simData, setSimData] = useState(null); // Array of arrays

    const calculate = () => {
        if (mode === 'selection') {
            // Find max fitness
            const maxW = Math.max(wAA, wAa, waa);
            // Relative fitness
            const rWAA = wAA / maxW;
            const rWAa = wAa / maxW;
            const rWaa = waa / maxW;

            // Selection coefficients s = 1 - w
            const sAA = 1 - rWAA;
            const sAa = 1 - rWAa;
            const saa = 1 - rWaa;

            setResult({ mode: 'selection', rWAA, rWAa, rWaa, sAA, sAa, saa });

        } else if (mode === 'drift') {
            // Simulate Drift
            const runs = [];
            const N = parseInt(popSize);
            const p0 = parseFloat(initFreq);
            const gens = parseInt(generations);

            for (let r = 0; r < driftRuns; r++) {
                const runPath = [p0];
                let p = p0;
                for (let g = 0; g < gens; g++) {
                    // Current allele count = round(2N * p)
                    // Next generation is binomial sampling from 2N gametes with prob p
                    // Simple approximation: sum(random() < p ? 1 : 0) / 2N
                    if (p === 0 || p === 1) {
                        runPath.push(p);
                        continue;
                    }

                    let alleleCount = 0;
                    const numGametes = 2 * N;

                    // Binomial sampling
                    // For speed in JS, we can just do Math.random checking
                    // Or normal approx if N large? Let's do loop for small N (up to 500)
                    if (numGametes < 2000) {
                        for (let i = 0; i < numGametes; i++) {
                            if (Math.random() < p) alleleCount++;
                        }
                        p = alleleCount / numGametes;
                    } else {
                        // Normal approx: mean = 2Np, var = 2Np(1-p)
                        // count ~ N(mean, sqrt(var))
                        const mean = numGametes * p;
                        const sd = Math.sqrt(numGametes * p * (1 - p));
                        // Box-Muller for Normal random
                        const u1 = Math.random();
                        const u2 = Math.random();
                        const z = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
                        let count = mean + z * sd;
                        if (count < 0) count = 0;
                        if (count > numGametes) count = numGametes;
                        p = Math.round(count) / numGametes;
                    }
                    runPath.push(p);
                }
                runs.push(runPath);
            }
            setSimData(runs);
            setResult({ mode: 'drift' });

        } else if (mode === 'inbreeding') {
            // F = (He - Ho) / He
            const Ho = parseFloat(hObs);
            const He = parseFloat(hExp);

            if (He === 0) return;
            const F = (He - Ho) / He;
            setResult({ mode: 'inbreeding', F });

        } else if (mode === 'mutation') {
            // Mutation-Selection Balance
            // If allele is Recessive deleterious: q_eq = sqrt(mu / s)
            // If allele is Dominant deleterious: q_eq = mu / s
            const mu = parseFloat(mutRate);
            const s = parseFloat(mutSel);

            if (s === 0) return;
            let qEq = 0;
            if (mutDom === 'recessive') {
                qEq = Math.sqrt(mu / s);
            } else {
                qEq = mu / s; // Approx
            }
            setResult({ mode: 'mutation', qEq, mu, s, type: mutDom });

        } else if (mode === 'speciation') {
            // Molecular Clock: T = K / (2r)
            // K = sequence divergence (differences/site), r = rate
            const K = parseFloat(divergence);
            const r = parseFloat(clockRate);

            if (r === 0) return;
            const time = K / (2 * r);
            setResult({ mode: 'speciation', time, K });
        }
    };

    useEffect(() => {
        if (mode === 'drift' && simData && canvasRef.current) {
            const ctx = canvasRef.current.getContext('2d');
            const w = canvasRef.current.width;
            const h = canvasRef.current.height;
            ctx.clearRect(0, 0, w, h);

            const padding = 30;
            const graphW = w - padding * 2;
            const graphH = h - padding * 2;

            // Scale
            const maxGen = simData[0].length - 1;
            const scaleX = (g) => padding + (g / maxGen) * graphW;
            const scaleY = (p) => (h - padding) - p * graphH; // p usually 0-1

            // Axes
            ctx.strokeStyle = '#ccc';
            ctx.beginPath();
            ctx.moveTo(padding, 10); ctx.lineTo(padding, h - padding); ctx.lineTo(w - 10, h - padding);
            ctx.stroke();

            // Labels
            ctx.fillStyle = '#666';
            ctx.fillText('1.0', 5, 15);
            ctx.fillText('0.0', 5, h - padding);
            ctx.fillText('Generations', w / 2, h - 5);

            // Plot Runs
            const colors = ['#e91e63', '#2196f3', '#4caf50', '#ff9800', '#9c27b0', '#795548', '#607d8b'];

            simData.forEach((run, idx) => {
                ctx.beginPath();
                ctx.strokeStyle = colors[idx % colors.length];
                ctx.lineWidth = 1.5;
                run.forEach((p, g) => {
                    const x = scaleX(g);
                    const y = scaleY(p);
                    if (g === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                });
                ctx.stroke();
            });
        }
    }, [mode, simData]);

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2> Evolution Calculator</h2>
                <div className="mode-toggle">
                    <button className={mode === 'selection' ? 'active' : ''} onClick={() => { setMode('selection'); setResult(null); }}>Selection</button>
                    <button className={mode === 'drift' ? 'active' : ''} onClick={() => { setMode('drift'); setResult(null); }}>Genetic Drift</button>
                    <button className={mode === 'inbreeding' ? 'active' : ''} onClick={() => { setMode('inbreeding'); setResult(null); }}>Inbreeding</button>
                    <button className={mode === 'mutation' ? 'active' : ''} onClick={() => { setMode('mutation'); setResult(null); }}>Mutation</button>
                    <button className={mode === 'speciation' ? 'active' : ''} onClick={() => { setMode('speciation'); setResult(null); }}>Speciation</button>
                </div>
            </div>

            <div className="calculator-body">
                {mode === 'selection' && (
                    <>
                        <p style={{ fontSize: '0.85em', color: '#666' }}>Enter absolute fitness (W) for each genotype</p>
                        <div className="edu-row">
                            <div className="input-group"><label>W (AA)</label><input type="number" value={wAA} onChange={(e) => setWAA(e.target.value)} step="0.1" /></div>
                            <div className="input-group"><label>W (Aa)</label><input type="number" value={wAa} onChange={(e) => setWAa(e.target.value)} step="0.1" /></div>
                            <div className="input-group"><label>W (aa)</label><input type="number" value={waa} onChange={(e) => setWaa(e.target.value)} step="0.1" /></div>
                        </div>
                    </>
                )}

                {mode === 'drift' && (
                    <>
                        <div className="edu-row">
                            <div className="input-group"><label>Pop Size (N)</label><input type="number" value={popSize} onChange={(e) => setPopSize(e.target.value)} /></div>
                            <div className="input-group"><label>Init Freq (p)</label><input type="number" value={initFreq} onChange={(e) => setInitFreq(e.target.value)} step="0.1" min="0" max="1" /></div>
                        </div>
                        <div className="edu-row">
                            <div className="input-group"><label>Generations</label><input type="number" value={generations} onChange={(e) => setGenerations(e.target.value)} /></div>
                        </div>
                        <div className="plot-container" style={{ marginTop: '15px' }}>
                            <canvas ref={canvasRef} width={400} height={200} style={{ border: '1px solid #ccc', background: '#fff' }} />
                        </div>
                        <p style={{ fontSize: '0.8em', color: '#888' }}>Simulates 5 independent populations</p>
                    </>
                )}

                {mode === 'inbreeding' && (
                    <>
                        <div className="edu-row">
                            <div className="input-group"><label>Obs. Het (Ho)</label><input type="number" value={hObs} onChange={(e) => setHObs(e.target.value)} step="0.01" /></div>
                            <div className="input-group"><label>Exp. Het (He)</label><input type="number" value={hExp} onChange={(e) => setHExp(e.target.value)} step="0.01" /></div>
                        </div>
                        <p style={{ fontSize: '0.85em', color: '#666' }}>He = 2pq (expected under Hardy-Weinberg)</p>
                    </>
                )}

                {mode === 'mutation' && (
                    <>
                        <p style={{ fontSize: '0.85em', color: '#666' }}>Equilibrium Frequncy (Mutation-Selection Balance)</p>
                        <div className="edu-row">
                            <div className="input-group"><label>Mut. Rate (μ)</label><input type="number" value={mutRate} onChange={(e) => setMutRate(e.target.value)} step="1e-6" /></div>
                            <div className="input-group"><label>Selection (s)</label><input type="number" value={mutSel} onChange={(e) => setMutSel(e.target.value)} step="0.01" /></div>
                        </div>
                        <div className="input-group full-width">
                            <label>Deleterious Allele is</label>
                            <select value={mutDom} onChange={(e) => setMutDom(e.target.value)}>
                                <option value="recessive">Recessive (q = √μ/s)</option>
                                <option value="dominant">Dominant (q = μ/s)</option>
                            </select>
                        </div>
                    </>
                )}

                {mode === 'speciation' && (
                    <>
                        <p style={{ fontSize: '0.85em', color: '#666' }}>Molecular Clock Estimator</p>
                        <div className="edu-row">
                            <div className="input-group"><label>Divergence (K)</label><input type="number" value={divergence} onChange={(e) => setDivergence(e.target.value)} step="0.01" /></div>
                            <div className="input-group"><label>Rate (r/site/yr)</label><input type="number" value={clockRate} onChange={(e) => setClockRate(e.target.value)} step="1e-9" /></div>
                        </div>
                    </>
                )}

                <button onClick={calculate} className="edu-action">Calculate</button>

                {result && (
                    <div className="calculator-results">
                        {mode === 'selection' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Sel. Coeff (s_aa)</div>
                                    <div className="result-value primary-value">{result.saa.toFixed(2)}</div>
                                </div>
                                <div style={{ gridColumn: '1 / -1', marginTop: '10px' }}>
                                    <p><strong>Relative Fitness (w):</strong> AA:{result.rWAA.toFixed(2)}, Aa:{result.rWAa.toFixed(2)}, aa:{result.rWaa.toFixed(2)}</p>
                                    <p><strong>Selection (s):</strong> AA:{result.sAA.toFixed(2)}, Aa:{result.sAa.toFixed(2)}, aa:{result.saa.toFixed(2)}</p>
                                </div>
                            </div>
                        )}
                        {mode === 'inbreeding' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Inbreeding Coeff (F)</div>
                                    <div className="result-value primary-value">{result.F.toFixed(3)}</div>
                                    <div className="result-meta">{result.F > 0 ? 'Deficit of Heterozygotes' : 'Excess of Heterozygotes'}</div>
                                </div>
                            </div>
                        )}
                        {mode === 'mutation' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Equilibrium Freq (q)</div>
                                    <div className="result-value primary-value">{result.qEq.toExponential(4)}</div>
                                    <div className="result-meta">{(result.qEq * 100).toFixed(4)}% in pop</div>
                                </div>
                            </div>
                        )}
                        {mode === 'speciation' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Time to Divergence</div>
                                    <div className="result-value primary-value">{(result.time / 1e6).toFixed(2)} MYA</div>
                                    <div className="result-meta">{Math.round(result.time).toLocaleString()} years</div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default EvolutionCalculator;
