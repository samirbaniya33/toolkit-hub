import { useState, useEffect, useRef } from 'react';
import './EducationCalculator.css';

const AgeCalculator = () => {
  const [dob, setDob] = useState('');
  const [result, setResult] = useState(null);
  const [liveClock, setLiveClock] = useState(null);
  const intervalRef = useRef(null);

  const getZodiacSign = (month, day) => {
    const signs = [
      { sign: 'Capricorn', start: [12, 22], end: [1, 19] },
      { sign: 'Aquarius', start: [1, 20], end: [2, 18] },
      { sign: 'Pisces', start: [2, 19], end: [3, 20] },
      { sign: 'Aries', start: [3, 21], end: [4, 19] },
      { sign: 'Taurus', start: [4, 20], end: [5, 20] },
      { sign: 'Gemini', start: [5, 21], end: [6, 20] },
      { sign: 'Cancer', start: [6, 21], end: [7, 22] },
      { sign: 'Leo', start: [7, 23], end: [8, 22] },
      { sign: 'Virgo', start: [8, 23], end: [9, 22] },
      { sign: 'Libra', start: [9, 23], end: [10, 22] },
      { sign: 'Scorpio', start: [10, 23], end: [11, 21] },
      { sign: 'Sagittarius', start: [11, 22], end: [12, 21] },
    ];
    for (const s of signs) {
      if (s.sign === 'Capricorn') {
        if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) return 'Capricorn';
      } else {
        if ((month === s.start[0] && day >= s.start[1]) || (month === s.end[0] && day <= s.end[1])) return s.sign;
      }
    }
    return 'Unknown';
  };

  const getChineseZodiac = (year) => {
    const animals = ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'];
    return animals[(year - 4) % 12];
  };

  const getGeneration = (year) => {
    if (year >= 2013) return 'Gen Alpha';
    if (year >= 1997) return 'Gen Z';
    if (year >= 1981) return 'Millennial';
    if (year >= 1965) return 'Gen X';
    if (year >= 1946) return 'Baby Boomer';
    if (year >= 1928) return 'Silent Generation';
    return 'Greatest Generation';
  };

  const getDayOfWeek = (date) => {
    return date.toLocaleDateString('en-US', { weekday: 'long' });
  };

  useEffect(() => {
    if (!dob) {
      setResult(null);
      setLiveClock(null);
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }

    const birthDate = new Date(dob + 'T00:00:00');
    if (isNaN(birthDate.getTime())) {
      setResult(null);
      return;
    }

    const calculate = () => {
      const now = new Date();
      if (birthDate > now) {
        setResult(null);
        return;
      }

      let years = now.getFullYear() - birthDate.getFullYear();
      let months = now.getMonth() - birthDate.getMonth();
      let days = now.getDate() - birthDate.getDate();

      if (days < 0) {
        months--;
        const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
        days += prevMonth.getDate();
      }
      if (months < 0) {
        years--;
        months += 12;
      }

      const totalMs = now - birthDate;
      const totalDays = Math.floor(totalMs / (1000 * 60 * 60 * 24));
      const totalHours = Math.floor(totalMs / (1000 * 60 * 60));
      const totalMinutes = Math.floor(totalMs / (1000 * 60));
      const totalSeconds = Math.floor(totalMs / 1000);

      const nextBirthday = new Date(now.getFullYear(), birthDate.getMonth(), birthDate.getDate());
      if (nextBirthday <= now) {
        nextBirthday.setFullYear(nextBirthday.getFullYear() + 1);
      }
      const daysUntilBirthday = Math.ceil((nextBirthday - now) / (1000 * 60 * 60 * 24));

      const month = birthDate.getMonth() + 1;
      const day = birthDate.getDate();
      const year = birthDate.getFullYear();

      setResult({
        years, months, days,
        totalDays, totalHours, totalMinutes, totalSeconds,
        daysUntilBirthday,
        dayOfWeek: getDayOfWeek(birthDate),
        zodiac: getZodiacSign(month, day),
        chineseZodiac: getChineseZodiac(year),
        generation: getGeneration(year),
        heartbeats: Math.round(totalDays * 100000),
        breaths: Math.round(totalDays * 20000),
        meals: Math.round(totalDays * 3),
      });

      setLiveClock({ totalHours, totalMinutes, totalSeconds });
    };

    calculate();
    intervalRef.current = setInterval(calculate, 1000);
    return () => clearInterval(intervalRef.current);
  }, [dob]);

  const loadExample = (dateStr) => {
    setDob(dateStr);
  };

  const examples = [
    { label: 'Jan 1, 2000', date: '2000-01-01' },
    { label: 'Jul 4, 1990', date: '1990-07-04' },
    { label: 'Dec 25, 1985', date: '1985-12-25' },
    { label: 'Mar 15, 1975', date: '1975-03-15' },
    { label: 'Aug 20, 2005', date: '2005-08-20' },
  ];

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Age Calculator</h2>
        <p className="calculator-description">Calculate your exact age, life stats, zodiac sign, and fun facts</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Date of Birth</label>
            <input
              type="date"
              className="calculator-input"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              max={new Date().toISOString().split('T')[0]}
            />
          </div>
        </div>

        {result && (
          <>
            <div className="calculator-results">
              <div className="result-card primary" style={{ gridColumn: '1 / -1' }}>
                <div className="result-label">Your Age</div>
                <div className="result-value primary-value">
                  {result.years} years, {result.months} months, {result.days} days
                </div>
              </div>
              <div className="result-card">
                <div className="result-label">Total Days Alive</div>
                <div className="result-value">{result.totalDays.toLocaleString()}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Total Hours</div>
                <div className="result-value">{liveClock ? liveClock.totalHours.toLocaleString() : result.totalHours.toLocaleString()}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Total Minutes</div>
                <div className="result-value">{liveClock ? liveClock.totalMinutes.toLocaleString() : result.totalMinutes.toLocaleString()}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Total Seconds (live)</div>
                <div className="result-value" style={{ fontFamily: 'monospace' }}>{liveClock ? liveClock.totalSeconds.toLocaleString() : result.totalSeconds.toLocaleString()}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Next Birthday In</div>
                <div className="result-value">{result.daysUntilBirthday} days</div>
              </div>
              <div className="result-card">
                <div className="result-label">Born On</div>
                <div className="result-value">{result.dayOfWeek}</div>
              </div>
            </div>

            <div className="edu-grid">
              <div className="result-card">
                <div className="result-label">Western Zodiac</div>
                <div className="result-value">{result.zodiac}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Chinese Zodiac</div>
                <div className="result-value">{result.chineseZodiac}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Generation</div>
                <div className="result-value">{result.generation}</div>
              </div>
            </div>

            <div className="result-card" style={{ background: '#fffbeb', border: '1px solid #fde68a' }}>
              <div className="result-label" style={{ marginBottom: '12px', color: '#92400e' }}>Fun Life Facts</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
                <div>
                  <div style={{ fontSize: '12px', color: '#92400e', fontWeight: 600 }}>Heartbeats (~100K/day)</div>
                  <div style={{ fontSize: '18px', fontWeight: 700, color: '#78350f' }}>{result.heartbeats.toLocaleString()}</div>
                </div>
                <div>
                  <div style={{ fontSize: '12px', color: '#92400e', fontWeight: 600 }}>Breaths (~20K/day)</div>
                  <div style={{ fontSize: '18px', fontWeight: 700, color: '#78350f' }}>{result.breaths.toLocaleString()}</div>
                </div>
                <div>
                  <div style={{ fontSize: '12px', color: '#92400e', fontWeight: 600 }}>Meals (~3/day)</div>
                  <div style={{ fontSize: '18px', fontWeight: 700, color: '#78350f' }}>{result.meals.toLocaleString()}</div>
                </div>
              </div>
            </div>
          </>
        )}

        <div className="quick-examples" style={{ padding: '16px' }}>
          <p className="examples-title" style={{ fontWeight: 600, marginBottom: '10px', fontSize: '14px', color: '#374151' }}>Try an example:</p>
          <div className="examples-grid">
            {examples.map((ex, i) => (
              <button key={i} className="example-button" onClick={() => loadExample(ex.date)}
                style={{ padding: '8px 14px', fontSize: '13px', border: '1px solid #e5e7eb', borderRadius: '8px', background: '#fff', cursor: 'pointer' }}>
                {ex.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AgeCalculator;
