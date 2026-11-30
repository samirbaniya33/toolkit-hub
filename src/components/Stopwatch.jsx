import { useState, useRef, useCallback } from 'react';
import './EducationCalculator.css';

const Stopwatch = () => {
    const [time, setTime] = useState(0);
    const [isRunning, setIsRunning] = useState(false);
    const [laps, setLaps] = useState([]);
    const intervalRef = useRef(null);
    const startTimeRef = useRef(0);

    const start = useCallback(() => {
        if (!isRunning) {
            startTimeRef.current = Date.now() - time;
            intervalRef.current = setInterval(() => {
                setTime(Date.now() - startTimeRef.current);
            }, 10);
            setIsRunning(true);
        }
    }, [isRunning, time]);

    const stop = useCallback(() => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
        setIsRunning(false);
    }, []);

    const reset = useCallback(() => {
        stop();
        setTime(0);
        setLaps([]);
    }, [stop]);

    const lap = useCallback(() => {
        if (isRunning) {
            setLaps(prev => [...prev, time]);
        }
    }, [isRunning, time]);

    const formatTime = (ms) => {
        const hours = Math.floor(ms / 3600000);
        const minutes = Math.floor((ms % 3600000) / 60000);
        const seconds = Math.floor((ms % 60000) / 1000);
        const centiseconds = Math.floor((ms % 1000) / 10);

        if (hours > 0) {
            return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${centiseconds.toString().padStart(2, '0')}`;
        }
        return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${centiseconds.toString().padStart(2, '0')}`;
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Stopwatch</h2>
                <p className="calculator-description">Precise stopwatch with lap times</p>
            </div>
            <div className="calculator-body">
                <div style={{ textAlign: 'center', padding: '30px 0' }}>
                    <div style={{ fontSize: '4em', fontFamily: 'monospace', fontWeight: 'bold', color: isRunning ? '#22c55e' : '#374151' }}>
                        {formatTime(time)}
                    </div>
                </div>
                <div className="edu-row" style={{ justifyContent: 'center', gap: '15px' }}>
                    {!isRunning ? (
                        <button onClick={start} style={{ background: '#22c55e', color: '#fff', padding: '12px 30px', fontSize: '16px' }}> Start</button>
                    ) : (
                        <button onClick={stop} style={{ background: '#ef4444', color: '#fff', padding: '12px 30px', fontSize: '16px' }}> Stop</button>
                    )}
                    <button onClick={lap} disabled={!isRunning} style={{ padding: '12px 30px', fontSize: '16px' }}> Lap</button>
                    <button onClick={reset} style={{ padding: '12px 30px', fontSize: '16px' }}>↺ Reset</button>
                </div>
                {laps.length > 0 && (
                    <div className="calculator-results" style={{ marginTop: '20px' }}>
                        <div className="result-card">
                            <div className="result-label">Lap Times ({laps.length})</div>
                            <div style={{ maxHeight: '200px', overflow: 'auto' }}>
                                {laps.map((lapTime, i) => (
                                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px', borderBottom: '1px solid #e5e7eb' }}>
                                        <span>Lap {i + 1}</span>
                                        <span style={{ fontFamily: 'monospace' }}>{formatTime(lapTime)}</span>
                                        {i > 0 && <span style={{ color: '#666', fontSize: '0.9em' }}>+{formatTime(lapTime - laps[i - 1])}</span>}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Stopwatch;
