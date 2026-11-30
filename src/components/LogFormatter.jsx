import { useEffect, useState } from 'react';
import './EducationCalculator.css';
import TextExpandModal from './TextExpandModal';

const LOG_PATTERNS = {
    apache: /^(\S+) (\S+) (\S+) \[([^\]]+)\] "([^"]*)" (\d+) (\S+)/,
    nginx: /^(\S+) - (\S+) \[([^\]]+)\] "([^"]*)" (\d+) (\d+) "([^"]*)" "([^"]*)"/,
    json: /^\s*\{/,
    syslog: /^(\w+\s+\d+\s+[\d:]+)\s+(\S+)\s+(\S+):\s*(.*)/,
    timestamp: /^\[?(\d{4}-\d{2}-\d{2}[T\s]\d{2}:\d{2}:\d{2}[^\]]*)\]?\s*(.*)/,
};

const LOG_LEVELS = {
    error: { color: '#ef4444', bg: '#fee2e2' },
    warn: { color: '#f59e0b', bg: '#fef3c7' },
    warning: { color: '#f59e0b', bg: '#fef3c7' },
    info: { color: '#3b82f6', bg: '#dbeafe' },
    debug: { color: '#6b7280', bg: '#f3f4f6' },
    trace: { color: '#9ca3af', bg: '#f9fafb' },
};

const detectLogLevel = (line) => {
    const lowerLine = line.toLowerCase();
    for (const level of Object.keys(LOG_LEVELS)) {
        if (lowerLine.includes(level)) {
            return level;
        }
    }
    return null;
};

const parseLogLine = (line) => {
    const result = {
        raw: line,
        timestamp: null,
        level: null,
        message: line,
        parsed: {},
    };

    // Try to detect log level
    result.level = detectLogLevel(line);

    // Try JSON format
    if (LOG_PATTERNS.json.test(line)) {
        try {
            result.parsed = JSON.parse(line);
            result.timestamp = result.parsed.timestamp || result.parsed.time || result.parsed.date;
            result.level = result.level || result.parsed.level || result.parsed.severity;
            result.message = result.parsed.message || result.parsed.msg || line;
            return result;
        } catch (e) {
            // Not valid JSON
        }
    }

    // Try timestamp format
    const tsMatch = line.match(LOG_PATTERNS.timestamp);
    if (tsMatch) {
        result.timestamp = tsMatch[1];
        result.message = tsMatch[2];
    }

    return result;
};

const LogFormatter = () => {
    const [input, setInput] = useState(`[2024-01-15T10:30:00.000Z] INFO Starting application...
[2024-01-15T10:30:01.234Z] DEBUG Loading configuration
[2024-01-15T10:30:02.456Z] WARN Configuration file not found, using defaults
[2024-01-15T10:30:03.789Z] ERROR Failed to connect to database
{"timestamp":"2024-01-15T10:30:04.000Z","level":"info","message":"Retrying connection..."}
[2024-01-15T10:30:05.123Z] INFO Connected successfully`);
    const [parsedLogs, setParsedLogs] = useState([]);
    const [filterLevel, setFilterLevel] = useState('all');
    const [showTimestamps, setShowTimestamps] = useState(true);
    const [expandModal, setExpandModal] = useState(false);

    useEffect(() => {
        const lines = input.split('\n').filter((line) => line.trim());
        const parsed = lines.map((line, index) => ({
            id: index,
            ...parseLogLine(line),
        }));
        setParsedLogs(parsed);
    }, [input]);

    const filteredLogs = filterLevel === 'all'
        ? parsedLogs
        : parsedLogs.filter((log) => log.level === filterLevel);

    const levelCounts = parsedLogs.reduce((acc, log) => {
        if (log.level) {
            acc[log.level] = (acc[log.level] || 0) + 1;
        }
        return acc;
    }, {});

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Log Formatter</h2>
                <p className="calculator-description">Parse and format log entries</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="input-group">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                            <label className="input-label" style={{ marginBottom: 0 }}>Paste Log Entries</label>
                            <div style={{ display: 'flex', gap: '6px' }}>
                                <button
                                    type="button"
                                    onClick={async () => {
                                        try {
                                            const text = await navigator.clipboard.readText();
                                            setInput(text);
                                        } catch (err) {
                                            console.error('Failed to read clipboard:', err);
                                        }
                                    }}
                                    style={{
                                        padding: '4px 10px',
                                        fontSize: '12px',
                                        borderRadius: '4px',
                                        border: '1px solid #4CAF50',
                                        background: '#f0fdf4',
                                        cursor: 'pointer',
                                        color: '#4CAF50',
                                        fontWeight: 500
                                    }}
                                >
                                    Paste
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setExpandModal(true)}
                                    style={{
                                        padding: '4px 8px',
                                        fontSize: '12px',
                                        borderRadius: '4px',
                                        border: '1px solid #6366f1',
                                        background: '#eef2ff',
                                        cursor: 'pointer',
                                        color: '#6366f1',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '4px'
                                    }}
                                    title="Expand"
                                >
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <polyline points="15 3 21 3 21 9"></polyline>
                                        <polyline points="9 21 3 21 3 15"></polyline>
                                        <line x1="21" y1="3" x2="14" y2="10"></line>
                                        <line x1="3" y1="21" x2="10" y2="14"></line>
                                    </svg>
                                </button>
                            </div>
                        </div>
                        <div className="input-wrapper">
                            <textarea
                                className="calculator-input"
                                rows={8}
                                placeholder="Paste log lines here..."
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                style={{ fontFamily: 'monospace', fontSize: '0.85em' }}
                            />
                        </div>
                    </div>
                    <div className="edu-row" style={{ gap: '15px', flexWrap: 'wrap', alignItems: 'center' }}>
                        <div className="input-group" style={{ flex: 'none' }}>
                            <label className="input-label">Filter by Level</label>
                            <select
                                className="calculator-input"
                                value={filterLevel}
                                onChange={(e) => setFilterLevel(e.target.value)}
                                style={{ width: 'auto', minWidth: '120px' }}
                            >
                                <option value="all">All ({parsedLogs.length})</option>
                                {Object.entries(levelCounts).map(([level, count]) => (
                                    <option key={level} value={level}>
                                        {level.toUpperCase()} ({count})
                                    </option>
                                ))}
                            </select>
                        </div>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '5px', cursor: 'pointer' }}>
                            <input
                                type="checkbox"
                                checked={showTimestamps}
                                onChange={(e) => setShowTimestamps(e.target.checked)}
                            />
                            Show Timestamps
                        </label>
                    </div>
                </div>

                <div className="calculator-results">
                    <div className="result-card primary">
                        <div className="result-label">Parsed Entries</div>
                        <div className="result-value primary-value">{filteredLogs.length} / {parsedLogs.length}</div>
                    </div>

                    <div className="result-card" style={{ maxHeight: '400px', overflow: 'auto' }}>
                        <div className="result-label">Formatted Output</div>
                        <div className="result-value" style={{ fontFamily: 'monospace', fontSize: '0.85em' }}>
                            {filteredLogs.map((log) => (
                                <div
                                    key={log.id}
                                    style={{
                                        padding: '6px 10px',
                                        marginBottom: '4px',
                                        borderRadius: '4px',
                                        background: log.level ? LOG_LEVELS[log.level]?.bg || '#f9fafb' : '#f9fafb',
                                        borderLeft: `3px solid ${log.level ? LOG_LEVELS[log.level]?.color || '#9ca3af' : '#9ca3af'}`,
                                    }}
                                >
                                    {showTimestamps && log.timestamp && (
                                        <span style={{ color: '#6b7280', marginRight: '8px' }}>{log.timestamp}</span>
                                    )}
                                    {log.level && (
                                        <span style={{
                                            color: LOG_LEVELS[log.level]?.color || '#374151',
                                            fontWeight: 'bold',
                                            marginRight: '8px',
                                            textTransform: 'uppercase',
                                        }}>
                                            {log.level}
                                        </span>
                                    )}
                                    <span>{log.message}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
            <TextExpandModal
                isOpen={expandModal}
                onClose={() => setExpandModal(false)}
                value={input}
                onChange={setInput}
                title="Edit Log Entries"
            />
        </div>
    );
};

export default LogFormatter;
