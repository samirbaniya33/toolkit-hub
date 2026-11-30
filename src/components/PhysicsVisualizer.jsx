import { useState, useEffect, useRef } from 'react';
import './EducationCalculator.css';

const PhysicsVisualizer = () => {
    const [mode, setMode] = useState('projectile'); // projectile, shm, vectors, waves, optics, efield, fbd
    const canvasRef = useRef(null);
    const animationRef = useRef(null);

    // Projectile State
    const [projV0, setProjV0] = useState(50);
    const [projAngle, setProjAngle] = useState(45);

    // SHM State
    const [shmA, setShmA] = useState(50);
    const [shmK, setShmK] = useState(10);
    const [shmM, setShmM] = useState(1);

    // Vectors State
    const [vec1Mag, setVec1Mag] = useState(100);
    const [vec1Ang, setVec1Ang] = useState(0);
    const [vec2Mag, setVec2Mag] = useState(100);
    const [vec2Ang, setVec2Ang] = useState(90);

    // Waves State
    const [waveFreq, setWaveFreq] = useState(1);
    const [waveAmp, setWaveAmp] = useState(50);
    const [waveLen, setWaveLen] = useState(100);

    // Optics State (Ray Diagram)
    const [opticsF, setOpticsF] = useState(100); // focal length
    const [opticsDo, setOpticsDo] = useState(200); // object distance
    const [opticsHo, setOpticsHo] = useState(50); // object height

    // Electric Field State
    const [charge1, setCharge1] = useState(1); // +1 or -1
    const [charge2, setCharge2] = useState(-1);

    // Free Body Diagram State
    const [fbdMass, setFbdMass] = useState(10);
    const [fbdAngle, setFbdAngle] = useState(30); // Incline
    const [fbdMu, setFbdMu] = useState(0.3); // Friction
    const [fbdApplied, setFbdApplied] = useState(50);

    const draw = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;
        ctx.clearRect(0, 0, width, height);

        // Helper: Draw Arrow
        const drawArrow = (fromX, fromY, toX, toY, color = 'black', label = '') => {
            const headlen = 10;
            const dx = toX - fromX;
            const dy = toY - fromY;
            const angle = Math.atan2(dy, dx);
            ctx.beginPath();
            ctx.moveTo(fromX, fromY);
            ctx.lineTo(toX, toY);
            ctx.strokeStyle = color;
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(toX, toY);
            ctx.lineTo(toX - headlen * Math.cos(angle - Math.PI / 6), toY - headlen * Math.sin(angle - Math.PI / 6));
            ctx.lineTo(toX - headlen * Math.cos(angle + Math.PI / 6), toY - headlen * Math.sin(angle + Math.PI / 6));
            ctx.lineTo(toX, toY);
            ctx.fillStyle = color;
            ctx.fill();
            if (label) {
                ctx.fillStyle = color;
                ctx.font = '14px Arial';
                ctx.fillText(label, toX + 5, toY - 5);
            }
        };

        if (mode === 'projectile') {
            // Draw axes
            ctx.strokeStyle = '#888';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(50, height - 50);
            ctx.lineTo(width - 50, height - 50); // X axis
            ctx.moveTo(50, height - 50);
            ctx.lineTo(50, 50); // Y axis
            ctx.stroke();

            const g = 9.8;
            const v0 = parseFloat(projV0);
            const theta = parseFloat(projAngle) * Math.PI / 180;

            // Trajectory
            ctx.beginPath();
            ctx.strokeStyle = 'blue';
            ctx.lineWidth = 2;
            let startX = 50;
            let startY = height - 50;

            const totalTime = (2 * v0 * Math.sin(theta)) / g;

            for (let t = 0; t <= totalTime; t += 0.1) {
                const x = v0 * Math.cos(theta) * t;
                const y = v0 * Math.sin(theta) * t - 0.5 * g * t * t;
                // Scale factor for visualization
                const scale = 3;
                ctx.lineTo(startX + x * scale, startY - y * scale);
            }
            ctx.stroke();

            // Draw Range and Max Height
            const R = (v0 * v0 * Math.sin(2 * theta)) / g;
            const H = (v0 * v0 * Math.sin(theta) * Math.sin(theta)) / (2 * g);

            ctx.fillStyle = '#333';
            ctx.fillText(`Range: ${R.toFixed(1)} m`, 200, 50);
            ctx.fillText(`Max Height: ${H.toFixed(1)} m`, 200, 70);

        } else if (mode === 'shm') {
            const time = Date.now() / 1000;
            const omega = Math.sqrt(shmK / shmM);

            // Draw axes
            ctx.beginPath();
            ctx.moveTo(50, height / 2);
            ctx.lineTo(width - 50, height / 2);
            ctx.stroke();

            // Plot Sine Wave (Displacement vs Time scale)
            ctx.beginPath();
            ctx.strokeStyle = 'red';
            for (let x = 0; x < width - 100; x += 2) {
                // Map x pixel to time
                const t = x * 0.05;
                // x(t) = A cos(ωt)
                const disp = shmA * Math.cos(omega * t);
                ctx.lineTo(50 + x, height / 2 - disp);
            }
            ctx.stroke();

            // Animated Mass
            const currentDisp = shmA * Math.cos(omega * time);
            const centerX = width - 100;
            const centerY = height / 2 + 100;

            // Spring
            ctx.beginPath();
            ctx.strokeStyle = '#555';
            ctx.moveTo(centerX, centerY - 150); // Ceiling
            // Draw zigzag spring
            const springLen = 150 + currentDisp;
            for (let i = 0; i <= 20; i++) {
                ctx.lineTo(centerX + (i % 2 === 0 ? 10 : -10), (centerY - 150) + (springLen * i / 20));
            }
            ctx.stroke();

            // Mass
            ctx.fillStyle = 'blue';
            ctx.fillRect(centerX - 20, (centerY - 150) + springLen, 40, 40);

        } else if (mode === 'vectors') {
            const centerX = width / 2;
            const centerY = height / 2;

            // Draw Origin
            ctx.beginPath();
            ctx.arc(centerX, centerY, 3, 0, 2 * Math.PI);
            ctx.fill();

            const scale = 1;

            // Vector 1 (Red)
            const rad1 = vec1Ang * Math.PI / 180;
            const x1 = vec1Mag * Math.cos(rad1) * scale;
            const y1 = vec1Mag * Math.sin(rad1) * scale; // Inverted Y for canvas? No, standard cartesian usually up, but canvas y is down.
            // Let's use canvas coords: y decreases up.
            const cvX1 = centerX + x1;
            const cvY1 = centerY - y1;

            drawArrow(centerX, centerY, cvX1, cvY1, 'red', 'A');

            // Vector 2 (Green) from tip of V1
            const rad2 = vec2Ang * Math.PI / 180;
            const x2 = vec2Mag * Math.cos(rad2) * scale;
            const y2 = vec2Mag * Math.sin(rad2) * scale;

            const cvX2 = cvX1 + x2;
            const cvY2 = cvY1 - y2;

            drawArrow(cvX1, cvY1, cvX2, cvY2, 'green', 'B');

            // Resultant (Blue)
            drawArrow(centerX, centerY, cvX2, cvY2, 'blue', 'R = A + B');

            // Calculations
            const Rx = x1 + x2;
            const Ry = y1 + y2;
            const Rmag = Math.sqrt(Rx * Rx + Ry * Ry);
            const Rang = Math.atan2(Ry, Rx) * 180 / Math.PI;

            ctx.fillStyle = 'black';
            ctx.fillText(`Resultant Magnitude: ${Rmag.toFixed(2)}`, 20, 30);
            ctx.fillText(`Resultant Angle: ${Rang.toFixed(2)}°`, 20, 50);

        } else if (mode === 'waves') {
            const t = Date.now() / 500;

            // Draw Axis
            ctx.beginPath();
            ctx.moveTo(0, height / 2);
            ctx.lineTo(width, height / 2);
            ctx.strokeStyle = '#ccc';
            ctx.stroke();

            // Wave Equation: y = A sin(kx - ωt)
            const k = 2 * Math.PI / waveLen;
            const omega = 2 * Math.PI * waveFreq * 0.1; // Slow down for vis

            ctx.beginPath();
            ctx.strokeStyle = 'purple';
            ctx.lineWidth = 3;
            for (let x = 0; x < width; x++) {
                const y = waveAmp * Math.sin(k * x - omega * t);
                ctx.lineTo(x, height / 2 - y);
            }
            ctx.stroke();

        } else if (mode === 'optics') {
            const axisY = height / 2;
            const lensX = width / 2;
            const scale = 1; // 1 pixel = 1 unit

            // Optical Axis
            ctx.beginPath();
            ctx.moveTo(0, axisY);
            ctx.lineTo(width, axisY);
            ctx.strokeStyle = '#aaa';
            ctx.setLineDash([5, 5]);
            ctx.stroke();
            ctx.setLineDash([]);

            // Lens (Convex)
            ctx.beginPath();
            ctx.moveTo(lensX, axisY - 100);
            ctx.lineTo(lensX, axisY + 100);
            ctx.strokeStyle = 'cyan';
            ctx.lineWidth = 4;
            ctx.stroke();
            // Draw "arrows" for convex lens
            ctx.beginPath();
            ctx.moveTo(lensX - 10, axisY - 90);
            ctx.lineTo(lensX, axisY - 100);
            ctx.lineTo(lensX + 10, axisY - 90);
            ctx.moveTo(lensX - 10, axisY + 90);
            ctx.lineTo(lensX, axisY + 100);
            ctx.lineTo(lensX + 10, axisY + 90);
            ctx.stroke();

            // Focal Points
            const f = parseFloat(opticsF) * scale;
            ctx.fillStyle = 'red';
            ctx.beginPath();
            ctx.arc(lensX - f, axisY, 3, 0, 2 * Math.PI); // F'
            ctx.arc(lensX + f, axisY, 3, 0, 2 * Math.PI); // F
            ctx.fill();
            ctx.fillText("F", lensX + f, axisY + 20);
            ctx.fillText("F'", lensX - f, axisY + 20);

            // Object
            const do_val = parseFloat(opticsDo) * scale;
            const ho = parseFloat(opticsHo);
            const objX = lensX - do_val;
            const objY = axisY - ho;

            drawArrow(objX, axisY, objX, objY, 'black', 'Object');

            // Image Calc: 1/f = 1/do + 1/di
            // 1/di = 1/f - 1/do
            let di = 0;
            let imageExists = true;
            if (f !== do_val) {
                const diInv = (1 / f) - (1 / do_val);
                di = 1 / diInv;
            } else {
                imageExists = false;
            }

            if (imageExists) {
                const m = -di / do_val;
                const hi = m * ho;
                const imgX = lensX + di;
                const imgY = axisY - hi; // canvas y is inverted for positive math y
                // Wait, obj drawn up is y minus. HI > 0 implies "up" mathematically.
                // If m is neg, hi is neg (inverted).
                // Canvas Y for image tip = axisY - hi.
                // Correct.

                drawArrow(imgX, axisY, imgX, imgY, 'blue', 'Image');

                // Ray 1: Parallel then through F
                ctx.beginPath();
                ctx.strokeStyle = 'orange';
                ctx.lineWidth = 1;
                ctx.moveTo(objX, objY);
                ctx.lineTo(lensX, objY); // To lens plane
                ctx.lineTo(imgX, imgY); // Through F to image tip (if real) or project back
                // Actually simply: Through F (lensX + f)
                // Let's draw segment to far right
                // Ray passes through (lensX+f, axisY)
                // Slope = (0 - objY) / ((lensX+f) - lensX) wait, from (lensX, objY) to (lensX+f, axisY)
                ctx.stroke();

                // Ray 2: Through Center (undeflected)
                ctx.beginPath();
                ctx.strokeStyle = 'green';
                ctx.moveTo(objX, objY);
                ctx.lineTo(imgX, imgY);
                ctx.stroke();

                // Ray 3: Through F' then parallel
                ctx.beginPath();
                ctx.strokeStyle = 'purple';
                ctx.moveTo(objX, objY);
                ctx.lineTo(lensX, imgY); // Hits lens at image height
                ctx.lineTo(imgX, imgY);
                ctx.stroke();
            }

        } else if (mode === 'fbd') {
            const centerX = width / 2;
            const centerY = height / 2;
            const angleRad = fbdAngle * Math.PI / 180;

            // Draw Incline
            ctx.beginPath();
            ctx.moveTo(centerX - 150, centerY + 50);
            ctx.lineTo(centerX + 150, centerY + 50); // Ground
            // Ramp
            // Length 300?
            const rampLen = 300;
            const startX = centerX - 100;
            const startY = centerY + 50;
            const endX = startX + rampLen * Math.cos(angleRad);
            const endY = startY - rampLen * Math.sin(angleRad);

            ctx.moveTo(startX, startY);
            ctx.lineTo(endX, endY);
            ctx.lineTo(endX, startY);
            ctx.strokeStyle = 'black';
            ctx.lineWidth = 2;
            ctx.stroke();

            // Block Center
            const distUpRamp = 150;
            const blkCX = startX + distUpRamp * Math.cos(angleRad) - 20 * Math.sin(angleRad); // Shift slightly up normal
            const blkCY = startY - distUpRamp * Math.sin(angleRad) - 20 * Math.cos(angleRad);

            // Draw rotated block
            ctx.save();
            ctx.translate(blkCX, blkCY);
            ctx.rotate(-angleRad);
            ctx.fillStyle = '#aaa';
            ctx.fillRect(-20, -20, 40, 40);
            ctx.strokeRect(-20, -20, 40, 40);
            ctx.restore();

            // Forces
            // Mg (Down)
            const W = fbdMass * 9.8 * 2; // Scale
            drawArrow(blkCX, blkCY, blkCX, blkCY + W, 'red', 'mg');

            // Normal (Perpendicular to ramp)
            const N = fbdMass * 9.8 * Math.cos(angleRad) * 2;
            const nx = N * Math.sin(angleRad);
            const ny = N * Math.cos(angleRad);
            drawArrow(blkCX, blkCY, blkCX - nx, blkCY - ny, 'blue', 'N');

            // Friction (Parallel down/up ramp)
            // Assume sliding down or tendency
            const f = N * fbdMu / 2; // Scale roughly
            const fx = f * Math.cos(angleRad);
            const fy = f * Math.sin(angleRad);
            // Draw pointing up ramp
            drawArrow(blkCX, blkCY, blkCX - fx, blkCY + fy, 'green', 'f');

        } else if (mode === 'efield') {
            // Charges
            const q1x = width / 3;
            const q1y = height / 2;
            const q2x = 2 * width / 3;
            const q2y = height / 2;

            // Draw Charges
            ctx.beginPath();
            ctx.arc(q1x, q1y, 10, 0, 2 * Math.PI);
            ctx.fillStyle = charge1 > 0 ? 'red' : 'blue';
            ctx.fill();
            ctx.fillStyle = 'white';
            ctx.fillText(charge1 > 0 ? '+' : '-', q1x - 3, q1y + 3);

            ctx.beginPath();
            ctx.arc(q2x, q2y, 10, 0, 2 * Math.PI);
            ctx.fillStyle = charge2 > 0 ? 'red' : 'blue';
            ctx.fill();
            ctx.fillStyle = 'white';
            ctx.fillText(charge2 > 0 ? '+' : '-', q2x - 3, q2y + 3);

            // Field Lines (Simplified)
            // Just simulate a dipole or like-charge pattern visually
            const resolution = 20;
            ctx.strokeStyle = 'rgba(0,0,0,0.2)';
            ctx.lineWidth = 1;

            for (let x = 0; x < width; x += resolution) {
                for (let y = 0; y < height; y += resolution) {
                    // E = kq/r^2
                    let Ex = 0, Ey = 0;

                    const dx1 = x - q1x;
                    const dy1 = y - q1y;
                    const r1sq = dx1 * dx1 + dy1 * dy1;
                    const r1 = Math.sqrt(r1sq);
                    if (r1 > 15) {
                        const E1 = 1000 * charge1 / r1sq;
                        Ex += E1 * (dx1 / r1);
                        Ey += E1 * (dy1 / r1);
                    }

                    const dx2 = x - q2x;
                    const dy2 = y - q2y;
                    const r2sq = dx2 * dx2 + dy2 * dy2;
                    const r2 = Math.sqrt(r2sq);
                    if (r2 > 15) {
                        const E2 = 1000 * charge2 / r2sq;
                        Ex += E2 * (dx2 / r2);
                        Ey += E2 * (dy2 / r2);
                    }

                    const Emag = Math.sqrt(Ex * Ex + Ey * Ey);
                    if (Emag > 0) {
                        // Normalize and draw small tick
                        const len = 10;
                        const nx = Ex / Emag;
                        const ny = Ey / Emag;
                        ctx.beginPath();
                        ctx.moveTo(x, y);
                        ctx.lineTo(x + nx * len, y + ny * len);
                        ctx.stroke();
                    }
                }
            }
        }

        animationRef.current = requestAnimationFrame(draw);
    };

    useEffect(() => {
        if (['shm', 'waves'].includes(mode)) {
            // Animated
            animationRef.current = requestAnimationFrame(draw);
        } else {
            // Static redraw on input change
            draw();
        }
        return () => {
            if (animationRef.current) cancelAnimationFrame(animationRef.current);
        };
    }, [mode, projV0, projAngle, shmA, shmK, shmK, vec1Mag, vec1Ang, vec2Mag, vec2Ang, waveFreq, waveAmp, waveLen, opticsF, opticsDo, opticsHo, charge1, charge2, fbdAngle, fbdMass, fbdMu]);

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2> Physics Visualizer</h2>
                <div className="mode-toggle" style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                    <button className={mode === 'projectile' ? 'active' : ''} onClick={() => setMode('projectile')}>Projectile</button>
                    <button className={mode === 'shm' ? 'active' : ''} onClick={() => setMode('shm')}>SHM</button>
                    <button className={mode === 'vectors' ? 'active' : ''} onClick={() => setMode('vectors')}>Vectors</button>
                    <button className={mode === 'waves' ? 'active' : ''} onClick={() => setMode('waves')}>Waves</button>
                    <button className={mode === 'optics' ? 'active' : ''} onClick={() => setMode('optics')}>Ray Optics</button>
                    <button className={mode === 'efield' ? 'active' : ''} onClick={() => setMode('efield')}>E-Field</button>
                    <button className={mode === 'fbd' ? 'active' : ''} onClick={() => setMode('fbd')}>FBD (Incline)</button>
                </div>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="edu-row">
                        {mode === 'projectile' && (
                            <>
                                <div className="input-group">
                                    <label>Velocity v₀ (m/s)</label>
                                    <input type="number" value={projV0} onChange={e => setProjV0(e.target.value)} />
                                    <input type="range" min="10" max="100" value={projV0} onChange={e => setProjV0(e.target.value)} />
                                </div>
                                <div className="input-group">
                                    <label>Angle θ (°)</label>
                                    <input type="number" value={projAngle} onChange={e => setProjAngle(e.target.value)} />
                                    <input type="range" min="0" max="90" value={projAngle} onChange={e => setProjAngle(e.target.value)} />
                                </div>
                            </>
                        )}
                        {mode === 'shm' && (
                            <>
                                <div className="input-group"><label>Amplitude A</label><input type="range" min="10" max="100" value={shmA} onChange={e => setShmA(e.target.value)} /></div>
                                <div className="input-group"><label>Spring Const k</label><input type="range" min="1" max="50" value={shmK} onChange={e => setShmK(e.target.value)} /></div>
                                <div className="input-group"><label>Mass m</label><input type="range" min="1" max="20" value={shmM} onChange={e => setShmM(e.target.value)} /></div>
                            </>
                        )}
                        {mode === 'vectors' && (
                            <>
                                <div className="input-group"><label>Vec A Mag</label><input type="number" value={vec1Mag} onChange={e => setVec1Mag(e.target.value)} /></div>
                                <div className="input-group"><label>Vec A Ang</label><input type="number" value={vec1Ang} onChange={e => setVec1Ang(e.target.value)} /></div>
                                <div className="input-group"><label>Vec B Mag</label><input type="number" value={vec2Mag} onChange={e => setVec2Mag(e.target.value)} /></div>
                                <div className="input-group"><label>Vec B Ang</label><input type="number" value={vec2Ang} onChange={e => setVec2Ang(e.target.value)} /></div>
                            </>
                        )}
                        {mode === 'waves' && (
                            <>
                                <div className="input-group"><label>Frequency</label><input type="range" min="1" max="20" value={waveFreq} onChange={e => setWaveFreq(e.target.value)} /></div>
                                <div className="input-group"><label>Amplitude</label><input type="range" min="10" max="100" value={waveAmp} onChange={e => setWaveAmp(e.target.value)} /></div>
                                <div className="input-group"><label>Wavelength</label><input type="range" min="20" max="200" value={waveLen} onChange={e => setWaveLen(e.target.value)} /></div>
                            </>
                        )}
                        {mode === 'optics' && (
                            <>
                                <div className="input-group"><label>Focal Length</label><input type="number" value={opticsF} onChange={e => setOpticsF(e.target.value)} /></div>
                                <div className="input-group"><label>Object Dist</label><input type="number" value={opticsDo} onChange={e => setOpticsDo(e.target.value)} /></div>
                                <div className="input-group"><label>Obj Height</label><input type="number" value={opticsHo} onChange={e => setOpticsHo(e.target.value)} /></div>
                            </>
                        )}
                        {mode === 'fbd' && (
                            <>
                                <div className="input-group"><label>Angle</label><input type="range" min="0" max="60" value={fbdAngle} onChange={e => setFbdAngle(e.target.value)} /></div>
                                <div className="input-group"><label>Mass</label><input type="range" min="1" max="50" value={fbdMass} onChange={e => setFbdMass(e.target.value)} /></div>
                            </>
                        )}
                        {mode === 'efield' && (
                            <>
                                <div className="input-group">
                                    <label>Charge Left</label>
                                    <button onClick={() => setCharge1(1)}>+1</button>
                                    <button onClick={() => setCharge1(-1)}>-1</button>
                                </div>
                                <div className="input-group">
                                    <label>Charge Right</label>
                                    <button onClick={() => setCharge2(1)}>+1</button>
                                    <button onClick={() => setCharge2(-1)}>-1</button>
                                </div>
                            </>
                        )}
                    </div>

                    <canvas
                        ref={canvasRef}
                        width={600}
                        height={400}
                        style={{
                            background: '#fff',
                            border: '1px solid #ddd',
                            borderRadius: '4px',
                            width: '100%',
                            maxWidth: '600px',
                            display: 'block',
                            margin: '0 auto'
                        }}
                    />
                </div>
            </div>
        </div>
    );
};

export default PhysicsVisualizer;
