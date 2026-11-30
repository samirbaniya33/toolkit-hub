import { useState } from 'react';
import './PhotoEditor.css'; // Reusing styles

const VideoCalculators = () => {
    const [activeTab, setActiveTab] = useState('bitrate');

    return (
        <div className="photo-editor">
            <style>{`
                @media (max-width: 768px) {
                    .video-calc-grid {
                        grid-template-columns: 1fr !important;
                    }
                    .video-calc-tabs {
                        flex-wrap: wrap !important;
                    }
                    .video-calc-tabs button {
                        flex: 1 1 45% !important;
                        font-size: 12px !important;
                    }
                }
            `}</style>
            <div className="editor-header">
                <h2> Video Calculators</h2>
                <p>Essential utilities for video editors and content creators.</p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '800px', margin: '0 auto' }}>

                {/* Tabs */}
                <div style={{
                    display: 'inline-flex',
                    border: '1px solid #e5e7eb',
                    borderRadius: '10px',
                    overflow: 'hidden',
                    alignSelf: 'center',
                    flexWrap: 'wrap'
                }}>
                    {[
                        { key: 'bitrate', label: 'Bitrate' },
                        { key: 'aspect', label: 'Aspect Ratio' },
                        { key: 'fps', label: 'Timecode/FPS' },
                        { key: 'trim', label: 'Trim Helper' },
                    ].map(tab => (
                        <button
                            key={tab.key}
                            onClick={() => setActiveTab(tab.key)}
                            style={{
                                padding: '10px 20px',
                                border: 'none',
                                background: activeTab === tab.key ? '#4b5563' : 'transparent',
                                color: activeTab === tab.key ? '#fff' : '#6b7280',
                                cursor: 'pointer',
                                fontSize: '14px',
                                fontWeight: 600
                            }}
                        >{tab.label}</button>
                    ))}
                </div>

                <div style={{ padding: '24px', background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px' }}>
                    {activeTab === 'bitrate' && <BitrateCalculator />}
                    {activeTab === 'aspect' && <AspectRatioCalculator />}
                    {activeTab === 'fps' && <FpsCalculator />}
                    {activeTab === 'trim' && <TrimHelper />}
                </div>

            </div>
        </div>
    );
};

// --- Sub-components ---

const BitrateCalculator = () => {
    const [size, setSize] = useState(1); // GB
    const [duration, setDuration] = useState(60); // Minutes
    const [result, setResult] = useState(null);

    const calculate = () => {
        // Size in bits: size * 8 * 1024 * 1024 * 1024 (if GB)
        // Duration in seconds: duration * 60
        const bits = size * 8 * 1024 * 1024 * 1024;
        const seconds = duration * 60;
        const bps = bits / seconds;
        const Mbps = bps / 1000000;
        setResult(Mbps);
    };

    return (
        <div style={{ display: 'grid', gap: '15px' }}>
            <h3>Bitrate Calculator</h3>
            <div className="control-group">
                <label>File Size (GB)</label>
                <input type="number" value={size} onChange={(e) => setSize(e.target.value)} />
            </div>
            <div className="control-group">
                <label>Duration (Minutes)</label>
                <input type="number" value={duration} onChange={(e) => setDuration(e.target.value)} />
            </div>
            <button className="btn-apply" onClick={calculate}>Calculate</button>
            {result !== null && (
                <div className="result-area">
                    <p style={{ fontSize: '1.2rem', color: '#86efac' }}>Target Bitrate: <strong>{result.toFixed(2)} Mbps</strong></p>
                    <p style={{ fontSize: '0.9rem', color: '#94a3b8' }}>Use this setting in your encoder (e.g., Premiere, Handbrake) to fit the file size.</p>
                </div>
            )}
        </div>
    );
};

const AspectRatioCalculator = () => {
    const [width, setWidth] = useState(1920);
    const [height, setHeight] = useState(1080);
    const [ratio, setRatio] = useState('');

    const calculateRatio = () => {
        const gcd = (a, b) => b === 0 ? a : gcd(b, a % b);
        const divisor = gcd(width, height);
        setRatio(`${width / divisor}:${height / divisor}`);
    };

    return (
        <div style={{ display: 'grid', gap: '15px' }}>
            <h3>Aspect Ratio Calculator</h3>
            <div className="video-calc-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div className="control-group">
                    <label>Width</label>
                    <input type="number" value={width} onChange={(e) => setWidth(e.target.value)} />
                </div>
                <div className="control-group">
                    <label>Height</label>
                    <input type="number" value={height} onChange={(e) => setHeight(e.target.value)} />
                </div>
            </div>
            <button className="btn-apply" onClick={calculateRatio}>Calculate Ratio</button>
            {ratio && (
                <div className="result-area">
                    <p style={{ fontSize: '1.2rem', color: '#60a5fa' }}>Aspect Ratio: <strong>{ratio}</strong></p>
                    <p style={{ fontSize: '1.2rem', color: '#94a3b8' }}>Decimal: <strong>{(width / height).toFixed(3)}</strong></p>
                </div>
            )}
        </div>
    );
};

const FpsCalculator = () => {
    const [fps, setFps] = useState(24);
    const [frames, setFrames] = useState(0);
    const [time, setTime] = useState('');

    const framesToTime = () => {
        const seconds = frames / fps;
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = Math.floor(seconds % 60);
        const f = Math.round((seconds % 1) * fps);
        setTime(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}:${f.toString().padStart(2, '0')}`);
    };

    return (
        <div style={{ display: 'grid', gap: '15px' }}>
            <h3>FPS / Timecode Calculator</h3>
            <div className="control-group">
                <label>Frame Rate (FPS)</label>
                <select value={fps} onChange={(e) => setFps(Number(e.target.value))} style={{ padding: '8px', width: '100%', background: '#374151', color: '#fff', border: '1px solid #4b5563' }}>
                    <option value="23.976">23.976</option>
                    <option value="24">24</option>
                    <option value="25">25</option>
                    <option value="29.97">29.97</option>
                    <option value="30">30</option>
                    <option value="60">60</option>
                </select>
            </div>
            <div className="control-group">
                <label>Total Frames</label>
                <input type="number" value={frames} onChange={(e) => setFrames(e.target.value)} />
            </div>
            <button className="btn-apply" onClick={framesToTime}>Show Timecode</button>
            {time && (
                <div className="result-area">
                    <p style={{ fontSize: '1.2rem', color: '#f472b6' }}>Timecode: <strong>{time}</strong></p>
                    <p style={{ fontSize: '0.9rem', color: '#94a3b8' }}>HH:MM:SS:FF</p>
                </div>
            )}
        </div>
    );
};

const TrimHelper = () => {
    const [start, setStart] = useState('00:00:00');
    const [end, setEnd] = useState('00:00:10');
    const [file, setFile] = useState('video.mp4');
    const [command, setCommand] = useState('');

    const generate = () => {
        setCommand(`ffmpeg -ss ${start} -to ${end} -i "${file}" -c copy "trimmed_${file}"`);
    };

    return (
        <div style={{ display: 'grid', gap: '15px' }}>
            <h3>Trim Helper (FFmpeg)</h3>
            <p style={{ fontSize: '0.9rem', color: '#94a3b8' }}>Generate a precise, lossless trim command to run in your terminal.</p>
            <div className="control-group">
                <label>Input Filename</label>
                <input type="text" value={file} onChange={(e) => setFile(e.target.value)} />
            </div>
            <div className="video-calc-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div className="control-group">
                    <label>Start Time (HH:MM:SS)</label>
                    <input type="text" value={start} onChange={(e) => setStart(e.target.value)} />
                </div>
                <div className="control-group">
                    <label>End Time (HH:MM:SS)</label>
                    <input type="text" value={end} onChange={(e) => setEnd(e.target.value)} />
                </div>
            </div>
            <button className="btn-apply" onClick={generate}>Generate Command</button>
            {command && (
                <div className="result-area">
                    <code style={{ display: 'block', padding: '10px', background: '#111827', color: '#a5f3fc', borderRadius: '4px', overflowX: 'auto' }}>
                        {command}
                    </code>
                    <button
                        className="btn-secondary"
                        onClick={() => navigator.clipboard.writeText(command)}
                        style={{ marginTop: '10px', fontSize: '0.8rem' }}
                    >
                         Copy Command
                    </button>
                </div>
            )}
        </div>
    );
};

export default VideoCalculators;
