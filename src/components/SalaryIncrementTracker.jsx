import { useState, useMemo } from 'react';
import './EducationCalculator.css';
import { useSettings } from '../contexts/SettingsContext';

const SalaryIncrementTracker = () => {
  const { currencySymbol } = useSettings();
  const [entries, setEntries] = useState([
    { id: 1, company: '', year: '', ctc: '', inHand: '' },
    { id: 2, company: '', year: '', ctc: '', inHand: '' },
  ]);

  const addEntry = () => {
    setEntries([...entries, {
      id: Date.now(),
      company: '',
      year: '',
      ctc: '',
      inHand: ''
    }]);
  };

  const removeEntry = (id) => {
    if (entries.length <= 2) return;
    setEntries(entries.filter(e => e.id !== id));
  };

  const updateEntry = (id, field, value) => {
    setEntries(entries.map(e =>
      e.id === id ? { ...e, [field]: value } : e
    ));
  };

  const formatNum = (val) => {
    const num = parseFloat(val);
    if (isNaN(num)) return '';
    return num.toLocaleString('en-IN');
  };

  const formatInputNum = (val) => {
    return val.replace(/[^0-9.]/g, '');
  };

  // Calculate results
  const results = useMemo(() => {
    const valid = entries.filter(e => {
      const ctc = parseFloat(e.ctc);
      return !isNaN(ctc) && ctc > 0;
    });

    if (valid.length < 2) return null;

    const increments = [];
    for (let i = 1; i < valid.length; i++) {
      const prevCtc = parseFloat(valid[i - 1].ctc);
      const currCtc = parseFloat(valid[i].ctc);
      const prevInHand = parseFloat(valid[i - 1].inHand) || 0;
      const currInHand = parseFloat(valid[i].inHand) || 0;

      const ctcIncrement = ((currCtc - prevCtc) / prevCtc) * 100;
      const ctcAbsolute = currCtc - prevCtc;
      const inHandIncrement = prevInHand > 0 && currInHand > 0
        ? ((currInHand - prevInHand) / prevInHand) * 100
        : null;
      const inHandAbsolute = prevInHand > 0 && currInHand > 0
        ? currInHand - prevInHand
        : null;

      const prevYear = parseInt(valid[i - 1].year) || 0;
      const currYear = parseInt(valid[i].year) || 0;
      const yearGap = prevYear > 0 && currYear > 0 ? currYear - prevYear : null;

      increments.push({
        from: valid[i - 1].company || `Job ${i}`,
        to: valid[i].company || `Job ${i + 1}`,
        fromCtc: prevCtc,
        toCtc: currCtc,
        ctcIncrement,
        ctcAbsolute,
        inHandIncrement,
        inHandAbsolute,
        yearGap,
      });
    }

    const ctcIncrements = increments.map(i => i.ctcIncrement);
    const avgCtcIncrement = ctcIncrements.reduce((a, b) => a + b, 0) / ctcIncrements.length;

    const inHandIncrements = increments.filter(i => i.inHandIncrement !== null).map(i => i.inHandIncrement);
    const avgInHandIncrement = inHandIncrements.length > 0
      ? inHandIncrements.reduce((a, b) => a + b, 0) / inHandIncrements.length
      : null;

    const firstCtc = parseFloat(valid[0].ctc);
    const lastCtc = parseFloat(valid[valid.length - 1].ctc);
    const totalCtcGrowth = ((lastCtc - firstCtc) / firstCtc) * 100;
    const totalCtcAbsolute = lastCtc - firstCtc;

    const firstYear = parseInt(valid[0].year) || 0;
    const lastYear = parseInt(valid[valid.length - 1].year) || 0;
    const totalYears = firstYear > 0 && lastYear > 0 ? lastYear - firstYear : null;

    // CAGR
    const cagr = totalYears && totalYears > 0
      ? (Math.pow(lastCtc / firstCtc, 1 / totalYears) - 1) * 100
      : null;

    // Max bar for chart
    const maxCtc = Math.max(...valid.map(e => parseFloat(e.ctc)));

    return {
      increments,
      avgCtcIncrement,
      avgInHandIncrement,
      totalCtcGrowth,
      totalCtcAbsolute,
      totalYears,
      cagr,
      valid,
      maxCtc,
      firstCtc,
      lastCtc,
    };
  }, [entries]);

  const loadExample = () => {
    setEntries([
      { id: 1, company: 'TCS', year: '2019', ctc: '350000', inHand: '28000' },
      { id: 2, company: 'Infosys', year: '2021', ctc: '550000', inHand: '42000' },
      { id: 3, company: 'Wipro', year: '2023', ctc: '850000', inHand: '62000' },
      { id: 4, company: 'Amazon', year: '2025', ctc: '1800000', inHand: '120000' },
    ]);
  };

  const loadExample2 = () => {
    setEntries([
      { id: 1, company: 'Startup A', year: '2020', ctc: '600000', inHand: '45000' },
      { id: 2, company: 'Mid-size B', year: '2022', ctc: '1200000', inHand: '85000' },
      { id: 3, company: 'MNC C', year: '2024', ctc: '2400000', inHand: '160000' },
    ]);
  };

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Salary Increment Tracker</h2>
        <p className="calculator-description">
          Track your salary growth across jobs — CTC &amp; in-hand increments, averages, and CAGR
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          {/* Entry Headers */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 80px 1fr 1fr 40px',
            gap: '10px',
            padding: '0 0 8px 0',
            borderBottom: '2px solid #e5e7eb',
            marginBottom: '4px'
          }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: '#374151', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Company / Role</span>
            <span style={{ fontSize: '12px', fontWeight: 600, color: '#374151', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Year</span>
            <span style={{ fontSize: '12px', fontWeight: 600, color: '#374151', textTransform: 'uppercase', letterSpacing: '0.5px' }}>CTC (Annual {currencySymbol})</span>
            <span style={{ fontSize: '12px', fontWeight: 600, color: '#374151', textTransform: 'uppercase', letterSpacing: '0.5px' }}>In-Hand (Monthly {currencySymbol})</span>
            <span></span>
          </div>

          {/* Entries */}
          {entries.map((entry, idx) => (
            <div key={entry.id} style={{
              display: 'grid',
              gridTemplateColumns: '1fr 80px 1fr 1fr 40px',
              gap: '10px',
              alignItems: 'center',
              padding: '8px 0',
              borderBottom: '1px solid #f3f4f6'
            }}>
              <input
                type="text"
                value={entry.company}
                onChange={(e) => updateEntry(entry.id, 'company', e.target.value)}
                placeholder={`Job ${idx + 1}`}
                className="calculator-input"
                style={{ padding: '10px 12px', fontSize: '14px' }}
              />
              <input
                type="text"
                value={entry.year}
                onChange={(e) => updateEntry(entry.id, 'year', e.target.value.replace(/[^0-9]/g, '').slice(0, 4))}
                placeholder="2024"
                className="calculator-input"
                style={{ padding: '10px 8px', fontSize: '14px', textAlign: 'center' }}
              />
              <input
                type="text"
                value={entry.ctc}
                onChange={(e) => updateEntry(entry.id, 'ctc', formatInputNum(e.target.value))}
                placeholder="e.g. 800000"
                className="calculator-input"
                style={{ padding: '10px 12px', fontSize: '14px' }}
              />
              <input
                type="text"
                value={entry.inHand}
                onChange={(e) => updateEntry(entry.id, 'inHand', formatInputNum(e.target.value))}
                placeholder="e.g. 55000"
                className="calculator-input"
                style={{ padding: '10px 12px', fontSize: '14px' }}
              />
              <button
                onClick={() => removeEntry(entry.id)}
                disabled={entries.length <= 2}
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  border: 'none',
                  background: entries.length <= 2 ? '#f3f4f6' : '#fee2e2',
                  color: entries.length <= 2 ? '#d1d5db' : '#ef4444',
                  cursor: entries.length <= 2 ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '16px',
                  fontWeight: 700
                }}
              >
                ×
              </button>
            </div>
          ))}

          <button
            onClick={addEntry}
            style={{
              marginTop: '12px',
              padding: '10px 20px',
              background: '#f9fafb',
              border: '2px dashed #d1d5db',
              borderRadius: '10px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: 600,
              color: '#6b7280',
              width: '100%',
              transition: 'all 0.2s'
            }}
          >
            + Add Job Entry
          </button>
        </div>

        {/* Results */}
        {results && (
          <div className="calculator-results" style={{ marginTop: '24px' }}>
            {/* Summary Cards */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '12px',
              marginBottom: '20px'
            }}>
              <div style={{
                background: '#fff',
                border: '1px solid #e5e7eb',
                borderRadius: '12px',
                padding: '20px',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '12px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', marginBottom: '8px' }}>
                  Avg CTC Increment
                </div>
                <div style={{ fontSize: '28px', fontWeight: 700, color: '#111827' }}>
                  {results.avgCtcIncrement.toFixed(1)}%
                </div>
                <div style={{ fontSize: '12px', color: '#9ca3af', marginTop: '4px' }}>per job switch</div>
              </div>

              {results.avgInHandIncrement !== null && (
                <div style={{
                  background: '#fff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '12px',
                  padding: '20px',
                  textAlign: 'center'
                }}>
                  <div style={{ fontSize: '12px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', marginBottom: '8px' }}>
                    Avg In-Hand Increment
                  </div>
                  <div style={{ fontSize: '28px', fontWeight: 700, color: '#111827' }}>
                    {results.avgInHandIncrement.toFixed(1)}%
                  </div>
                  <div style={{ fontSize: '12px', color: '#9ca3af', marginTop: '4px' }}>per job switch</div>
                </div>
              )}

              <div style={{
                background: '#fff',
                border: '1px solid #e5e7eb',
                borderRadius: '12px',
                padding: '20px',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '12px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', marginBottom: '8px' }}>
                  Total CTC Growth
                </div>
                <div style={{ fontSize: '28px', fontWeight: 700, color: '#111827' }}>
                  {results.totalCtcGrowth.toFixed(1)}%
                </div>
                <div style={{ fontSize: '12px', color: '#9ca3af', marginTop: '4px' }}>
                  {currencySymbol}{formatNum(results.firstCtc)} → {currencySymbol}{formatNum(results.lastCtc)}
                </div>
              </div>

              {results.cagr !== null && (
                <div style={{
                  background: '#fff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '12px',
                  padding: '20px',
                  textAlign: 'center'
                }}>
                  <div style={{ fontSize: '12px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', marginBottom: '8px' }}>
                    Salary CAGR
                  </div>
                  <div style={{ fontSize: '28px', fontWeight: 700, color: '#111827' }}>
                    {results.cagr.toFixed(1)}%
                  </div>
                  <div style={{ fontSize: '12px', color: '#9ca3af', marginTop: '4px' }}>
                    over {results.totalYears} years
                  </div>
                </div>
              )}
            </div>

            {/* Salary Progression Bar Chart */}
            <div style={{
              background: '#fff',
              border: '1px solid #e5e7eb',
              borderRadius: '12px',
              padding: '20px',
              marginBottom: '20px'
            }}>
              <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#1f2937', marginBottom: '16px' }}>
                CTC Progression
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {results.valid.map((entry, idx) => {
                  const ctc = parseFloat(entry.ctc);
                  const pct = (ctc / results.maxCtc) * 100;
                  return (
                    <div key={entry.id} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{
                        width: '100px',
                        fontSize: '13px',
                        fontWeight: 500,
                        color: '#374151',
                        textAlign: 'right',
                        flexShrink: 0
                      }}>
                        {entry.company || `Job ${idx + 1}`}
                        {entry.year && <span style={{ color: '#9ca3af', fontSize: '11px', display: 'block' }}>{entry.year}</span>}
                      </div>
                      <div style={{ flex: 1, background: '#f3f4f6', borderRadius: '6px', height: '32px', overflow: 'hidden' }}>
                        <div style={{
                          width: `${pct}%`,
                          height: '100%',
                          background: '#4b5563',
                          borderRadius: '6px',
                          display: 'flex',
                          alignItems: 'center',
                          paddingLeft: '10px',
                          transition: 'width 0.5s ease',
                          minWidth: '60px'
                        }}>
                          <span style={{ color: '#fff', fontSize: '12px', fontWeight: 600, whiteSpace: 'nowrap' }}>
                            {currencySymbol}{formatNum(ctc)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Increment Details */}
            <div style={{
              background: '#fff',
              border: '1px solid #e5e7eb',
              borderRadius: '12px',
              padding: '20px'
            }}>
              <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#1f2937', marginBottom: '16px' }}>
                Increment Breakdown
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {results.increments.map((inc, idx) => (
                  <div key={idx} style={{
                    background: '#f9fafb',
                    border: '1px solid #e5e7eb',
                    borderRadius: '10px',
                    padding: '16px'
                  }}>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '10px',
                      flexWrap: 'wrap',
                      gap: '8px'
                    }}>
                      <span style={{ fontSize: '14px', fontWeight: 600, color: '#374151' }}>
                        {inc.from} → {inc.to}
                        {inc.yearGap !== null && (
                          <span style={{ color: '#9ca3af', fontWeight: 400, marginLeft: '8px', fontSize: '12px' }}>
                            ({inc.yearGap} {inc.yearGap === 1 ? 'year' : 'years'})
                          </span>
                        )}
                      </span>
                      <span style={{
                        fontSize: '18px',
                        fontWeight: 700,
                        color: inc.ctcIncrement >= 0 ? '#111827' : '#ef4444'
                      }}>
                        {inc.ctcIncrement >= 0 ? '+' : ''}{inc.ctcIncrement.toFixed(1)}%
                      </span>
                    </div>
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: inc.inHandIncrement !== null ? '1fr 1fr' : '1fr',
                      gap: '12px'
                    }}>
                      <div>
                        <div style={{ fontSize: '11px', color: '#6b7280', textTransform: 'uppercase', marginBottom: '4px' }}>CTC Change</div>
                        <div style={{ fontSize: '14px', fontWeight: 600, color: '#374151' }}>
                          {currencySymbol}{formatNum(inc.fromCtc)} → {currencySymbol}{formatNum(inc.toCtc)}
                        </div>
                        <div style={{ fontSize: '13px', color: inc.ctcAbsolute >= 0 ? '#374151' : '#ef4444' }}>
                          {inc.ctcAbsolute >= 0 ? '+' : ''}{currencySymbol}{formatNum(Math.abs(inc.ctcAbsolute))}/yr
                        </div>
                      </div>
                      {inc.inHandIncrement !== null && (
                        <div>
                          <div style={{ fontSize: '11px', color: '#6b7280', textTransform: 'uppercase', marginBottom: '4px' }}>In-Hand Change</div>
                          <div style={{ fontSize: '14px', fontWeight: 600, color: '#374151' }}>
                            {inc.inHandIncrement >= 0 ? '+' : ''}{inc.inHandIncrement.toFixed(1)}%
                          </div>
                          <div style={{ fontSize: '13px', color: inc.inHandAbsolute >= 0 ? '#374151' : '#ef4444' }}>
                            {inc.inHandAbsolute >= 0 ? '+' : ''}{currencySymbol}{formatNum(Math.abs(inc.inHandAbsolute))}/mo
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Tips */}
            <div className="formula-section" style={{ marginTop: '16px' }}>
              <h3 className="formula-title">Salary Growth Tips</h3>
              <div className="formula-description">
                <ul>
                  <li><strong>Industry average:</strong> 8-15% annual increment within a company, 30-50%+ on switching</li>
                  <li><strong>Negotiate on CTC:</strong> Always compare total CTC, not just in-hand</li>
                  <li><strong>Consider variables:</strong> Bonuses, ESOPs, and benefits may not reflect in in-hand</li>
                  <li><strong>CAGR matters:</strong> A steady 20%+ CAGR over 5+ years is excellent growth</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Quick Examples */}
      <div className="quick-examples">
        <p className="examples-title">Quick Examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={loadExample}>
            IT Professional (4 jobs)
          </button>
          <button className="example-button" onClick={loadExample2}>
            Startup → MNC (3 jobs)
          </button>
        </div>
      </div>
    </div>
  );
};

export default SalaryIncrementTracker;
