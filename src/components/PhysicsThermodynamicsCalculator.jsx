import { useState } from 'react';
import './EducationCalculator.css';

const PhysicsThermodynamicsCalculator = () => {
    const [mode, setMode] = useState('heat'); // heat, expansion, gas, engine

    // Heat Transfer & Specific Heat: q = mcΔT, q = mL
    const [mass, setMass] = useState(1); // kg
    const [specificHeat, setSpecificHeat] = useState(4186); // J/(kg·K) - water
    const [tempInitial, setTempInitial] = useState(20); // °C
    const [tempFinal, setTempFinal] = useState(100); // °C
    const [latentHeat, setLatentHeat] = useState(2260000); // J/kg - water vaporization
    const [heatSolve, setHeatSolve] = useState('q'); // q, c, m, ΔT

    // Thermal Expansion
    const [length, setLength] = useState(1); // m
    const [volume, setVolume] = useState(0.001); // m³
    const [alphaLinear, setAlphaLinear] = useState(12e-6); // 1/K - steel
    const [betaVolume, setBetaVolume] = useState(36e-6); // 1/K - steel
    const [tempChange, setTempChange] = useState(100); // K

    // Gas Kinetics
    const [molarMass, setMolarMass] = useState(0.028); // kg/mol - N₂
    const [temperature, setTemperature] = useState(300); // K
    const [pressure, setPressure] = useState(101325); // Pa
    const [volumeGas, setVolumeGas] = useState(0.0224); // m³
    const [moles, setMoles] = useState(1);

    // Heat Engine
    const [tempHot, setTempHot] = useState(500); // K
    const [tempCold, setTempCold] = useState(300); // K
    const [heatIn, setHeatIn] = useState(1000); // J
    const [heatOut, setHeatOut] = useState(600); // J
    const [work, setWork] = useState(400); // J

    const [result, setResult] = useState(null);

    const R = 8.314; // J/(mol·K)
    const k = 1.38e-23; // Boltzmann constant J/K

    // Common specific heats (J/kg·K)
    const specificHeats = {
        water: { name: 'Water', c: 4186 },
        ice: { name: 'Ice', c: 2090 },
        steam: { name: 'Steam', c: 2010 },
        aluminum: { name: 'Aluminum', c: 897 },
        iron: { name: 'Iron', c: 449 },
        copper: { name: 'Copper', c: 385 },
        lead: { name: 'Lead', c: 128 },
        glass: { name: 'Glass', c: 840 },
        air: { name: 'Air', c: 1005 },
    };

    // Thermal expansion coefficients (1/K)
    const expansionCoeffs = {
        aluminum: { name: 'Aluminum', α: 23e-6 },
        steel: { name: 'Steel', α: 12e-6 },
        copper: { name: 'Copper', α: 17e-6 },
        brass: { name: 'Brass', α: 19e-6 },
        glass: { name: 'Glass', α: 9e-6 },
        concrete: { name: 'Concrete', α: 12e-6 },
        invar: { name: 'Invar', α: 1.2e-6 },
    };

    const calculate = () => {
        if (mode === 'heat') {
            const m = parseFloat(mass);
            const c = parseFloat(specificHeat);
            const Ti = parseFloat(tempInitial);
            const Tf = parseFloat(tempFinal);
            const deltaT = Tf - Ti;
            const L = parseFloat(latentHeat);

            // q = mcΔT
            const heatTransfer = m * c * deltaT;

            // Latent heat: q = mL
            const phaseChangeHeat = m * L;

            // Solve for different variables
            let solvedValue, solvedLabel, solvedUnit;
            if (heatSolve === 'q') {
                solvedValue = heatTransfer;
                solvedLabel = 'Heat (q)';
                solvedUnit = 'J';
            } else if (heatSolve === 'c') {
                solvedValue = heatTransfer / (m * deltaT);
                solvedLabel = 'Specific Heat (c)';
                solvedUnit = 'J/(kg·K)';
            } else if (heatSolve === 'm') {
                solvedValue = heatTransfer / (c * deltaT);
                solvedLabel = 'Mass (m)';
                solvedUnit = 'kg';
            } else if (heatSolve === 'ΔT') {
                solvedValue = heatTransfer / (m * c);
                solvedLabel = 'Temperature Change (ΔT)';
                solvedUnit = 'K';
            }

            setResult({
                mode: 'heat',
                heatTransfer,
                phaseChangeHeat,
                deltaT,
                solvedValue,
                solvedLabel,
                solvedUnit,
                totalHeat: heatTransfer + phaseChangeHeat
            });
        } else if (mode === 'expansion') {
            const L0 = parseFloat(length);
            const V0 = parseFloat(volume);
            const alpha = parseFloat(alphaLinear);
            const beta = parseFloat(betaVolume);
            const dT = parseFloat(tempChange);

            // Linear expansion: ΔL = αL₀ΔT
            const deltaL = alpha * L0 * dT;
            const newLength = L0 + deltaL;

            // Area expansion: ΔA = 2αA₀ΔT (for surfaces)
            const areaExpansion = 2 * alpha;

            // Volume expansion: ΔV = βV₀ΔT (β ≈ 3α for isotropic materials)
            const deltaV = beta * V0 * dT;
            const newVolume = V0 + deltaV;

            // Percentage changes
            const percentL = (deltaL / L0) * 100;
            const percentV = (deltaV / V0) * 100;

            setResult({
                mode: 'expansion',
                deltaL,
                newLength,
                deltaV,
                newVolume,
                percentL,
                percentV,
                beta3Alpha: 3 * alpha
            });
        } else if (mode === 'gas') {
            const M = parseFloat(molarMass);
            const T = parseFloat(temperature);
            const P = parseFloat(pressure);
            const V = parseFloat(volumeGas);
            const n = parseFloat(moles);

            // Ideal Gas Law: PV = nRT
            const nFromPV = (P * V) / (R * T);
            const TFromPV = (P * V) / (n * R);
            const VFromnT = (n * R * T) / P;
            const PFromnT = (n * R * T) / V;

            // RMS Speed: v_rms = √(3RT/M)
            const vRMS = Math.sqrt((3 * R * T) / M);

            // Average speed: v_avg = √(8RT/πM)
            const vAvg = Math.sqrt((8 * R * T) / (Math.PI * M));

            // Most probable speed: v_p = √(2RT/M)
            const vMostProbable = Math.sqrt((2 * R * T) / M);

            // Average kinetic energy per molecule: KE = (3/2)kT
            const avgKE = (3 / 2) * k * T;

            // Total kinetic energy: KE_total = (3/2)nRT
            const totalKE = (3 / 2) * n * R * T;

            // Internal energy (monatomic ideal gas): U = (3/2)nRT
            const internalEnergy = totalKE;

            setResult({
                mode: 'gas',
                nFromPV,
                TFromPV,
                VFromnT,
                PFromnT,
                vRMS,
                vAvg,
                vMostProbable,
                avgKE,
                totalKE,
                internalEnergy
            });
        } else if (mode === 'engine') {
            const Th = parseFloat(tempHot);
            const Tc = parseFloat(tempCold);
            const Qh = parseFloat(heatIn);
            const Qc = parseFloat(heatOut);
            const W = parseFloat(work);

            // Carnot efficiency: η_carnot = 1 - T_c/T_h
            const carnotEfficiency = 1 - (Tc / Th);

            // Actual efficiency: η = W/Q_h = (Q_h - Q_c)/Q_h
            const actualEfficiency = W / Qh;
            const efficiencyFromQ = (Qh - Qc) / Qh;

            // Work output: W = Q_h - Q_c
            const workFromQ = Qh - Qc;

            // Coefficient of Performance (refrigerator): COP = Q_c / W
            const copRefrigerator = Qc / W;

            // COP (heat pump): COP = Q_h / W
            const copHeatPump = Qh / W;

            // Entropy change: ΔS = Q/T
            const entropyIn = Qh / Th;
            const entropyOut = Qc / Tc;
            const entropyChange = entropyOut - entropyIn;

            // Carnot COP limits
            const carnotCOPRefrigerator = Tc / (Th - Tc);
            const carnotCOPHeatPump = Th / (Th - Tc);

            setResult({
                mode: 'engine',
                carnotEfficiency,
                actualEfficiency,
                efficiencyFromQ,
                workFromQ,
                copRefrigerator,
                copHeatPump,
                entropyIn,
                entropyOut,
                entropyChange,
                carnotCOPRefrigerator,
                carnotCOPHeatPump
            });
        }
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2> Thermodynamics Calculator</h2>
                <div className="mode-toggle">
                    <button className={mode === 'heat' ? 'active' : ''} onClick={() => { setMode('heat'); setResult(null); }}>Heat & Specific Heat</button>
                    <button className={mode === 'expansion' ? 'active' : ''} onClick={() => { setMode('expansion'); setResult(null); }}>Thermal Expansion</button>
                    <button className={mode === 'gas' ? 'active' : ''} onClick={() => { setMode('gas'); setResult(null); }}>Gas Kinetics</button>
                    <button className={mode === 'engine' ? 'active' : ''} onClick={() => { setMode('engine'); setResult(null); }}>Heat Engines</button>
                </div>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    {mode === 'heat' && (
                        <>
                            <p style={{ fontSize: '0.85em', color: '#666' }}>q = mcΔT, q = mL</p>
                            <div className="edu-row">
                                <div className="input-group"><label>Mass m (kg)</label><input type="number" value={mass} onChange={(e) => setMass(e.target.value)} /></div>
                                <div className="input-group"><label>Specific Heat c (J/kg·K)</label><input type="number" value={specificHeat} onChange={(e) => setSpecificHeat(e.target.value)} /></div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group"><label>Initial Temp (°C)</label><input type="number" value={tempInitial} onChange={(e) => setTempInitial(e.target.value)} /></div>
                                <div className="input-group"><label>Final Temp (°C)</label><input type="number" value={tempFinal} onChange={(e) => setTempFinal(e.target.value)} /></div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group"><label>Latent Heat L (J/kg)</label><input type="number" value={latentHeat} onChange={(e) => setLatentHeat(e.target.value)} /></div>
                                <div className="input-group">
                                    <label>Solve for</label>
                                    <select value={heatSolve} onChange={(e) => setHeatSolve(e.target.value)}>
                                        <option value="q">Heat (q)</option>
                                        <option value="c">Specific Heat (c)</option>
                                        <option value="m">Mass (m)</option>
                                        <option value="ΔT">Temp Change (ΔT)</option>
                                    </select>
                                </div>
                            </div>
                        </>
                    )}

                    {mode === 'expansion' && (
                        <>
                            <p style={{ fontSize: '0.85em', color: '#666' }}>ΔL = αL₀ΔT, ΔV = βV₀ΔT</p>
                            <div className="edu-row">
                                <div className="input-group"><label>Initial Length L₀ (m)</label><input type="number" value={length} onChange={(e) => setLength(e.target.value)} step="0.1" /></div>
                                <div className="input-group"><label>Initial Volume V₀ (m³)</label><input type="number" value={volume} onChange={(e) => setVolume(e.target.value)} step="0.0001" /></div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group"><label>α (linear, ×10⁻⁶ /K)</label><input type="number" value={alphaLinear * 1e6} onChange={(e) => setAlphaLinear(e.target.value * 1e-6)} /></div>
                                <div className="input-group"><label>β (volume, ×10⁻⁶ /K)</label><input type="number" value={betaVolume * 1e6} onChange={(e) => setBetaVolume(e.target.value * 1e-6)} /></div>
                                <div className="input-group"><label>ΔT (K)</label><input type="number" value={tempChange} onChange={(e) => setTempChange(e.target.value)} /></div>
                            </div>
                        </>
                    )}

                    {mode === 'gas' && (
                        <>
                            <p style={{ fontSize: '0.85em', color: '#666' }}>PV = nRT, v<sub>rms</sub> = √(3RT/M)</p>
                            <div className="edu-row">
                                <div className="input-group"><label>Pressure P (Pa)</label><input type="number" value={pressure} onChange={(e) => setPressure(e.target.value)} /></div>
                                <div className="input-group"><label>Volume V (m³)</label><input type="number" value={volumeGas} onChange={(e) => setVolumeGas(e.target.value)} step="0.001" /></div>
                                <div className="input-group"><label>Moles n</label><input type="number" value={moles} onChange={(e) => setMoles(e.target.value)} /></div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group"><label>Temperature T (K)</label><input type="number" value={temperature} onChange={(e) => setTemperature(e.target.value)} /></div>
                                <div className="input-group"><label>Molar Mass M (kg/mol)</label><input type="number" value={molarMass} onChange={(e) => setMolarMass(e.target.value)} step="0.001" /></div>
                            </div>
                        </>
                    )}

                    {mode === 'engine' && (
                        <>
                            <p style={{ fontSize: '0.85em', color: '#666' }}>η = 1 - T<sub>c</sub>/T<sub>h</sub>, ΔS = Q/T</p>
                            <div className="edu-row">
                                <div className="input-group"><label>Hot Reservoir T<sub>h</sub> (K)</label><input type="number" value={tempHot} onChange={(e) => setTempHot(e.target.value)} /></div>
                                <div className="input-group"><label>Cold Reservoir T<sub>c</sub> (K)</label><input type="number" value={tempCold} onChange={(e) => setTempCold(e.target.value)} /></div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group"><label>Heat In Q<sub>h</sub> (J)</label><input type="number" value={heatIn} onChange={(e) => setHeatIn(e.target.value)} /></div>
                                <div className="input-group"><label>Heat Out Q<sub>c</sub> (J)</label><input type="number" value={heatOut} onChange={(e) => setHeatOut(e.target.value)} /></div>
                                <div className="input-group"><label>Work W (J)</label><input type="number" value={work} onChange={(e) => setWork(e.target.value)} /></div>
                            </div>
                        </>
                    )}

                    <button onClick={calculate} className="edu-action">Calculate</button>
                </div>

                {result && (
                    <div className="calculator-results">
                        <div className="edu-grid">
                            {result.mode === 'heat' && (
                                <>
                                    <div className="result-card primary">
                                        <div className="result-label">{result.solvedLabel}</div>
                                        <div className="result-value primary-value">{result.solvedValue?.toFixed(2)} {result.solvedUnit}</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Heat Transfer (mcΔT)</div>
                                        <div className="result-value">{result.heatTransfer.toFixed(2)} J</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Latent Heat (mL)</div>
                                        <div className="result-value">{result.phaseChangeHeat.toFixed(2)} J</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Temperature Change</div>
                                        <div className="result-value">{result.deltaT.toFixed(2)} °C</div>
                                    </div>
                                </>
                            )}
                            {result.mode === 'expansion' && (
                                <>
                                    <div className="result-card primary">
                                        <div className="result-label">Linear Expansion (ΔL)</div>
                                        <div className="result-value primary-value">{(result.deltaL * 1000).toFixed(4)} mm</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">New Length</div>
                                        <div className="result-value">{result.newLength.toFixed(6)} m</div>
                                    </div>
                                    <div className="result-card primary">
                                        <div className="result-label">Volume Expansion (ΔV)</div>
                                        <div className="result-value primary-value">{(result.deltaV * 1e6).toFixed(4)} cm³</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">New Volume</div>
                                        <div className="result-value">{result.newVolume.toExponential(4)} m³</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">% Length Change</div>
                                        <div className="result-value">{result.percentL.toFixed(4)}%</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">β ≈ 3α</div>
                                        <div className="result-value">{(result.beta3Alpha * 1e6).toFixed(2)} ×10⁻⁶/K</div>
                                    </div>
                                </>
                            )}
                            {result.mode === 'gas' && (
                                <>
                                    <div className="result-card primary">
                                        <div className="result-label">RMS Speed (v<sub>rms</sub>)</div>
                                        <div className="result-value primary-value">{result.vRMS.toFixed(2)} m/s</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Average Speed (v<sub>avg</sub>)</div>
                                        <div className="result-value">{result.vAvg.toFixed(2)} m/s</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Most Probable (v<sub>p</sub>)</div>
                                        <div className="result-value">{result.vMostProbable.toFixed(2)} m/s</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Avg KE per molecule</div>
                                        <div className="result-value">{result.avgKE.toExponential(3)} J</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Total KE (U = 3/2 nRT)</div>
                                        <div className="result-value">{result.totalKE.toFixed(2)} J</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">n from PV = nRT</div>
                                        <div className="result-value">{result.nFromPV.toFixed(4)} mol</div>
                                    </div>
                                </>
                            )}
                            {result.mode === 'engine' && (
                                <>
                                    <div className="result-card primary">
                                        <div className="result-label">Carnot Efficiency</div>
                                        <div className="result-value primary-value">{(result.carnotEfficiency * 100).toFixed(2)}%</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Actual Efficiency (W/Q<sub>h</sub>)</div>
                                        <div className="result-value">{(result.actualEfficiency * 100).toFixed(2)}%</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Work Output (Q<sub>h</sub>-Q<sub>c</sub>)</div>
                                        <div className="result-value">{result.workFromQ.toFixed(2)} J</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Entropy In (Q<sub>h</sub>/T<sub>h</sub>)</div>
                                        <div className="result-value">{result.entropyIn.toFixed(4)} J/K</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Entropy Out (Q<sub>c</sub>/T<sub>c</sub>)</div>
                                        <div className="result-value">{result.entropyOut.toFixed(4)} J/K</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">ΔS (entropy change)</div>
                                        <div className="result-value">{result.entropyChange.toFixed(4)} J/K</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">COP (Refrigerator)</div>
                                        <div className="result-value">{result.copRefrigerator.toFixed(2)}</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">COP (Heat Pump)</div>
                                        <div className="result-value">{result.copHeatPump.toFixed(2)}</div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                )}

                <div style={{ marginTop: '20px', padding: '15px', background: '#f5f5f5', borderRadius: '8px', fontSize: '0.85em' }}>
                    <h4 style={{ margin: '0 0 10px 0' }}>Common Values</h4>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                        <div>
                            <strong>Specific Heat (J/kg·K):</strong>
                            <ul style={{ margin: '5px 0', paddingLeft: '15px', fontSize: '0.9em' }}>
                                {Object.values(specificHeats).slice(0, 5).map((s, i) => (
                                    <li key={i}>{s.name}: {s.c}</li>
                                ))}
                            </ul>
                        </div>
                        <div>
                            <strong>α Linear (×10⁻⁶/K):</strong>
                            <ul style={{ margin: '5px 0', paddingLeft: '15px', fontSize: '0.9em' }}>
                                {Object.values(expansionCoeffs).slice(0, 5).map((e, i) => (
                                    <li key={i}>{e.name}: {e.α * 1e6}</li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PhysicsThermodynamicsCalculator;
