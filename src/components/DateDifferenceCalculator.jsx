import { useState, useMemo } from 'react';
import './EducationCalculator.css';

const DateDifferenceCalculator = () => {
  const [mode, setMode] = useState('difference');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [includeEndDate, setIncludeEndDate] = useState(false);

  const [baseDate, setBaseDate] = useState('');
  const [addDays, setAddDays] = useState(0);
  const [addWeeks, setAddWeeks] = useState(0);
  const [addMonths, setAddMonths] = useState(0);
  const [addYears, setAddYears] = useState(0);
  const [addOrSubtract, setAddOrSubtract] = useState('add');

  const diffResult = useMemo(() => {
    if (!startDate || !endDate) return null;

    let start = new Date(startDate + 'T00:00:00');
    let end = new Date(endDate + 'T00:00:00');
    if (isNaN(start) || isNaN(end)) return null;

    const swapped = start > end;
    if (swapped) [start, end] = [end, start];

    let totalDays = Math.round((end - start) / (1000 * 60 * 60 * 24));
    if (includeEndDate) totalDays += 1;

    let years = end.getFullYear() - start.getFullYear();
    let months = end.getMonth() - start.getMonth();
    let days = end.getDate() - start.getDate();
    if (includeEndDate) days += 1;

    if (days < 0) {
      months--;
      const prevMonth = new Date(end.getFullYear(), end.getMonth(), 0);
      days += prevMonth.getDate();
    }
    if (months < 0) {
      years--;
      months += 12;
    }

    const totalWeeks = Math.floor(totalDays / 7);
    const remainingDaysAfterWeeks = totalDays % 7;
    const totalHours = totalDays * 24;
    const totalMinutes = totalHours * 60;
    const totalSeconds = totalMinutes * 60;

    let businessDays = 0;
    const current = new Date(start);
    const endCheck = new Date(end);
    if (includeEndDate) endCheck.setDate(endCheck.getDate() + 1);
    while (current < endCheck) {
      const dow = current.getDay();
      if (dow !== 0 && dow !== 6) businessDays++;
      current.setDate(current.getDate() + 1);
    }

    return {
      years, months, days, totalDays, totalWeeks, remainingDaysAfterWeeks,
      totalHours, totalMinutes, totalSeconds, businessDays, swapped
    };
  }, [startDate, endDate, includeEndDate]);

  const addResult = useMemo(() => {
    if (!baseDate) return null;
    const base = new Date(baseDate + 'T00:00:00');
    if (isNaN(base)) return null;

    const multiplier = addOrSubtract === 'add' ? 1 : -1;
    const result = new Date(base);
    result.setFullYear(result.getFullYear() + (addYears * multiplier));
    result.setMonth(result.getMonth() + (addMonths * multiplier));
    result.setDate(result.getDate() + (addDays * multiplier) + (addWeeks * 7 * multiplier));

    const diffMs = Math.abs(result - base);
    const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

    return {
      resultDate: result,
      formatted: result.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
      daysDiff: diffDays,
    };
  }, [baseDate, addDays, addWeeks, addMonths, addYears, addOrSubtract]);

  const loadDiffExample = (s, e, incl) => {
    setMode('difference');
    setStartDate(s);
    setEndDate(e);
    setIncludeEndDate(incl);
  };

  const loadAddExample = (base, d, w, m, y, op) => {
    setMode('add');
    setBaseDate(base);
    setAddDays(d);
    setAddWeeks(w);
    setAddMonths(m);
    setAddYears(y);
    setAddOrSubtract(op);
  };

  const today = new Date().toISOString().split('T')[0];
  const startOfYear = new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0];

  const examples = [
    { label: 'Birth (Jan 1, 2000) to today', action: () => loadDiffExample('2000-01-01', today, false) },
    { label: 'Start of year to today', action: () => loadDiffExample(startOfYear, today, true) },
    { label: 'Project: 3 months (Jan-Mar)', action: () => loadDiffExample('2026-01-01', '2026-03-31', true) },
    { label: '100 days from today', action: () => loadAddExample(today, 100, 0, 0, 0, 'add') },
    { label: '6 months from today', action: () => loadAddExample(today, 0, 0, 6, 0, 'add') },
    { label: '90 days ago', action: () => loadAddExample(today, 90, 0, 0, 0, 'subtract') },
  ];

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Date Difference Calculator</h2>
        <p className="calculator-description">Calculate duration between dates or add/subtract time from a date</p>
      </div>
      <div className="calculator-body">
        <div className="edu-row" style={{ justifyContent: 'center', marginBottom: '8px' }}>
          <button className={mode === 'difference' ? 'active' : ''} onClick={() => setMode('difference')}>Date Difference</button>
          <button className={mode === 'add' ? 'active' : ''} onClick={() => setMode('add')}>Add / Subtract</button>
        </div>

        {mode === 'difference' && (
          <>
            <div className="calculator-inputs">
              <div className="edu-row">
                <div className="input-group">
                  <label className="input-label">Start Date</label>
                  <input type="date" className="calculator-input" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                </div>
                <div className="input-group">
                  <label className="input-label">End Date</label>
                  <input type="date" className="calculator-input" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input type="checkbox" id="includeEnd" checked={includeEndDate} onChange={(e) => setIncludeEndDate(e.target.checked)} />
                <label htmlFor="includeEnd" style={{ fontSize: '14px', color: '#374151' }}>Include end date in count</label>
              </div>
            </div>

            {diffResult && (
              <div className="calculator-results">
                <div className="result-card primary" style={{ gridColumn: '1 / -1' }}>
                  <div className="result-label">Duration</div>
                  <div className="result-value primary-value">
                    {diffResult.years > 0 && `${diffResult.years} year${diffResult.years !== 1 ? 's' : ''}, `}
                    {diffResult.months > 0 && `${diffResult.months} month${diffResult.months !== 1 ? 's' : ''}, `}
                    {diffResult.days} day{diffResult.days !== 1 ? 's' : ''}
                  </div>
                  {diffResult.swapped && <div style={{ fontSize: '12px', color: '#dc2626', marginTop: '4px' }}>Dates were swapped (start was after end)</div>}
                </div>
                <div className="result-card">
                  <div className="result-label">Total Days</div>
                  <div className="result-value">{diffResult.totalDays.toLocaleString()}</div>
                </div>
                <div className="result-card">
                  <div className="result-label">Total Weeks</div>
                  <div className="result-value">{diffResult.totalWeeks.toLocaleString()} w {diffResult.remainingDaysAfterWeeks}d</div>
                </div>
                <div className="result-card">
                  <div className="result-label">Business Days</div>
                  <div className="result-value">{diffResult.businessDays.toLocaleString()}</div>
                </div>
                <div className="result-card">
                  <div className="result-label">Total Hours</div>
                  <div className="result-value">{diffResult.totalHours.toLocaleString()}</div>
                </div>
                <div className="result-card">
                  <div className="result-label">Total Minutes</div>
                  <div className="result-value">{diffResult.totalMinutes.toLocaleString()}</div>
                </div>
                <div className="result-card">
                  <div className="result-label">Total Seconds</div>
                  <div className="result-value">{diffResult.totalSeconds.toLocaleString()}</div>
                </div>
              </div>
            )}
          </>
        )}

        {mode === 'add' && (
          <>
            <div className="calculator-inputs">
              <div className="input-group">
                <label className="input-label">Base Date</label>
                <input type="date" className="calculator-input" value={baseDate} onChange={(e) => setBaseDate(e.target.value)} />
              </div>
              <div className="edu-row" style={{ justifyContent: 'center', marginBottom: '4px' }}>
                <button className={addOrSubtract === 'add' ? 'active' : ''} onClick={() => setAddOrSubtract('add')}>Add</button>
                <button className={addOrSubtract === 'subtract' ? 'active' : ''} onClick={() => setAddOrSubtract('subtract')}>Subtract</button>
              </div>
              <div className="edu-row">
                <div className="input-group">
                  <label className="input-label">Days</label>
                  <input type="number" className="calculator-input" value={addDays} onChange={(e) => setAddDays(parseInt(e.target.value) || 0)} min="0" />
                </div>
                <div className="input-group">
                  <label className="input-label">Weeks</label>
                  <input type="number" className="calculator-input" value={addWeeks} onChange={(e) => setAddWeeks(parseInt(e.target.value) || 0)} min="0" />
                </div>
                <div className="input-group">
                  <label className="input-label">Months</label>
                  <input type="number" className="calculator-input" value={addMonths} onChange={(e) => setAddMonths(parseInt(e.target.value) || 0)} min="0" />
                </div>
                <div className="input-group">
                  <label className="input-label">Years</label>
                  <input type="number" className="calculator-input" value={addYears} onChange={(e) => setAddYears(parseInt(e.target.value) || 0)} min="0" />
                </div>
              </div>
            </div>

            {addResult && (
              <div className="calculator-results">
                <div className="result-card primary" style={{ gridColumn: '1 / -1' }}>
                  <div className="result-label">Result Date</div>
                  <div className="result-value primary-value">{addResult.formatted}</div>
                </div>
                <div className="result-card">
                  <div className="result-label">ISO Format</div>
                  <div className="result-value" style={{ fontFamily: 'monospace', fontSize: '18px' }}>{addResult.resultDate.toISOString().split('T')[0]}</div>
                </div>
                <div className="result-card">
                  <div className="result-label">Days {addOrSubtract === 'add' ? 'Added' : 'Subtracted'}</div>
                  <div className="result-value">{addResult.daysDiff.toLocaleString()}</div>
                </div>
              </div>
            )}
          </>
        )}

        <div className="quick-examples" style={{ padding: '16px' }}>
          <p className="examples-title" style={{ fontWeight: 600, marginBottom: '10px', fontSize: '14px', color: '#374151' }}>Try an example:</p>
          <div className="examples-grid">
            {examples.map((ex, i) => (
              <button key={i} className="example-button" onClick={ex.action}
                style={{ padding: '8px 14px', fontSize: '13px', border: '1px solid #e5e7eb', borderRadius: '8px', background: '#fff', cursor: 'pointer', textAlign: 'left' }}>
                {ex.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DateDifferenceCalculator;
