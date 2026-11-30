import { useState } from 'react';
import './EducationCalculator.css';

const CellBiologyCalculator = () => {
    const [mode, setMode] = useState('growth'); // growth, cycle, surface, osmosis, diffusion

    // Growth & Doubling Time
    const [growthN0, setGrowthN0] = useState(100);
    const [growthNt, setGrowthNt] = useState(1600);
    const [growthTime, setGrowthTime] = useState(4); // hours

    // Cell Cycle
    const [cycleTotalTime, setCycleTotalTime] = useState(24); // hours
    const [cycleCellsCounted, setCycleCellsCounted] = useState(100);
    const [cycleInterphase, setCycleInterphase] = useState(90);
    const [cycleMitosis, setCycleMitosis] = useState(10);

    // Surface Area to Volume
    const [shape, setShape] = useState('sphere');
    const [dimension, setDimension] = useState(2);
    const [height, setHeight] = useState(10);

    // Osmosis
    const [osmosisI, setOsmosisI] = useState(1);
    const [osmosisM, setOsmosisM] = useState(0.5);
    const [osmosisT, setOsmosisT] = useState(37);

    // Diffusion
    const [diffDist, setDiffDist] = useState(50);
    const [diffCoef, setDiffCoef] = useState(100);

    const [result, setResult] = useState(null);

    const calculate = () => {
        if (mode === 'growth') {
            const N0 = parseFloat(growthN0);
            const Nt = parseFloat(growthNt);
            const t = parseFloat(growthTime);
            // Nt = N0 * 2^(t/Td) -> Td = t / log2(Nt/N0)
            const generations = Math.log2(Nt / N0);
            const Td = t / generations;
            const rate = Math.log(2) / Td;
            setResult({ mode: 'growth', generations, doublingTime: Td, growthRate: rate });

        } else if (mode === 'cycle') {
            // Mitotic Index = (Cells in Mitosis / Total Cells)
            // Time in Phase = (Cells in Phase / Total Cells) * Total Cycle Time
            const inter = parseFloat(cycleInterphase);
            const mit = parseFloat(cycleMitosis);

            const totalCount = inter + mit;
            const cycleTime = parseFloat(cycleTotalTime);

            const tInter = (inter / totalCount) * cycleTime;
            const tMit = (mit / totalCount) * cycleTime;
            const mi = (mit / totalCount) * 100;

            setResult({ mode: 'cycle', tInter, tMit, mi, totalCount });

        } else if (mode === 'surface') {
            const d = parseFloat(dimension);
            const h = parseFloat(height);
            let sa = 0, vol = 0;
            if (shape === 'sphere') { sa = 4 * Math.PI * d * d; vol = (4 / 3) * Math.PI * Math.pow(d, 3); }
            else if (shape === 'cube') { sa = 6 * d * d; vol = Math.pow(d, 3); }
            else if (shape === 'cylinder') { sa = 2 * Math.PI * d * h + 2 * Math.PI * d * d; vol = Math.PI * d * d * h; }
            setResult({ mode: 'surface', sa, vol, ratio: sa / vol });

        } else if (mode === 'osmosis') {
            const i = parseFloat(osmosisI), M = parseFloat(osmosisM), T = parseFloat(osmosisT) + 273.15;
            setResult({ mode: 'osmosis', pressure: i * M * 0.08206 * T, tempK: T });

        } else if (mode === 'diffusion') {
            const x = parseFloat(diffDist), D = parseFloat(diffCoef);
            setResult({ mode: 'diffusion', timeSeconds: (x * x) / (2 * D) });
        }
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2> Cell Biology Calculator</h2>
                <div className="mode-toggle">
                    <button className={mode === 'growth' ? 'active' : ''} onClick={() => { setMode('growth'); setResult(null); }}>Growth</button>
                    <button className={mode === 'cycle' ? 'active' : ''} onClick={() => { setMode('cycle'); setResult(null); }}>Cell Cycle</button>
                    <button className={mode === 'surface' ? 'active' : ''} onClick={() => { setMode('surface'); setResult(null); }}>SA:V</button>
                    <button className={mode === 'osmosis' ? 'active' : ''} onClick={() => { setMode('osmosis'); setResult(null); }}>Osmosis</button>
                    <button className={mode === 'diffusion' ? 'active' : ''} onClick={() => { setMode('diffusion'); setResult(null); }}>Diffusion</button>
                </div>
            </div>

            <div className="calculator-body">
                {mode === 'growth' && (
                    <>
                        <p style={{ fontSize: '0.85em', color: '#666' }}>N(t) = N₀ • 2^(t/Td)</p>
                        <div className="edu-row">
                            <div className="input-group"><label>Initial N₀</label><input type="number" value={growthN0} onChange={(e) => setGrowthN0(e.target.value)} /></div>
                            <div className="input-group"><label>Final Nt</label><input type="number" value={growthNt} onChange={(e) => setGrowthNt(e.target.value)} /></div>
                        </div>
                        <div className="edu-row">
                            <div className="input-group"><label>Time t (hrs)</label><input type="number" value={growthTime} onChange={(e) => setGrowthTime(e.target.value)} /></div>
                        </div>
                    </>
                )}

                {mode === 'cycle' && (
                    <>
                        <p style={{ fontSize: '0.85em', color: '#666' }}>Calculate phase duration from cell counts</p>
                        <div className="edu-row">
                            <div className="input-group"><label>Generation Time (h)</label><input type="number" value={cycleTotalTime} onChange={(e) => setCycleTotalTime(e.target.value)} /></div>
                        </div>
                        <div className="edu-row">
                            <div className="input-group"><label>Interphase Count</label><input type="number" value={cycleInterphase} onChange={(e) => setCycleInterphase(e.target.value)} /></div>
                            <div className="input-group"><label>Mitosis Count</label><input type="number" value={cycleMitosis} onChange={(e) => setCycleMitosis(e.target.value)} /></div>
                        </div>
                    </>
                )}

                {mode === 'surface' && (
                    <>
                        <div className="edu-row">
                            <div className="input-group">
                                <label>Shape</label>
                                <select value={shape} onChange={(e) => setShape(e.target.value)}>
                                    <option value="sphere">Sphere</option>
                                    <option value="cube">Cube</option>
                                    <option value="cylinder">Cylinder</option>
                                </select>
                            </div>
                            <div className="input-group"><label>{shape === 'cube' ? 'Side' : 'Radius'} (µm)</label><input type="number" value={dimension} onChange={(e) => setDimension(e.target.value)} /></div>
                        </div>
                        {shape === 'cylinder' && (
                            <div className="input-group"><label>Height (µm)</label><input type="number" value={height} onChange={(e) => setHeight(e.target.value)} /></div>
                        )}
                    </>
                )}

                {mode === 'osmosis' && (
                    <div className="edu-row">
                        <div className="input-group"><label>i (Factor)</label><input type="number" value={osmosisI} onChange={(e) => setOsmosisI(e.target.value)} /></div>
                        <div className="input-group"><label>Molarity M</label><input type="number" value={osmosisM} onChange={(e) => setOsmosisM(e.target.value)} /></div>
                        <div className="input-group"><label>Temp (°C)</label><input type="number" value={osmosisT} onChange={(e) => setOsmosisT(e.target.value)} /></div>
                    </div>
                )}

                {mode === 'diffusion' && (
                    <div className="edu-row">
                        <div className="input-group"><label>Dist x (µm)</label><input type="number" value={diffDist} onChange={(e) => setDiffDist(e.target.value)} /></div>
                        <div className="input-group"><label>Coef D (µm²/s)</label><input type="number" value={diffCoef} onChange={(e) => setDiffCoef(e.target.value)} /></div>
                    </div>
                )}

                <button onClick={calculate} className="edu-action">Calculate</button>

                {result && (
                    <div className="calculator-results">
                        {mode === 'growth' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Doubling Time</div>
                                    <div className="result-value primary-value">{result.doublingTime.toFixed(2)} h</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Generations</div>
                                    <div className="result-value">{result.generations.toFixed(2)}</div>
                                </div>
                            </div>
                        )}
                        {mode === 'cycle' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Mitotic Index</div>
                                    <div className="result-value primary-value">{result.mi.toFixed(1)}%</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Interphase Time</div>
                                    <div className="result-value">{result.tInter.toFixed(1)} h</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Mitosis Time</div>
                                    <div className="result-value">{result.tMit.toFixed(1)} h</div>
                                </div>
                            </div>
                        )}
                        {mode === 'surface' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">SA:V Ratio</div>
                                    <div className="result-value primary-value">{result.ratio.toFixed(2)}</div>
                                </div>
                                <div className="result-card"><div className="result-label">Area</div><div className="result-value">{result.sa.toFixed(0)}</div></div>
                                <div className="result-card"><div className="result-label">Vol</div><div className="result-value">{result.vol.toFixed(0)}</div></div>
                            </div>
                        )}
                        {mode === 'osmosis' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Pressure</div>
                                    <div className="result-value primary-value">{result.pressure.toFixed(2)} atm</div>
                                </div>
                            </div>
                        )}
                        {mode === 'diffusion' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Time</div>
                                    <div className="result-value primary-value">{(result.timeSeconds * 1000).toFixed(1)} ms</div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default CellBiologyCalculator;
