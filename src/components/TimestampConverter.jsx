import { useEffect, useState } from 'react';
import './EducationCalculator.css';

const TimestampConverter = () => {
    const [mode, setMode] = useState('toDate');
    const [unixInput, setUnixInput] = useState('');
    const [dateInput, setDateInput] = useState('');
    const [timeInput, setTimeInput] = useState('');
    const [timezone, setTimezone] = useState('local');
    const [result, setResult] = useState(null);
    const [error, setError] = useState('');
    const [currentTimestamp, setCurrentTimestamp] = useState(Math.floor(Date.now() / 1000));

    // Update current timestamp every second
    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentTimestamp(Math.floor(Date.now() / 1000));
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        setError('');
        setResult(null);

        if (mode === 'toDate') {
            if (!unixInput) return;
            const timestamp = parseInt(unixInput, 10);
            if (isNaN(timestamp)) {
                setError('Invalid Unix timestamp');
                return;
            }
            // Handle both seconds and milliseconds
            const ms = unixInput.length > 10 ? timestamp : timestamp * 1000;
            const date = new Date(ms);
            if (isNaN(date.getTime())) {
                setError('Invalid timestamp');
                return;
            }
            setResult({
                local: date.toLocaleString(),
                utc: date.toUTCString(),
                iso: date.toISOString(),
                relative: getRelativeTime(date),
            });
        } else {
            if (!dateInput) return;
            const dateStr = timeInput ? `${dateInput}T${timeInput}` : dateInput;
            const date = new Date(dateStr);
            if (isNaN(date.getTime())) {
                setError('Invalid date/time');
                return;
            }
            const unixSeconds = Math.floor(date.getTime() / 1000);
            const unixMillis = date.getTime();
            setResult({
                seconds: unixSeconds,
                milliseconds: unixMillis,
                iso: date.toISOString(),
            });
        }
    }, [mode, unixInput, dateInput, timeInput, timezone]);

    const getRelativeTime = (date) => {
        const now = new Date();
        const diffMs = now - date;
        const diffSec = Math.floor(diffMs / 1000);
        const diffMin = Math.floor(diffSec / 60);
        const diffHour = Math.floor(diffMin / 60);
        const diffDay = Math.floor(diffHour / 24);

        if (diffSec < 60) return `${diffSec} seconds ago`;
        if (diffMin < 60) return `${diffMin} minutes ago`;
        if (diffHour < 24) return `${diffHour} hours ago`;
        if (diffDay < 30) return `${diffDay} days ago`;
        return date.toLocaleDateString();
    };

    const handleUseCurrentTimestamp = () => {
        setUnixInput(currentTimestamp.toString());
    };

    const handleUseCurrentDate = () => {
        const now = new Date();
        setDateInput(now.toISOString().split('T')[0]);
        setTimeInput(now.toTimeString().slice(0, 8));
    };

    const handleCopy = (text) => {
        navigator.clipboard.writeText(text);
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Timestamp Converter</h2>
                <p className="calculator-description">Convert between Unix timestamps and dates</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="edu-row">
                        <button type="button" onClick={() => setMode('toDate')} className={mode === 'toDate' ? 'active' : ''}>
                            Unix → Date
                        </button>
                        <button type="button" onClick={() => setMode('toUnix')} className={mode === 'toUnix' ? 'active' : ''}>
                            Date → Unix
                        </button>
                    </div>

                    {mode === 'toDate' ? (
                        <div className="input-group">
                            <label className="input-label">
                                Unix Timestamp (seconds or milliseconds)
                                <button type="button" onClick={handleUseCurrentTimestamp} style={{ marginLeft: '10px', fontSize: '12px', padding: '2px 8px' }}>
                                    Use Current: {currentTimestamp}
                                </button>
                            </label>
                            <div className="input-wrapper">
                                <input
                                    className="calculator-input"
                                    type="text"
                                    placeholder="e.g., 1609459200 or 1609459200000"
                                    value={unixInput}
                                    onChange={(e) => setUnixInput(e.target.value)}
                                />
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">
                                        Date
                                        <button type="button" onClick={handleUseCurrentDate} style={{ marginLeft: '10px', fontSize: '12px', padding: '2px 8px' }}>
                                            Use Now
                                        </button>
                                    </label>
                                    <div className="input-wrapper">
                                        <input
                                            className="calculator-input"
                                            type="date"
                                            value={dateInput}
                                            onChange={(e) => setDateInput(e.target.value)}
                                        />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Time (optional)</label>
                                    <div className="input-wrapper">
                                        <input
                                            className="calculator-input"
                                            type="time"
                                            step="1"
                                            value={timeInput}
                                            onChange={(e) => setTimeInput(e.target.value)}
                                        />
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </div>

                {error && (
                    <div className="calculator-results">
                        <div className="result-card">
                            <div className="result-label">Error</div>
                            <div className="result-value">{error}</div>
                        </div>
                    </div>
                )}

                {!error && result && (
                    <div className="calculator-results">
                        {mode === 'toDate' ? (
                            <>
                                <div className="result-card primary" style={{ position: 'relative' }}>
                                    <button onClick={() => handleCopy(result.local)} style={{ position: 'absolute', top: '8px', right: '8px', padding: '4px', borderRadius: '4px', border: '1px solid #ddd', background: '#f9fafb', cursor: 'pointer', color: '#666', display: 'flex', alignItems: 'center' }} title="Copy"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg></button>
                                    <div className="result-label">Local Time</div>
                                    <div className="result-value primary-value">{result.local}</div>
                                </div>
                                <div className="result-card" style={{ position: 'relative' }}>
                                    <button onClick={() => handleCopy(result.utc)} style={{ position: 'absolute', top: '8px', right: '8px', padding: '4px', borderRadius: '4px', border: '1px solid #ddd', background: '#f9fafb', cursor: 'pointer', color: '#666', display: 'flex', alignItems: 'center' }} title="Copy"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg></button>
                                    <div className="result-label">UTC Time</div>
                                    <div className="result-value">{result.utc}</div>
                                </div>
                                <div className="result-card" style={{ position: 'relative' }}>
                                    <button onClick={() => handleCopy(result.iso)} style={{ position: 'absolute', top: '8px', right: '8px', padding: '4px', borderRadius: '4px', border: '1px solid #ddd', background: '#f9fafb', cursor: 'pointer', color: '#666', display: 'flex', alignItems: 'center' }} title="Copy"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg></button>
                                    <div className="result-label">ISO 8601</div>
                                    <div className="result-value" style={{ fontFamily: 'monospace' }}>{result.iso}</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Relative</div>
                                    <div className="result-value">{result.relative}</div>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="result-card primary" style={{ position: 'relative' }}>
                                    <button onClick={() => handleCopy(result.seconds.toString())} style={{ position: 'absolute', top: '8px', right: '8px', padding: '4px', borderRadius: '4px', border: '1px solid #ddd', background: '#f9fafb', cursor: 'pointer', color: '#666', display: 'flex', alignItems: 'center' }} title="Copy"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg></button>
                                    <div className="result-label">Unix Timestamp (seconds)</div>
                                    <div className="result-value primary-value" style={{ fontFamily: 'monospace' }}>{result.seconds}</div>
                                </div>
                                <div className="result-card" style={{ position: 'relative' }}>
                                    <button onClick={() => handleCopy(result.milliseconds.toString())} style={{ position: 'absolute', top: '8px', right: '8px', padding: '4px', borderRadius: '4px', border: '1px solid #ddd', background: '#f9fafb', cursor: 'pointer', color: '#666', display: 'flex', alignItems: 'center' }} title="Copy"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg></button>
                                    <div className="result-label">Unix Timestamp (milliseconds)</div>
                                    <div className="result-value" style={{ fontFamily: 'monospace' }}>{result.milliseconds}</div>
                                </div>
                                <div className="result-card" style={{ position: 'relative' }}>
                                    <button onClick={() => handleCopy(result.iso)} style={{ position: 'absolute', top: '8px', right: '8px', padding: '4px', borderRadius: '4px', border: '1px solid #ddd', background: '#f9fafb', cursor: 'pointer', color: '#666', display: 'flex', alignItems: 'center' }} title="Copy"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg></button>
                                    <div className="result-label">ISO 8601</div>
                                    <div className="result-value" style={{ fontFamily: 'monospace' }}>{result.iso}</div>
                                </div>
                            </>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default TimestampConverter;
