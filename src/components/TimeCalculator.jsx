import { useState, useMemo } from 'react';
import './EducationCalculator.css';

const pad = (n) => String(n).padStart(2, '0');

const toLocalDatetimeString = (date) => {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

const toLocalDateString = (date) => {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

const COMMON_TIMEZONES = [
  'UTC',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'Europe/Moscow',
  'Asia/Dubai',
  'Asia/Kolkata',
  'Asia/Shanghai',
  'Asia/Tokyo',
  'Asia/Singapore',
  'Australia/Sydney',
  'Pacific/Auckland',
];

const TimeCalculator = () => {
  const [mode, setMode] = useState('add');

  // Add/Subtract mode
  const now = new Date();
  const [baseDateTime, setBaseDateTime] = useState(toLocalDatetimeString(now));
  const [operation, setOperation] = useState('add');
  const [days, setDays] = useState('0');
  const [hours, setHours] = useState('0');
  const [minutes, setMinutes] = useState('0');
  const [seconds, setSeconds] = useState('0');

  // Duration between mode
  const [startDate, setStartDate] = useState(toLocalDatetimeString(now));
  const [endDate, setEndDate] = useState(toLocalDatetimeString(new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)));

  // Timezone mode
  const [tzDateTime, setTzDateTime] = useState(toLocalDatetimeString(now));
  const [fromTz, setFromTz] = useState(Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC');
  const [toTz, setToTz] = useState('Asia/Tokyo');

  // Add/Subtract result
  const addResult = useMemo(() => {
    const d = new Date(baseDateTime);
    if (isNaN(d.getTime())) return { error: 'Invalid base date' };
    const sign = operation === 'add' ? 1 : -1;
    const totalMs =
      sign * (
        (parseInt(days, 10) || 0) * 86400000 +
        (parseInt(hours, 10) || 0) * 3600000 +
        (parseInt(minutes, 10) || 0) * 60000 +
        (parseInt(seconds, 10) || 0) * 1000
      );
    const result = new Date(d.getTime() + totalMs);
    return {
      result,
      totalMs,
      formatted: result.toLocaleString(undefined, {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      }),
      iso: result.toISOString(),
    };
  }, [baseDateTime, operation, days, hours, minutes, seconds]);

  // Duration result
  const durationResult = useMemo(() => {
    const s = new Date(startDate);
    const e = new Date(endDate);
    if (isNaN(s.getTime()) || isNaN(e.getTime())) return { error: 'Invalid dates' };

    const diffMs = e.getTime() - s.getTime();
    const absMs = Math.abs(diffMs);
    const sign = diffMs < 0 ? -1 : 1;

    // Calendar-based years/months/days
    let y1 = s.getFullYear(), m1 = s.getMonth(), d1 = s.getDate();
    let y2 = e.getFullYear(), m2 = e.getMonth(), d2 = e.getDate();
    let swapped = false;
    if (diffMs < 0) {
      [y1, y2] = [y2, y1];
      [m1, m2] = [m2, m1];
      [d1, d2] = [d2, d1];
      swapped = true;
    }
    let years = y2 - y1;
    let months = m2 - m1;
    let daysDiff = d2 - d1;
    if (daysDiff < 0) {
      months -= 1;
      const prev = new Date(y2, m2, 0);
      daysDiff += prev.getDate();
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }

    // Hours / minutes of the time-of-day component
    const totalSecondsAll = Math.floor(absMs / 1000);
    const totalMinutesAll = Math.floor(absMs / 60000);
    const totalHoursAll = Math.floor(absMs / 3600000);
    const totalDaysAll = Math.floor(absMs / 86400000);
    const hoursPart = Math.floor((absMs % 86400000) / 3600000);
    const minutesPart = Math.floor((absMs % 3600000) / 60000);
    const secondsPart = Math.floor((absMs % 60000) / 1000);

    return {
      sign,
      years,
      months,
      daysDiff,
      hoursPart,
      minutesPart,
      secondsPart,
      totalDaysAll,
      totalHoursAll,
      totalMinutesAll,
      totalSecondsAll,
    };
  }, [startDate, endDate]);

  // Timezone conversion result
  const tzResult = useMemo(() => {
    try {
      // Interpret tzDateTime as a wall-clock time in fromTz
      const [datePart, timePart] = tzDateTime.split('T');
      if (!datePart || !timePart) return { error: 'Invalid date/time' };
      const [yy, mm, dd] = datePart.split('-').map(Number);
      const [hh, mi] = timePart.split(':').map(Number);
      // Create a trial UTC date then adjust by offset of fromTz
      const trialUTC = Date.UTC(yy, mm - 1, dd, hh, mi);
      // Get what that UTC renders as in fromTz
      const getTzOffsetMs = (utcMs, tz) => {
        const dtf = new Intl.DateTimeFormat('en-US', {
          timeZone: tz,
          hour12: false,
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        });
        const parts = dtf.formatToParts(new Date(utcMs));
        const map = {};
        parts.forEach(p => { if (p.type !== 'literal') map[p.type] = p.value; });
        const asUTC = Date.UTC(
          Number(map.year),
          Number(map.month) - 1,
          Number(map.day),
          Number(map.hour) === 24 ? 0 : Number(map.hour),
          Number(map.minute),
          Number(map.second)
        );
        return asUTC - utcMs;
      };
      const offset = getTzOffsetMs(trialUTC, fromTz);
      const actualUTC = trialUTC - offset;
      const actualDate = new Date(actualUTC);
      if (isNaN(actualDate.getTime())) return { error: 'Invalid date' };

      const fmtIn = new Intl.DateTimeFormat(undefined, {
        timeZone: fromTz,
        dateStyle: 'full',
        timeStyle: 'long',
      });
      const fmtOut = new Intl.DateTimeFormat(undefined, {
        timeZone: toTz,
        dateStyle: 'full',
        timeStyle: 'long',
      });

      return {
        fromFormatted: fmtIn.format(actualDate),
        toFormatted: fmtOut.format(actualDate),
        iso: actualDate.toISOString(),
      };
    } catch (e) {
      return { error: 'Invalid timezone: ' + e.message };
    }
  }, [tzDateTime, fromTz, toTz]);

  const loadExample = (which) => {
    const n = new Date();
    if (which === 'tomorrow') {
      setMode('add');
      setBaseDateTime(toLocalDatetimeString(n));
      setOperation('add');
      setDays('1'); setHours('0'); setMinutes('0'); setSeconds('0');
    } else if (which === 'week') {
      setMode('add');
      setBaseDateTime(toLocalDatetimeString(n));
      setOperation('add');
      setDays('7'); setHours('0'); setMinutes('0'); setSeconds('0');
    } else if (which === 'newyear') {
      setMode('duration');
      setStartDate(toLocalDatetimeString(n));
      const ny = new Date(n.getFullYear() + 1, 0, 1, 0, 0);
      setEndDate(toLocalDatetimeString(ny));
    } else if (which === 'tokyo') {
      setMode('timezone');
      setTzDateTime(toLocalDatetimeString(n));
      setFromTz(Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC');
      setToTz('Asia/Tokyo');
    }
  };

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Time Calculator</h2>
        <p className="calculator-description">Add/subtract time, calculate duration between dates, and convert timezones</p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div style={{
            display: 'inline-flex',
            border: '1px solid #e5e7eb',
            borderRadius: '10px',
            overflow: 'hidden',
            gridColumn: '1 / -1',
            alignSelf: 'flex-start',
            flexWrap: 'wrap'
          }}>
            {[
              { key: 'add', label: 'Add/Subtract Time' },
              { key: 'duration', label: 'Duration Between' },
              { key: 'timezone', label: 'Time Zones' },
            ].map(t => (
              <button
                key={t.key}
                onClick={() => setMode(t.key)}
                style={{
                  padding: '10px 16px',
                  border: 'none',
                  background: mode === t.key ? '#4b5563' : 'transparent',
                  color: mode === t.key ? '#fff' : '#6b7280',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: '13px'
                }}
              >{t.label}</button>
            ))}
          </div>

          {mode === 'add' && (
            <>
              <div className="input-group" style={{ gridColumn: '1 / -1' }}>
                <label className="input-label">Base Date & Time</label>
                <div className="input-wrapper">
                  <input
                    className="calculator-input"
                    type="datetime-local"
                    value={baseDateTime}
                    onChange={(e) => setBaseDateTime(e.target.value)}
                  />
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Operation</label>
                <div className="input-wrapper">
                  <select className="calculator-input" value={operation} onChange={(e) => setOperation(e.target.value)}>
                    <option value="add">Add</option>
                    <option value="subtract">Subtract</option>
                  </select>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Days</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={days} onChange={(e) => setDays(e.target.value)} />
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Hours</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={hours} onChange={(e) => setHours(e.target.value)} />
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Minutes</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={minutes} onChange={(e) => setMinutes(e.target.value)} />
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Seconds</label>
                <div className="input-wrapper">
                  <input className="calculator-input" type="number" value={seconds} onChange={(e) => setSeconds(e.target.value)} />
                </div>
              </div>
            </>
          )}

          {mode === 'duration' && (
            <>
              <div className="input-group">
                <label className="input-label">Start Date & Time</label>
                <div className="input-wrapper">
                  <input
                    className="calculator-input"
                    type="datetime-local"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">End Date & Time</label>
                <div className="input-wrapper">
                  <input
                    className="calculator-input"
                    type="datetime-local"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </div>
              </div>
            </>
          )}

          {mode === 'timezone' && (
            <>
              <div className="input-group" style={{ gridColumn: '1 / -1' }}>
                <label className="input-label">Date & Time</label>
                <div className="input-wrapper">
                  <input
                    className="calculator-input"
                    type="datetime-local"
                    value={tzDateTime}
                    onChange={(e) => setTzDateTime(e.target.value)}
                  />
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">From Timezone</label>
                <div className="input-wrapper">
                  <select className="calculator-input" value={fromTz} onChange={(e) => setFromTz(e.target.value)}>
                    {COMMON_TIMEZONES.map(tz => (
                      <option key={tz} value={tz}>{tz}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">To Timezone</label>
                <div className="input-wrapper">
                  <select className="calculator-input" value={toTz} onChange={(e) => setToTz(e.target.value)}>
                    {COMMON_TIMEZONES.map(tz => (
                      <option key={tz} value={tz}>{tz}</option>
                    ))}
                  </select>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="calculator-results">
          {mode === 'add' && (
            addResult.error ? (
              <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#ef4444', padding: '20px', borderRadius: '12px', textAlign: 'center', fontWeight: 600 }}>
                {addResult.error}
              </div>
            ) : (
              <>
                <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '24px', textAlign: 'center' }}>
                  <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>Result</div>
                  <div style={{ fontSize: '22px', fontWeight: 700, color: '#111827', marginTop: '8px' }}>
                    {addResult.formatted}
                  </div>
                  <div style={{ fontSize: '13px', color: '#6b7280', marginTop: '8px', fontFamily: 'monospace' }}>
                    {addResult.iso}
                  </div>
                </div>
                <div style={{ marginTop: '16px', background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: '10px', padding: '16px', textAlign: 'center', fontSize: '13px', color: '#6b7280' }}>
                  {operation === 'add' ? 'Added' : 'Subtracted'} total of {Math.abs(addResult.totalMs / 1000).toLocaleString()} seconds
                </div>
              </>
            )
          )}

          {mode === 'duration' && (
            durationResult.error ? (
              <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#ef4444', padding: '20px', borderRadius: '12px', textAlign: 'center', fontWeight: 600 }}>
                {durationResult.error}
              </div>
            ) : (
              <>
                <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '24px', textAlign: 'center' }}>
                  <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>Duration {durationResult.sign < 0 ? '(End is Before Start)' : ''}</div>
                  <div style={{ fontSize: '22px', fontWeight: 700, color: '#111827', marginTop: '8px' }}>
                    {durationResult.years}y {durationResult.months}mo {durationResult.daysDiff}d {durationResult.hoursPart}h {durationResult.minutesPart}m
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '12px', marginTop: '16px' }}>
                  <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '10px', padding: '16px', textAlign: 'center' }}>
                    <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>Total Days</div>
                    <div style={{ fontSize: '20px', fontWeight: 700, color: '#111827' }}>{durationResult.totalDaysAll.toLocaleString()}</div>
                  </div>
                  <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '10px', padding: '16px', textAlign: 'center' }}>
                    <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>Total Hours</div>
                    <div style={{ fontSize: '20px', fontWeight: 700, color: '#111827' }}>{durationResult.totalHoursAll.toLocaleString()}</div>
                  </div>
                  <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '10px', padding: '16px', textAlign: 'center' }}>
                    <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>Total Minutes</div>
                    <div style={{ fontSize: '20px', fontWeight: 700, color: '#111827' }}>{durationResult.totalMinutesAll.toLocaleString()}</div>
                  </div>
                  <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '10px', padding: '16px', textAlign: 'center' }}>
                    <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>Total Seconds</div>
                    <div style={{ fontSize: '20px', fontWeight: 700, color: '#111827' }}>{durationResult.totalSecondsAll.toLocaleString()}</div>
                  </div>
                </div>
              </>
            )
          )}

          {mode === 'timezone' && (
            tzResult.error ? (
              <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#ef4444', padding: '20px', borderRadius: '12px', textAlign: 'center', fontWeight: 600 }}>
                {tzResult.error}
              </div>
            ) : (
              <>
                <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '20px' }}>
                  <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase', marginBottom: '6px' }}>From: {fromTz}</div>
                  <div style={{ fontSize: '18px', fontWeight: 600, color: '#111827' }}>{tzResult.fromFormatted}</div>
                </div>
                <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '20px', marginTop: '12px' }}>
                  <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase', marginBottom: '6px' }}>To: {toTz}</div>
                  <div style={{ fontSize: '18px', fontWeight: 600, color: '#111827' }}>{tzResult.toFormatted}</div>
                </div>
                <div style={{ background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: '10px', padding: '14px', textAlign: 'center', fontSize: '13px', color: '#6b7280', marginTop: '12px', fontFamily: 'monospace' }}>
                  UTC: {tzResult.iso}
                </div>
              </>
            )
          )}
        </div>
      </div>

      <div className="quick-examples">
        <p className="examples-title">Quick examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={() => loadExample('tomorrow')}>Tomorrow</button>
          <button className="example-button" onClick={() => loadExample('week')}>1 week from now</button>
          <button className="example-button" onClick={() => loadExample('newyear')}>Days until New Year</button>
          <button className="example-button" onClick={() => loadExample('tokyo')}>Convert to Tokyo</button>
        </div>
      </div>
    </div>
  );
};

export default TimeCalculator;
