import { useState, useRef, useCallback, useEffect } from 'react';
import './EducationCalculator.css';

const CountdownTimer = () => {
    const [hours, setHours] = useState(0);
    const [minutes, setMinutes] = useState(5);
    const [seconds, setSeconds] = useState(0);
    const [timeLeft, setTimeLeft] = useState(0);
    const [isRunning, setIsRunning] = useState(false);
    const [isComplete, setIsComplete] = useState(false);
    const intervalRef = useRef(null);

    const totalSeconds = hours * 3600 + minutes * 60 + seconds;

    const start = useCallback(() => {
        if (timeLeft === 0) {
            setTimeLeft(totalSeconds);
        }
        setIsRunning(true);
        setIsComplete(false);
    }, [timeLeft, totalSeconds]);

    const pause = useCallback(() => {
        setIsRunning(false);
    }, []);

    const reset = useCallback(() => {
        setIsRunning(false);
        setTimeLeft(0);
        setIsComplete(false);
    }, []);

    useEffect(() => {
        if (isRunning && timeLeft > 0) {
            intervalRef.current = setInterval(() => {
                setTimeLeft(prev => {
                    if (prev <= 1) {
                        setIsRunning(false);
                        setIsComplete(true);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }
        return () => clearInterval(intervalRef.current);
    }, [isRunning, timeLeft]);

    const formatTime = (secs) => {
        const h = Math.floor(secs / 3600);
        const m = Math.floor((secs % 3600) / 60);
        const s = secs % 60;
        return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    const presets = [
        { label: '1 min', value: 60 },
        { label: '5 min', value: 300 },
        { label: '10 min', value: 600 },
        { label: '15 min', value: 900 },
        { label: '30 min', value: 1800 },
        { label: '1 hour', value: 3600 },
    ];

    const applyPreset = (secs) => {
        setHours(Math.floor(secs / 3600));
        setMinutes(Math.floor((secs % 3600) / 60));
        setSeconds(secs % 60);
        setTimeLeft(secs);
        setIsComplete(false);
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Countdown Timer</h2>
                <p className="calculator-description">Set a timer and count down</p>
            </div>
            <div className="calculator-body">
                <div style={{ textAlign: 'center', padding: '30px 0' }}>
                    <div style={{ fontSize: '4em', fontFamily: 'monospace', fontWeight: 'bold', color: isComplete ? '#ef4444' : isRunning ? '#3b82f6' : '#374151' }}>
                        {formatTime(timeLeft || totalSeconds)}
                    </div>
                    {isComplete && <div style={{ color: '#ef4444', fontSize: '1.5em', marginTop: '10px' }}> Time's up!</div>}
                </div>
                {!isRunning && timeLeft === 0 && (
                    <div className="calculator-inputs">
                        <div className="edu-row" style={{ justifyContent: 'center' }}>
                            <div className="input-group" style={{ width: '80px' }}>
                                <label className="input-label">Hours</label>
                                <input className="calculator-input" type="number" min="0" max="23" value={hours} onChange={(e) => setHours(parseInt(e.target.value) || 0)} />
                            </div>
                            <div className="input-group" style={{ width: '80px' }}>
                                <label className="input-label">Minutes</label>
                                <input className="calculator-input" type="number" min="0" max="59" value={minutes} onChange={(e) => setMinutes(parseInt(e.target.value) || 0)} />
                            </div>
                            <div className="input-group" style={{ width: '80px' }}>
                                <label className="input-label">Seconds</label>
                                <input className="calculator-input" type="number" min="0" max="59" value={seconds} onChange={(e) => setSeconds(parseInt(e.target.value) || 0)} />
                            </div>
                        </div>
                        <div className="edu-row" style={{ justifyContent: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            {presets.map(p => <button key={p.value} onClick={() => applyPreset(p.value)} style={{ fontSize: '12px' }}>{p.label}</button>)}
                        </div>
                    </div>
                )}
                <div className="edu-row" style={{ justifyContent: 'center', gap: '15px', marginTop: '20px' }}>
                    {!isRunning ? (
                        <button onClick={start} disabled={totalSeconds === 0 && timeLeft === 0} style={{ background: '#22c55e', color: '#fff', padding: '12px 30px', fontSize: '16px' }}> Start</button>
                    ) : (
                        <button onClick={pause} style={{ background: '#f59e0b', color: '#fff', padding: '12px 30px', fontSize: '16px' }}> Pause</button>
                    )}
                    <button onClick={reset} style={{ padding: '12px 30px', fontSize: '16px' }}>↺ Reset</button>
                </div>
            </div>
        </div>
    );
};

export default CountdownTimer;
