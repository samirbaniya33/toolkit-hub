import { useState } from 'react';
import './EducationCalculator.css';

const OceanographyCalculator = () => {
    const [mode, setMode] = useState('wave'); // wave, tsunami, density, tides

    // Wave
    const [waveLen, setWaveLen] = useState(100); // L (m)
    const [waterDepth, setWaterDepth] = useState(10); // d (m)

    // Tsunami
    const [pathDist, setPathDist] = useState(5000); // km
    const [avgDepth, setAvgDepth] = useState(4000); // m

    // Density (EOS approx)
    const [temp, setTemp] = useState(15); // C
    const [salinity, setSalinity] = useState(35); // PSU (ppt)

    // Tides
    const [highTide, setHighTide] = useState(2.5); // m
    const [lowTide, setLowTide] = useState(0.5); // m

    const [result, setResult] = useState(null);

    const calculate = () => {
        if (mode === 'wave') {
            const g = 9.81;
            const L = parseFloat(waveLen);
            const d = parseFloat(waterDepth);

            // Criteria:
            // Deep water: d > L/2 -> v = sqrt(gL/2pi)
            // Shallow water: d < L/20 -> v = sqrt(gd)
            // Intermediate: v = sqrt( (gL/2pi) * tanh(2pi*d/L) )

            let type = 'Intermediate';
            let v = 0;

            if (d > L / 2) {
                type = 'Deep Water Wave';
                v = Math.sqrt((g * L) / (2 * Math.PI));
            } else if (d < L / 20) {
                type = 'Shallow Water Wave';
                v = Math.sqrt(g * d);
            } else {
                type = 'Intermediate Wave';
                v = Math.sqrt(((g * L) / (2 * Math.PI)) * Math.tanh((2 * Math.PI * d) / L));
            }

            setResult({ mode: 'wave', v, type });

        } else if (mode === 'tsunami') {
            const g = 9.81;
            const d = parseFloat(avgDepth);
            const dist = parseFloat(pathDist) * 1000; // m

            // Tsunamis are shallow water waves (L is huge)
            // v = sqrt(gd)
            const v = Math.sqrt(g * d); // m/s
            const timeSec = dist / v;
            const timeHrs = timeSec / 3600;

            setResult({ mode: 'tsunami', v, timeHrs });

        } else if (mode === 'density') {
            // Simplified EOS (UNESCO 1981 approx or linear)
            // Rho ~ 1000 + 0.8*S - ... 
            // Better approx:
            // sigma_t = (rho - 1000)
            // sigma_t = Sigma_t(0) + (Sigma_t(S) - Sigma_t(0)) ...
            // Let's use a standard simplified formula for surface water
            // rho = 1025 kg/m3 approx
            // rho = 1000 + 0.805*S - 0.065*(T-4) ==> VERY ROUGH

            // Let's use UNESCO 1983 polynomial subset (simplified)
            // A = 0.824493 - 0.0040899*T + 0.000076438*T*T - ...
            // Too complex for 5 mins.
            // Use McCutcheon (1999) approx:
            // rho = 1000 * (1 - (T+288.9414)/(508929.2*(T+68.12963))*(T-3.9863)^2 ) + AS + BS^1.5 + CS^2
            // Still complex.

            // Simple Linear:
            // rho = 1000 * (1 - alpha*(T-4) + beta*S)
            // alpha ~ 2e-4, beta ~ 8e-4
            // rho = 1000 - 0.2*(T-4) + 0.8*S ?
            // At T=15, S=35: 1000 - 2.2 + 28 = 1025.8. Close to 1026.
            // At T=0, S=35: 1000 + 0.8 + 28 = 1028.8. Correct.
            // At T=30, S=35: 1000 - 5.2 + 28 = 1022.8. Correct (warm water less dense).

            const T = parseFloat(temp);
            const S = parseFloat(salinity);

            // Linear approx around standard ocean state
            // sigma_t approx = -0.15*(T-15) + 0.78*(S-35) + 26
            const sigma = -0.15 * (T - 15) + 0.78 * (S - 35) + 26;
            const rho = 1000 + sigma;

            setResult({ mode: 'density', rho, sigma });

        } else if (mode === 'tides') {
            const range = Math.abs(parseFloat(highTide) - parseFloat(lowTide));
            let type = 'Microtidal (<2m)';
            if (range > 4) type = 'Macrotidal (>4m)';
            else if (range > 2) type = 'Mesotidal (2-4m)';

            setResult({ mode: 'tides', range, type });
        }
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2> Oceanography</h2>
                <div className="mode-toggle">
                    <button className={mode === 'wave' ? 'active' : ''} onClick={() => { setMode('wave'); setResult(null); }}>Wave Speed</button>
                    <button className={mode === 'tsunami' ? 'active' : ''} onClick={() => { setMode('tsunami'); setResult(null); }}>Tsunami</button>
                    <button className={mode === 'density' ? 'active' : ''} onClick={() => { setMode('density'); setResult(null); }}>Density</button>
                    <button className={mode === 'tides' ? 'active' : ''} onClick={() => { setMode('tides'); setResult(null); }}>Tides</button>
                </div>
            </div>

            <div className="calculator-body">
                {mode === 'wave' && (
                    <div className="edu-row">
                        <div className="input-group"><label>Wavelength L (m)</label><input type="number" value={waveLen} onChange={(e) => setWaveLen(e.target.value)} /></div>
                        <div className="input-group"><label>Water Depth d (m)</label><input type="number" value={waterDepth} onChange={(e) => setWaterDepth(e.target.value)} /></div>
                    </div>
                )}

                {mode === 'tsunami' && (
                    <div className="edu-row">
                        <div className="input-group"><label>Distance (km)</label><input type="number" value={pathDist} onChange={(e) => setPathDist(e.target.value)} /></div>
                        <div className="input-group"><label>Avg Depth (m)</label><input type="number" value={avgDepth} onChange={(e) => setAvgDepth(e.target.value)} /></div>
                    </div>
                )}

                {mode === 'density' && (
                    <div className="edu-row">
                        <div className="input-group"><label>Temp (°C)</label><input type="number" value={temp} onChange={(e) => setTemp(e.target.value)} /></div>
                        <div className="input-group"><label>Salinity (ppt)</label><input type="number" value={salinity} onChange={(e) => setSalinity(e.target.value)} /></div>
                    </div>
                )}

                {mode === 'tides' && (
                    <div className="edu-row">
                        <div className="input-group"><label>High Tide (m)</label><input type="number" value={highTide} onChange={(e) => setHighTide(e.target.value)} /></div>
                        <div className="input-group"><label>Low Tide (m)</label><input type="number" value={lowTide} onChange={(e) => setLowTide(e.target.value)} /></div>
                    </div>
                )}

                <button onClick={calculate} className="edu-action">Calculate</button>

                {result && (
                    <div className="calculator-results">
                        {mode === 'wave' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Wave Speed (Celerity)</div>
                                    <div className="result-value primary-value">{result.v.toFixed(2)} m/s</div>
                                    <div className="result-meta">{(result.v * 3.6).toFixed(1)} km/h</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Wave Regime</div>
                                    <div className="result-value">{result.type}</div>
                                </div>
                            </div>
                        )}
                        {mode === 'tsunami' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Travel Time</div>
                                    <div className="result-value primary-value">{result.timeHrs.toFixed(2)} hrs</div>
                                    <div className="result-meta">{Math.floor(result.timeHrs)}h {Math.round((result.timeHrs % 1) * 60)}m</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Avg Speed</div>
                                    <div className="result-value">{result.v.toFixed(0)} m/s</div>
                                    <div className="result-meta">{(result.v * 3.6).toFixed(0)} km/h</div>
                                </div>
                            </div>
                        )}
                        {mode === 'density' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Seawater Density</div>
                                    <div className="result-value primary-value">{result.rho.toFixed(1)} kg/m³</div>
                                    <div className="result-meta">Sigma-t: {result.sigma.toFixed(1)}</div>
                                </div>
                            </div>
                        )}
                        {mode === 'tides' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Tidal Range</div>
                                    <div className="result-value primary-value">{result.range.toFixed(2)} m</div>
                                    <div className="result-meta">{result.type}</div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default OceanographyCalculator;
