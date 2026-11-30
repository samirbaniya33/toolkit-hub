import { useState } from 'react';
import './EducationCalculator.css';

const WavesOpticsCalculator = () => {
    const [mode, setMode] = useState('waves'); // waves, sound, optics, interference

    // Wave Properties: v = fλ, T = 1/f
    const [waveSpeed, setWaveSpeed] = useState(343); // m/s (Sound)
    const [frequency, setFrequency] = useState(440); // Hz (A4)
    const [wavelength, setWavelength] = useState(0.78); // m
    const [period, setPeriod] = useState(0.00227); // s

    // Sound: Doppler, Intensity
    const [sourceFreq, setSourceFreq] = useState(440); // Hz
    const [sourceVel, setSourceVel] = useState(0); // m/s (positive = away)
    const [observerVel, setObserverVel] = useState(0); // m/s (positive = towards)
    const [soundPower, setSoundPower] = useState(0.1); // W
    const [distance, setDistance] = useState(1); // m
    const [refIntensity, setRefIntensity] = useState(1e-12); // W/m²

    // Geometric Optics: Snell's, Lens
    const [n1, setN1] = useState(1.00); // Air
    const [n2, setN2] = useState(1.50); // Glass
    const [angle1, setAngle1] = useState(30); // degrees
    const [focalLength, setFocalLength] = useState(10); // cm
    const [objectDist, setObjectDist] = useState(30); // cm
    const [imageDist, setImageDist] = useState(15); // cm
    const [objectHeight, setObjectHeight] = useState(5); // cm

    // Physical Optics
    const [slitDistance, setSlitDistance] = useState(0.0001); // m (d)
    const [screenDistance, setScreenDistance] = useState(1); // m (L)
    const [lightWavelength, setLightWavelength] = useState(500e-9); // m (green)
    const [fringeOrder, setFringeOrder] = useState(1); // m

    const [result, setResult] = useState(null);

    const calculate = () => {
        if (mode === 'waves') {
            const v = parseFloat(waveSpeed);
            const f = parseFloat(frequency);
            const lambda = parseFloat(wavelength);
            const T = parseFloat(period);

            // v = fλ
            const vCalc = f * lambda;
            const fCalc = v / lambda;
            const lambdaCalc = v / f;

            // T = 1/f
            const TCalc = 1 / f;

            // Angular frequency: ω = 2πf
            const omega = 2 * Math.PI * f;

            // Wave number: k = 2π/λ
            const k = 2 * Math.PI / lambda;

            setResult({
                mode: 'waves',
                vCalc,
                fCalc,
                lambdaCalc,
                TCalc,
                omega,
                k
            });
        } else if (mode === 'sound') {
            const f0 = parseFloat(sourceFreq);
            const vs = parseFloat(sourceVel);
            const vo = parseFloat(observerVel);
            const v = parseFloat(waveSpeed); // speed of sound
            const P = parseFloat(soundPower);
            const r = parseFloat(distance);
            const I0 = parseFloat(refIntensity);

            // Doppler Effect: f = f0 * (v + vo) / (v + vs)
            // Signs: vo positive towards source, vs positive away from observer
            // Standard convention: f = f0 ((v + vo) / (v - vs)) where both positive implies approaching
            // Let's stick to standard: v_obs > 0 (towards), v_source > 0 (towards)
            // Formula: f = f0 * (v + vo) / (v - vs)
            const dopplerFreq = f0 * ((v + vo) / (v - vs));

            // Intensity: I = P / (4πr²)
            const intensity = P / (4 * Math.PI * r * r);

            // Decibels: β = 10 log10(I/I0)
            const decibels = 10 * Math.log10(intensity / I0);

            setResult({
                mode: 'sound',
                dopplerFreq,
                intensity,
                decibels
            });
        } else if (mode === 'optics') {
            const n_1 = parseFloat(n1);
            const n_2 = parseFloat(n2);
            const theta1 = parseFloat(angle1) * Math.PI / 180;
            const f = parseFloat(focalLength);
            const do_val = parseFloat(objectDist);
            const ho = parseFloat(objectHeight);

            // Snell's Law: n1 sin(θ1) = n2 sin(θ2)
            const sinTheta2 = (n_1 * Math.sin(theta1)) / n_2;
            let theta2 = null;
            let criticalAngle = null;

            if (sinTheta2 <= 1) {
                theta2 = Math.asin(sinTheta2) * 180 / Math.PI;
            }

            // Critical Angle (if n1 > n2): θc = arcsin(n2/n1)
            if (n_1 > n_2) {
                criticalAngle = Math.asin(n_2 / n_1) * 180 / Math.PI;
            }

            // Mirror/Lens Equation: 1/f = 1/do + 1/di
            // Solve for di: 1/di = 1/f - 1/do
            const diInv = (1 / f) - (1 / do_val);
            const di = 1 / diInv;

            // Magnification: m = -di/do = hi/ho
            const m = -di / do_val;
            const hi = m * ho;

            setResult({
                mode: 'optics',
                theta2,
                criticalAngle,
                imageDistance: di,
                magnification: m,
                imageHeight: hi,
                imageType: di > 0 ? 'Real' : 'Virtual',
                orientation: m < 0 ? 'Inverted' : 'Upright'
            });
        } else if (mode === 'interference') {
            const d = parseFloat(slitDistance);
            const L = parseFloat(screenDistance);
            const lam = parseFloat(lightWavelength);
            const m = parseFloat(fringeOrder);

            // Young's Double Slit: y = mλL/d (bright fringe position)
            const fringePos = (m * lam * L) / d;

            // Angular position: sin θ = mλ/d
            const thetaRad = Math.asin((m * lam) / d);
            const thetaDeg = thetaRad * 180 / Math.PI;

            // Fringe spacing (Δy = λL/d)
            const fringeSpacing = (lam * L) / d;

            // Diffraction Grating (same formula for maxima, d = grating spacing)
            // Often specified in lines per mm -> d = 1/N

            setResult({
                mode: 'interference',
                fringePos,
                thetaDeg,
                fringeSpacing
            });
        }
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2> Waves & Optics Calculator</h2>
                <div className="mode-toggle">
                    <button className={mode === 'waves' ? 'active' : ''} onClick={() => { setMode('waves'); setResult(null); }}>Wave Properties</button>
                    <button className={mode === 'sound' ? 'active' : ''} onClick={() => { setMode('sound'); setResult(null); }}>Sound & Doppler</button>
                    <button className={mode === 'optics' ? 'active' : ''} onClick={() => { setMode('optics'); setResult(null); }}>Lenses & Snell's</button>
                    <button className={mode === 'interference' ? 'active' : ''} onClick={() => { setMode('interference'); setResult(null); }}>Interference</button>
                </div>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    {mode === 'waves' && (
                        <>
                            <p style={{ fontSize: '0.85em', color: '#666' }}>v = fλ, T = 1/f</p>
                            <div className="edu-row">
                                <div className="input-group"><label>Velocity v (m/s)</label><input type="number" value={waveSpeed} onChange={(e) => setWaveSpeed(e.target.value)} /></div>
                                <div className="input-group"><label>Frequency f (Hz)</label><input type="number" value={frequency} onChange={(e) => setFrequency(e.target.value)} /></div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group"><label>Wavelength λ (m)</label><input type="number" value={wavelength} onChange={(e) => setWavelength(e.target.value)} /></div>
                                <div className="input-group"><label>Period T (s)</label><input type="number" value={period} onChange={(e) => setPeriod(e.target.value)} /></div>
                            </div>
                        </>
                    )}

                    {mode === 'sound' && (
                        <>
                            <p style={{ fontSize: '0.85em', color: '#666' }}>Doppler & Decibels (v_sound ≈ 343 m/s)</p>
                            <div className="edu-row">
                                <div className="input-group"><label>Source Freq f₀ (Hz)</label><input type="number" value={sourceFreq} onChange={(e) => setSourceFreq(e.target.value)} /></div>
                                <div className="input-group"><label>Sound Speed v (m/s)</label><input type="number" value={waveSpeed} onChange={(e) => setWaveSpeed(e.target.value)} /></div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group"><label>Obs. Vel (m/s, +towards)</label><input type="number" value={observerVel} onChange={(e) => setObserverVel(e.target.value)} /></div>
                                <div className="input-group"><label>Src. Vel (m/s, +towards)</label><input type="number" value={sourceVel} onChange={(e) => setSourceVel(e.target.value)} /></div>
                            </div>
                            <div className="edu-row" style={{ borderTop: '1px solid #ddd', paddingTop: '10px', marginTop: '10px' }}>
                                <div className="input-group"><label>Sound Power (W)</label><input type="number" value={soundPower} onChange={(e) => setSoundPower(e.target.value)} /></div>
                                <div className="input-group"><label>Distance r (m)</label><input type="number" value={distance} onChange={(e) => setDistance(e.target.value)} /></div>
                            </div>
                        </>
                    )}

                    {mode === 'optics' && (
                        <>
                            <p style={{ fontSize: '0.85em', color: '#666' }}>n₁sinθ₁ = n₂sinθ₂, 1/f = 1/d₀ + 1/d</p>
                            <div className="edu-row">
                                <div className="input-group"><label>n₁ (Incident)</label><input type="number" value={n1} onChange={(e) => setN1(e.target.value)} step="0.01" /></div>
                                <div className="input-group"><label>Angle θ₁ (°)</label><input type="number" value={angle1} onChange={(e) => setAngle1(e.target.value)} /></div>
                                <div className="input-group"><label>n₂ (Refractive)</label><input type="number" value={n2} onChange={(e) => setN2(e.target.value)} step="0.01" /></div>
                            </div>
                            <div className="edu-row" style={{ borderTop: '1px solid #ddd', paddingTop: '10px', marginTop: '10px' }}>
                                <div className="input-group"><label>Focal Length f (cm)</label><input type="number" value={focalLength} onChange={(e) => setFocalLength(e.target.value)} /></div>
                                <div className="input-group"><label>Object Dist d₀ (cm)</label><input type="number" value={objectDist} onChange={(e) => setObjectDist(e.target.value)} /></div>
                                <div className="input-group"><label>Object Height h₀ (cm)</label><input type="number" value={objectHeight} onChange={(e) => setObjectHeight(e.target.value)} /></div>
                            </div>
                        </>
                    )}

                    {mode === 'interference' && (
                        <>
                            <p style={{ fontSize: '0.85em', color: '#666' }}>y = mλL/d, sin θ = mλ/d</p>
                            <div className="edu-row">
                                <div className="input-group"><label>λ (nm)</label><input type="number" value={lightWavelength * 1e9} onChange={(e) => setLightWavelength(e.target.value * 1e-9)} /></div>
                                <div className="input-group"><label>Order m (integer)</label><input type="number" value={fringeOrder} onChange={(e) => setFringeOrder(e.target.value)} step="1" /></div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group"><label>Slit Sep. d (mm)</label><input type="number" value={slitDistance * 1000} onChange={(e) => setSlitDistance(e.target.value / 1000)} step="0.01" /></div>
                                <div className="input-group"><label>Screen Dist L (m)</label><input type="number" value={screenDistance} onChange={(e) => setScreenDistance(e.target.value)} /></div>
                            </div>
                        </>
                    )}

                    <button onClick={calculate} className="edu-action">Calculate</button>
                </div>

                {result && (
                    <div className="calculator-results">
                        <div className="edu-grid">
                            {result.mode === 'waves' && (
                                <>
                                    <div className="result-card primary">
                                        <div className="result-label">Wave Speed (v = fλ)</div>
                                        <div className="result-value primary-value">{result.vCalc.toFixed(2)} m/s</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Wavelength (λ = v/f)</div>
                                        <div className="result-value">{result.lambdaCalc.toFixed(4)} m</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Frequency (f = v/λ)</div>
                                        <div className="result-value">{result.fCalc.toFixed(2)} Hz</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Period (T = 1/f)</div>
                                        <div className="result-value">{(result.TCalc * 1000).toFixed(4)} ms</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Angular Freq (ω)</div>
                                        <div className="result-value">{result.omega.toFixed(2)} rad/s</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Wave Number (k)</div>
                                        <div className="result-value">{result.k.toFixed(2)} rad/m</div>
                                    </div>
                                </>
                            )}
                            {result.mode === 'sound' && (
                                <>
                                    <div className="result-card primary">
                                        <div className="result-label">Observed Frequency</div>
                                        <div className="result-value primary-value">{result.dopplerFreq.toFixed(2)} Hz</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Frequency Shift</div>
                                        <div className="result-value">{(result.dopplerFreq - sourceFreq).toFixed(2)} Hz</div>
                                    </div>
                                    <div className="result-card primary">
                                        <div className="result-label">Sound Level (dB)</div>
                                        <div className="result-value primary-value">{result.decibels.toFixed(1)} dB</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Intensity (W/m²)</div>
                                        <div className="result-value">{result.intensity.toExponential(4)} W/m²</div>
                                    </div>
                                </>
                            )}
                            {result.mode === 'optics' && (
                                <>
                                    <div className="result-card primary">
                                        <div className="result-label">Refracted Angle θ₂</div>
                                        <div className="result-value primary-value">{result.theta2 ? result.theta2.toFixed(2) + '°' : 'Total Internal Reflection'}</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Critical Angle</div>
                                        <div className="result-value">{result.criticalAngle ? result.criticalAngle.toFixed(2) + '°' : 'N/A (n₁ < n₂)'}</div>
                                    </div>
                                    <div className="result-card primary">
                                        <div className="result-label">Image Distance d</div>
                                        <div className="result-value primary-value">{result.imageDistance.toFixed(2)} cm</div>
                                        <div className="result-meta">{result.imageType}</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Magnification m</div>
                                        <div className="result-value">{result.magnification.toFixed(2)}x</div>
                                        <div className="result-meta">{result.orientation}</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Image Height h</div>
                                        <div className="result-value">{result.imageHeight.toFixed(2)} cm</div>
                                    </div>
                                </>
                            )}
                            {result.mode === 'interference' && (
                                <>
                                    <div className="result-card primary">
                                        <div className="result-label">Fringe Position y</div>
                                        <div className="result-value primary-value">{(result.fringePos * 1000).toFixed(4)} mm</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Angular Position θ</div>
                                        <div className="result-value">{result.thetaDeg ? result.thetaDeg.toFixed(4) + '°' : 'Invalid'}</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Fringe Spacing Δy</div>
                                        <div className="result-value">{(result.fringeSpacing * 1000).toFixed(4)} mm</div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default WavesOpticsCalculator;
