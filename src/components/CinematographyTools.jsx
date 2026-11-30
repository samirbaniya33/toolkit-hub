import { useState, useRef, useEffect } from 'react';
import './PhotoEditor.css'; // Reusing dark theme

const CinematographyTools = () => {
    const [activeTab, setActiveTab] = useState('lighting');

    return (
        <div className="photo-editor">
            <div className="editor-header">
                <h2>Cinematography Suite</h2>
                <p>Tools for planning shots, lighting, and scene blocking.</p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '1000px', margin: '0 auto' }}>

                {/* Navigation Tabs */}
                <div style={{
                    display: 'inline-flex',
                    border: '1px solid #e5e7eb',
                    borderRadius: '10px',
                    overflow: 'hidden',
                    alignSelf: 'center',
                    flexWrap: 'wrap'
                }}>
                    {[
                        { key: 'lighting', label: 'Lighting Ratio' },
                        { key: '180rule', label: '180 Visualizer' },
                        { key: 'shotlist', label: 'Shot List' },
                        { key: 'breakdown', label: 'Scene Breakdown' },
                        { key: 'angles', label: 'Angle Simulator' },
                    ].map(tab => (
                        <button
                            key={tab.key}
                            onClick={() => setActiveTab(tab.key)}
                            style={{
                                padding: '10px 16px',
                                border: 'none',
                                background: activeTab === tab.key ? '#4b5563' : 'transparent',
                                color: activeTab === tab.key ? '#fff' : '#6b7280',
                                cursor: 'pointer',
                                fontSize: '13px',
                                fontWeight: 600
                            }}
                        >{tab.label}</button>
                    ))}
                </div>

                <div style={{ padding: '24px', background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', minHeight: '400px' }}>
                    {activeTab === 'lighting' && <LightingRatioCalculator />}
                    {activeTab === '180rule' && <RuleOf180Visualizer />}
                    {activeTab === 'shotlist' && <ShotListGenerator />}
                    {activeTab === 'breakdown' && <SceneBreakdownTool />}
                    {activeTab === 'angles' && <CameraAngleSimulator />}
                </div>

            </div>
        </div>
    );
};

// --- Sub-Components ---

const LightingRatioCalculator = () => {
    const [keyLight, setKeyLight] = useState(100); // fc or lux
    const [fillLight, setFillLight] = useState(50);
    const [ratio, setRatio] = useState('2:1');
    const [stops, setStops] = useState('1.0');

    useEffect(() => {
        if (fillLight > 0) {
            const r = keyLight / fillLight;
            setRatio(`${r.toFixed(1)}:1`);

            // Stops difference = log2(ratio)
            // But usually Ratio = 2^stops means stops = log2(ratio)
            // But Key+Fill vs Fill?
            // Standard def: Ratio is Key+Fill : Fill. Or just Key:Fill intensity.
            // Usually cinematographers measure Key (plus Fill) vs Fill.
            // Let's assume input is raw intensity of each source.
            // Contrast Ratio = (Key + Fill) / Fill.

            const contrast = (Number(keyLight) + Number(fillLight)) / Number(fillLight);
            const stopDiff = Math.log2(contrast);
            setStops(stopDiff.toFixed(1));
        }
    }, [keyLight, fillLight]);

    return (
        <div style={{ maxWidth: '400px', margin: '0 auto' }}>
            <h3>Lighting Ratio Calculator</h3>
            <div className="control-group">
                <label>Key Light (Intensity)</label>
                <input type="number" value={keyLight} onChange={(e) => setKeyLight(e.target.value)} />
            </div>
            <div className="control-group">
                <label>Fill Light (Intensity)</label>
                <input type="number" value={fillLight} onChange={(e) => setFillLight(e.target.value)} />
            </div>

            <div className="result-area" style={{ textAlign: 'center', marginTop: '20px' }}>
                <div style={{ fontSize: '2rem', color: '#fbbf24' }}>{ratio}</div>
                <div style={{ color: '#6b7280' }}>Contrast Ratio (Key:Fill)</div>
                <div style={{ fontSize: '1.5rem', marginTop: '10px', color: '#f472b6' }}>{stops} Stops</div>
                <div style={{ color: '#6b7280' }}>Difference</div>
            </div>
        </div>
    );
};

const RuleOf180Visualizer = () => {
    const canvasRef = useRef(null);
    const [cameraPos, setCameraPos] = useState({ x: 150, y: 300 }); // Relative to canvas

    const draw = (ctx, width, height) => {
        ctx.clearRect(0, 0, width, height);

        const cx = width / 2;
        const cy = height / 2;

        // Draw Characters
        ctx.fillStyle = '#60a5fa'; // Char A
        ctx.beginPath(); ctx.arc(cx - 100, cy, 20, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = "14px Arial"; ctx.fillText("A", cx - 108, cy + 5);

        ctx.fillStyle = '#f87171'; // Char B
        ctx.beginPath(); ctx.arc(cx + 100, cy, 20, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.fillText("B", cx + 92, cy + 5);

        // Draw Axis of Action
        ctx.strokeStyle = '#ef4444';
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(0, cy);
        ctx.lineTo(width, cy);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#ef4444';
        ctx.fillText("AXIS OF ACTION (Don't Cross!)", 10, cy - 10);

        // Draw Safe Zone (Semi-circle)
        ctx.fillStyle = 'rgba(16, 185, 129, 0.1)';
        ctx.beginPath();
        ctx.arc(cx, cy, 300, 0, Math.PI, true); // Top half
        ctx.fill();

        // Draw Camera
        ctx.save();
        ctx.translate(cameraPos.x, cameraPos.y);

        // Check if camera is safe (y < cy means it's above the line - safe zone assumption for this demo)
        // Actually safe zone is one side. Let's assume Top is Safe.
        const isSafe = cameraPos.y < cy;

        ctx.fillStyle = isSafe ? '#10b981' : '#ef4444';
        // Camera icon
        ctx.beginPath();
        ctx.moveTo(0, -10); ctx.lineTo(10, 10); ctx.lineTo(-10, 10);
        ctx.fill();

        // View cone
        ctx.fillStyle = isSafe ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-50, 150 * (isSafe ? 1 : -1)); // Point towards center roughly? No points down/up
        // simpler: point to center
        // vector to center
        // This is a simple visualizer, user moves camera.
        ctx.restore();

        // Status text
        ctx.font = "20px Arial";
        ctx.fillStyle = isSafe ? '#10b981' : '#ef4444';
        ctx.fillText(isSafe ? "SAFE ZONE" : "AXIS BROKEN!", 10, 30);
    };

    const handleMouseMove = (e) => {
        const rect = canvasRef.current.getBoundingClientRect();
        setCameraPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    };

    useEffect(() => {
        if (canvasRef.current) {
            const ctx = canvasRef.current.getContext('2d');
            draw(ctx, canvasRef.current.width, canvasRef.current.height);
        }
    }, [cameraPos]);

    return (
        <div style={{ textAlign: 'center' }}>
            <h3>180-Degree Rule Visualizer</h3>
            <p style={{ color: '#6b7280', fontSize: '0.9rem' }}>Move your cursor to position the camera.</p>
            <canvas
                ref={canvasRef}
                width={600}
                height={400}
                onMouseMove={handleMouseMove}
                style={{ background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: '8px', cursor: 'crosshair' }}
            />
        </div>
    );
};

const ShotListGenerator = () => {
    const [shots, setShots] = useState([]);
    const [shotType, setShotType] = useState('Wide');
    const [angle, setAngle] = useState('Eye Level');
    const [movement, setMovement] = useState('Static');
    const [desc, setDesc] = useState('');

    const addShot = () => {
        setShots([...shots, { id: Date.now(), type: shotType, angle, movement, desc }]);
        setDesc('');
    };

    const removeShot = (id) => {
        setShots(shots.filter(s => s.id !== id));
    };

    return (
        <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '20px' }}>
            <div className="contact-form">
                <h3>Add Shot</h3>
                <div className="input-field">
                    <label>Shot Size</label>
                    <select value={shotType} onChange={(e) => setShotType(e.target.value)} style={{ width: '100%', padding: '8px', background: '#e2e8f0', color: '#374151', border: 'none' }}>
                        <option>Wide</option><option>Medium</option><option>Close-up</option><option>Extreme Close-up</option>
                    </select>
                </div>
                <div className="input-field">
                    <label>Angle</label>
                    <select value={angle} onChange={(e) => setAngle(e.target.value)} style={{ width: '100%', padding: '8px', background: '#e2e8f0', color: '#374151', border: 'none' }}>
                        <option>Eye Level</option><option>Low Angle</option><option>High Angle</option><option>Dutch</option><option>Overhead</option>
                    </select>
                </div>
                <div className="input-field">
                    <label>Movement</label>
                    <select value={movement} onChange={(e) => setMovement(e.target.value)} style={{ width: '100%', padding: '8px', background: '#e2e8f0', color: '#374151', border: 'none' }}>
                        <option>Static</option><option>Pan/Tilt</option><option>Dolly</option><option>Truck</option><option>Steadicam</option><option>Handheld</option>
                    </select>
                </div>
                <div className="input-field">
                    <label>Description</label>
                    <textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows="3" style={{ width: '100%', background: '#e2e8f0', color: '#374151' }} />
                </div>
                <button className="btn-apply" onClick={addShot}>Add Shot</button>
            </div>

            <div className="shot-list">
                <h3>Shot List ({shots.length})</h3>
                <table style={{ width: '100%', borderCollapse: 'collapse', color: '#6b7280' }}>
                    <thead>
                        <tr style={{ background: '#e2e8f0', textAlign: 'left' }}>
                            <th style={{ padding: '10px' }}>#</th>
                            <th>Size</th>
                            <th>Angle</th>
                            <th>Move</th>
                            <th>Description</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {shots.map((shot, idx) => (
                            <tr key={shot.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                                <td style={{ padding: '10px' }}>{idx + 1}</td>
                                <td>{shot.type}</td>
                                <td>{shot.angle}</td>
                                <td>{shot.movement}</td>
                                <td>{shot.desc}</td>
                                <td><button onClick={() => removeShot(shot.id)} style={{ color: 'red', background: 'none', border: 'none' }}></button></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const SceneBreakdownTool = () => {
    const [script, setScript] = useState('');
    const [breakdown, setBreakdown] = useState([]);

    const analyze = () => {
        const lines = script.split('\n');
        const scenes = [];
        let currentScene = null;

        const sceneHeadingRegex = /^(INT\.|EXT\.|INT\/EXT\.)/i;

        lines.forEach(line => {
            const trimmed = line.trim();
            if (sceneHeadingRegex.test(trimmed)) {
                if (currentScene) scenes.push(currentScene);
                currentScene = { header: trimmed, characters: new Set(), actionPoints: 0 };
            } else if (currentScene) {
                // Heuristic: ALL CAPS line with some margin usually character name
                // But simplified: just look for UPPERCASE words > 3 chars
                if (/^[A-Z]{3,}(\s[A-Z]+)*$/.test(trimmed)) {
                    currentScene.characters.add(trimmed);
                }
            }
        });
        if (currentScene) scenes.push(currentScene);
        setBreakdown(scenes);
    };

    return (
        <>
            <style>{`
                @media (max-width: 768px) {
                    .scene-breakdown-grid {
                        grid-template-columns: 1fr !important;
                        height: auto !important;
                    }
                    .scene-breakdown-grid > div {
                        min-height: 250px;
                    }
                }
            `}</style>
            <div className="scene-breakdown-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', height: '500px' }}>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <textarea
                        placeholder="Paste script here (Sluglines like INT. ROOM - DAY)..."
                        value={script}
                        onChange={(e) => setScript(e.target.value)}
                        style={{ flex: 1, background: '#f1f5f9', color: '#374151', padding: '15px', minHeight: '200px' }}
                    />
                    <button className="btn-apply" onClick={analyze} style={{ marginTop: '10px' }}>Analyze Setup</button>
            </div>
            <div style={{ overflowY: 'auto', background: '#f1f5f9', padding: '15px', borderRadius: '4px' }}>
                {breakdown.length === 0 ? <p style={{ color: '#64748b' }}>Breakdown will appear here.</p> : (
                    breakdown.map((scene, i) => (
                        <div key={i} style={{ marginBottom: '15px', paddingBottom: '15px', borderBottom: '1px solid #e5e7eb' }}>
                            <h4 style={{ color: '#86efac' }}>{i + 1}. {scene.header}</h4>
                            <div style={{ fontSize: '0.9rem', color: '#6b7280' }}>
                                Characters: {scene.characters.size > 0 ? Array.from(scene.characters).join(', ') : 'None detected'}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
        </>
    );
};

const CameraAngleSimulator = () => {
    const [angleX, setAngleX] = useState(0); // Orbit horizontal
    const [angleY, setAngleY] = useState(20); // Orbit vertical (height)
    const [fov, setFov] = useState(45);

    return (
        <div style={{ display: 'flex', gap: '20px' }}>
            <div className="controls" style={{ width: '250px' }}>
                <div className="control-group">
                    <label>Orbit (Horizontal)</label>
                    <input type="range" min="0" max="360" value={angleX} onChange={(e) => setAngleX(e.target.value)} />
                </div>
                <div className="control-group">
                    <label>Height (Vertical)</label>
                    <input type="range" min="-90" max="90" value={angleY} onChange={(e) => setAngleY(e.target.value)} />
                </div>
                <div className="control-group">
                    <label>Focal Length (Zoom)</label>
                    <input type="range" min="10" max="100" value={fov} onChange={(e) => setFov(e.target.value)} />
                </div>
                <div className="info" style={{ marginTop: '20px', fontSize: '0.9rem', color: '#6b7280' }}>
                    Simulates position relative to subject.
                    <br /> H: {angleX}°, V: {angleY}°
                </div>
            </div>

            <div className="viewport" style={{
                flex: 1,
                height: '400px',
                background: '#f9fafb',
                perspective: '800px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden'
            }}>
                {/* Scene Container */}
                <div style={{
                    transform: `rotateX(${-angleY}deg) rotateY(${angleX}deg) scale(${fov / 45})`,
                    transformStyle: 'preserve-3d',
                    transition: 'transform 0.1s ease-out'
                }}>
                    {/* Floor */}
                    <div style={{
                        position: 'absolute', width: '400px', height: '400px',
                        background: '#f9fafb',
                        transform: 'rotateX(90deg) translateZ(-50px) translateX(-200px) translateY(-200px)',
                        display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gridTemplateRows: 'repeat(4, 1fr)',
                        border: '1px solid #444'
                    }}>
                        {[...Array(16)].map((_, i) => <div key={i} style={{ border: '1px solid #444' }} />)}
                    </div>

                    {/* Subject (Cube) */}
                    <div style={{ width: '100px', height: '100px', background: 'linear-gradient(45deg, #2563eb, #60a5fa)', transform: 'translateZ(0px) translateX(-50px) translateY(-50px)', opacity: 0.8, border: '2px solid #fff' }}>
                        <div style={{ textAlign: 'center', lineHeight: '100px', fontWeight: 'bold' }}>SUBJECT</div>
                    </div>
                </div>

                {/* Overlay Text */}
                <div style={{ position: 'absolute', bottom: '10px', left: '10px', color: '#374151' }}>
                    {angleY > 45 ? "HIGH ANGLE / BIRD'S EYE" : angleY < -45 ? "LOW ANGLE / WORM'S EYE" : "EYE LEVEL"}
                </div>
            </div>
        </div>
    );
};

export default CinematographyTools;
