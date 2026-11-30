import { useState } from 'react';
import './EducationCalculator.css';

const FluidMechanicsCalculator = () => {
    const [mode, setMode] = useState('pressure'); // pressure, buoyancy, bernoulli, flow

    // Pressure: P = F/A, P = ρgh
    const [force, setForce] = useState(100); // N
    const [area, setArea] = useState(0.01); // m²
    const [density, setDensity] = useState(1000); // kg/m³ (water)
    const [height, setHeight] = useState(10); // m
    const [atmosphericP, setAtmosphericP] = useState(101325); // Pa

    // Buoyancy: F_b = ρVg
    const [volume, setVolume] = useState(0.001); // m³
    const [objectDensity, setObjectDensity] = useState(800); // kg/m³
    const [objectMass, setObjectMass] = useState(1); // kg

    // Bernoulli & Continuity
    const [velocity1, setVelocity1] = useState(2); // m/s
    const [velocity2, setVelocity2] = useState(0); // m/s (to solve)
    const [pressure1, setPressure1] = useState(101325); // Pa
    const [pressure2, setPressure2] = useState(0); // Pa (to solve)
    const [height1, setHeight1] = useState(0); // m
    const [height2, setHeight2] = useState(5); // m
    const [area1, setArea1] = useState(0.01); // m²
    const [area2, setArea2] = useState(0.005); // m²

    // Reynolds & Viscosity
    const [velocity, setVelocity] = useState(1); // m/s
    const [characteristicLength, setCharacteristicLength] = useState(0.05); // m (pipe diameter)
    const [dynamicViscosity, setDynamicViscosity] = useState(0.001); // Pa⋅s (water)
    const [kinematicViscosity, setKinematicViscosity] = useState(1e-6); // m²/s
    const [sphereRadius, setSphereRadius] = useState(0.01); // m

    const [result, setResult] = useState(null);

    const g = 9.8; // m/s²

    // Common fluid properties
    const fluids = {
        water: { name: 'Water (20°C)', ρ: 998, μ: 0.001002, ν: 1.004e-6 },
        air: { name: 'Air (20°C)', ρ: 1.204, μ: 1.825e-5, ν: 1.516e-5 },
        oil: { name: 'Motor Oil', ρ: 870, μ: 0.25, ν: 2.87e-4 },
        honey: { name: 'Honey', ρ: 1420, μ: 5.0, ν: 3.52e-3 },
        mercury: { name: 'Mercury', ρ: 13546, μ: 0.00155, ν: 1.14e-7 },
        glycerin: { name: 'Glycerin', ρ: 1261, μ: 1.5, ν: 1.19e-3 },
    };

    const calculate = () => {
        if (mode === 'pressure') {
            const F = parseFloat(force);
            const A = parseFloat(area);
            const rho = parseFloat(density);
            const h = parseFloat(height);
            const Patm = parseFloat(atmosphericP);

            // Pressure: P = F/A
            const pressureFromForce = F / A;

            // Hydrostatic pressure: P = ρgh
            const hydrostaticPressure = rho * g * h;

            // Absolute pressure: P_abs = P_atm + P_gauge
            const absolutePressure = Patm + hydrostaticPressure;

            // Gauge pressure
            const gaugePressure = hydrostaticPressure;

            // Convert to other units
            const pressureAtm = absolutePressure / 101325;
            const pressureBar = absolutePressure / 100000;
            const pressurePsi = absolutePressure / 6894.76;
            const pressureMmHg = absolutePressure / 133.322;

            // Force on surface at depth
            const forceOnSurface = absolutePressure * A;

            setResult({
                mode: 'pressure',
                pressureFromForce,
                hydrostaticPressure,
                absolutePressure,
                gaugePressure,
                pressureAtm,
                pressureBar,
                pressurePsi,
                pressureMmHg,
                forceOnSurface
            });
        } else if (mode === 'buoyancy') {
            const rhoFluid = parseFloat(density);
            const V = parseFloat(volume);
            const rhoObject = parseFloat(objectDensity);
            const m = parseFloat(objectMass);

            // Buoyant force: F_b = ρ_fluid × V × g
            const buoyantForce = rhoFluid * V * g;

            // Weight of object: W = mg or W = ρ_object × V × g
            const weight = m * g;
            const weightFromDensity = rhoObject * V * g;

            // Net force: F_net = F_b - W
            const netForce = buoyantForce - weight;

            // Will it float?
            const willFloat = rhoObject < rhoFluid;
            const behavior = netForce > 0 ? 'Rises (floats)' : netForce < 0 ? 'Sinks' : 'Neutral buoyancy';

            // Fraction submerged (if floating): V_sub/V = ρ_object/ρ_fluid
            const fractionSubmerged = Math.min(rhoObject / rhoFluid, 1);

            // Apparent weight in fluid
            const apparentWeight = weight - buoyantForce;

            // Mass of displaced fluid
            const displacedMass = rhoFluid * V;

            setResult({
                mode: 'buoyancy',
                buoyantForce,
                weight,
                netForce,
                willFloat,
                behavior,
                fractionSubmerged,
                apparentWeight,
                displacedMass
            });
        } else if (mode === 'bernoulli') {
            const rho = parseFloat(density);
            const v1 = parseFloat(velocity1);
            const P1 = parseFloat(pressure1);
            const h1 = parseFloat(height1);
            const h2 = parseFloat(height2);
            const A1 = parseFloat(area1);
            const A2 = parseFloat(area2);

            // Continuity equation: A₁v₁ = A₂v₂
            const v2 = (A1 * v1) / A2;
            const flowRate = A1 * v1; // Q = Av (m³/s)

            // Bernoulli equation: P₁ + ½ρv₁² + ρgh₁ = P₂ + ½ρv₂² + ρgh₂
            // Solve for P₂: P₂ = P₁ + ½ρ(v₁² - v₂²) + ρg(h₁ - h₂)
            const P2 = P1 + 0.5 * rho * (v1 * v1 - v2 * v2) + rho * g * (h1 - h2);

            // Dynamic pressure: q = ½ρv²
            const dynamicPressure1 = 0.5 * rho * v1 * v1;
            const dynamicPressure2 = 0.5 * rho * v2 * v2;

            // Static pressure head: h = P/(ρg)
            const pressureHead1 = P1 / (rho * g);
            const pressureHead2 = P2 / (rho * g);

            // Velocity head: h_v = v²/(2g)
            const velocityHead1 = v1 * v1 / (2 * g);
            const velocityHead2 = v2 * v2 / (2 * g);

            // Total head (should be constant)
            const totalHead1 = pressureHead1 + velocityHead1 + h1;
            const totalHead2 = pressureHead2 + velocityHead2 + h2;

            // Mass flow rate:  = ρQ
            const massFlowRate = rho * flowRate;

            setResult({
                mode: 'bernoulli',
                v2,
                P2,
                flowRate,
                massFlowRate,
                dynamicPressure1,
                dynamicPressure2,
                pressureHead1,
                pressureHead2,
                velocityHead1,
                velocityHead2,
                totalHead1,
                totalHead2
            });
        } else if (mode === 'flow') {
            const rho = parseFloat(density);
            const v = parseFloat(velocity);
            const L = parseFloat(characteristicLength);
            const mu = parseFloat(dynamicViscosity);
            const nu = parseFloat(kinematicViscosity);
            const r = parseFloat(sphereRadius);

            // Reynolds number: Re = ρvL/μ = vL/ν
            const ReFromDynamic = (rho * v * L) / mu;
            const ReFromKinematic = (v * L) / nu;

            // Flow regime
            let flowRegime;
            if (ReFromDynamic < 2300) flowRegime = 'Laminar';
            else if (ReFromDynamic < 4000) flowRegime = 'Transitional';
            else flowRegime = 'Turbulent';

            // Stokes drag (sphere in viscous fluid): F = 6πμrv
            const stokesDrag = 6 * Math.PI * mu * r * v;

            // Terminal velocity (sphere falling): v_t = 2r²g(ρ_object - ρ_fluid)/(9μ)
            const rhoObject = parseFloat(objectDensity);
            const terminalVelocity = (2 * r * r * g * (rhoObject - rho)) / (9 * mu);

            // Shear stress: τ = μ(dv/dy) - approximate for pipe flow
            const shearStress = mu * v / (L / 2);

            // Pressure drop in pipe (Hagen-Poiseuille for laminar): ΔP = 8μLQ/(πr⁴)
            const pipeLength = 1; // 1 meter
            const pipeRadius = L / 2;
            const Q = Math.PI * pipeRadius * pipeRadius * v;
            const pressureDrop = (8 * mu * pipeLength * Q) / (Math.PI * Math.pow(pipeRadius, 4));

            setResult({
                mode: 'flow',
                ReFromDynamic,
                ReFromKinematic,
                flowRegime,
                stokesDrag,
                terminalVelocity,
                shearStress,
                pressureDrop
            });
        }
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2> Fluid Mechanics Calculator</h2>
                <div className="mode-toggle">
                    <button className={mode === 'pressure' ? 'active' : ''} onClick={() => { setMode('pressure'); setResult(null); }}>Pressure</button>
                    <button className={mode === 'buoyancy' ? 'active' : ''} onClick={() => { setMode('buoyancy'); setResult(null); }}>Buoyancy</button>
                    <button className={mode === 'bernoulli' ? 'active' : ''} onClick={() => { setMode('bernoulli'); setResult(null); }}>Bernoulli</button>
                    <button className={mode === 'flow' ? 'active' : ''} onClick={() => { setMode('flow'); setResult(null); }}>Reynolds & Viscosity</button>
                </div>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    {mode === 'pressure' && (
                        <>
                            <p style={{ fontSize: '0.85em', color: '#666' }}>P = F/A, P = ρgh</p>
                            <div className="edu-row">
                                <div className="input-group"><label>Force F (N)</label><input type="number" value={force} onChange={(e) => setForce(e.target.value)} /></div>
                                <div className="input-group"><label>Area A (m²)</label><input type="number" value={area} onChange={(e) => setArea(e.target.value)} step="0.001" /></div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group"><label>Fluid Density ρ (kg/m³)</label><input type="number" value={density} onChange={(e) => setDensity(e.target.value)} /></div>
                                <div className="input-group"><label>Depth h (m)</label><input type="number" value={height} onChange={(e) => setHeight(e.target.value)} /></div>
                            </div>
                            <div className="input-group"><label>Atmospheric P (Pa)</label><input type="number" value={atmosphericP} onChange={(e) => setAtmosphericP(e.target.value)} /></div>
                        </>
                    )}

                    {mode === 'buoyancy' && (
                        <>
                            <p style={{ fontSize: '0.85em', color: '#666' }}>F_b = ρ_fluid × V × g (Archimedes' Principle)</p>
                            <div className="edu-row">
                                <div className="input-group"><label>Fluid Density ρ (kg/m³)</label><input type="number" value={density} onChange={(e) => setDensity(e.target.value)} /></div>
                                <div className="input-group"><label>Object Volume V (m³)</label><input type="number" value={volume} onChange={(e) => setVolume(e.target.value)} step="0.0001" /></div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group"><label>Object Density ρ (kg/m³)</label><input type="number" value={objectDensity} onChange={(e) => setObjectDensity(e.target.value)} /></div>
                                <div className="input-group"><label>Object Mass m (kg)</label><input type="number" value={objectMass} onChange={(e) => setObjectMass(e.target.value)} /></div>
                            </div>
                        </>
                    )}

                    {mode === 'bernoulli' && (
                        <>
                            <p style={{ fontSize: '0.85em', color: '#666' }}>P₁ + ½ρv₁² + ρgh₁ = P₂ + ½ρv₂² + ρgh₂</p>
                            <div className="edu-row">
                                <div className="input-group"><label>ρ (kg/m³)</label><input type="number" value={density} onChange={(e) => setDensity(e.target.value)} /></div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group"><label>v₁ (m/s)</label><input type="number" value={velocity1} onChange={(e) => setVelocity1(e.target.value)} /></div>
                                <div className="input-group"><label>P₁ (Pa)</label><input type="number" value={pressure1} onChange={(e) => setPressure1(e.target.value)} /></div>
                                <div className="input-group"><label>h₁ (m)</label><input type="number" value={height1} onChange={(e) => setHeight1(e.target.value)} /></div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group"><label>A₁ (m²)</label><input type="number" value={area1} onChange={(e) => setArea1(e.target.value)} step="0.001" /></div>
                                <div className="input-group"><label>A₂ (m²)</label><input type="number" value={area2} onChange={(e) => setArea2(e.target.value)} step="0.001" /></div>
                                <div className="input-group"><label>h₂ (m)</label><input type="number" value={height2} onChange={(e) => setHeight2(e.target.value)} /></div>
                            </div>
                        </>
                    )}

                    {mode === 'flow' && (
                        <>
                            <p style={{ fontSize: '0.85em', color: '#666' }}>Re = ρvL/μ, F = 6πμrv (Stokes)</p>
                            <div className="edu-row">
                                <div className="input-group"><label>Fluid Density ρ (kg/m³)</label><input type="number" value={density} onChange={(e) => setDensity(e.target.value)} /></div>
                                <div className="input-group"><label>Velocity v (m/s)</label><input type="number" value={velocity} onChange={(e) => setVelocity(e.target.value)} /></div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group"><label>Char. Length L (m)</label><input type="number" value={characteristicLength} onChange={(e) => setCharacteristicLength(e.target.value)} step="0.01" /></div>
                                <div className="input-group"><label>Dynamic μ (Pa⋅s)</label><input type="number" value={dynamicViscosity} onChange={(e) => setDynamicViscosity(e.target.value)} step="0.0001" /></div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group"><label>Sphere Radius r (m)</label><input type="number" value={sphereRadius} onChange={(e) => setSphereRadius(e.target.value)} step="0.001" /></div>
                                <div className="input-group"><label>Object Density (kg/m³)</label><input type="number" value={objectDensity} onChange={(e) => setObjectDensity(e.target.value)} /></div>
                            </div>
                        </>
                    )}

                    <button onClick={calculate} className="edu-action">Calculate</button>
                </div>

                {result && (
                    <div className="calculator-results">
                        <div className="edu-grid">
                            {result.mode === 'pressure' && (
                                <>
                                    <div className="result-card primary">
                                        <div className="result-label">Pressure (P = F/A)</div>
                                        <div className="result-value primary-value">{result.pressureFromForce.toFixed(2)} Pa</div>
                                    </div>
                                    <div className="result-card primary">
                                        <div className="result-label">Hydrostatic (P = ρgh)</div>
                                        <div className="result-value primary-value">{result.hydrostaticPressure.toFixed(2)} Pa</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Absolute Pressure</div>
                                        <div className="result-value">{result.absolutePressure.toFixed(2)} Pa</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">In atm</div>
                                        <div className="result-value">{result.pressureAtm.toFixed(4)} atm</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">In bar</div>
                                        <div className="result-value">{result.pressureBar.toFixed(4)} bar</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">In psi</div>
                                        <div className="result-value">{result.pressurePsi.toFixed(2)} psi</div>
                                    </div>
                                </>
                            )}
                            {result.mode === 'buoyancy' && (
                                <>
                                    <div className="result-card primary">
                                        <div className="result-label">Buoyant Force (F_b = ρVg)</div>
                                        <div className="result-value primary-value">{result.buoyantForce.toFixed(4)} N</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Object Weight</div>
                                        <div className="result-value">{result.weight.toFixed(4)} N</div>
                                    </div>
                                    <div className="result-card primary">
                                        <div className="result-label">Net Force</div>
                                        <div className="result-value primary-value">{result.netForce.toFixed(4)} N</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Behavior</div>
                                        <div className="result-value">{result.behavior}</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Fraction Submerged</div>
                                        <div className="result-value">{(result.fractionSubmerged * 100).toFixed(2)}%</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Apparent Weight</div>
                                        <div className="result-value">{result.apparentWeight.toFixed(4)} N</div>
                                    </div>
                                </>
                            )}
                            {result.mode === 'bernoulli' && (
                                <>
                                    <div className="result-card primary">
                                        <div className="result-label">v₂ (Continuity)</div>
                                        <div className="result-value primary-value">{result.v2.toFixed(4)} m/s</div>
                                    </div>
                                    <div className="result-card primary">
                                        <div className="result-label">P₂ (Bernoulli)</div>
                                        <div className="result-value primary-value">{result.P2.toFixed(2)} Pa</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Flow Rate Q = Av</div>
                                        <div className="result-value">{(result.flowRate * 1000).toFixed(4)} L/s</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Mass Flow Rate </div>
                                        <div className="result-value">{result.massFlowRate.toFixed(4)} kg/s</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Dynamic Pressure q₁</div>
                                        <div className="result-value">{result.dynamicPressure1.toFixed(2)} Pa</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Total Head</div>
                                        <div className="result-value">{result.totalHead1.toFixed(4)} m</div>
                                    </div>
                                </>
                            )}
                            {result.mode === 'flow' && (
                                <>
                                    <div className="result-card primary">
                                        <div className="result-label">Reynolds Number (Re)</div>
                                        <div className="result-value primary-value">{result.ReFromDynamic.toFixed(2)}</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Flow Regime</div>
                                        <div className="result-value" style={{ color: result.flowRegime === 'Laminar' ? '#22c55e' : result.flowRegime === 'Turbulent' ? '#ef4444' : '#f59e0b' }}>{result.flowRegime}</div>
                                    </div>
                                    <div className="result-card primary">
                                        <div className="result-label">Stokes Drag (6πμrv)</div>
                                        <div className="result-value primary-value">{result.stokesDrag.toExponential(4)} N</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Terminal Velocity</div>
                                        <div className="result-value">{result.terminalVelocity.toFixed(4)} m/s</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Shear Stress</div>
                                        <div className="result-value">{result.shearStress.toFixed(4)} Pa</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Pressure Drop (1m pipe)</div>
                                        <div className="result-value">{result.pressureDrop.toFixed(2)} Pa</div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                )}

                <div style={{ marginTop: '20px', padding: '15px', background: '#f5f5f5', borderRadius: '8px', fontSize: '0.85em' }}>
                    <h4 style={{ margin: '0 0 10px 0' }}>Fluid Properties</h4>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9em' }}>
                        <thead><tr style={{ background: '#e0e0e0' }}><th style={{ padding: '4px' }}>Fluid</th><th>ρ (kg/m³)</th><th>μ (Pa⋅s)</th></tr></thead>
                        <tbody>
                            {Object.values(fluids).slice(0, 4).map((f, i) => (
                                <tr key={i}><td style={{ padding: '4px', border: '1px solid #ddd' }}>{f.name}</td><td style={{ border: '1px solid #ddd', textAlign: 'center' }}>{f.ρ}</td><td style={{ border: '1px solid #ddd', textAlign: 'center' }}>{f.μ}</td></tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default FluidMechanicsCalculator;
