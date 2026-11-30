import { useState } from 'react';
import './EducationCalculator.css';

const GeologyCalculator = () => {
    const [mode, setMode] = useState('terrain'); // terrain, erosion, quake, classif

    // Terrain
    const [rise, setRise] = useState(10); // m
    const [run, setRun] = useState(100); // m

    // Erosion (USLE) A = R*K*LS*C*P
    const [RainfallErosivity, setR] = useState(100);
    const [SoilErodibility, setK] = useState(0.3);
    const [SlopeLength, setLS] = useState(1.2);
    const [CoverManagement, setC] = useState(0.05); // low for forest, high for bare
    const [PracticeFactor, setP] = useState(1.0); // 1 = none

    // Earthquake
    const [mag1, setMag1] = useState(5.0);
    const [mag2, setMag2] = useState(7.0);

    // Classification
    const [volcanoType, setVolcanoType] = useState('Shield');
    const [faultType, setFaultType] = useState('Select Stress'); // Compression, Tension, Shear
    const [plateBound, setPlateBound] = useState('Convergent');

    const [result, setResult] = useState(null);

    const calculate = () => {
        if (mode === 'terrain') {
            const r = parseFloat(rise);
            const d = parseFloat(run);
            if (d === 0) return;
            const grad = (r / d) * 100; // %
            const angle = Math.atan(r / d) * (180 / Math.PI); // degrees
            setResult({ mode: 'terrain', grad, angle });

        } else if (mode === 'erosion') {
            const A = parseFloat(RainfallErosivity) * parseFloat(SoilErodibility) * parseFloat(SlopeLength) * parseFloat(CoverManagement) * parseFloat(PracticeFactor);
            setResult({ mode: 'erosion', loss: A });

        } else if (mode === 'quake') {
            // Energy E = 10^(1.5M + 4.8) Joules
            const E1 = Math.pow(10, 1.5 * parseFloat(mag1) + 4.8);
            const E2 = Math.pow(10, 1.5 * parseFloat(mag2) + 4.8);
            const ratio = E2 / E1;
            setResult({ mode: 'quake', E1, E2, ratio });

        } else if (mode === 'classif') {
            // Just updated state is enough for visual change, but let's set result to trigger display
            setResult({ mode: 'classif', v: volcanoType, f: faultType, p: plateBound });
        }
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2> Geomorphology</h2>
                <div className="mode-toggle">
                    <button className={mode === 'terrain' ? 'active' : ''} onClick={() => { setMode('terrain'); setResult(null); }}>Slope</button>
                    <button className={mode === 'erosion' ? 'active' : ''} onClick={() => { setMode('erosion'); setResult(null); }}>Erosion</button>
                    <button className={mode === 'quake' ? 'active' : ''} onClick={() => { setMode('quake'); setResult(null); }}>Quake</button>
                    <button className={mode === 'classif' ? 'active' : ''} onClick={() => { setMode('classif'); setResult(null); }}>Types</button>
                </div>
            </div>

            <div className="calculator-body">
                {mode === 'terrain' && (
                    <div className="edu-row">
                        <div className="input-group"><label>Rise (Height, m)</label><input type="number" value={rise} onChange={(e) => setRise(e.target.value)} /></div>
                        <div className="input-group"><label>Run (Dist, m)</label><input type="number" value={run} onChange={(e) => setRun(e.target.value)} /></div>
                    </div>
                )}

                {mode === 'erosion' && (
                    <>
                        <p style={{ fontSize: '0.85em', color: '#666' }}>Universal Soil Loss Equation (USLE)</p>
                        <div className="edu-row">
                            <div className="input-group"><label>Rainfall (R)</label><input type="number" value={RainfallErosivity} onChange={(e) => setR(e.target.value)} /></div>
                            <div className="input-group"><label>Soil (K)</label><input type="number" value={SoilErodibility} onChange={(e) => setK(e.target.value)} step="0.1" /></div>
                            <div className="input-group"><label>Slope (LS)</label><input type="number" value={SlopeLength} onChange={(e) => setLS(e.target.value)} step="0.1" /></div>
                        </div>
                        <div className="edu-row">
                            <div className="input-group"><label>Cover (C)</label><input type="number" value={CoverManagement} onChange={(e) => setC(e.target.value)} step="0.01" /></div>
                            <div className="input-group"><label>Practice (P)</label><input type="number" value={PracticeFactor} onChange={(e) => setP(e.target.value)} step="0.1" /></div>
                        </div>
                    </>
                )}

                {mode === 'quake' && (
                    <div className="edu-row">
                        <div className="input-group"><label>Magnitude 1</label><input type="number" value={mag1} onChange={(e) => setMag1(e.target.value)} step="0.1" /></div>
                        <div className="input-group"><label>Magnitude 2</label><input type="number" value={mag2} onChange={(e) => setMag2(e.target.value)} step="0.1" /></div>
                    </div>
                )}

                {mode === 'classif' && (
                    <>
                        <div className="input-group full-width">
                            <label>Tectonic Stress</label>
                            <select value={faultType} onChange={(e) => setFaultType(e.target.value)}>
                                <option value="Select Stress">Select Stress Type...</option>
                                <option value="Compression">Compression (Push)</option>
                                <option value="Tension">Tension (Pull Apart)</option>
                                <option value="Shear">Shear (Slide)</option>
                            </select>
                        </div>
                        <div className="input-group full-width">
                            <label>Volcano Shape</label>
                            <select value={volcanoType} onChange={(e) => setVolcanoType(e.target.value)}>
                                <option value="Shield">Broad, Gentle Slope (Shield)</option>
                                <option value="Composite">Steep, Cone (Composite/Stratovolcano)</option>
                                <option value="Cinder">Small, steep pile (Cinder Cone)</option>
                            </select>
                        </div>
                    </>
                )}

                <button onClick={calculate} className="edu-action">Calculate / Identify</button>

                {result && (
                    <div className="calculator-results">
                        {mode === 'terrain' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Gradient</div>
                                    <div className="result-value primary-value">{result.grad.toFixed(1)}%</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Angle</div>
                                    <div className="result-value">{result.angle.toFixed(1)}°</div>
                                </div>
                            </div>
                        )}
                        {mode === 'erosion' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Est. Soil Loss (A)</div>
                                    <div className="result-value primary-value">{result.loss.toFixed(2)}</div>
                                    <div className="result-meta">tons/acre/year (approx)</div>
                                </div>
                            </div>
                        )}
                        {mode === 'quake' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Energy Difference</div>
                                    <div className="result-value primary-value">{result.ratio < 1 ? `1 / ${(1 / result.ratio).toFixed(1)}` : result.ratio.toLocaleString()} x</div>
                                    <div className="result-meta">Mag {mag2} is stronger than {mag1}</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Energy M{mag2}</div>
                                    <div className="result-value">{result.E2.toExponential(2)} J</div>
                                </div>
                            </div>
                        )}
                        {mode === 'classif' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Structure ID</div>
                                    <div className="result-value primary-value" style={{ fontSize: '1em', textAlign: 'left' }}>
                                        <div><strong>Fault:</strong> {result.f === 'Compression' ? 'Reverse/Thrust' : result.f === 'Tension' ? 'Normal Fault' : result.f === 'Shear' ? 'Strike-Slip' : '-'}</div>
                                        <div style={{ marginTop: '5px' }}><strong>Boundary:</strong> {result.f === 'Compression' ? 'Convergent' : result.f === 'Tension' ? 'Divergent' : result.f === 'Shear' ? 'Transform' : '-'}</div>
                                    </div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Volcano Type</div>
                                    <div className="result-value" style={{ fontSize: '1em' }}>{result.v}</div>
                                    <div className="result-meta">{result.v === 'Shield' ? 'Runny Lava (Basaltic)' : result.v === 'Composite' ? 'Sticky Lava (Andesitic/Rhyolitic)' : 'Tephra/Ash Pile'}</div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default GeologyCalculator;
