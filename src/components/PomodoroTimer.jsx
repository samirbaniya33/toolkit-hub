import { useState, useRef, useEffect, useCallback } from 'react';
import './EducationCalculator.css';

const PomodoroTimer = () => {
    const [workMinutes, setWorkMinutes] = useState(25);
    const [breakMinutes, setBreakMinutes] = useState(5);
    const [longBreakMinutes, setLongBreakMinutes] = useState(15);
    const [sessionsBeforeLongBreak, setSessionsBeforeLongBreak] = useState(4);

    const [timeLeft, setTimeLeft] = useState(25 * 60);
    const [isRunning, setIsRunning] = useState(false);
    const [isWorkSession, setIsWorkSession] = useState(true);
    const [completedSessions, setCompletedSessions] = useState(0);
    const intervalRef = useRef(null);

    const start = useCallback(() => setIsRunning(true), []);
    const pause = useCallback(() => setIsRunning(false), []);

    const reset = useCallback(() => {
        setIsRunning(false);
        setIsWorkSession(true);
        setTimeLeft(workMinutes * 60);
        setCompletedSessions(0);
    }, [workMinutes]);

    const skip = useCallback(() => {
        setIsRunning(false);
        if (isWorkSession) {
            const newCompleted = completedSessions + 1;
            setCompletedSessions(newCompleted);
            if (newCompleted % sessionsBeforeLongBreak === 0) {
                setTimeLeft(longBreakMinutes * 60);
            } else {
                setTimeLeft(breakMinutes * 60);
            }
        } else {
            setTimeLeft(workMinutes * 60);
        }
        setIsWorkSession(!isWorkSession);
    }, [isWorkSession, completedSessions, workMinutes, breakMinutes, longBreakMinutes, sessionsBeforeLongBreak]);

    useEffect(() => {
        if (isRunning && timeLeft > 0) {
            intervalRef.current = setInterval(() => {
                setTimeLeft(prev => prev - 1);
            }, 1000);
        } else if (timeLeft === 0 && isRunning) {
            skip();
        }
        return () => clearInterval(intervalRef.current);
    }, [isRunning, timeLeft, skip]);

    const formatTime = (secs) => {
        const m = Math.floor(secs / 60);
        const s = secs % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    const progress = isWorkSession
        ? ((workMinutes * 60 - timeLeft) / (workMinutes * 60)) * 100
        : ((breakMinutes * 60 - timeLeft) / (breakMinutes * 60)) * 100;

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Pomodoro Timer</h2>
                <p className="calculator-description">Focus timer with work and break intervals</p>
            </div>
            <div className="calculator-body">
                <div style={{ textAlign: 'center', padding: '20px 0' }}>
                    <div style={{ fontSize: '1.2em', fontWeight: 'bold', color: isWorkSession ? '#ef4444' : '#22c55e', marginBottom: '10px' }}>
                        {isWorkSession ? ' WORK SESSION' : ' BREAK TIME'}
                    </div>
                    <div style={{ fontSize: '5em', fontFamily: 'monospace', fontWeight: 'bold', color: isWorkSession ? '#ef4444' : '#22c55e' }}>
                        {formatTime(timeLeft)}
                    </div>
                    <div style={{ width: '100%', height: '8px', background: '#e5e7eb', borderRadius: '4px', marginTop: '15px', overflow: 'hidden' }}>
                        <div style={{ width: `${progress}%`, height: '100%', background: isWorkSession ? '#ef4444' : '#22c55e', transition: 'width 1s' }} />
                    </div>
                    <div style={{ marginTop: '10px', color: '#666' }}>Completed Sessions: {completedSessions} </div>
                </div>
                <div className="edu-row" style={{ justifyContent: 'center', gap: '15px' }}>
                    {!isRunning ? (
                        <button onClick={start} style={{ background: '#22c55e', color: '#fff', padding: '12px 30px', fontSize: '16px' }}> Start</button>
                    ) : (
                        <button onClick={pause} style={{ background: '#f59e0b', color: '#fff', padding: '12px 30px', fontSize: '16px' }}> Pause</button>
                    )}
                    <button onClick={skip} style={{ padding: '12px 30px', fontSize: '16px' }}> Skip</button>
                    <button onClick={reset} style={{ padding: '12px 30px', fontSize: '16px' }}>↺ Reset</button>
                </div>
                {!isRunning && completedSessions === 0 && (
                    <div className="calculator-inputs" style={{ marginTop: '20px' }}>
                        <div className="edu-row">
                            <div className="input-group">
                                <label className="input-label">Work (min): {workMinutes}</label>
                                <input className="calculator-input" type="range" min="1" max="60" value={workMinutes} onChange={(e) => { setWorkMinutes(parseInt(e.target.value)); setTimeLeft(parseInt(e.target.value) * 60); }} />
                            </div>
                            <div className="input-group">
                                <label className="input-label">Break (min): {breakMinutes}</label>
                                <input className="calculator-input" type="range" min="1" max="30" value={breakMinutes} onChange={(e) => setBreakMinutes(parseInt(e.target.value))} />
                            </div>
                            <div className="input-group">
                                <label className="input-label">Long Break (min): {longBreakMinutes}</label>
                                <input className="calculator-input" type="range" min="5" max="45" value={longBreakMinutes} onChange={(e) => setLongBreakMinutes(parseInt(e.target.value))} />
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PomodoroTimer;
