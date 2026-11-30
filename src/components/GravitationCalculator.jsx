import { useState } from 'react';
import './EducationCalculator.css';

const GravitationCalculator = () => {
    const [mode, setMode] = useState('gravity'); // gravity, orbital, kepler

    // Gravitational force & Surface gravity
    const [mass1, setMass1] = useState(5.972e24); // kg (Earth)
    const [mass2, setMass2] = useState(1000); // kg
    const [distance, setDistance] = useState(6.371e6); // m (Earth radius)
    const [radius, setRadius] = useState(6.371e6); // m (Earth radius)

    // Orbital mechanics
    const [orbitalRadius, setOrbitalRadius] = useState(4.22e8); // m (geostationary ~42,200 km)
    const [altitude, setAltitude] = useState(400000); // m (ISS altitude ~400 km)
    const [centralMass, setCentralMass] = useState(5.972e24); // kg (Earth)
    const [planetRadius, setPlanetRadius] = useState(6.371e6); // m

    // Kepler's Law
    const [semiMajorAxis, setSemiMajorAxis] = useState(1.496e11); // m (1 AU)
    const [period1, setPeriod1] = useState(365.25); // days (Earth)
    const [semiMajorAxis1, setSemiMajorAxis1] = useState(1); // AU (Earth)

    const [result, setResult] = useState(null);

    const G = 6.674e-11; // Gravitational constant N⋅m²/kg²

    // Celestial body data
    const celestialBodies = {
        sun: { name: 'Sun', mass: 1.989e30, radius: 6.96e8 },
        earth: { name: 'Earth', mass: 5.972e24, radius: 6.371e6 },
        moon: { name: 'Moon', mass: 7.342e22, radius: 1.737e6 },
        mars: { name: 'Mars', mass: 6.417e23, radius: 3.39e6 },
        jupiter: { name: 'Jupiter', mass: 1.898e27, radius: 6.99e7 },
        saturn: { name: 'Saturn', mass: 5.683e26, radius: 5.82e7 },
    };

    const calculate = () => {
        if (mode === 'gravity') {
            const M = parseFloat(mass1);
            const m = parseFloat(mass2);
            const r = parseFloat(distance);
            const R = parseFloat(radius);

            // Gravitational force: F = GMm/r²
            const gravitationalForce = (G * M * m) / (r * r);

            // Surface gravity: g = GM/R²
            const surfaceGravity = (G * M) / (R * R);
            const surfaceGravityG = surfaceGravity / 9.8; // in Earth g's

            // Gravitational potential: U = -GMm/r
            const gravitationalPotential = -(G * M * m) / r;

            // Gravitational field strength: g = GM/r²
            const fieldStrength = (G * M) / (r * r);

            // Weight on surface: W = mg
            const weight = m * surfaceGravity;

            // Acceleration due to gravity at distance r
            const gAtDistance = (G * M) / (r * r);

            // Gravitational binding energy: U = -3GM²/(5R) (uniform sphere)
            const bindingEnergy = -(3 * G * M * M) / (5 * R);

            setResult({
                mode: 'gravity',
                gravitationalForce,
                surfaceGravity,
                surfaceGravityG,
                gravitationalPotential,
                fieldStrength,
                weight,
                gAtDistance,
                bindingEnergy
            });
        } else if (mode === 'orbital') {
            const M = parseFloat(centralMass);
            const r = parseFloat(orbitalRadius);
            const h = parseFloat(altitude);
            const R = parseFloat(planetRadius);

            // Total orbital radius = planet radius + altitude
            const totalR = R + h;

            // Orbital velocity: v = √(GM/r)
            const orbitalVelocity = Math.sqrt((G * M) / r);
            const orbitalVelocityFromAlt = Math.sqrt((G * M) / totalR);

            // Escape velocity: v_e = √(2GM/r)
            const escapeVelocity = Math.sqrt((2 * G * M) / r);
            const escapeVelocityFromSurface = Math.sqrt((2 * G * M) / R);

            // Orbital period: T = 2π√(r³/GM)
            const orbitalPeriod = 2 * Math.PI * Math.sqrt((r * r * r) / (G * M));
            const orbitalPeriodFromAlt = 2 * Math.PI * Math.sqrt((totalR * totalR * totalR) / (G * M));

            // Orbital energy: E = -GMm/(2r) (per unit mass, m=1)
            const orbitalEnergy = -(G * M) / (2 * r);

            // Angular velocity: ω = √(GM/r³)
            const angularVelocity = Math.sqrt((G * M) / (r * r * r));

            // Ratio of escape to orbital velocity
            const velocityRatio = escapeVelocity / orbitalVelocity;

            // Geostationary orbit check (for Earth, T ≈ 24 hours)
            const geoRadius = Math.pow((G * M * (24 * 3600) * (24 * 3600)) / (4 * Math.PI * Math.PI), 1 / 3);

            setResult({
                mode: 'orbital',
                orbitalVelocity,
                orbitalVelocityFromAlt,
                escapeVelocity,
                escapeVelocityFromSurface,
                orbitalPeriod,
                orbitalPeriodFromAlt,
                orbitalEnergy,
                angularVelocity,
                velocityRatio,
                geoRadius,
                totalR
            });
        } else if (mode === 'kepler') {
            const a = parseFloat(semiMajorAxis);
            const M = parseFloat(centralMass);
            const T1 = parseFloat(period1);
            const a1 = parseFloat(semiMajorAxis1);

            // Kepler's Third Law: T² = (4π²/GM)a³
            // Or: T₁²/T₂² = a₁³/a₂³
            const periodFromAxis = 2 * Math.PI * Math.sqrt((a * a * a) / (G * M));
            const periodDays = periodFromAxis / (24 * 3600);
            const periodYears = periodFromAxis / (365.25 * 24 * 3600);

            // Kepler constant: T²/a³ = 4π²/(GM)
            const keplerConstant = (4 * Math.PI * Math.PI) / (G * M);

            // Calculate a₂ from T₁, a₁, T₂ (if T₂ = period from UI)
            // a₂³/a₁³ = T₂²/T₁²

            // Mean motion: n = 2π/T = √(GM/a³)
            const meanMotion = Math.sqrt((G * M) / (a * a * a));

            // Orbital velocity at perihelion and aphelion (assuming e = 0 for circular)
            const vCircular = Math.sqrt((G * M) / a);

            // For elliptical orbit with eccentricity:
            const eccentricity = 0.0167; // Earth's approximate
            const perihelion = a * (1 - eccentricity);
            const aphelion = a * (1 + eccentricity);
            const vPerihelion = Math.sqrt((G * M) * (2 / perihelion - 1 / a));
            const vAphelion = Math.sqrt((G * M) * (2 / aphelion - 1 / a));

            // Vis-viva equation: v² = GM(2/r - 1/a)

            // Schwarzschild radius: r_s = 2GM/c²
            const c = 2.998e8;
            const schwarzschildRadius = (2 * G * M) / (c * c);

            setResult({
                mode: 'kepler',
                periodFromAxis,
                periodDays,
                periodYears,
                keplerConstant,
                meanMotion,
                vCircular,
                perihelion,
                aphelion,
                vPerihelion,
                vAphelion,
                schwarzschildRadius
            });
        }
    };

    const setPreset = (body) => {
        const data = celestialBodies[body];
        setMass1(data.mass);
        setRadius(data.radius);
        setPlanetRadius(data.radius);
        setCentralMass(data.mass);
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2> Gravitation & Orbital Calculator</h2>
                <div className="mode-toggle">
                    <button className={mode === 'gravity' ? 'active' : ''} onClick={() => { setMode('gravity'); setResult(null); }}>Gravity</button>
                    <button className={mode === 'orbital' ? 'active' : ''} onClick={() => { setMode('orbital'); setResult(null); }}>Orbital Mechanics</button>
                    <button className={mode === 'kepler' ? 'active' : ''} onClick={() => { setMode('kepler'); setResult(null); }}>Kepler's Laws</button>
                </div>
            </div>
            <div className="calculator-body">
                <div style={{ marginBottom: '15px' }}>
                    <label style={{ fontSize: '0.85em', marginRight: '10px' }}>Presets:</label>
                    {Object.entries(celestialBodies).map(([key, body]) => (
                        <button key={key} onClick={() => setPreset(key)} style={{ marginRight: '5px', padding: '4px 8px', fontSize: '0.8em' }}>{body.name}</button>
                    ))}
                </div>

                <div className="calculator-inputs">
                    {mode === 'gravity' && (
                        <>
                            <p style={{ fontSize: '0.85em', color: '#666' }}>F = GMm/r², g = GM/R²</p>
                            <div className="edu-row">
                                <div className="input-group"><label>Mass M (kg)</label><input type="number" value={mass1} onChange={(e) => setMass1(e.target.value)} /></div>
                                <div className="input-group"><label>Mass m (kg)</label><input type="number" value={mass2} onChange={(e) => setMass2(e.target.value)} /></div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group"><label>Distance r (m)</label><input type="number" value={distance} onChange={(e) => setDistance(e.target.value)} /></div>
                                <div className="input-group"><label>Body Radius R (m)</label><input type="number" value={radius} onChange={(e) => setRadius(e.target.value)} /></div>
                            </div>
                        </>
                    )}

                    {mode === 'orbital' && (
                        <>
                            <p style={{ fontSize: '0.85em', color: '#666' }}>v = √(GM/r), v_e = √(2GM/r), T = 2π√(r³/GM)</p>
                            <div className="edu-row">
                                <div className="input-group"><label>Central Mass M (kg)</label><input type="number" value={centralMass} onChange={(e) => setCentralMass(e.target.value)} /></div>
                                <div className="input-group"><label>Planet Radius R (m)</label><input type="number" value={planetRadius} onChange={(e) => setPlanetRadius(e.target.value)} /></div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group"><label>Orbital Radius r (m)</label><input type="number" value={orbitalRadius} onChange={(e) => setOrbitalRadius(e.target.value)} /></div>
                                <div className="input-group"><label>Altitude h (m)</label><input type="number" value={altitude} onChange={(e) => setAltitude(e.target.value)} /></div>
                            </div>
                        </>
                    )}

                    {mode === 'kepler' && (
                        <>
                            <p style={{ fontSize: '0.85em', color: '#666' }}>T² = (4π²/GM)a³, Kepler's Third Law</p>
                            <div className="edu-row">
                                <div className="input-group"><label>Central Mass M (kg)</label><input type="number" value={centralMass} onChange={(e) => setCentralMass(e.target.value)} /></div>
                                <div className="input-group"><label>Semi-Major Axis a (m)</label><input type="number" value={semiMajorAxis} onChange={(e) => setSemiMajorAxis(e.target.value)} /></div>
                            </div>
                        </>
                    )}

                    <button onClick={calculate} className="edu-action">Calculate</button>
                </div>

                {result && (
                    <div className="calculator-results">
                        <div className="edu-grid">
                            {result.mode === 'gravity' && (
                                <>
                                    <div className="result-card primary">
                                        <div className="result-label">Gravitational Force (GMm/r²)</div>
                                        <div className="result-value primary-value">{result.gravitationalForce.toExponential(4)} N</div>
                                    </div>
                                    <div className="result-card primary">
                                        <div className="result-label">Surface Gravity (g = GM/R²)</div>
                                        <div className="result-value primary-value">{result.surfaceGravity.toFixed(4)} m/s²</div>
                                        <div className="result-meta">{result.surfaceGravityG.toFixed(4)} g</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Field Strength at r</div>
                                        <div className="result-value">{result.gAtDistance.toFixed(4)} m/s²</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Gravitational Potential (U = -GMm/r)</div>
                                        <div className="result-value">{result.gravitationalPotential.toExponential(4)} J</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Weight on Surface</div>
                                        <div className="result-value">{result.weight.toFixed(2)} N</div>
                                    </div>
                                </>
                            )}
                            {result.mode === 'orbital' && (
                                <>
                                    <div className="result-card primary">
                                        <div className="result-label">Orbital Velocity (v = √(GM/r))</div>
                                        <div className="result-value primary-value">{(result.orbitalVelocity / 1000).toFixed(4)} km/s</div>
                                    </div>
                                    <div className="result-card primary">
                                        <div className="result-label">Escape Velocity (v_e = √(2GM/r))</div>
                                        <div className="result-value primary-value">{(result.escapeVelocity / 1000).toFixed(4)} km/s</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Escape from Surface</div>
                                        <div className="result-value">{(result.escapeVelocityFromSurface / 1000).toFixed(4)} km/s</div>
                                    </div>
                                    <div className="result-card primary">
                                        <div className="result-label">Orbital Period</div>
                                        <div className="result-value primary-value">{(result.orbitalPeriod / 3600).toFixed(4)} hours</div>
                                        <div className="result-meta">{(result.orbitalPeriod / 86400).toFixed(4)} days</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Period from Altitude</div>
                                        <div className="result-value">{(result.orbitalPeriodFromAlt / 60).toFixed(2)} minutes</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">v_escape / v_orbital</div>
                                        <div className="result-value">{result.velocityRatio.toFixed(4)} (= √2)</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Geostationary Radius</div>
                                        <div className="result-value">{(result.geoRadius / 1e6).toFixed(2)} km</div>
                                    </div>
                                </>
                            )}
                            {result.mode === 'kepler' && (
                                <>
                                    <div className="result-card primary">
                                        <div className="result-label">Orbital Period (T)</div>
                                        <div className="result-value primary-value">{result.periodDays.toFixed(4)} days</div>
                                        <div className="result-meta">{result.periodYears.toFixed(4)} years</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Period in seconds</div>
                                        <div className="result-value">{result.periodFromAxis.toExponential(4)} s</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Mean Motion (n = 2π/T)</div>
                                        <div className="result-value">{result.meanMotion.toExponential(4)} rad/s</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Circular Orbit Velocity</div>
                                        <div className="result-value">{(result.vCircular / 1000).toFixed(4)} km/s</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">v at Perihelion (e=0.0167)</div>
                                        <div className="result-value">{(result.vPerihelion / 1000).toFixed(4)} km/s</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">v at Aphelion</div>
                                        <div className="result-value">{(result.vAphelion / 1000).toFixed(4)} km/s</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Schwarzschild Radius</div>
                                        <div className="result-value">{result.schwarzschildRadius.toExponential(4)} m</div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                )}

                <div style={{ marginTop: '20px', padding: '15px', background: '#f5f5f5', borderRadius: '8px', fontSize: '0.85em' }}>
                    <h4 style={{ margin: '0 0 10px 0' }}>Celestial Body Data</h4>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9em' }}>
                        <thead><tr style={{ background: '#e0e0e0' }}><th style={{ padding: '4px' }}>Body</th><th>Mass (kg)</th><th>Radius (km)</th><th>g (m/s²)</th></tr></thead>
                        <tbody>
                            {Object.values(celestialBodies).map((b, i) => (
                                <tr key={i}>
                                    <td style={{ padding: '4px', border: '1px solid #ddd' }}>{b.name}</td>
                                    <td style={{ border: '1px solid #ddd', textAlign: 'center' }}>{b.mass.toExponential(2)}</td>
                                    <td style={{ border: '1px solid #ddd', textAlign: 'center' }}>{(b.radius / 1000).toFixed(0)}</td>
                                    <td style={{ border: '1px solid #ddd', textAlign: 'center' }}>{((G * b.mass) / (b.radius * b.radius)).toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default GravitationCalculator;
