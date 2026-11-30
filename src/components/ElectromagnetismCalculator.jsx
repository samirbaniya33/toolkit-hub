import { useState } from 'react';
import './EducationCalculator.css';

const ElectromagnetismCalculator = () => {
    const [mode, setMode] = useState('circuits'); // circuits, electrostatics, capacitor, magnetism

    // Ohm's Law & Power: V = IR, P = IV
    const [voltage, setVoltage] = useState(12); // V
    const [current, setCurrent] = useState(2); // A
    const [resistance, setResistance] = useState(6); // Ω
    const [ohmSolve, setOhmSolve] = useState('V'); // V, I, R

    // Electrostatics: Coulomb's Law, E-field, Potential
    const [charge1, setCharge1] = useState(1e-6); // C
    const [charge2, setCharge2] = useState(1e-6); // C
    const [distance, setDistance] = useState(0.1); // m
    const [testCharge, setTestCharge] = useState(1e-9); // C

    // Capacitor & RC Circuit
    const [capacitance, setCapacitance] = useState(100e-6); // F (100 μF)
    const [plateArea, setPlateArea] = useState(0.01); // m²
    const [plateSeparation, setPlateSeparation] = useState(0.001); // m
    const [dielectricConstant, setDielectricConstant] = useState(1);
    const [time, setTime] = useState(0.001); // s

    // Magnetism & EM
    const [magneticField, setMagneticField] = useState(0.5); // T
    const [velocity, setVelocity] = useState(1000); // m/s
    const [wireLength, setWireLength] = useState(0.1); // m
    const [angle, setAngle] = useState(90); // degrees
    const [wireDistance, setWireDistance] = useState(0.05); // m
    const [turns, setTurns] = useState(100);
    const [fluxChange, setFluxChange] = useState(0.01); // Wb
    const [timeChange, setTimeChange] = useState(0.001); // s
    const [inductance, setInductance] = useState(0.01); // H
    const [frequency, setFrequency] = useState(60); // Hz

    // Transformer
    const [primaryTurns, setPrimaryTurns] = useState(1000);
    const [secondaryTurns, setSecondaryTurns] = useState(100);
    const [primaryVoltage, setPrimaryVoltage] = useState(120); // V

    const [result, setResult] = useState(null);

    const k = 8.99e9; // Coulomb constant N⋅m²/C²
    const epsilon0 = 8.85e-12; // Permittivity F/m
    const mu0 = 4 * Math.PI * 1e-7; // Permeability H/m

    const calculate = () => {
        if (mode === 'circuits') {
            const V = parseFloat(voltage);
            const I = parseFloat(current);
            const R = parseFloat(resistance);

            // Ohm's Law: V = IR
            let solvedValue, solvedLabel, solvedUnit;
            if (ohmSolve === 'V') {
                solvedValue = I * R;
                solvedLabel = 'Voltage (V)';
                solvedUnit = 'V';
            } else if (ohmSolve === 'I') {
                solvedValue = V / R;
                solvedLabel = 'Current (I)';
                solvedUnit = 'A';
            } else if (ohmSolve === 'R') {
                solvedValue = V / I;
                solvedLabel = 'Resistance (R)';
                solvedUnit = 'Ω';
            }

            // Power calculations: P = IV = I²R = V²/R
            const powerIV = I * V;
            const powerI2R = I * I * R;
            const powerV2R = V * V / R;

            // Energy: E = Pt
            const t = parseFloat(time);
            const energy = powerIV * t;

            setResult({
                mode: 'circuits',
                solvedValue,
                solvedLabel,
                solvedUnit,
                powerIV,
                powerI2R,
                powerV2R,
                energy,
                time: t
            });
        } else if (mode === 'electrostatics') {
            const q1 = parseFloat(charge1);
            const q2 = parseFloat(charge2);
            const r = parseFloat(distance);
            const q = parseFloat(testCharge);

            // Coulomb's Law: F = kq₁q₂/r²
            const coulombForce = k * Math.abs(q1 * q2) / (r * r);
            const forceDirection = (q1 * q2 > 0) ? 'Repulsive' : 'Attractive';

            // Electric Field: E = kQ/r² = F/q
            const electricField = k * Math.abs(q1) / (r * r);

            // Force on test charge: F = qE
            const forceOnCharge = Math.abs(q) * electricField;

            // Electric Potential: V = kQ/r
            const electricPotential = k * q1 / r;

            // Potential Energy: U = kq₁q₂/r = qV
            const potentialEnergy = k * q1 * q2 / r;

            // Work done: W = qΔV
            const workToInfinity = -potentialEnergy;

            setResult({
                mode: 'electrostatics',
                coulombForce,
                forceDirection,
                electricField,
                forceOnCharge,
                electricPotential,
                potentialEnergy,
                workToInfinity
            });
        } else if (mode === 'capacitor') {
            const C = parseFloat(capacitance);
            const V = parseFloat(voltage);
            const A = parseFloat(plateArea);
            const d = parseFloat(plateSeparation);
            const kappa = parseFloat(dielectricConstant);
            const R = parseFloat(resistance);
            const t = parseFloat(time);

            // Capacitance: C = Q/V
            const chargeStored = C * V;

            // Parallel plate capacitor: C = ε₀κA/d
            const capacitanceParallel = epsilon0 * kappa * A / d;

            // Energy stored: U = ½CV² = ½QV = Q²/(2C)
            const energyStored = 0.5 * C * V * V;

            // RC Time constant: τ = RC
            const tau = R * C;

            // Charging: V(t) = V₀(1 - e^(-t/τ))
            const voltageCharging = V * (1 - Math.exp(-t / tau));

            // Discharging: V(t) = V₀e^(-t/τ)
            const voltageDischarging = V * Math.exp(-t / tau);

            // Time to reach 63.2% (one τ)
            const time63 = tau;

            // Time to reach 99% (5τ)
            const time99 = 5 * tau;

            setResult({
                mode: 'capacitor',
                chargeStored,
                capacitanceParallel,
                energyStored,
                tau,
                voltageCharging,
                voltageDischarging,
                time63,
                time99,
                percentCharged: (voltageCharging / V * 100)
            });
        } else if (mode === 'magnetism') {
            const B = parseFloat(magneticField);
            const v = parseFloat(velocity);
            const q = parseFloat(testCharge);
            const L = parseFloat(wireLength);
            const I = parseFloat(current);
            const theta = parseFloat(angle) * Math.PI / 180;
            const r = parseFloat(wireDistance);
            const N = parseFloat(turns);
            const dPhi = parseFloat(fluxChange);
            const dt = parseFloat(timeChange);
            const Lind = parseFloat(inductance);
            const f = parseFloat(frequency);
            const V = parseFloat(voltage);

            // Magnetic force on moving charge: F = qvB sin θ
            const forceOnCharge = Math.abs(q) * v * B * Math.sin(theta);

            // Magnetic force on wire: F = BIL sin θ
            const forceOnWire = B * I * L * Math.sin(theta);

            // Magnetic field of long straight wire: B = μ₀I/(2πr)
            const fieldFromWire = mu0 * I / (2 * Math.PI * r);

            // Magnetic field inside solenoid: B = μ₀nI
            const fieldSolenoid = mu0 * (N / L) * I;

            // Faraday's Law: ε = -N(dΦ/dt)
            const inducedEMF = N * dPhi / dt;

            // Inductance: V = L(dI/dt)
            const dIdt = V / Lind;

            // Energy in inductor: U = ½LI²
            const inductorEnergy = 0.5 * Lind * I * I;

            // Inductive reactance: X_L = 2πfL
            const XL = 2 * Math.PI * f * Lind;

            // Capacitive reactance: X_C = 1/(2πfC)
            const C = parseFloat(capacitance);
            const XC = 1 / (2 * Math.PI * f * C);

            // Impedance (RLC series): Z = √(R² + (X_L - X_C)²)
            const R = parseFloat(resistance);
            const impedance = Math.sqrt(R * R + Math.pow(XL - XC, 2));

            // Resonant frequency: f₀ = 1/(2π√LC)
            const resonantFreq = 1 / (2 * Math.PI * Math.sqrt(Lind * C));

            // Transformer: V₂/V₁ = N₂/N₁
            const N1 = parseFloat(primaryTurns);
            const N2 = parseFloat(secondaryTurns);
            const V1 = parseFloat(primaryVoltage);
            const V2 = V1 * (N2 / N1);
            const I2 = I * (N1 / N2); // Power conservation

            setResult({
                mode: 'magnetism',
                forceOnCharge,
                forceOnWire,
                fieldFromWire,
                fieldSolenoid,
                inducedEMF,
                dIdt,
                inductorEnergy,
                XL,
                XC,
                impedance,
                resonantFreq,
                transformerV2: V2,
                transformerI2: I2,
                turnsRatio: N2 / N1
            });
        }
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Electromagnetism Calculator</h2>
                <div className="mode-toggle">
                    <button className={mode === 'circuits' ? 'active' : ''} onClick={() => { setMode('circuits'); setResult(null); }}>Circuits & Power</button>
                    <button className={mode === 'electrostatics' ? 'active' : ''} onClick={() => { setMode('electrostatics'); setResult(null); }}>Electrostatics</button>
                    <button className={mode === 'capacitor' ? 'active' : ''} onClick={() => { setMode('capacitor'); setResult(null); }}>Capacitors & RC</button>
                    <button className={mode === 'magnetism' ? 'active' : ''} onClick={() => { setMode('magnetism'); setResult(null); }}>Magnetism & AC</button>
                </div>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    {mode === 'circuits' && (
                        <>
                            <p style={{ fontSize: '0.85em', color: '#666' }}>V = IR, P = IV = I²R = V²/R</p>
                            <div className="edu-row">
                                <div className="input-group"><label>Voltage V (V)</label><input type="number" value={voltage} onChange={(e) => setVoltage(e.target.value)} disabled={ohmSolve === 'V'} /></div>
                                <div className="input-group"><label>Current I (A)</label><input type="number" value={current} onChange={(e) => setCurrent(e.target.value)} disabled={ohmSolve === 'I'} /></div>
                                <div className="input-group"><label>Resistance R (Ω)</label><input type="number" value={resistance} onChange={(e) => setResistance(e.target.value)} disabled={ohmSolve === 'R'} /></div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group"><label>Time t (s)</label><input type="number" value={time} onChange={(e) => setTime(e.target.value)} step="0.001" /></div>
                                <div className="input-group">
                                    <label>Solve for</label>
                                    <select value={ohmSolve} onChange={(e) => setOhmSolve(e.target.value)}>
                                        <option value="V">Voltage (V)</option>
                                        <option value="I">Current (I)</option>
                                        <option value="R">Resistance (R)</option>
                                    </select>
                                </div>
                            </div>
                        </>
                    )}

                    {mode === 'electrostatics' && (
                        <>
                            <p style={{ fontSize: '0.85em', color: '#666' }}>F = kq₁q₂/r², E = kQ/r², V = kQ/r</p>
                            <div className="edu-row">
                                <div className="input-group"><label>Charge q₁ (C)</label><input type="number" value={charge1} onChange={(e) => setCharge1(e.target.value)} step="1e-9" /></div>
                                <div className="input-group"><label>Charge q₂ (C)</label><input type="number" value={charge2} onChange={(e) => setCharge2(e.target.value)} step="1e-9" /></div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group"><label>Distance r (m)</label><input type="number" value={distance} onChange={(e) => setDistance(e.target.value)} step="0.01" /></div>
                                <div className="input-group"><label>Test Charge q (C)</label><input type="number" value={testCharge} onChange={(e) => setTestCharge(e.target.value)} step="1e-12" /></div>
                            </div>
                        </>
                    )}

                    {mode === 'capacitor' && (
                        <>
                            <p style={{ fontSize: '0.85em', color: '#666' }}>C = Q/V, U = ½CV², τ = RC</p>
                            <div className="edu-row">
                                <div className="input-group"><label>Capacitance C (μF)</label><input type="number" value={capacitance * 1e6} onChange={(e) => setCapacitance(e.target.value * 1e-6)} /></div>
                                <div className="input-group"><label>Voltage V (V)</label><input type="number" value={voltage} onChange={(e) => setVoltage(e.target.value)} /></div>
                                <div className="input-group"><label>Resistance R (Ω)</label><input type="number" value={resistance} onChange={(e) => setResistance(e.target.value)} /></div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group"><label>Time t (ms)</label><input type="number" value={time * 1000} onChange={(e) => setTime(e.target.value / 1000)} /></div>
                                <div className="input-group"><label>Plate Area (m²)</label><input type="number" value={plateArea} onChange={(e) => setPlateArea(e.target.value)} step="0.001" /></div>
                                <div className="input-group"><label>Separation d (mm)</label><input type="number" value={plateSeparation * 1000} onChange={(e) => setPlateSeparation(e.target.value / 1000)} /></div>
                            </div>
                        </>
                    )}

                    {mode === 'magnetism' && (
                        <>
                            <p style={{ fontSize: '0.85em', color: '#666' }}>F = qvB, F = BIL, ε = -N(dΦ/dt), Z = √(R² + (X_L - X_C)²)</p>
                            <div className="edu-row">
                                <div className="input-group"><label>B Field (T)</label><input type="number" value={magneticField} onChange={(e) => setMagneticField(e.target.value)} step="0.01" /></div>
                                <div className="input-group"><label>Current I (A)</label><input type="number" value={current} onChange={(e) => setCurrent(e.target.value)} /></div>
                                <div className="input-group"><label>Velocity v (m/s)</label><input type="number" value={velocity} onChange={(e) => setVelocity(e.target.value)} /></div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group"><label>Wire Length L (m)</label><input type="number" value={wireLength} onChange={(e) => setWireLength(e.target.value)} step="0.01" /></div>
                                <div className="input-group"><label>Angle θ (°)</label><input type="number" value={angle} onChange={(e) => setAngle(e.target.value)} min="0" max="90" /></div>
                                <div className="input-group"><label>Turns N</label><input type="number" value={turns} onChange={(e) => setTurns(e.target.value)} /></div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group"><label>ΔΦ (Wb)</label><input type="number" value={fluxChange} onChange={(e) => setFluxChange(e.target.value)} step="0.001" /></div>
                                <div className="input-group"><label>Δt (ms)</label><input type="number" value={timeChange * 1000} onChange={(e) => setTimeChange(e.target.value / 1000)} /></div>
                                <div className="input-group"><label>Inductance L (mH)</label><input type="number" value={inductance * 1000} onChange={(e) => setInductance(e.target.value / 1000)} /></div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group"><label>Frequency f (Hz)</label><input type="number" value={frequency} onChange={(e) => setFrequency(e.target.value)} /></div>
                                <div className="input-group"><label>Resistance R (Ω)</label><input type="number" value={resistance} onChange={(e) => setResistance(e.target.value)} /></div>
                            </div>
                            <div className="edu-row" style={{ borderTop: '1px solid #ddd', paddingTop: '10px', marginTop: '10px' }}>
                                <div className="input-group"><label>Primary Turns N₁</label><input type="number" value={primaryTurns} onChange={(e) => setPrimaryTurns(e.target.value)} /></div>
                                <div className="input-group"><label>Secondary Turns N₂</label><input type="number" value={secondaryTurns} onChange={(e) => setSecondaryTurns(e.target.value)} /></div>
                                <div className="input-group"><label>Primary V₁ (V)</label><input type="number" value={primaryVoltage} onChange={(e) => setPrimaryVoltage(e.target.value)} /></div>
                            </div>
                        </>
                    )}

                    <button onClick={calculate} className="edu-action">Calculate</button>
                </div>

                {result && (
                    <div className="calculator-results">
                        <div className="edu-grid">
                            {result.mode === 'circuits' && (
                                <>
                                    <div className="result-card primary">
                                        <div className="result-label">{result.solvedLabel}</div>
                                        <div className="result-value primary-value">{result.solvedValue?.toFixed(4)} {result.solvedUnit}</div>
                                    </div>
                                    <div className="result-card primary">
                                        <div className="result-label">Power (P = IV)</div>
                                        <div className="result-value primary-value">{result.powerIV.toFixed(2)} W</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Power (I²R)</div>
                                        <div className="result-value">{result.powerI2R.toFixed(2)} W</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Power (V²/R)</div>
                                        <div className="result-value">{result.powerV2R.toFixed(2)} W</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Energy (E = Pt)</div>
                                        <div className="result-value">{result.energy.toFixed(4)} J</div>
                                    </div>
                                </>
                            )}
                            {result.mode === 'electrostatics' && (
                                <>
                                    <div className="result-card primary">
                                        <div className="result-label">Coulomb Force (F = kq₁q₂/r²)</div>
                                        <div className="result-value primary-value">{result.coulombForce.toExponential(3)} N</div>
                                        <div className="result-meta">{result.forceDirection}</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Electric Field (E = kQ/r²)</div>
                                        <div className="result-value">{result.electricField.toExponential(3)} N/C</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Electric Potential (V = kQ/r)</div>
                                        <div className="result-value">{result.electricPotential.toExponential(3)} V</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Potential Energy</div>
                                        <div className="result-value">{result.potentialEnergy.toExponential(3)} J</div>
                                    </div>
                                </>
                            )}
                            {result.mode === 'capacitor' && (
                                <>
                                    <div className="result-card primary">
                                        <div className="result-label">Charge Stored (Q = CV)</div>
                                        <div className="result-value primary-value">{(result.chargeStored * 1e6).toFixed(4)} μC</div>
                                    </div>
                                    <div className="result-card primary">
                                        <div className="result-label">Energy Stored (½CV²)</div>
                                        <div className="result-value primary-value">{(result.energyStored * 1000).toFixed(4)} mJ</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Time Constant (τ = RC)</div>
                                        <div className="result-value">{(result.tau * 1000).toFixed(4)} ms</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">V (charging) at t</div>
                                        <div className="result-value">{result.voltageCharging.toFixed(4)} V ({result.percentCharged.toFixed(1)}%)</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">V (discharging) at t</div>
                                        <div className="result-value">{result.voltageDischarging.toFixed(4)} V</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Parallel Plate C (ε₀A/d)</div>
                                        <div className="result-value">{(result.capacitanceParallel * 1e12).toFixed(2)} pF</div>
                                    </div>
                                </>
                            )}
                            {result.mode === 'magnetism' && (
                                <>
                                    <div className="result-card">
                                        <div className="result-label">Force on Charge (qvB)</div>
                                        <div className="result-value">{result.forceOnCharge.toExponential(3)} N</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Force on Wire (BIL)</div>
                                        <div className="result-value">{result.forceOnWire.toFixed(4)} N</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">B from Wire (μ₀I/2πr)</div>
                                        <div className="result-value">{(result.fieldFromWire * 1e6).toFixed(2)} μT</div>
                                    </div>
                                    <div className="result-card primary">
                                        <div className="result-label">Induced EMF (Faraday)</div>
                                        <div className="result-value primary-value">{result.inducedEMF.toFixed(2)} V</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Inductive Reactance X<sub>L</sub></div>
                                        <div className="result-value">{result.XL.toFixed(2)} Ω</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Capacitive Reactance X<sub>C</sub></div>
                                        <div className="result-value">{result.XC.toFixed(2)} Ω</div>
                                    </div>
                                    <div className="result-card primary">
                                        <div className="result-label">Impedance Z</div>
                                        <div className="result-value primary-value">{result.impedance.toFixed(2)} Ω</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Resonant Frequency</div>
                                        <div className="result-value">{result.resonantFreq.toFixed(2)} Hz</div>
                                    </div>
                                    <div className="result-card full-width" style={{ background: '#fef3c7' }}>
                                        <div className="result-label">Transformer Output</div>
                                        <div className="result-value">V₂ = {result.transformerV2.toFixed(2)} V (Turns ratio: {result.turnsRatio.toFixed(3)})</div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                )}

                <div style={{ marginTop: '20px', padding: '15px', background: '#f5f5f5', borderRadius: '8px', fontSize: '0.85em' }}>
                    <h4 style={{ margin: '0 0 10px 0' }}>Key Formulas</h4>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                        <div>
                            <strong>Circuits:</strong>
                            <ul style={{ margin: '5px 0', paddingLeft: '15px' }}>
                                <li>V = IR (Ohm's Law)</li>
                                <li>P = IV = I²R = V²/R</li>
                                <li>τ = RC, V = V₀(1-e^(-t/τ))</li>
                            </ul>
                        </div>
                        <div>
                            <strong>Magnetism:</strong>
                            <ul style={{ margin: '5px 0', paddingLeft: '15px' }}>
                                <li>F = qvB sin θ, F = BIL</li>
                                <li>ε = -N(dΦ/dt)</li>
                                <li>Z = √(R² + (X_L - X_C)²)</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ElectromagnetismCalculator;
