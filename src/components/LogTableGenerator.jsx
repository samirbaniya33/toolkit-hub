import { useState, useMemo } from 'react';
import './EducationCalculator.css';

const LogTableGenerator = () => {
  const [base, setBase] = useState('10');
  const [tableType, setTableType] = useState('log'); // 'log' or 'antilog'
  const [precision, setPrecision] = useState('4');
  const [searchValue, setSearchValue] = useState('');
  const [showMeanDiff, setShowMeanDiff] = useState(true);

  const customBase = parseFloat(base) || 10;
  const decimalPlaces = parseInt(precision) || 4;

  // Generate log table data
  const logTableData = useMemo(() => {
    const rows = [];
    for (let i = 10; i <= 99; i++) {
      const rowNum = i / 10; // 1.0 to 9.9
      const row = {
        num: rowNum.toFixed(1),
        values: [],
        meanDiffs: []
      };

      // Main values (0-9)
      for (let j = 0; j <= 9; j++) {
        const num = rowNum + j / 100; // 1.00, 1.01, ... 1.09
        const logVal = Math.log(num) / Math.log(customBase);
        row.values.push(logVal);
      }

      // Mean differences (1-9)
      if (showMeanDiff) {
        for (let k = 1; k <= 9; k++) {
          const num1 = rowNum;
          const num2 = rowNum + k / 1000;
          const diff = (Math.log(num2) / Math.log(customBase)) - (Math.log(num1) / Math.log(customBase));
          row.meanDiffs.push(Math.round(diff * Math.pow(10, decimalPlaces)));
        }
      }

      rows.push(row);
    }
    return rows;
  }, [customBase, decimalPlaces, showMeanDiff]);

  // Generate antilog table data
  const antilogTableData = useMemo(() => {
    const rows = [];
    for (let i = 0; i <= 99; i++) {
      const mantissa = i / 100; // 0.00 to 0.99
      const row = {
        num: '.' + i.toString().padStart(2, '0'),
        values: [],
        meanDiffs: []
      };

      // Main values (0-9)
      for (let j = 0; j <= 9; j++) {
        const m = mantissa + j / 1000; // 0.000, 0.001, ... 0.009
        const antilogVal = Math.pow(customBase, m);
        row.values.push(antilogVal);
      }

      // Mean differences (1-9)
      if (showMeanDiff) {
        for (let k = 1; k <= 9; k++) {
          const m1 = mantissa;
          const m2 = mantissa + k / 10000;
          const diff = Math.pow(customBase, m2) - Math.pow(customBase, m1);
          row.meanDiffs.push(Math.round(diff * Math.pow(10, decimalPlaces)));
        }
      }

      rows.push(row);
    }
    return rows;
  }, [customBase, decimalPlaces, showMeanDiff]);

  const tableData = tableType === 'log' ? logTableData : antilogTableData;

  // Search result
  const searchResult = useMemo(() => {
    const val = parseFloat(searchValue);
    if (isNaN(val) || val <= 0) return null;

    if (tableType === 'log') {
      const logVal = Math.log(val) / Math.log(customBase);
      return {
        input: val,
        result: logVal,
        formatted: logVal.toFixed(decimalPlaces)
      };
    } else {
      const antilogVal = Math.pow(customBase, val);
      return {
        input: val,
        result: antilogVal,
        formatted: antilogVal.toFixed(decimalPlaces)
      };
    }
  }, [searchValue, tableType, customBase, decimalPlaces]);

  const formatValue = (val) => {
    if (tableType === 'log') {
      // For log table, show mantissa (decimal part) with leading zeros
      const mantissa = val - Math.floor(val);
      return mantissa.toFixed(decimalPlaces).substring(2); // Remove "0."
    } else {
      // For antilog, show the value
      return val.toFixed(decimalPlaces);
    }
  };

  const copyTable = () => {
    let text = tableType === 'log' ? 'LOGARITHM TABLE' : 'ANTILOGARITHM TABLE';
    text += ` (Base ${customBase})\n\n`;
    text += 'N\t0\t1\t2\t3\t4\t5\t6\t7\t8\t9';
    if (showMeanDiff) {
      text += '\t|\t1\t2\t3\t4\t5\t6\t7\t8\t9';
    }
    text += '\n';
    text += '-'.repeat(showMeanDiff ? 100 : 60) + '\n';

    tableData.forEach(row => {
      text += row.num + '\t';
      text += row.values.map(v => formatValue(v)).join('\t');
      if (showMeanDiff) {
        text += '\t|\t' + row.meanDiffs.join('\t');
      }
      text += '\n';
    });

    navigator.clipboard.writeText(text);
  };

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Log Table Generator</h2>
        <p className="calculator-description">
          Classic logarithm and antilogarithm reference tables
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          {/* Controls Row */}
          <div className="edu-row">
            <div className="input-group">
              <label className="input-label">Table Type</label>
              <div className="input-wrapper">
                <select
                  className="calculator-input"
                  value={tableType}
                  onChange={(e) => setTableType(e.target.value)}
                >
                  <option value="log">Logarithm Table</option>
                  <option value="antilog">Antilogarithm Table</option>
                </select>
              </div>
            </div>

            <div className="input-group">
              <label className="input-label">Base</label>
              <div className="input-wrapper">
                <select
                  className="calculator-input"
                  value={base}
                  onChange={(e) => setBase(e.target.value)}
                >
                  <option value="10">Base 10 (Common)</option>
                  <option value="2.718281828">Base e (Natural)</option>
                  <option value="2">Base 2 (Binary)</option>
                </select>
              </div>
            </div>

            <div className="input-group">
              <label className="input-label">Precision</label>
              <div className="input-wrapper">
                <select
                  className="calculator-input"
                  value={precision}
                  onChange={(e) => setPrecision(e.target.value)}
                >
                  <option value="3">3 Decimal Places</option>
                  <option value="4">4 Decimal Places</option>
                  <option value="5">5 Decimal Places</option>
                  <option value="6">6 Decimal Places</option>
                </select>
              </div>
            </div>
          </div>

          {/* Quick Lookup */}
          <div className="input-group" style={{ marginTop: '16px' }}>
            <label className="input-label">
              Quick Lookup: {tableType === 'log' ? 'Find log of a number' : 'Find antilog of a value'}
            </label>
            <div className="input-wrapper" style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <input
                type="number"
                className="calculator-input"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder={tableType === 'log' ? 'Enter number (e.g., 2.5)' : 'Enter value (e.g., 0.3979)'}
                step="any"
                style={{ flex: 1 }}
              />
              {searchResult && (
                <div style={{
                  padding: '10px 16px',
                  background: 'linear-gradient(135deg, #4CAF50, #45a049)',
                  color: 'white',
                  borderRadius: '8px',
                  fontWeight: 600,
                  fontSize: '14px',
                  whiteSpace: 'nowrap'
                }}>
                  {tableType === 'log' ? 'log' : 'antilog'}({searchResult.input}) = {searchResult.formatted}
                </div>
              )}
            </div>
          </div>

          {/* Options */}
          <div style={{
            display: 'flex',
            gap: '20px',
            marginTop: '16px',
            alignItems: 'center',
            flexWrap: 'wrap'
          }}>
            <label style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer',
              fontSize: '14px',
              color: '#475569'
            }}>
              <input
                type="checkbox"
                checked={showMeanDiff}
                onChange={(e) => setShowMeanDiff(e.target.checked)}
                style={{ width: '18px', height: '18px', cursor: 'pointer' }}
              />
              Show Mean Differences
            </label>

            <button
              onClick={copyTable}
              style={{
                padding: '8px 16px',
                background: '#f1f5f9',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 500,
                color: '#475569',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
              </svg>
              Copy Table
            </button>
          </div>
        </div>

        {/* Table Display */}
        <div className="calculator-results" style={{ marginTop: '24px' }}>
          <div style={{
            background: '#f8fafc',
            borderRadius: '12px',
            overflow: 'hidden',
            border: '1px solid #e2e8f0'
          }}>
            {/* Table Header */}
            <div style={{
              padding: '12px 16px',
              background: 'linear-gradient(135deg, #1e293b, #334155)',
              color: 'white',
              fontWeight: 600,
              fontSize: '14px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <span>
                {tableType === 'log' ? 'LOGARITHM TABLE' : 'ANTILOGARITHM TABLE'}
                {' '}(Base {customBase === 2.718281828 ? 'e' : customBase})
              </span>
              <span style={{ fontSize: '12px', opacity: 0.8 }}>
                {tableType === 'log' ? 'N = 1.0 to 9.9' : 'Mantissa = .00 to .99'}
              </span>
            </div>

            {/* Scrollable Table Container */}
            <div style={{
              overflowX: 'auto',
              maxHeight: '500px',
              overflowY: 'auto'
            }}>
              <table style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '13px',
                fontFamily: "'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace"
              }}>
                <thead>
                  <tr style={{
                    background: '#e2e8f0',
                    position: 'sticky',
                    top: 0,
                    zIndex: 1
                  }}>
                    <th style={{
                      padding: '10px 8px',
                      textAlign: 'center',
                      fontWeight: 700,
                      borderRight: '2px solid #cbd5e1',
                      background: '#cbd5e1',
                      minWidth: '50px'
                    }}>
                      {tableType === 'log' ? 'N' : 'M'}
                    </th>
                    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => (
                      <th key={n} style={{
                        padding: '10px 6px',
                        textAlign: 'center',
                        fontWeight: 600,
                        minWidth: '55px',
                        background: '#e2e8f0'
                      }}>
                        {n}
                      </th>
                    ))}
                    {showMeanDiff && (
                      <>
                        <th style={{
                          padding: '10px 4px',
                          borderLeft: '2px solid #94a3b8',
                          background: '#cbd5e1',
                          minWidth: '10px'
                        }}></th>
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => (
                          <th key={`md-${n}`} style={{
                            padding: '10px 4px',
                            textAlign: 'center',
                            fontWeight: 600,
                            fontSize: '11px',
                            minWidth: '30px',
                            background: '#fef3c7',
                            color: '#92400e'
                          }}>
                            {n}
                          </th>
                        ))}
                      </>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {tableData.map((row, idx) => (
                    <tr
                      key={idx}
                      style={{
                        background: idx % 2 === 0 ? 'white' : '#f8fafc',
                        transition: 'background 0.15s'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.background = '#e0f2fe'}
                      onMouseLeave={(e) => e.currentTarget.style.background = idx % 2 === 0 ? 'white' : '#f8fafc'}
                    >
                      <td style={{
                        padding: '8px',
                        textAlign: 'center',
                        fontWeight: 700,
                        borderRight: '2px solid #cbd5e1',
                        background: '#f1f5f9',
                        color: '#1e293b'
                      }}>
                        {row.num}
                      </td>
                      {row.values.map((val, vIdx) => (
                        <td key={vIdx} style={{
                          padding: '8px 6px',
                          textAlign: 'center',
                          color: '#334155'
                        }}>
                          {formatValue(val)}
                        </td>
                      ))}
                      {showMeanDiff && (
                        <>
                          <td style={{
                            borderLeft: '2px solid #94a3b8',
                            background: '#f1f5f9'
                          }}></td>
                          {row.meanDiffs.map((diff, dIdx) => (
                            <td key={`d-${dIdx}`} style={{
                              padding: '8px 4px',
                              textAlign: 'center',
                              fontSize: '11px',
                              color: '#92400e',
                              background: idx % 2 === 0 ? '#fffbeb' : '#fef3c7'
                            }}>
                              {diff}
                            </td>
                          ))}
                        </>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Instructions */}
          <div style={{
            marginTop: '20px',
            padding: '16px 20px',
            background: '#f0f9ff',
            border: '1px solid #0ea5e9',
            borderRadius: '10px',
            fontSize: '13px',
            color: '#0c4a6e'
          }}>
            <strong>How to Use:</strong>
            <ul style={{ margin: '8px 0 0 0', paddingLeft: '20px', lineHeight: '1.8' }}>
              {tableType === 'log' ? (
                <>
                  <li><strong>Finding log(2.35):</strong> Look at row 2.3, column 5 → read the value</li>
                  <li><strong>For more precision:</strong> Use mean differences. For log(2.354), add the value from mean diff column 4</li>
                  <li><strong>For numbers outside 1-10:</strong> Use log(a×10ⁿ) = log(a) + n</li>
                </>
              ) : (
                <>
                  <li><strong>Finding antilog(0.35):</strong> Look at row .35, column 0 → read the value</li>
                  <li><strong>For more precision:</strong> Use mean differences. For antilog(0.354), add the value from mean diff column 4</li>
                  <li><strong>For characteristic:</strong> antilog(n.m) = antilog(0.m) × 10ⁿ</li>
                </>
              )}
            </ul>
          </div>

          {/* Formula Reference */}
          <div className="formula-section" style={{ marginTop: '16px' }}>
            <h3 className="formula-title">Formulas & Properties</h3>
            <div className="formula-description" style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '12px'
            }}>
              <div>
                <strong>Basic:</strong>
                <div style={{ marginTop: '4px', fontFamily: 'monospace', fontSize: '13px' }}>
                  log_b(x) = ln(x) / ln(b)
                </div>
              </div>
              <div>
                <strong>Product:</strong>
                <div style={{ marginTop: '4px', fontFamily: 'monospace', fontSize: '13px' }}>
                  log(xy) = log(x) + log(y)
                </div>
              </div>
              <div>
                <strong>Quotient:</strong>
                <div style={{ marginTop: '4px', fontFamily: 'monospace', fontSize: '13px' }}>
                  log(x/y) = log(x) - log(y)
                </div>
              </div>
              <div>
                <strong>Power:</strong>
                <div style={{ marginTop: '4px', fontFamily: 'monospace', fontSize: '13px' }}>
                  log(xⁿ) = n × log(x)
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Examples */}
      <div className="quick-examples">
        <p className="examples-title">Quick Lookups:</p>
        <div className="examples-grid">
          <button
            className="example-button"
            onClick={() => { setTableType('log'); setSearchValue('2'); }}
          >
            log(2)
          </button>
          <button
            className="example-button"
            onClick={() => { setTableType('log'); setSearchValue('5'); }}
          >
            log(5)
          </button>
          <button
            className="example-button"
            onClick={() => { setTableType('antilog'); setSearchValue('0.5'); }}
          >
            antilog(0.5)
          </button>
          <button
            className="example-button"
            onClick={() => { setTableType('antilog'); setSearchValue('0.3010'); }}
          >
            antilog(0.3010)
          </button>
        </div>
      </div>
    </div>
  );
};

export default LogTableGenerator;
