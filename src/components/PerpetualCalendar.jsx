import { useEffect, useState } from 'react';
import {
  calendarMonths, calendarWeekdays, chartStartForYear, dateGrid, daysInCalendarMonth,
  lookupCalendarDate, makeYearRows, monthStarts, yearCodes,
} from '../utils/perpetualCalendar';
import { calendarChartPdf } from '../utils/perpetualCalendarPdf';
import { downloadFile } from '../utils/converters';
import { canSaveOfflineTool, isOfflineToolSaved, saveOfflineTool } from '../utils/offlineTool';
import './PhotoEditor.css';
import './PerpetualCalendar.css';

const tool = 'perpetual-calendar';
const shortWeekdays = calendarWeekdays.map((weekday) => weekday.slice(0, 3));

function YearChart({ firstYear, span, selectedYear }) {
  return (
    <div className="calendar-table">
      <table aria-label="Year codes">
        <tbody>
          {makeYearRows(firstYear, span).map((row) => (
            <tr key={row[0].year}>
              {row.map(({ year, code }) => (
                <td key={year} className={year === selectedYear ? 'calendar-selected' : ''}>
                  <span>{year}</span> <strong>{code}</strong>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function MonthChart({ selectedMonth, codeIndex }) {
  return (
    <div className="calendar-table">
      <table aria-label="First weekday of each month by year code">
        <thead>
          <tr><th scope="col">Month</th>{yearCodes.map((code) => <th key={code} scope="col">{code}</th>)}</tr>
        </thead>
        <tbody>
          {monthStarts.map((starts, index) => (
            <tr key={calendarMonths[index]}>
              <th scope="row">{calendarMonths[index]}</th>
              {starts.map((start, code) => (
                <td key={yearCodes[code]} className={index === selectedMonth - 1 && code === codeIndex ? 'calendar-selected' : ''}>{start}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function WeekdayChart({ monthStart, weekday, selectedDay }) {
  return (
    <div className="calendar-table">
      <table aria-label="Day of the week by date and first weekday of the month">
        <thead>
          <tr><th scope="col">Weekday</th>{shortWeekdays.map((name) => <th key={name} scope="col">{name}</th>)}</tr>
        </thead>
        <tbody>
          {dateGrid.map((starts, row) => (
            <tr key={shortWeekdays[row]}>
              <th scope="row">{shortWeekdays[row]}</th>
              {starts.map((dates, column) => {
                const selected = column === monthStart && row === weekday;
                return (
                  <td key={shortWeekdays[column]} className={selected ? 'calendar-selected' : ''}>
                    {dates.map((date) => selected && date === selectedDay ? <strong key={date}>{date}</strong> : <span key={date}>{date}</span>)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function PerpetualCalendar() {
  const [date, setDate] = useState(() => {
    const today = new Date();
    return { year: String(today.getFullYear()), month: today.getMonth() + 1, day: String(today.getDate()) };
  });
  const [span, setSpan] = useState(100);
  const [start, setStart] = useState(() => String(chartStartForYear(new Date().getFullYear(), 100)));
  const [offline, setOffline] = useState('ready');

  useEffect(() => {
    let active = true;
    if (canSaveOfflineTool) {
      isOfflineToolSaved(tool).then((saved) => {
        if (active && saved) setOffline('saved');
      }).catch(() => {});
    }
    return () => { active = false; };
  }, []);

  const year = Number(date.year);
  const day = Number(date.day);
  const lookup = lookupCalendarDate(year, date.month, day);
  const firstYear = Number(start);
  const maxStart = 10000 - span;
  const chartReady = Number.isInteger(firstYear) && firstYear >= 1 && firstYear <= maxStart;
  const lastYear = firstYear + span - 1;
  const onChart = Boolean(lookup) && chartReady && year >= firstYear && year <= lastYear;

  function saveChart() {
    if (!chartReady) return;
    downloadFile(calendarChartPdf(firstYear, span), `calendar-${firstYear}-${lastYear}.pdf`);
  }

  function resizeChart(value) {
    setSpan(value);
    if (firstYear > 10000 - value) setStart(String(10000 - value));
  }

  async function saveOffline() {
    setOffline('saving');
    try {
      await saveOfflineTool(tool);
      setOffline('saved');
    } catch {
      setOffline('error');
    }
  }

  return (
    <div className="photo-editor perpetual-calendar">
      <header className="editor-header">
        <h2>Perpetual Calendar</h2>
        <p>Look up any Gregorian date from 1 January, year 1, through 31 December 9999.</p>
      </header>

      <section className="calendar-section" aria-labelledby="calendar-lookup-title">
        <h3 id="calendar-lookup-title">Find the weekday</h3>
        <div className="calendar-fields">
          <label>Year
            <input type="number" min="1" max="9999" step="1" value={date.year}
              onChange={(event) => setDate({ ...date, year: event.target.value })} />
          </label>
          <label>Month
            <select value={date.month} onChange={(event) => setDate({ ...date, month: Number(event.target.value) })}>
              {calendarMonths.map((month, index) => <option key={month} value={index + 1}>{month}</option>)}
            </select>
          </label>
          <label>Day
            <input type="number" min="1" max={daysInCalendarMonth(year, date.month)} step="1" value={date.day}
              onChange={(event) => setDate({ ...date, day: event.target.value })} />
          </label>
        </div>
        {lookup ? (
          <p className="calendar-result" role="status">
            <strong>{calendarWeekdays[lookup.weekday]}</strong> · {day} {calendarMonths[date.month - 1]} {year}
            {' · '}Year code {yearCodes[lookup.yearStart]}{lookup.leap ? '*' : ''} · Month starts on {calendarWeekdays[lookup.monthStart]}
          </p>
        ) : <p role="status">Enter a valid date in years 1–9999.</p>}
      </section>

      <section className="calendar-section" aria-labelledby="calendar-chart-title">
        <h3 id="calendar-chart-title">One-page lookup chart</h3>
        <div className="calendar-actions">
          <label>Chart length
            <select value={span} onChange={(event) => resizeChart(Number(event.target.value))}>
              <option value="100">100 years</option>
              <option value="50">50 years</option>
            </select>
          </label>
          <label>First year
            <input type="number" min="1" max={maxStart} step="1" value={start}
              onChange={(event) => setStart(event.target.value)} />
          </label>
          <button type="button" className="btn-secondary" disabled={!lookup || onChart}
            onClick={() => setStart(String(chartStartForYear(year, span)))}>Show lookup year</button>
          <button type="button" className="btn-download" disabled={!chartReady} onClick={saveChart}>Download one-page PDF</button>
        </div>

        {chartReady ? (
          <div className="calendar-chart">
            <h4>{firstYear}–{lastYear}</h4>
            <h5>1. Find the year code</h5>
            <p>An asterisk (*) marks a leap year.</p>
            <YearChart firstYear={firstYear} span={span} selectedYear={onChart ? year : null} />
            <h5>2. Find the first weekday of the month</h5>
            <p>Read across the month to the year code. When a cell gives two weekdays, use the second in a leap year.</p>
            <MonthChart selectedMonth={onChart ? date.month : null} codeIndex={onChart ? lookup.yearStart : null} />
            <h5>3. Find the date</h5>
            <p>Find the date in the column for the month’s starting weekday. Read the weekday at the left of that row.</p>
            <WeekdayChart monthStart={onChart ? lookup.monthStart : null} weekday={onChart ? lookup.weekday : null}
              selectedDay={onChart ? day : null} />
            <p className="calendar-note">Use dates that exist in the selected month. Earlier dates use Gregorian rules as a reference.</p>
          </div>
        ) : <p role="status">Choose a first year from 1 to {maxStart} for a full {span}-year chart.</p>}
      </section>

      {canSaveOfflineTool && (
        <div className="calendar-offline">
          <button type="button" className="btn-secondary" onClick={saveOffline}
            disabled={offline === 'saving' || offline === 'saved'}>
            {offline === 'saved' ? 'Saved offline' : offline === 'saving' ? 'Saving…' : 'Save for offline use'}
          </button>
          {offline === 'error' && <p role="alert">Offline saving failed. Reconnect and try again.</p>}
        </div>
      )}
    </div>
  );
}
