import { useState, useRef, useEffect } from 'react';
import './PhotoEditor.css'; // Reuse dark theme

const AudioVisualizer = () => {
    const [isListeningState, setIsListeningState] = useState(false);
    const [mode, setMode] = useState('bars'); // bars, wave, circle
    const [sensitivity, setSensitivity] = useState(1.0);
    const [fftSize, setFftSize] = useState(2048); // 32 to 32768

    // Refs for loop access
    const isListeningRef = useRef(false);
    const modeRef = useRef(mode);
    const sensitivityRef = useRef(sensitivity);

    const canvasRef = useRef(null);
    const audioContextRef = useRef(null);
    const analyserRef = useRef(null);
    const sourceRef = useRef(null);
    const rafRef = useRef(null);

    useEffect(() => {
        modeRef.current = mode;
    }, [mode]);

    useEffect(() => {
        sensitivityRef.current = sensitivity;
    }, [sensitivity]);

    useEffect(() => {
        return () => {
            stopListening(); // Cleanup on unmount
        };
    }, []);

    const setIsListening = (val) => {
        isListeningRef.current = val;
        setIsListeningState(val);
    };

    const startListening = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

            const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            const analyser = audioCtx.createAnalyser();
            analyser.fftSize = fftSize;

            const source = audioCtx.createMediaStreamSource(stream);
            source.connect(analyser);
            // Do NOT connect to destination (speakers) to avoid feedback loop!

            audioContextRef.current = audioCtx;
            analyserRef.current = analyser;
            sourceRef.current = source;

            setIsListening(true);
            draw();
        } catch (err) {
            console.error("Error accessing microphone:", err);
            alert("Could not access microphone. Please ensure specific permissions are granted.");
        }
    };

    const stopListening = () => {
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
        if (sourceRef.current) {
            sourceRef.current.mediaStream.getTracks().forEach(track => track.stop());
            sourceRef.current.disconnect();
        }
        if (analyserRef.current) analyserRef.current.disconnect();
        if (audioContextRef.current) audioContextRef.current.close();

        setIsListening(false);

        // Clear canvas
        const canvas = canvasRef.current;
        if (canvas) {
            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    };

    const draw = () => {
        if (!analyserRef.current || !canvasRef.current) return;

        // Check if we should stop (double check ref)
        if (!isListeningRef.current) return;

        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;

        const bufferLength = analyserRef.current.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);

        const currentMode = modeRef.current;
        const currentSens = sensitivityRef.current;

        if (currentMode === 'wave') {
            analyserRef.current.getByteTimeDomainData(dataArray);
        } else {
            analyserRef.current.getByteFrequencyData(dataArray);
        }

        ctx.fillStyle = '#0f172a'; // Dark background matching theme
        ctx.fillRect(0, 0, width, height);

        if (currentMode === 'bars') {
            const barWidth = (width / bufferLength) * 2.5;
            let barHeight;
            let x = 0;

            for (let i = 0; i < bufferLength; i++) {
                barHeight = dataArray[i] * currentSens; // Apply sensitivity

                // Gradient color
                const hue = (i / bufferLength) * 360;
                ctx.fillStyle = `hsla(${hue}, 100%, 50%, 0.8)`;

                ctx.fillRect(x, height - barHeight, barWidth, barHeight);

                x += barWidth + 1;
                if (x > width) break; // Optimization
            }
        } else if (currentMode === 'wave') {
            ctx.lineWidth = 2;
            ctx.strokeStyle = '#38bdf8'; // Light blue
            ctx.beginPath();

            const sliceWidth = width * 1.0 / bufferLength;
            let x = 0;

            for (let i = 0; i < bufferLength; i++) {
                const v = dataArray[i] / 128.0;
                const y = v * height / 2;

                if (i === 0) {
                    ctx.moveTo(x, y);
                } else {
                    ctx.lineTo(x, y);
                }

                x += sliceWidth;
            }

            ctx.lineTo(canvas.width, canvas.height / 2);
            ctx.stroke();
        } else if (currentMode === 'circle') {
            const centerX = width / 2;
            const centerY = height / 2;
            const radius = Math.min(width, height) / 4; // Base radius

            ctx.beginPath();
            ctx.arc(centerX, centerY, radius - 10, 0, 2 * Math.PI);
            ctx.strokeStyle = '#334155';
            ctx.stroke();

            for (let i = 0; i < bufferLength; i += 2) { // Skip some for performance/look
                const val = dataArray[i] * currentSens;
                const rad = (val / 255) * (Math.min(width, height) / 3);
                const angle = (i / bufferLength) * 2 * Math.PI - (Math.PI / 2); // Start at top

                const xEnd = centerX + Math.cos(angle) * (radius + rad);
                const yEnd = centerY + Math.sin(angle) * (radius + rad);

                const xStart = centerX + Math.cos(angle) * radius;
                const yStart = centerY + Math.sin(angle) * radius;

                ctx.beginPath();
                ctx.moveTo(xStart, yStart);
                ctx.lineTo(xEnd, yEnd);

                const hue = (i / bufferLength) * 360;
                ctx.strokeStyle = `hsl(${hue}, 80%, 60%)`;
                ctx.lineWidth = 2;
                ctx.stroke();
            }
        }

        rafRef.current = requestAnimationFrame(draw);
    };

    const toggleListening = () => {
        if (isListeningState) {
            stopListening();
        } else {
            startListening();
        }
    };

    // Adjust FFT Size dynamically
    useEffect(() => {
        if (analyserRef.current) {
            analyserRef.current.fftSize = fftSize;
        }
    }, [fftSize]);

    return (
        <div className="photo-editor">
            <div className="editor-header">
                <h2>Audio Visualizer</h2>
                <p>Real-time spectrum analyzer for microphone input.</p>
            </div>

            <div className="editor-workspace" style={{ flexDirection: 'column', height: 'auto', gap: '20px' }}>

                {/* Controls */}
                <div className="toolbar" style={{ justifyContent: 'center', flexWrap: 'wrap', gap: '15px' }}>
                    <button
                        className="btn-apply"
                        onClick={toggleListening}
                        style={{
                            background: isListeningState ? '#ef4444' : '#10b981',
                            fontSize: '1.1rem',
                            padding: '10px 30px'
                        }}
                    >
                        {isListeningState ? 'Stop' : 'Start Mic'}
                    </button>

                    <div className="mode-toggle">
                        <button className={mode === 'bars' ? 'active' : ''} onClick={() => setMode('bars')}>Bars</button>
                        <button className={mode === 'wave' ? 'active' : ''} onClick={() => setMode('wave')}>Wave</button>
                        <button className={mode === 'circle' ? 'active' : ''} onClick={() => setMode('circle')}>Circle</button>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#374151' }}>
                        <label>Sensitivity:</label>
                        <input
                            type="range"
                            min="0.1"
                            max="3.0"
                            step="0.1"
                            value={sensitivity}
                            onChange={(e) => setSensitivity(Number(e.target.value))}
                        />
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#374151' }}>
                        <label>Resolution:</label>
                        <select
                            value={fftSize}
                            onChange={(e) => setFftSize(Number(e.target.value))}
                            style={{ background: '#e2e8f0', color: '#374151', border: 'none', padding: '5px', borderRadius: '4px' }}
                        >
                            <option value="512">Low (512)</option>
                            <option value="2048">Med (2048)</option>
                            <option value="8192">High (8192)</option>
                            <option value="16384">Ultra (16k)</option>
                        </select>
                    </div>
                </div>

                {/* Visualizer Canvas */}
                <div
                    className="canvas-container"
                    style={{
                        height: '500px',
                        background: '#f9fafb',
                        border: '1px solid #e5e7eb',
                        borderRadius: '12px',
                        overflow: 'hidden',
                        boxShadow: '0 0 50px rgba(0,0,0,0.5) inset'
                    }}
                >
                    <canvas
                        ref={canvasRef}
                        width={1024}
                        height={500}
                        style={{ width: '100%', height: '100%' }}
                    />
                    {!isListeningState && (
                        <div style={{
                            position: 'absolute',
                            top: '50%',
                            left: '50%',
                            transform: 'translate(-50%, -50%)',
                            color: '#d1d5db',
                            fontSize: '1.5rem',
                            textAlign: 'center'
                        }}>
                            <div style={{ marginBottom: '10px' }}><svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg></div>
                            Click Start to Visualize Audio
                        </div>
                    )}
                </div>

                <p style={{ textAlign: 'center', color: '#64748b', fontSize: '0.8rem' }}>
                    Note: Audio is processed visibly in your browser and never collected or recorded.
                </p>

            </div>
        </div>
    );
};

export default AudioVisualizer;
