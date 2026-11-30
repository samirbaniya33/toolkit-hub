import { useState } from 'react';
import './EducationCalculator.css';

const RotationalMechanicsCalculator = () => {
    const [mode, setMode] = useState('momentum'); // momentum, rotational, shm

    // Linear Momentum & Impulse
    const [mass, setMass] = useState(5); // kg
    const [velocity, setVelocity] = useState(10); // m/s
    const [velocity2, setVelocity2] = useState(2); // m/s (final)
    const [forceImpulse, setForceImpulse] = useState(50); // N
    const [timeImpulse, setTimeImpulse] = useState(0.5); // s

    // Rotational Motion
    const [radius, setRadius] = useState(2); // m
    const [angularVelocity, setAngularVelocity] = useState(5); // rad/s
    const [angularVelocity2, setAngularVelocity2] = useState(10); // rad/s
    const [angularTime, setAngularTime] = useState(2); // s
    const [force, setForce] = useState(100); // N
    const [torqueAngle, setTorqueAngle] = useState(90); // degrees
    const [momentOfInertia, setMomentOfInertia] = useState(10); // kg⋅m²

    // SHM & Pendulum
    const [amplitude, setAmplitude] = useState(0.1); // m
    const [springConstant, setSpringConstant] = useState(200); // N/m
    const [pendulumLength, setPendulumLength] = useState(1); // m
    const [shmTime, setShmTime] = useState(0.5); // s

    const [result, setResult] = useState(null);

    const g = 9.8; // m/s²

    const calculate = () => {
        if (mode === 'momentum') {
            const m = parseFloat(mass);
            const v1 = parseFloat(velocity);
            const v2 = parseFloat(velocity2);
            const F = parseFloat(forceImpulse);
            const t = parseFloat(timeImpulse);

            // Momentum: p = mv
            const momentum1 = m * v1;
            const momentum2 = m * v2;

            // Change in momentum
            const deltaMomentum = momentum2 - momentum1;

            // Impulse: J = FΔt = Δp
            const impulseFromForce = F * t;
            const impulseFromMomentum = deltaMomentum;

            // Kinetic Energy comparison
            const KE1 = 0.5 * m * v1 * v1;
            const KE2 = 0.5 * m * v2 * v2;

            // Collision analysis (assuming perfectly inelastic with stationary object)
            const mass2 = parseFloat(mass); // Equal masses
            const vFinalInelastic = (m * v1) / (m + mass2);

            setResult({
                mode: 'momentum',
                momentum1,
                momentum2,
                deltaMomentum,
                impulseFromForce,
                impulseFromMomentum,
                KE1,
                KE2,
                vFinalInelastic
            });
        } else if (mode === 'rotational') {
            const r = parseFloat(radius);
            const omega1 = parseFloat(angularVelocity);
            const omega2 = parseFloat(angularVelocity2);
            const t = parseFloat(angularTime);
            const F = parseFloat(force);
            const theta = parseFloat(torqueAngle) * Math.PI / 180;
            const I = parseFloat(momentOfInertia);
            const m = parseFloat(mass);

            // Angular velocity: ω = Δθ/Δt = v/r
            const linearVelocity = omega1 * r;

            // Angular acceleration: α = Δω/Δt
            const angularAcceleration = (omega2 - omega1) / t;

            // Torque: τ = rF sin θ
            const torque = r * F * Math.sin(theta);

            // Torque from angular acceleration: τ = Iα
            const torqueFromAlpha = I * angularAcceleration;

            // Centripetal acceleration: a_c = ω²r = v²/r
            const centripetalAccel = omega1 * omega1 * r;

            // Centripetal force: F_c = mω²r = mv²/r
            const centripetalForce = m * omega1 * omega1 * r;

            // Rotational kinetic energy: KE = ½Iω²
            const rotationalKE = 0.5 * I * omega1 * omega1;

            // Angular momentum: L = Iω
            const angularMomentum = I * omega1;

            // Period of rotation: T = 2π/ω
            const period = 2 * Math.PI / omega1;

            // Frequency: f = 1/T = ω/(2π)
            const frequency = omega1 / (2 * Math.PI);

            setResult({
                mode: 'rotational',
                linearVelocity,
                angularAcceleration,
                torque,
                torqueFromAlpha,
                centripetalAccel,
                centripetalForce,
                rotationalKE,
                angularMomentum,
                period,
                frequency
            });
        } else if (mode === 'shm') {
            const m = parseFloat(mass);
            const A = parseFloat(amplitude);
            const k = parseFloat(springConstant);
            const L = parseFloat(pendulumLength);
            const t = parseFloat(shmTime);

            // Spring SHM
            // Angular frequency: ω = √(k/m)
            const omegaSpring = Math.sqrt(k / m);

            // Period: T = 2π√(m/k)
            const periodSpring = 2 * Math.PI * Math.sqrt(m / k);

            // Frequency: f = 1/T
            const frequencySpring = 1 / periodSpring;

            // Max velocity: v_max = ωA
            const maxVelocity = omegaSpring * A;

            // Max acceleration: a_max = ω²A
            const maxAcceleration = omegaSpring * omegaSpring * A;

            // Position at time t: x = A cos(ωt)
            const positionAtT = A * Math.cos(omegaSpring * t);

            // Velocity at time t: v = -ωA sin(ωt)
            const velocityAtT = -omegaSpring * A * Math.sin(omegaSpring * t);

            // Total energy: E = ½kA²
            const totalEnergy = 0.5 * k * A * A;

            // Simple Pendulum
            // Period: T = 2π√(L/g)
            const periodPendulum = 2 * Math.PI * Math.sqrt(L / g);

            // Frequency
            const frequencyPendulum = 1 / periodPendulum;

            // Angular frequency
            const omegaPendulum = Math.sqrt(g / L);

            setResult({
                mode: 'shm',
                omegaSpring,
                periodSpring,
                frequencySpring,
                maxVelocity,
                maxAcceleration,
                positionAtT,
                velocityAtT,
                totalEnergy,
                periodPendulum,
                frequencyPendulum,
                omegaPendulum
            });
        }
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Rotational & Oscillation Calculator</h2>
                <div className="mode-toggle">
                    <button className={mode === 'momentum' ? 'active' : ''} onClick={() => { setMode('momentum'); setResult(null); }}>Momentum & Impulse</button>
                    <button className={mode === 'rotational' ? 'active' : ''} onClick={() => { setMode('rotational'); setResult(null); }}>Rotational Motion</button>
                    <button className={mode === 'shm' ? 'active' : ''} onClick={() => { setMode('shm'); setResult(null); }}>SHM & Pendulum</button>
                </div>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    {mode === 'momentum' && (
                        <>
                            <p style={{ fontSize: '0.85em', color: '#666' }}>p = mv, J = FΔt = Δp</p>
                            <div className="edu-row">
                                <div className="input-group"><label>Mass m (kg)</label><input type="number" value={mass} onChange={(e) => setMass(e.target.value)} /></div>
                                <div className="input-group"><label>Initial Velocity v₁ (m/s)</label><input type="number" value={velocity} onChange={(e) => setVelocity(e.target.value)} /></div>
                                <div className="input-group"><label>Final Velocity v₂ (m/s)</label><input type="number" value={velocity2} onChange={(e) => setVelocity2(e.target.value)} /></div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group"><label>Force F (N)</label><input type="number" value={forceImpulse} onChange={(e) => setForceImpulse(e.target.value)} /></div>
                                <div className="input-group"><label>Time Δt (s)</label><input type="number" value={timeImpulse} onChange={(e) => setTimeImpulse(e.target.value)} step="0.1" /></div>
                            </div>
                        </>
                    )}

                    {mode === 'rotational' && (
                        <>
                            <p style={{ fontSize: '0.85em', color: '#666' }}>τ = rF sin θ, F_c = mω²r, KE = ½Iω²</p>
                            <div className="edu-row">
                                <div className="input-group"><label>Mass m (kg)</label><input type="number" value={mass} onChange={(e) => setMass(e.target.value)} /></div>
                                <div className="input-group"><label>Radius r (m)</label><input type="number" value={radius} onChange={(e) => setRadius(e.target.value)} /></div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group"><label>Initial ω (rad/s)</label><input type="number" value={angularVelocity} onChange={(e) => setAngularVelocity(e.target.value)} /></div>
                                <div className="input-group"><label>Final ω (rad/s)</label><input type="number" value={angularVelocity2} onChange={(e) => setAngularVelocity2(e.target.value)} /></div>
                                <div className="input-group"><label>Time t (s)</label><input type="number" value={angularTime} onChange={(e) => setAngularTime(e.target.value)} /></div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group"><label>Force F (N)</label><input type="number" value={force} onChange={(e) => setForce(e.target.value)} /></div>
                                <div className="input-group"><label>Angle θ (°)</label><input type="number" value={torqueAngle} onChange={(e) => setTorqueAngle(e.target.value)} /></div>
                                <div className="input-group"><label>Moment of Inertia I (kg⋅m²)</label><input type="number" value={momentOfInertia} onChange={(e) => setMomentOfInertia(e.target.value)} /></div>
                            </div>
                        </>
                    )}

                    {mode === 'shm' && (
                        <>
                            <p style={{ fontSize: '0.85em', color: '#666' }}>Spring: T = 2π√(m/k), Pendulum: T = 2π√(L/g)</p>
                            <div className="edu-row">
                                <div className="input-group"><label>Mass m (kg)</label><input type="number" value={mass} onChange={(e) => setMass(e.target.value)} /></div>
                                <div className="input-group"><label>Spring Constant k (N/m)</label><input type="number" value={springConstant} onChange={(e) => setSpringConstant(e.target.value)} /></div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group"><label>Amplitude A (m)</label><input type="number" value={amplitude} onChange={(e) => setAmplitude(e.target.value)} step="0.01" /></div>
                                <div className="input-group"><label>Time t (s)</label><input type="number" value={shmTime} onChange={(e) => setShmTime(e.target.value)} step="0.1" /></div>
                            </div>
                            <div className="input-group"><label>Pendulum Length L (m)</label><input type="number" value={pendulumLength} onChange={(e) => setPendulumLength(e.target.value)} step="0.1" /></div>
                        </>
                    )}

                    <button onClick={calculate} className="edu-action">Calculate</button>
                </div>

                {result && (
                    <div className="calculator-results">
                        <div className="edu-grid">
                            {result.mode === 'momentum' && (
                                <>
                                    <div className="result-card primary">
                                        <div className="result-label">Initial Momentum (p₁)</div>
                                        <div className="result-value primary-value">{result.momentum1.toFixed(2)} kg⋅m/s</div>
                                    </div>
                                    <div className="result-card primary">
                                        <div className="result-label">Final Momentum (p₂)</div>
                                        <div className="result-value primary-value">{result.momentum2.toFixed(2)} kg⋅m/s</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Change in Momentum (Δp)</div>
                                        <div className="result-value">{result.deltaMomentum.toFixed(2)} kg⋅m/s</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Impulse (FΔt)</div>
                                        <div className="result-value">{result.impulseFromForce.toFixed(2)} N⋅s</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Initial KE</div>
                                        <div className="result-value">{result.KE1.toFixed(2)} J</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Final KE</div>
                                        <div className="result-value">{result.KE2.toFixed(2)} J</div>
                                    </div>
                                </>
                            )}
                            {result.mode === 'rotational' && (
                                <>
                                    <div className="result-card">
                                        <div className="result-label">Linear Velocity (v = ωr)</div>
                                        <div className="result-value">{result.linearVelocity.toFixed(2)} m/s</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Angular Acceleration (α)</div>
                                        <div className="result-value">{result.angularAcceleration.toFixed(2)} rad/s²</div>
                                    </div>
                                    <div className="result-card primary">
                                        <div className="result-label">Torque (τ = rF sin θ)</div>
                                        <div className="result-value primary-value">{result.torque.toFixed(2)} N⋅m</div>
                                    </div>
                                    <div className="result-card primary">
                                        <div className="result-label">Centripetal Force (mω²r)</div>
                                        <div className="result-value primary-value">{result.centripetalForce.toFixed(2)} N</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Centripetal Accel (ω²r)</div>
                                        <div className="result-value">{result.centripetalAccel.toFixed(2)} m/s²</div>
                                    </div>
                                    <div className="result-card primary">
                                        <div className="result-label">Rotational KE (½Iω²)</div>
                                        <div className="result-value primary-value">{result.rotationalKE.toFixed(2)} J</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Angular Momentum (L = Iω)</div>
                                        <div className="result-value">{result.angularMomentum.toFixed(2)} kg⋅m²/s</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Period (T = 2π/ω)</div>
                                        <div className="result-value">{result.period.toFixed(4)} s</div>
                                    </div>
                                </>
                            )}
                            {result.mode === 'shm' && (
                                <>
                                    <div className="result-card full-width" style={{ background: '#e0f2fe' }}>
                                        <div className="result-label"> Spring-Mass System</div>
                                    </div>
                                    <div className="result-card primary">
                                        <div className="result-label">Period (T = 2π√(m/k))</div>
                                        <div className="result-value primary-value">{result.periodSpring.toFixed(4)} s</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Frequency (f)</div>
                                        <div className="result-value">{result.frequencySpring.toFixed(4)} Hz</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Angular Freq (ω = √(k/m))</div>
                                        <div className="result-value">{result.omegaSpring.toFixed(4)} rad/s</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Max Velocity (ωA)</div>
                                        <div className="result-value">{result.maxVelocity.toFixed(4)} m/s</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Max Acceleration (ω²A)</div>
                                        <div className="result-value">{result.maxAcceleration.toFixed(4)} m/s²</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Total Energy (½kA²)</div>
                                        <div className="result-value">{result.totalEnergy.toFixed(4)} J</div>
                                    </div>
                                    <div className="result-card full-width" style={{ background: '#fef3c7' }}>
                                        <div className="result-label"> Simple Pendulum</div>
                                    </div>
                                    <div className="result-card primary">
                                        <div className="result-label">Period (T = 2π√(L/g))</div>
                                        <div className="result-value primary-value">{result.periodPendulum.toFixed(4)} s</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Frequency (f)</div>
                                        <div className="result-value">{result.frequencyPendulum.toFixed(4)} Hz</div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                )}

                <div style={{ marginTop: '20px', padding: '15px', background: '#f5f5f5', borderRadius: '8px', fontSize: '0.85em' }}>
                    <h4 style={{ margin: '0 0 10px 0' }}>Formulas Reference</h4>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                        <div>
                            <strong>Momentum & Impulse:</strong>
                            <ul style={{ margin: '5px 0', paddingLeft: '15px' }}>
                                <li>p = mv</li>
                                <li>J = FΔt = Δp</li>
                                <li>Conservation: p₁ = p₂</li>
                            </ul>
                        </div>
                        <div>
                            <strong>Rotational:</strong>
                            <ul style={{ margin: '5px 0', paddingLeft: '15px' }}>
                                <li>τ = rF sin θ = Iα</li>
                                <li>F_c = mω²r = mv²/r</li>
                                <li>KE = ½Iω², L = Iω</li>
                            </ul>
                        </div>
                        <div>
                            <strong>SHM:</strong>
                            <ul style={{ margin: '5px 0', paddingLeft: '15px' }}>
                                <li>x = A cos(ωt)</li>
                                <li>T = 2π√(m/k)</li>
                                <li>v_max = ωA</li>
                            </ul>
                        </div>
                        <div>
                            <strong>Pendulum:</strong>
                            <ul style={{ margin: '5px 0', paddingLeft: '15px' }}>
                                <li>T = 2π√(L/g)</li>
                                <li>ω = √(g/L)</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RotationalMechanicsCalculator;
