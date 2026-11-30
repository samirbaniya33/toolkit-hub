import { useState } from 'react';
import './EducationCalculator.css';

const MechanicsCalculator = () => {
    const [mode, setMode] = useState('kinematics'); // kinematics, projectile, forces, energy

    // Kinematics: v = u + at, s = ut + ½at², v² = u² + 2as
    const [initialVelocity, setInitialVelocity] = useState(0); // m/s
    const [finalVelocity, setFinalVelocity] = useState(20); // m/s
    const [acceleration, setAcceleration] = useState(10); // m/s²
    const [time, setTime] = useState(2); // s
    const [displacement, setDisplacement] = useState(0); // m
    const [kinematicsSolve, setKinematicsSolve] = useState('v'); // v, u, a, t, s

    // Projectile Motion
    const [launchVelocity, setLaunchVelocity] = useState(50); // m/s
    const [launchAngle, setLaunchAngle] = useState(45); // degrees
    const [initialHeight, setInitialHeight] = useState(0); // m

    // Forces
    const [mass, setMass] = useState(10); // kg
    const [force, setForce] = useState(100); // N
    const [frictionCoeff, setFrictionCoeff] = useState(0.3);
    const [normalForce, setNormalForce] = useState(98); // N
    const [forceAngle, setForceAngle] = useState(0); // degrees

    // Energy & Work
    const [velocity, setVelocity] = useState(10); // m/s
    const [height, setHeight] = useState(5); // m
    const [distance, setDistance] = useState(10); // m
    const [workTime, setWorkTime] = useState(5); // s

    const [result, setResult] = useState(null);

    const g = 9.8; // m/s²

    const calculate = () => {
        if (mode === 'kinematics') {
            const u = parseFloat(initialVelocity);
            const v = parseFloat(finalVelocity);
            const a = parseFloat(acceleration);
            const t = parseFloat(time);
            const s = parseFloat(displacement);

            let answer, formula;
            if (kinematicsSolve === 'v') {
                // v = u + at
                answer = u + a * t;
                formula = 'v = u + at';
                setResult({ mode: 'kinematics', label: 'Final Velocity (v)', value: answer, unit: 'm/s', formula });
            } else if (kinematicsSolve === 'u') {
                // u = v - at
                answer = v - a * t;
                formula = 'u = v - at';
                setResult({ mode: 'kinematics', label: 'Initial Velocity (u)', value: answer, unit: 'm/s', formula });
            } else if (kinematicsSolve === 'a') {
                // a = (v - u) / t
                answer = (v - u) / t;
                formula = 'a = (v - u) / t';
                setResult({ mode: 'kinematics', label: 'Acceleration (a)', value: answer, unit: 'm/s²', formula });
            } else if (kinematicsSolve === 't') {
                // t = (v - u) / a
                answer = (v - u) / a;
                formula = 't = (v - u) / a';
                setResult({ mode: 'kinematics', label: 'Time (t)', value: answer, unit: 's', formula });
            } else if (kinematicsSolve === 's') {
                // s = ut + ½at²
                answer = u * t + 0.5 * a * t * t;
                formula = 's = ut + ½at²';
                // Also calculate using v² = u² + 2as
                const s2 = (v * v - u * u) / (2 * a);
                setResult({ mode: 'kinematics', label: 'Displacement (s)', value: answer, unit: 'm', formula, alternate: s2 });
            }
        } else if (mode === 'projectile') {
            const v0 = parseFloat(launchVelocity);
            const theta = parseFloat(launchAngle) * Math.PI / 180;
            const h0 = parseFloat(initialHeight);

            const vx = v0 * Math.cos(theta);
            const vy = v0 * Math.sin(theta);

            // Time to reach max height: t_up = vy / g
            const tUp = vy / g;

            // Max height: H = h0 + vy²/(2g)
            const maxHeight = h0 + (vy * vy) / (2 * g);

            // Total time of flight (landing at h0 level): T = 2 * tUp
            const totalTime = h0 === 0 ? 2 * tUp :
                (vy + Math.sqrt(vy * vy + 2 * g * h0)) / g;

            // Range: R = vx * T
            const range = vx * totalTime;

            // Final velocity
            const vFinal = Math.sqrt(vx * vx + (vy - g * totalTime) ** 2);

            setResult({
                mode: 'projectile',
                vx,
                vy,
                maxHeight,
                totalTime,
                range,
                vFinal,
                tUp
            });
        } else if (mode === 'forces') {
            const m = parseFloat(mass);
            const F = parseFloat(force);
            const mu = parseFloat(frictionCoeff);
            const N = parseFloat(normalForce);
            const theta = parseFloat(forceAngle) * Math.PI / 180;

            // Newton's 2nd Law: F = ma
            const accelerationFromF = F / m;

            // Friction: f = μN
            const frictionForce = mu * N;

            // Weight
            const weight = m * g;

            // Net force with friction
            const netForce = F * Math.cos(theta) - frictionForce;
            const netAcceleration = netForce / m;

            // Work: W = Fd cos θ
            const d = parseFloat(distance);
            const work = F * d * Math.cos(theta);

            // Power: P = W/t
            const t = parseFloat(workTime);
            const power = work / t;

            setResult({
                mode: 'forces',
                weight,
                accelerationFromF,
                frictionForce,
                netForce,
                netAcceleration,
                work,
                power
            });
        } else if (mode === 'energy') {
            const m = parseFloat(mass);
            const v = parseFloat(velocity);
            const h = parseFloat(height);
            const d = parseFloat(distance);
            const F = parseFloat(force);
            const t = parseFloat(workTime);
            const theta = parseFloat(forceAngle) * Math.PI / 180;

            // Kinetic Energy: KE = ½mv²
            const KE = 0.5 * m * v * v;

            // Potential Energy: PE = mgh
            const PE = m * g * h;

            // Total Mechanical Energy
            const totalE = KE + PE;

            // Work: W = Fd cos θ
            const work = F * d * Math.cos(theta);

            // Power: P = W/t or P = Fv
            const powerFromWork = work / t;
            const powerFromVelocity = F * v * Math.cos(theta);

            // Velocity from KE: v = √(2KE/m)
            const vFromKE = Math.sqrt(2 * KE / m);

            // Height from PE: h = PE/(mg)
            const hFromPE = PE / (m * g);

            setResult({
                mode: 'energy',
                KE,
                PE,
                totalE,
                work,
                powerFromWork,
                powerFromVelocity,
                vFromKE,
                hFromPE
            });
        }
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2> Mechanics Calculator</h2>
                <div className="mode-toggle">
                    <button className={mode === 'kinematics' ? 'active' : ''} onClick={() => { setMode('kinematics'); setResult(null); }}>Kinematics</button>
                    <button className={mode === 'projectile' ? 'active' : ''} onClick={() => { setMode('projectile'); setResult(null); }}>Projectile</button>
                    <button className={mode === 'forces' ? 'active' : ''} onClick={() => { setMode('forces'); setResult(null); }}>Forces & Work</button>
                    <button className={mode === 'energy' ? 'active' : ''} onClick={() => { setMode('energy'); setResult(null); }}>Energy</button>
                </div>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    {mode === 'kinematics' && (
                        <>
                            <p style={{ fontSize: '0.85em', color: '#666' }}>Equations: v = u + at, s = ut + ½at², v² = u² + 2as</p>
                            <div className="edu-row">
                                <div className="input-group"><label>Initial Velocity u (m/s)</label><input type="number" value={initialVelocity} onChange={(e) => setInitialVelocity(e.target.value)} disabled={kinematicsSolve === 'u'} /></div>
                                <div className="input-group"><label>Final Velocity v (m/s)</label><input type="number" value={finalVelocity} onChange={(e) => setFinalVelocity(e.target.value)} disabled={kinematicsSolve === 'v'} /></div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group"><label>Acceleration a (m/s²)</label><input type="number" value={acceleration} onChange={(e) => setAcceleration(e.target.value)} disabled={kinematicsSolve === 'a'} /></div>
                                <div className="input-group"><label>Time t (s)</label><input type="number" value={time} onChange={(e) => setTime(e.target.value)} disabled={kinematicsSolve === 't'} /></div>
                            </div>
                            <div className="input-group">
                                <label>Solve for</label>
                                <select value={kinematicsSolve} onChange={(e) => setKinematicsSolve(e.target.value)}>
                                    <option value="v">Final Velocity (v)</option>
                                    <option value="u">Initial Velocity (u)</option>
                                    <option value="a">Acceleration (a)</option>
                                    <option value="t">Time (t)</option>
                                    <option value="s">Displacement (s)</option>
                                </select>
                            </div>
                        </>
                    )}

                    {mode === 'projectile' && (
                        <>
                            <p style={{ fontSize: '0.85em', color: '#666' }}>Projectile motion with gravity (g = 9.8 m/s²)</p>
                            <div className="edu-row">
                                <div className="input-group"><label>Launch Velocity (m/s)</label><input type="number" value={launchVelocity} onChange={(e) => setLaunchVelocity(e.target.value)} /></div>
                                <div className="input-group"><label>Launch Angle (°)</label><input type="number" value={launchAngle} onChange={(e) => setLaunchAngle(e.target.value)} min="0" max="90" /></div>
                                <div className="input-group"><label>Initial Height (m)</label><input type="number" value={initialHeight} onChange={(e) => setInitialHeight(e.target.value)} min="0" /></div>
                            </div>
                        </>
                    )}

                    {mode === 'forces' && (
                        <>
                            <p style={{ fontSize: '0.85em', color: '#666' }}>F = ma, f = μN, W = Fd cos θ, P = W/t</p>
                            <div className="edu-row">
                                <div className="input-group"><label>Mass m (kg)</label><input type="number" value={mass} onChange={(e) => setMass(e.target.value)} /></div>
                                <div className="input-group"><label>Force F (N)</label><input type="number" value={force} onChange={(e) => setForce(e.target.value)} /></div>
                                <div className="input-group"><label>Force Angle θ (°)</label><input type="number" value={forceAngle} onChange={(e) => setForceAngle(e.target.value)} /></div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group"><label>Friction Coeff μ</label><input type="number" value={frictionCoeff} onChange={(e) => setFrictionCoeff(e.target.value)} step="0.01" /></div>
                                <div className="input-group"><label>Normal Force N (N)</label><input type="number" value={normalForce} onChange={(e) => setNormalForce(e.target.value)} /></div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group"><label>Distance d (m)</label><input type="number" value={distance} onChange={(e) => setDistance(e.target.value)} /></div>
                                <div className="input-group"><label>Time t (s)</label><input type="number" value={workTime} onChange={(e) => setWorkTime(e.target.value)} /></div>
                            </div>
                        </>
                    )}

                    {mode === 'energy' && (
                        <>
                            <p style={{ fontSize: '0.85em', color: '#666' }}>KE = ½mv², PE = mgh, W = Fd cos θ, P = W/t</p>
                            <div className="edu-row">
                                <div className="input-group"><label>Mass m (kg)</label><input type="number" value={mass} onChange={(e) => setMass(e.target.value)} /></div>
                                <div className="input-group"><label>Velocity v (m/s)</label><input type="number" value={velocity} onChange={(e) => setVelocity(e.target.value)} /></div>
                                <div className="input-group"><label>Height h (m)</label><input type="number" value={height} onChange={(e) => setHeight(e.target.value)} /></div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group"><label>Force F (N)</label><input type="number" value={force} onChange={(e) => setForce(e.target.value)} /></div>
                                <div className="input-group"><label>Distance d (m)</label><input type="number" value={distance} onChange={(e) => setDistance(e.target.value)} /></div>
                                <div className="input-group"><label>Time t (s)</label><input type="number" value={workTime} onChange={(e) => setWorkTime(e.target.value)} /></div>
                            </div>
                        </>
                    )}

                    <button onClick={calculate} className="edu-action">Calculate</button>
                </div>

                {result && (
                    <div className="calculator-results">
                        <div className="edu-grid">
                            {result.mode === 'kinematics' && (
                                <>
                                    <div className="result-card primary">
                                        <div className="result-label">{result.label}</div>
                                        <div className="result-value primary-value">{result.value.toFixed(4)} {result.unit}</div>
                                    </div>
                                    <div className="result-card full-width">
                                        <div className="result-label">Formula Used</div>
                                        <div className="result-value">{result.formula}</div>
                                    </div>
                                </>
                            )}
                            {result.mode === 'projectile' && (
                                <>
                                    <div className="result-card">
                                        <div className="result-label">Horizontal Velocity (vₓ)</div>
                                        <div className="result-value">{result.vx.toFixed(2)} m/s</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Vertical Velocity (v)</div>
                                        <div className="result-value">{result.vy.toFixed(2)} m/s</div>
                                    </div>
                                    <div className="result-card primary">
                                        <div className="result-label">Maximum Height</div>
                                        <div className="result-value primary-value">{result.maxHeight.toFixed(2)} m</div>
                                    </div>
                                    <div className="result-card primary">
                                        <div className="result-label">Range</div>
                                        <div className="result-value primary-value">{result.range.toFixed(2)} m</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Time of Flight</div>
                                        <div className="result-value">{result.totalTime.toFixed(2)} s</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Time to Max Height</div>
                                        <div className="result-value">{result.tUp.toFixed(2)} s</div>
                                    </div>
                                </>
                            )}
                            {result.mode === 'forces' && (
                                <>
                                    <div className="result-card">
                                        <div className="result-label">Weight (mg)</div>
                                        <div className="result-value">{result.weight.toFixed(2)} N</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Acceleration (F/m)</div>
                                        <div className="result-value">{result.accelerationFromF.toFixed(2)} m/s²</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Friction Force (μN)</div>
                                        <div className="result-value">{result.frictionForce.toFixed(2)} N</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Net Force</div>
                                        <div className="result-value">{result.netForce.toFixed(2)} N</div>
                                    </div>
                                    <div className="result-card primary">
                                        <div className="result-label">Work Done</div>
                                        <div className="result-value primary-value">{result.work.toFixed(2)} J</div>
                                    </div>
                                    <div className="result-card primary">
                                        <div className="result-label">Power</div>
                                        <div className="result-value primary-value">{result.power.toFixed(2)} W</div>
                                    </div>
                                </>
                            )}
                            {result.mode === 'energy' && (
                                <>
                                    <div className="result-card primary">
                                        <div className="result-label">Kinetic Energy (½mv²)</div>
                                        <div className="result-value primary-value">{result.KE.toFixed(2)} J</div>
                                    </div>
                                    <div className="result-card primary">
                                        <div className="result-label">Potential Energy (mgh)</div>
                                        <div className="result-value primary-value">{result.PE.toFixed(2)} J</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Total Mechanical Energy</div>
                                        <div className="result-value">{result.totalE.toFixed(2)} J</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Work (Fd cos θ)</div>
                                        <div className="result-value">{result.work.toFixed(2)} J</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Power (W/t)</div>
                                        <div className="result-value">{result.powerFromWork.toFixed(2)} W</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Power (Fv)</div>
                                        <div className="result-value">{result.powerFromVelocity.toFixed(2)} W</div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                )}

                <div style={{ marginTop: '20px', padding: '15px', background: '#f5f5f5', borderRadius: '8px', fontSize: '0.85em' }}>
                    <h4 style={{ margin: '0 0 10px 0' }}>Mechanics Formulas</h4>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                        <div>
                            <strong>Kinematics:</strong>
                            <ul style={{ margin: '5px 0', paddingLeft: '15px' }}>
                                <li>v = u + at</li>
                                <li>s = ut + ½at²</li>
                                <li>v² = u² + 2as</li>
                            </ul>
                        </div>
                        <div>
                            <strong>Forces & Energy:</strong>
                            <ul style={{ margin: '5px 0', paddingLeft: '15px' }}>
                                <li>F = ma</li>
                                <li>f = μN</li>
                                <li>KE = ½mv², PE = mgh</li>
                                <li>W = Fd cos θ, P = W/t</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MechanicsCalculator;
