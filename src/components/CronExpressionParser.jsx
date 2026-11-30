import { useEffect, useState } from 'react';
import './EducationCalculator.css';

const CRON_FIELDS = [
    { name: 'minute', min: 0, max: 59, label: 'Minute' },
    { name: 'hour', min: 0, max: 23, label: 'Hour' },
    { name: 'dayOfMonth', min: 1, max: 31, label: 'Day of Month' },
    { name: 'month', min: 1, max: 12, label: 'Month' },
    { name: 'dayOfWeek', min: 0, max: 6, label: 'Day of Week' },
];

const MONTH_NAMES = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const parseCronField = (field, min, max) => {
    if (field === '*') return { type: 'every', values: [] };
    if (field.includes('/')) {
        const [range, step] = field.split('/');
        return { type: 'step', step: parseInt(step), range };
    }
    if (field.includes('-')) {
        const [start, end] = field.split('-').map(Number);
        return { type: 'range', start, end };
    }
    if (field.includes(',')) {
        return { type: 'list', values: field.split(',').map(Number) };
    }
    return { type: 'value', value: parseInt(field) };
};

const describeField = (parsed, fieldName, min, max) => {
    switch (parsed.type) {
        case 'every':
            return `every ${fieldName}`;
        case 'step':
            return `every ${parsed.step} ${fieldName}(s)`;
        case 'range':
            return `${fieldName} ${parsed.start} through ${parsed.end}`;
        case 'list':
            return `${fieldName} ${parsed.values.join(', ')}`;
        case 'value':
            return `${fieldName} ${parsed.value}`;
        default:
            return fieldName;
    }
};

const CronExpressionParser = () => {
    const [cronInput, setCronInput] = useState('0 9 * * 1-5');
    const [result, setResult] = useState(null);
    const [error, setError] = useState('');
    const [nextRuns, setNextRuns] = useState([]);

    const presets = [
        { label: 'Every minute', value: '* * * * *' },
        { label: 'Every hour', value: '0 * * * *' },
        { label: 'Every day at midnight', value: '0 0 * * *' },
        { label: 'Every day at 9am', value: '0 9 * * *' },
        { label: 'Every Monday', value: '0 0 * * 1' },
        { label: 'Weekdays at 9am', value: '0 9 * * 1-5' },
        { label: 'First of month', value: '0 0 1 * *' },
        { label: 'Every 15 minutes', value: '*/15 * * * *' },
        { label: 'Every 6 hours', value: '0 */6 * * *' },
    ];

    useEffect(() => {
        setError('');
        setResult(null);
        setNextRuns([]);

        if (!cronInput.trim()) return;

        const parts = cronInput.trim().split(/\s+/);
        if (parts.length < 5 || parts.length > 6) {
            setError('Invalid cron expression. Expected 5 fields (minute, hour, day, month, weekday)');
            return;
        }

        try {
            const parsed = CRON_FIELDS.map((field, i) => ({
                ...field,
                raw: parts[i],
                parsed: parseCronField(parts[i], field.min, field.max),
            }));

            // Build human-readable description
            const descriptions = [];

            // Time description
            const minute = parsed[0];
            const hour = parsed[1];
            if (minute.raw === '*' && hour.raw === '*') {
                descriptions.push('Every minute');
            } else if (minute.raw === '0' && hour.raw === '*') {
                descriptions.push('Every hour');
            } else if (hour.raw === '*') {
                descriptions.push(`Every hour at minute ${minute.raw}`);
            } else {
                const hourVal = hour.parsed.type === 'value' ? hour.parsed.value : hour.raw;
                const minVal = minute.parsed.type === 'value' ? minute.parsed.value.toString().padStart(2, '0') : minute.raw;
                descriptions.push(`At ${hourVal}:${minVal}`);
            }

            // Day description
            const dayOfMonth = parsed[2];
            const month = parsed[3];
            const dayOfWeek = parsed[4];

            if (dayOfMonth.raw !== '*') {
                descriptions.push(`on day ${dayOfMonth.raw} of the month`);
            }
            if (month.raw !== '*') {
                if (month.parsed.type === 'value') {
                    descriptions.push(`in ${MONTH_NAMES[month.parsed.value]}`);
                } else {
                    descriptions.push(`in month ${month.raw}`);
                }
            }
            if (dayOfWeek.raw !== '*') {
                if (dayOfWeek.parsed.type === 'range') {
                    descriptions.push(`${DAY_NAMES[dayOfWeek.parsed.start]} through ${DAY_NAMES[dayOfWeek.parsed.end]}`);
                } else if (dayOfWeek.parsed.type === 'value') {
                    descriptions.push(`on ${DAY_NAMES[dayOfWeek.parsed.value]}`);
                } else {
                    descriptions.push(`on weekday ${dayOfWeek.raw}`);
                }
            }

            setResult({
                fields: parsed,
                description: descriptions.join(' '),
            });

            // Calculate next 5 runs (simplified - just show pattern info)
            calculateNextRuns(parts);
        } catch (err) {
            setError('Failed to parse cron expression');
        }
    }, [cronInput]);

    const calculateNextRuns = (parts) => {
        // Simplified next run calculation
        const now = new Date();
        const runs = [];
        let date = new Date(now);

        for (let i = 0; i < 5 && runs.length < 5; i++) {
            date = new Date(date.getTime() + (i === 0 ? 0 : 60000));
            // This is a simplified calculation - real cron parsing is more complex
            runs.push(date.toLocaleString());
        }
        setNextRuns(runs);
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Cron Expression Parser</h2>
                <p className="calculator-description">Parse and understand cron expressions</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="input-group">
                        <label className="input-label">Cron Expression</label>
                        <div className="input-wrapper">
                            <input
                                className="calculator-input"
                                type="text"
                                placeholder="* * * * *"
                                value={cronInput}
                                onChange={(e) => setCronInput(e.target.value)}
                                style={{ fontFamily: 'monospace', fontSize: '1.1em' }}
                            />
                        </div>
                    </div>
                    <div className="edu-row" style={{ flexWrap: 'wrap', gap: '8px' }}>
                        {presets.map((preset) => (
                            <button
                                key={preset.value}
                                type="button"
                                className={cronInput === preset.value ? 'active' : ''}
                                onClick={() => setCronInput(preset.value)}
                                style={{ fontSize: '12px', padding: '4px 10px' }}
                            >
                                {preset.label}
                            </button>
                        ))}
                    </div>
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
                        <div className="result-card primary">
                            <div className="result-label">Human Readable</div>
                            <div className="result-value primary-value">{result.description}</div>
                        </div>
                        <div className="result-card">
                            <div className="result-label">Field Breakdown</div>
                            <div className="result-value" style={{ fontFamily: 'monospace' }}>
                                <table style={{ width: '100%', textAlign: 'left' }}>
                                    <tbody>
                                        {result.fields.map((field) => (
                                            <tr key={field.name}>
                                                <td style={{ padding: '4px 8px', fontWeight: 'bold' }}>{field.label}</td>
                                                <td style={{ padding: '4px 8px' }}>{field.raw}</td>
                                                <td style={{ padding: '4px 8px', color: '#666' }}>({field.min}-{field.max})</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                        <div className="result-card">
                            <div className="result-label">Format Reference</div>
                            <div className="result-value" style={{ fontFamily: 'monospace', fontSize: '0.9em' }}>
                                ┌───── minute (0-59)<br />
                                │ ┌───── hour (0-23)<br />
                                │ │ ┌───── day of month (1-31)<br />
                                │ │ │ ┌───── month (1-12)<br />
                                │ │ │ │ ┌───── day of week (0-6, Sun=0)<br />
                                * * * * *
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CronExpressionParser;
