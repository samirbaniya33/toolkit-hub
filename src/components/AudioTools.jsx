import { useState, useEffect, useRef } from 'react';
import './PhotoEditor.css'; // Reusing the nice dark theme

const AudioTools = () => {
    const [activeTab, setActiveTab] = useState('tone'); // tone, bpm

    // ─── Tone Generator State ───
    const [isPlaying, setIsPlaying] = useState(false);
    const [frequency, setFrequency] = useState(440); // A4
    const [waveform, setWaveform] = useState('sine'); // sine, square, sawtooth, triangle
    const [volume, setVolume] = useState(0.5);

    const audioContextRef = useRef(null);
    const oscillatorRef = useRef(null);
    const gainNodeRef = useRef(null);

    // ─── BPM Tapper State ───
    const [bpm, setBpm] = useState(0);
    const [taps, setTaps] = useState([]);
    const [lastTapTime, setLastTapTime] = useState(0);

    // ─── Tone Generator Logic ───
    useEffect(() => {
        // If running, update frequency/volume/type
        if (oscillatorRef.current) {
            oscillatorRef.current.frequency.setValueAtTime(frequency, audioContextRef.current.currentTime);
            oscillatorRef.current.type = waveform;
        }
        if (gainNodeRef.current) {
            gainNodeRef.current.gain.setValueAtTime(volume, audioContextRef.current.currentTime);
        }
    }, [frequency, waveform, volume]);

    const toggleTone = () => {
        if (isPlaying) {
            // Stop
            oscillatorRef.current.stop();
            oscillatorRef.current.disconnect();
            oscillatorRef.current = null;
            setIsPlaying(false);
        } else {
            // Start
            if (!audioContextRef.current) {
                audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
            }

            const ctx = audioContextRef.current;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.type = waveform;
            osc.frequency.setValueAtTime(frequency, ctx.currentTime);
            gain.gain.setValueAtTime(volume, ctx.currentTime);

            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();

            oscillatorRef.current = osc;
            gainNodeRef.current = gain;
            setIsPlaying(true);
        }
    };

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (oscillatorRef.current) {
                oscillatorRef.current.stop();
                oscillatorRef.current.disconnect();
            }
            if (audioContextRef.current) {
                audioContextRef.current.close();
            }
        };
    }, []);

    // ─── BPM Tapper Logic ───
    const handleTap = () => {
        const now = Date.now();

        // Reset if it's been more than 2 seconds since last tap
        if (now - lastTapTime > 2000) {
            setTaps([now]);
            setBpm(0);
        } else {
            const newTaps = [...taps, now];
            // Keep last 10 taps for moving average
            if (newTaps.length > 10) newTaps.shift();
            setTaps(newTaps);

            // Calculate BPM
            if (newTaps.length > 1) {
                const intervals = [];
                for (let i = 1; i < newTaps.length; i++) {
                    intervals.push(newTaps[i] - newTaps[i - 1]);
                }
                const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
                const calculatedBpm = Math.round(60000 / avgInterval);
                setBpm(calculatedBpm);
            }
        }
        setLastTapTime(now);
    };

    // ─── Render ───
    return (
        <div className="photo-editor">
            <div className="editor-header">
                <h2> Audio Tools</h2>
                <p>Signal Generator & BPM Calculator</p>
            </div>

            <div className="editor-workspace" style={{ display: 'block', maxWidth: '600px', margin: '0 auto' }}>
                <div className="controls-panel" style={{ width: '100%' }}>

                    {/* Tabs */}
                    <div className="top-actions" style={{ justifyContent: 'center' }}>
                        <div className="quick-filters">
                            <button
                                className={activeTab === 'tone' ? 'active' : ''}
                                onClick={() => setActiveTab('tone')}
                                style={{ fontSize: '1rem', padding: '10px 30px' }}
                            >
                                 Tone Generator
                            </button>
                            <button
                                className={activeTab === 'bpm' ? 'active' : ''}
                                onClick={() => setActiveTab('bpm')}
                                style={{ fontSize: '1rem', padding: '10px 30px' }}
                            >
                                 BPM Tapper
                            </button>
                        </div>
                    </div>

                    {activeTab === 'tone' ? (
                        <div className="tone-controls" style={{ marginTop: '20px' }}>

                            <div style={{
                                display: 'flex',
                                justifyContent: 'center',
                                marginBottom: '30px'
                            }}>
                                <button
                                    onClick={toggleTone}
                                    style={{
                                        width: '80px',
                                        height: '80px',
                                        borderRadius: '50%',
                                        border: 'none',
                                        background: isPlaying ? '#ef4444' : '#10b981',
                                        color: 'white',
                                        fontSize: '2rem',
                                        cursor: 'pointer',
                                        boxShadow: isPlaying ? '0 0 20px rgba(239, 68, 68, 0.4)' : '0 0 20px rgba(16, 185, 129, 0.4)',
                                        transition: 'all 0.2s ease'
                                    }}
                                >
                                    {isPlaying ? '' : ''}
                                </button>
                            </div>

                            <div className="control-group">
                                <label>Frequency: <span>{frequency} Hz</span></label>
                                <input
                                    type="range"
                                    min="20"
                                    max="20000"
                                    step="1"
                                    value={frequency}
                                    onChange={(e) => setFrequency(Number(e.target.value))}
                                />
                                <div className="quick-filters" style={{ marginTop: '8px' }}>
                                    <button onClick={() => setFrequency(60)}>60Hz</button>
                                    <button onClick={() => setFrequency(440)}>440Hz (A4)</button>
                                    <button onClick={() => setFrequency(1000)}>1kHz</button>
                                    <button onClick={() => setFrequency(10000)}>10kHz</button>
                                </div>
                            </div>

                            <div className="control-group">
                                <label>Waveform</label>
                                <div className="quick-filters" style={{ gridTemplateColumns: '1fr 1fr 1fr 1fr' }}>
                                    <button className={waveform === 'sine' ? 'active' : ''} onClick={() => setWaveform('sine')}>Sine ∿</button>
                                    <button className={waveform === 'square' ? 'active' : ''} onClick={() => setWaveform('square')}>Square ∏</button>
                                    <button className={waveform === 'sawtooth' ? 'active' : ''} onClick={() => setWaveform('sawtooth')}>Saw </button>
                                    <button className={waveform === 'triangle' ? 'active' : ''} onClick={() => setWaveform('triangle')}>Tri ⋀</button>
                                </div>
                            </div>

                            <div className="control-group">
                                <label>Volume: <span>{Math.round(volume * 100)}%</span></label>
                                <input
                                    type="range"
                                    min="0"
                                    max="1"
                                    step="0.01"
                                    value={volume}
                                    onChange={(e) => setVolume(Number(e.target.value))}
                                />
                            </div>

                        </div>
                    ) : (
                        <div className="bpm-controls" style={{ textAlign: 'center', marginTop: '40px' }}>
                            <div
                                style={{
                                    fontSize: '4rem',
                                    fontWeight: 'bold',
                                    color: bpm > 0 ? '#10b981' : '#64748b',
                                    marginBottom: '10px'
                                }}
                            >
                                {bpm > 0 ? bpm : '--'}
                            </div>
                            <div style={{ color: '#94a3b8', marginBottom: '40px' }}>BEATS PER MINUTE</div>

                            <button
                                onClick={handleTap}
                                style={{
                                    width: '200px',
                                    height: '200px',
                                    borderRadius: '50%',
                                    border: '4px solid rgba(139, 92, 246, 0.3)',
                                    background: 'rgba(139, 92, 246, 0.1)',
                                    color: '#c4b5fd',
                                    fontSize: '1.5rem',
                                    cursor: 'pointer',
                                    transition: 'all 0.1s ease',
                                    userSelect: 'none'
                                }}
                                className="tap-btn"
                                onMouseDown={(e) => e.target.style.transform = 'scale(0.95)'}
                                onMouseUp={(e) => e.target.style.transform = 'scale(1)'}
                            >
                                TAP HERE
                            </button>

                            <div style={{ marginTop: '30px' }}>
                                <button
                                    className="btn-reset"
                                    onClick={() => { setBpm(0); setTaps([]); }}
                                >
                                    Reset
                                </button>
                            </div>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
};

export default AudioTools;
