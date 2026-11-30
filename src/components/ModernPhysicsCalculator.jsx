import { useState } from 'react';
import './EducationCalculator.css';

const ModernPhysicsCalculator = () => {
    const [mode, setMode] = useState('quantum'); // quantum, relativity, nuclear

    // Quantum: Photon, de Broglie, Bohr
    const [wavelength, setWavelength] = useState(500e-9); // m (500 nm)
    const [frequency, setFrequency] = useState(6e14); // Hz
    const [mass, setMass] = useState(9.109e-31); // kg (electron)
    const [velocity, setVelocity] = useState(1e6); // m/s
    const [principalN, setPrincipalN] = useState(1); // Bohr n
    const [atomicZ, setAtomicZ] = useState(1); // Hydrogen

    // Relativity
    const [velocityFraction, setVelocityFraction] = useState(0.9); // v/c
    const [properTime, setProperTime] = useState(1); // s
    const [properLength, setProperLength] = useState(1); // m
    const [restMass, setRestMass] = useState(1); // kg

    // Nuclear
    const [protons, setProtons] = useState(26); // Fe
    const [neutrons, setNeutrons] = useState(30); // Fe-56
    const [nuclearMass, setNuclearMass] = useState(55.934936); // u (Fe-56)
    const [initialAmount, setInitialAmount] = useState(1000); // atoms/grams
    const [halfLife, setHalfLife] = useState(5730); // years (C-14)
    const [time, setTime] = useState(11460); // years
    const [decayConstant, setDecayConstant] = useState(0);

    const [result, setResult] = useState(null);

    // Physical constants
    const h = 6.626e-34; // Planck's constant J⋅s
    const hbar = h / (2 * Math.PI); // Reduced Planck's constant
    const c = 2.998e8; // Speed of light m/s
    const eV = 1.602e-19; // Electron volt in J
    const me = 9.109e-31; // Electron mass kg
    const mp = 1.6726e-27; // Proton mass kg
    const mn = 1.6749e-27; // Neutron mass kg
    const u = 1.6605e-27; // Atomic mass unit kg
    const a0 = 5.292e-11; // Bohr radius m
    const k = 8.988e9; // Coulomb constant
    const e = 1.602e-19; // Elementary charge C

    const calculate = () => {
        if (mode === 'quantum') {
            const lambda = parseFloat(wavelength);
            const f = parseFloat(frequency);
            const m = parseFloat(mass);
            const v = parseFloat(velocity);
            const n = parseInt(principalN);
            const Z = parseInt(atomicZ);

            // Photon energy: E = hf = hc/λ
            const photonEnergyFromFreq = h * f;
            const photonEnergyFromWavelength = (h * c) / lambda;
            const photonEnergyEV = photonEnergyFromWavelength / eV;

            // Wavelength-frequency relationship: c = fλ
            const freqFromWavelength = c / lambda;
            const wavelengthFromFreq = c / f;

            // De Broglie wavelength: λ = h/p = h/(mv)
            const deBroglieWavelength = h / (m * v);
            const momentum = m * v;

            // Bohr model
            // Radius: rₙ = n²a₀/Z
            const bohrRadius = (n * n * a0) / Z;

            // Energy: Eₙ = -13.6 eV × Z²/n²
            const bohrEnergy = -13.6 * Z * Z / (n * n);

            // Velocity in Bohr orbit: v = (Z × c × α) / n where α ≈ 1/137
            const alpha = 1 / 137.036;
            const bohrVelocity = (Z * c * alpha) / n;

            // Rydberg formula: 1/λ = R_H × Z² × (1/n₁² - 1/n₂²)
            const R_H = 1.097e7; // Rydberg constant m⁻¹

            setResult({
                mode: 'quantum',
                photonEnergyFromFreq,
                photonEnergyFromWavelength,
                photonEnergyEV,
                freqFromWavelength,
                wavelengthFromFreq,
                deBroglieWavelength,
                momentum,
                bohrRadius,
                bohrEnergy,
                bohrVelocity
            });
        } else if (mode === 'relativity') {
            const beta = parseFloat(velocityFraction); // v/c
            const v = beta * c;
            const t0 = parseFloat(properTime);
            const L0 = parseFloat(properLength);
            const m0 = parseFloat(restMass);

            // Lorentz factor: γ = 1/√(1 - v²/c²)
            const gamma = 1 / Math.sqrt(1 - beta * beta);

            // Time dilation: Δt = γΔt₀
            const dilatedTime = gamma * t0;

            // Length contraction: L = L₀/γ
            const contractedLength = L0 / gamma;

            // Relativistic mass: m = γm₀
            const relativisticMass = gamma * m0;

            // Rest energy: E₀ = m₀c²
            const restEnergy = m0 * c * c;
            const restEnergyMeV = restEnergy / (eV * 1e6);

            // Total energy: E = γm₀c²
            const totalEnergy = gamma * m0 * c * c;
            const totalEnergyMeV = totalEnergy / (eV * 1e6);

            // Kinetic energy: KE = (γ - 1)m₀c²
            const kineticEnergy = (gamma - 1) * m0 * c * c;
            const kineticEnergyMeV = kineticEnergy / (eV * 1e6);

            // Relativistic momentum: p = γm₀v
            const relativisticMomentum = gamma * m0 * v;

            setResult({
                mode: 'relativity',
                beta,
                v,
                gamma,
                dilatedTime,
                contractedLength,
                relativisticMass,
                restEnergy,
                restEnergyMeV,
                totalEnergy,
                totalEnergyMeV,
                kineticEnergy,
                kineticEnergyMeV,
                relativisticMomentum
            });
        } else if (mode === 'nuclear') {
            const Z = parseInt(protons);
            const N = parseInt(neutrons);
            const A = Z + N; // Mass number
            const M = parseFloat(nuclearMass); // in u
            const N0 = parseFloat(initialAmount);
            const t12 = parseFloat(halfLife);
            const t = parseFloat(time);

            // Nuclear binding energy
            // B = (Z×m_p + N×m_n - M_nucleus)c²
            const massDefect = (Z * 1.007825 + N * 1.008665 - M); // in u
            const bindingEnergy = massDefect * 931.5; // MeV (1 u = 931.5 MeV/c²)
            const bindingEnergyPerNucleon = bindingEnergy / A;

            // Decay constant: λ = ln(2)/t₁/₂
            const lambda = Math.log(2) / t12;

            // Radioactive decay: N(t) = N₀e^(-λt)
            const remaining = N0 * Math.exp(-lambda * t);
            const decayed = N0 - remaining;
            const percentRemaining = (remaining / N0) * 100;

            // Number of half-lives
            const numHalfLives = t / t12;
            const remainingFromHalfLives = N0 * Math.pow(0.5, numHalfLives);

            // Activity: A = λN
            const activity = lambda * remaining;

            // Mean lifetime: τ = 1/λ
            const meanLifetime = 1 / lambda;

            setResult({
                mode: 'nuclear',
                A,
                massDefect,
                bindingEnergy,
                bindingEnergyPerNucleon,
                lambda,
                remaining,
                decayed,
                percentRemaining,
                numHalfLives,
                remainingFromHalfLives,
                activity,
                meanLifetime
            });
        }
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2> Modern Physics Calculator</h2>
                <div className="mode-toggle">
                    <button className={mode === 'quantum' ? 'active' : ''} onClick={() => { setMode('quantum'); setResult(null); }}>Quantum & Atomic</button>
                    <button className={mode === 'relativity' ? 'active' : ''} onClick={() => { setMode('relativity'); setResult(null); }}>Relativity</button>
                    <button className={mode === 'nuclear' ? 'active' : ''} onClick={() => { setMode('nuclear'); setResult(null); }}>Nuclear</button>
                </div>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    {mode === 'quantum' && (
                        <>
                            <p style={{ fontSize: '0.85em', color: '#666' }}>E = hf = hc/λ, λ = h/mv, rₙ = n²a₀/Z</p>
                            <div className="edu-row">
                                <div className="input-group"><label>Wavelength λ (nm)</label><input type="number" value={wavelength * 1e9} onChange={(e) => setWavelength(e.target.value * 1e-9)} /></div>
                                <div className="input-group"><label>Frequency f (×10¹⁴ Hz)</label><input type="number" value={frequency / 1e14} onChange={(e) => setFrequency(e.target.value * 1e14)} step="0.1" /></div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group"><label>Particle Mass m (×10⁻³¹ kg)</label><input type="number" value={mass / 1e-31} onChange={(e) => setMass(e.target.value * 1e-31)} step="0.1" /></div>
                                <div className="input-group"><label>Velocity v (×10⁶ m/s)</label><input type="number" value={velocity / 1e6} onChange={(e) => setVelocity(e.target.value * 1e6)} step="0.1" /></div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group"><label>Principal Quantum n</label><input type="number" value={principalN} onChange={(e) => setPrincipalN(e.target.value)} min="1" max="10" /></div>
                                <div className="input-group"><label>Atomic Number Z</label><input type="number" value={atomicZ} onChange={(e) => setAtomicZ(e.target.value)} min="1" /></div>
                            </div>
                        </>
                    )}

                    {mode === 'relativity' && (
                        <>
                            <p style={{ fontSize: '0.85em', color: '#666' }}>γ = 1/√(1-v²/c²), E = mc², E = γm₀c²</p>
                            <div className="edu-row">
                                <div className="input-group"><label>Velocity (v/c)</label><input type="number" value={velocityFraction} onChange={(e) => setVelocityFraction(e.target.value)} step="0.01" min="0" max="0.9999" /></div>
                                <div className="input-group"><label>Proper Time t₀ (s)</label><input type="number" value={properTime} onChange={(e) => setProperTime(e.target.value)} /></div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group"><label>Proper Length L₀ (m)</label><input type="number" value={properLength} onChange={(e) => setProperLength(e.target.value)} /></div>
                                <div className="input-group"><label>Rest Mass m₀ (kg)</label><input type="number" value={restMass} onChange={(e) => setRestMass(e.target.value)} /></div>
                            </div>
                        </>
                    )}

                    {mode === 'nuclear' && (
                        <>
                            <p style={{ fontSize: '0.85em', color: '#666' }}>B = Δm×c², N = N₀e^(-λt), t₁/₂ = ln(2)/λ</p>
                            <div className="edu-row">
                                <div className="input-group"><label>Protons (Z)</label><input type="number" value={protons} onChange={(e) => setProtons(e.target.value)} /></div>
                                <div className="input-group"><label>Neutrons (N)</label><input type="number" value={neutrons} onChange={(e) => setNeutrons(e.target.value)} /></div>
                                <div className="input-group"><label>Nuclear Mass (u)</label><input type="number" value={nuclearMass} onChange={(e) => setNuclearMass(e.target.value)} step="0.001" /></div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group"><label>Initial Amount N₀</label><input type="number" value={initialAmount} onChange={(e) => setInitialAmount(e.target.value)} /></div>
                                <div className="input-group"><label>Half-Life t₁/₂</label><input type="number" value={halfLife} onChange={(e) => setHalfLife(e.target.value)} /></div>
                                <div className="input-group"><label>Time t (same units)</label><input type="number" value={time} onChange={(e) => setTime(e.target.value)} /></div>
                            </div>
                        </>
                    )}

                    <button onClick={calculate} className="edu-action">Calculate</button>
                </div>

                {result && (
                    <div className="calculator-results">
                        <div className="edu-grid">
                            {result.mode === 'quantum' && (
                                <>
                                    <div className="result-card primary">
                                        <div className="result-label">Photon Energy (E = hc/λ)</div>
                                        <div className="result-value primary-value">{result.photonEnergyEV.toFixed(4)} eV</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Photon Energy (J)</div>
                                        <div className="result-value">{result.photonEnergyFromWavelength.toExponential(3)} J</div>
                                    </div>
                                    <div className="result-card primary">
                                        <div className="result-label">De Broglie Wavelength</div>
                                        <div className="result-value primary-value">{(result.deBroglieWavelength * 1e12).toFixed(4)} pm</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Momentum (p = mv)</div>
                                        <div className="result-value">{result.momentum.toExponential(3)} kg⋅m/s</div>
                                    </div>
                                    <div className="result-card full-width" style={{ background: '#e0f2fe' }}>
                                        <div className="result-label"> Bohr Model</div>
                                    </div>
                                    <div className="result-card primary">
                                        <div className="result-label">Bohr Radius (rₙ = n²a₀/Z)</div>
                                        <div className="result-value primary-value">{(result.bohrRadius * 1e10).toFixed(4)} Å</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Orbit Energy</div>
                                        <div className="result-value">{result.bohrEnergy.toFixed(4)} eV</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Electron Velocity</div>
                                        <div className="result-value">{(result.bohrVelocity / 1e6).toFixed(4)} ×10⁶ m/s</div>
                                    </div>
                                </>
                            )}
                            {result.mode === 'relativity' && (
                                <>
                                    <div className="result-card primary">
                                        <div className="result-label">Lorentz Factor (γ)</div>
                                        <div className="result-value primary-value">{result.gamma.toFixed(6)}</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Velocity</div>
                                        <div className="result-value">{(result.v / 1e8).toFixed(4)} ×10⁸ m/s</div>
                                    </div>
                                    <div className="result-card primary">
                                        <div className="result-label">Time Dilation (Δt = γΔt₀)</div>
                                        <div className="result-value primary-value">{result.dilatedTime.toFixed(4)} s</div>
                                    </div>
                                    <div className="result-card primary">
                                        <div className="result-label">Length Contraction (L = L₀/γ)</div>
                                        <div className="result-value primary-value">{result.contractedLength.toFixed(4)} m</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Rest Energy (E₀ = m₀c²)</div>
                                        <div className="result-value">{result.restEnergyMeV.toExponential(3)} MeV</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Total Energy (E = γm₀c²)</div>
                                        <div className="result-value">{result.totalEnergyMeV.toExponential(3)} MeV</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Kinetic Energy (γ-1)m₀c²</div>
                                        <div className="result-value">{result.kineticEnergyMeV.toExponential(3)} MeV</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Relativistic Momentum</div>
                                        <div className="result-value">{result.relativisticMomentum.toExponential(3)} kg⋅m/s</div>
                                    </div>
                                </>
                            )}
                            {result.mode === 'nuclear' && (
                                <>
                                    <div className="result-card">
                                        <div className="result-label">Mass Number (A = Z + N)</div>
                                        <div className="result-value">{result.A}</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Mass Defect (Δm)</div>
                                        <div className="result-value">{result.massDefect.toFixed(6)} u</div>
                                    </div>
                                    <div className="result-card primary">
                                        <div className="result-label">Binding Energy</div>
                                        <div className="result-value primary-value">{result.bindingEnergy.toFixed(2)} MeV</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">B/A (per nucleon)</div>
                                        <div className="result-value">{result.bindingEnergyPerNucleon.toFixed(4)} MeV</div>
                                    </div>
                                    <div className="result-card full-width" style={{ background: '#fef3c7' }}>
                                        <div className="result-label"> Radioactive Decay</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Decay Constant (λ)</div>
                                        <div className="result-value">{result.lambda.toExponential(4)}</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Mean Lifetime (τ = 1/λ)</div>
                                        <div className="result-value">{result.meanLifetime.toFixed(2)}</div>
                                    </div>
                                    <div className="result-card primary">
                                        <div className="result-label">Remaining N(t) = N₀e^(-λt)</div>
                                        <div className="result-value primary-value">{result.remaining.toFixed(2)} ({result.percentRemaining.toFixed(2)}%)</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Half-Lives Elapsed</div>
                                        <div className="result-value">{result.numHalfLives.toFixed(2)}</div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                )}

                <div style={{ marginTop: '20px', padding: '15px', background: '#f5f5f5', borderRadius: '8px', fontSize: '0.85em' }}>
                    <h4 style={{ margin: '0 0 10px 0' }}>Key Constants & Formulas</h4>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                        <div>
                            <strong>Constants:</strong>
                            <ul style={{ margin: '5px 0', paddingLeft: '15px', fontSize: '0.9em' }}>
                                <li>h = 6.626×10⁻³⁴ J⋅s</li>
                                <li>c = 2.998×10⁸ m/s</li>
                                <li>a₀ = 0.529 Å</li>
                                <li>1 u = 931.5 MeV/c²</li>
                            </ul>
                        </div>
                        <div>
                            <strong>Formulas:</strong>
                            <ul style={{ margin: '5px 0', paddingLeft: '15px', fontSize: '0.9em' }}>
                                <li>E = hf = hc/λ</li>
                                <li>λ = h/p = h/(mv)</li>
                                <li>E = mc², γ = 1/√(1-v²/c²)</li>
                                <li>N = N₀e^(-λt), t₁/₂ = ln(2)/λ</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ModernPhysicsCalculator;
