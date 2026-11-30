import { useState, useMemo } from 'react';
import './EducationCalculator.css';

const TIMEZONES = [
    { label: 'UTC-12:00 (Baker Island)', offset: -12 },
    { label: 'UTC-11:00 (Samoa)', offset: -11 },
    { label: 'UTC-10:00 (Hawaii)', offset: -10 },
    { label: 'UTC-09:00 (Alaska)', offset: -9 },
    { label: 'UTC-08:00 (Pacific)', offset: -8 },
    { label: 'UTC-07:00 (Mountain)', offset: -7 },
    { label: 'UTC-06:00 (Central)', offset: -6 },
    { label: 'UTC-05:00 (Eastern)', offset: -5 },
    { label: 'UTC-04:00 (Atlantic)', offset: -4 },
    { label: 'UTC-03:00 (Brazil)', offset: -3 },
    { label: 'UTC-02:00', offset: -2 },
    { label: 'UTC-01:00 (Azores)', offset: -1 },
    { label: 'UTC+00:00 (London, UTC)', offset: 0 },
    { label: 'UTC+01:00 (Paris, Berlin)', offset: 1 },
    { label: 'UTC+02:00 (Cairo, Athens)', offset: 2 },
    { label: 'UTC+03:00 (Moscow)', offset: 3 },
    { label: 'UTC+04:00 (Dubai)', offset: 4 },
    { label: 'UTC+05:00 (Karachi)', offset: 5 },
    { label: 'UTC+05:30 (India)', offset: 5.5 },
    { label: 'UTC+06:00 (Dhaka)', offset: 6 },
    { label: 'UTC+07:00 (Bangkok)', offset: 7 },
    { label: 'UTC+08:00 (Singapore)', offset: 8 },
    { label: 'UTC+09:00 (Tokyo)', offset: 9 },
    { label: 'UTC+10:00 (Sydney)', offset: 10 },
    { label: 'UTC+11:00', offset: 11 },
    { label: 'UTC+12:00 (Auckland)', offset: 12 },
];

const TimeZoneConverter = () => {
    const [fromTz, setFromTz] = useState(5.5);
    const [toTz, setToTz] = useState(0);
    const [hours, setHours] = useState(12);
    const [minutes, setMinutes] = useState(0);

    const result = useMemo(() => {
        const totalMinutes = hours * 60 + minutes;
        const diffHours = toTz - fromTz;
        let newMinutes = totalMinutes + diffHours * 60;

        let dayChange = 0;
        if (newMinutes < 0) { newMinutes += 1440; dayChange = -1; }
        else if (newMinutes >= 1440) { newMinutes -= 1440; dayChange = 1; }

        const newHours = Math.floor(newMinutes / 60);
        const newMins = Math.round(newMinutes % 60);

        // 12-hour format
        const period = newHours >= 12 ? 'PM' : 'AM';
        const hours12 = newHours === 0 ? 12 : newHours > 12 ? newHours - 12 : newHours;

        return {
            hours: newHours,
            minutes: newMins,
            formatted24: `${String(newHours).padStart(2, '0')}:${String(newMins).padStart(2, '0')}`,
            formatted12: `${hours12}:${String(newMins).padStart(2, '0')} ${period}`,
            dayChange,
            difference: diffHours,
        };
    }, [fromTz, toTz, hours, minutes]);

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Time Zone Converter</h2>
                <p className="calculator-description">Convert time between time zones</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="edu-row">
                        <div className="input-group">
                            <label className="input-label">Time</label>
                            <div style={{ display: 'flex', gap: '5px' }}>
                                <input className="calculator-input" type="number" min="0" max="23" value={hours} onChange={(e) => setHours(parseInt(e.target.value) || 0)} style={{ width: '60px' }} />
                                <span style={{ alignSelf: 'center' }}>:</span>
                                <input className="calculator-input" type="number" min="0" max="59" value={minutes} onChange={(e) => setMinutes(parseInt(e.target.value) || 0)} style={{ width: '60px' }} />
                            </div>
                        </div>
                    </div>
                    <div className="edu-row">
                        <div className="input-group">
                            <label className="input-label">From Timezone</label>
                            <select className="calculator-input" value={fromTz} onChange={(e) => setFromTz(parseFloat(e.target.value))}>
                                {TIMEZONES.map(tz => <option key={tz.offset} value={tz.offset}>{tz.label}</option>)}
                            </select>
                        </div>
                        <div className="input-group">
                            <label className="input-label">To Timezone</label>
                            <select className="calculator-input" value={toTz} onChange={(e) => setToTz(parseFloat(e.target.value))}>
                                {TIMEZONES.map(tz => <option key={tz.offset} value={tz.offset}>{tz.label}</option>)}
                            </select>
                        </div>
                    </div>
                </div>
                <div className="calculator-results">
                    <div className="result-card primary" style={{ position: 'relative', gridColumn: '1 / -1' }}>
                        <button onClick={() => navigator.clipboard.writeText(result.formatted24)} style={{ position: 'absolute', top: '8px', right: '8px', padding: '4px', borderRadius: '4px', border: '1px solid #ddd', background: '#f9fafb', cursor: 'pointer', color: '#666', display: 'flex', alignItems: 'center' }} title="Copy"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg></button>
                        <div className="result-label">Converted Time</div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '20px', flexWrap: 'wrap' }}>
                            <div className="result-value primary-value" style={{ fontFamily: 'monospace', fontSize: '2em' }}>
                                {result.formatted24}
                            </div>
                            <div className="result-value" style={{ fontFamily: 'monospace', fontSize: '1.5em', color: '#4CAF50' }}>
                                {result.formatted12}
                            </div>
                            {result.dayChange !== 0 && <span style={{ fontSize: '0.9em', color: '#f59e0b', fontWeight: 600 }}>({result.dayChange > 0 ? '+1 day' : '-1 day'})</span>}
                        </div>
                    </div>
                    <div className="result-card">
                        <div className="result-label">Time Difference</div>
                        <div className="result-value">{result.difference >= 0 ? '+' : ''}{result.difference} hours</div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TimeZoneConverter;
