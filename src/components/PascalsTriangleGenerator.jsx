import { useState, useMemo } from 'react';
import './EducationCalculator.css';

const generateTriangle = (rows) => {
  const tri = [];
  for (let n = 0; n < rows; n++) {
    const row = [];
    for (let k = 0; k <= n; k++) {
      if (k === 0 || k === n) {
        row.push(1n);
      } else {
        row.push(tri[n - 1][k - 1] + tri[n - 1][k]);
      }
    }
    tri.push(row);
  }
  return tri;
};

const formatBigInt = (n) => {
  const s = n.toString();
  if (s.length <= 6) return s;
  return s;
};

const PascalsTriangleGenerator = () => {
  const [rows, setRows] = useState(10);
  const [displayMode, setDisplayMode] = useState('numbers'); // numbers | binomial
  const [highlightMode, setHighlightMode] = useState('none'); // none | even | odd | multiples
  const [multipleN, setMultipleN] = useState(3);
  const [showRowSums, setShowRowSums] = useState(true);
  const [hovered, setHovered] = useState(null);
  const [clicked, setClicked] = useState(null);

  const safeRows = Math.max(1, Math.min(30, Number.isFinite(Number(rows)) ? Math.floor(Number(rows)) : 10));

  const triangle = useMemo(() => generateTriangle(safeRows), [safeRows]);

  const isHighlighted = (value) => {
    if (highlightMode === 'none') return false;
    if (highlightMode === 'even') return value % 2n === 0n;
    if (highlightMode === 'odd') return value % 2n !== 0n;
    if (highlightMode === 'multiples') {
      const m = BigInt(Math.max(2, Math.floor(Number(multipleN) || 2)));
      return value % m === 0n;
    }
    return false;
  };

  const handleCellClick = (n, k) => {
    if (n === 0 || k === 0 || k === n) {
      setClicked({ n, k, edge: true, value: triangle[n][k] });
    } else {
      setClicked({
        n,
        k,
        edge: false,
        value: triangle[n][k],
        left: triangle[n - 1][k - 1],
        right: triangle[n - 1][k],
      });
    }
  };

  const loadExample = (r, mode) => {
    setRows(r);
    setHighlightMode(mode || 'none');
    setDisplayMode('numbers');
    setHovered(null);
    setClicked(null);
  };

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Pascal's Triangle Generator</h2>
        <p className="calculator-description">
          Generate Pascal's Triangle with up to 30 rows. Hover numbers to see C(n,k), click to see how they were computed, and toggle highlight patterns to reveal the Sierpinski triangle and more.
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Number of rows (1-30)</label>
            <div className="input-wrapper">
              <input
                className="calculator-input"
                type="number"
                min="1"
                max="30"
                value={rows}
                onChange={(e) => setRows(e.target.value)}
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Display mode</label>
            <div className="input-wrapper">
              <select
                className="calculator-input"
                value={displayMode}
                onChange={(e) => setDisplayMode(e.target.value)}
              >
                <option value="numbers">Numbers</option>
                <option value="binomial">Binomial C(n,k)</option>
              </select>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Highlight pattern</label>
            <div className="input-wrapper">
              <select
                className="calculator-input"
                value={highlightMode}
                onChange={(e) => setHighlightMode(e.target.value)}
              >
                <option value="none">None</option>
                <option value="odd">Odd (Sierpinski)</option>
                <option value="even">Even</option>
                <option value="multiples">Multiples of N</option>
              </select>
            </div>
          </div>

          {highlightMode === 'multiples' && (
            <div className="input-group">
              <label className="input-label">Multiple of N</label>
              <div className="input-wrapper">
                <input
                  className="calculator-input"
                  type="number"
                  min="2"
                  value={multipleN}
                  onChange={(e) => setMultipleN(e.target.value)}
                />
              </div>
            </div>
          )}

          <div className="input-group">
            <label className="input-label">Show row sums (= 2^n)</label>
            <div className="input-wrapper">
              <select
                className="calculator-input"
                value={showRowSums ? 'yes' : 'no'}
                onChange={(e) => setShowRowSums(e.target.value === 'yes')}
              >
                <option value="yes">Yes</option>
                <option value="no">No</option>
              </select>
            </div>
          </div>
        </div>

        {triangle && (
          <div className="calculator-results">
            <h3>Pascal's Triangle ({safeRows} rows)</h3>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '4px',
                overflowX: 'auto',
                padding: '12px 4px',
              }}
            >
              {triangle.map((row, n) => (
                <div
                  key={n}
                  style={{
                    display: 'flex',
                    gap: '6px',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {row.map((value, k) => {
                    const highlighted = isHighlighted(value);
                    const isHover = hovered && hovered.n === n && hovered.k === k;
                    const isClick = clicked && clicked.n === n && clicked.k === k;
                    return (
                      <span
                        key={k}
                        onMouseEnter={() => setHovered({ n, k, value })}
                        onMouseLeave={() => setHovered(null)}
                        onClick={() => handleCellClick(n, k)}
                        style={{
                          display: 'inline-block',
                          minWidth: '32px',
                          padding: '4px 6px',
                          textAlign: 'center',
                          fontSize: safeRows > 20 ? '0.7rem' : '0.85rem',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          background: isClick
                            ? '#fde68a'
                            : isHover
                            ? '#bfdbfe'
                            : highlighted
                            ? '#a7f3d0'
                            : '#f3f4f6',
                          color: '#111827',
                          border: '1px solid #d1d5db',
                          fontFamily: 'monospace',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {displayMode === 'numbers'
                          ? formatBigInt(value)
                          : `C(${n},${k})`}
                      </span>
                    );
                  })}
                  {showRowSums && (
                    <span
                      style={{
                        marginLeft: '12px',
                        color: '#6b7280',
                        fontSize: '0.75rem',
                        fontFamily: 'monospace',
                      }}
                    >
                      Σ = {(2n ** BigInt(n)).toString()}
                    </span>
                  )}
                </div>
              ))}
            </div>

            {hovered && (
              <div style={{ marginTop: '12px', padding: '8px', background: '#eff6ff', borderRadius: '6px' }}>
                <strong>Hover:</strong> Row {hovered.n}, Col {hovered.k} &nbsp;|&nbsp;
                C({hovered.n},{hovered.k}) = {triangle[hovered.n][hovered.k].toString()} &nbsp;|&nbsp;
                Formula: {hovered.n}! / ({hovered.k}! &times; {hovered.n - hovered.k}!)
              </div>
            )}

            {clicked && (
              <div style={{ marginTop: '8px', padding: '8px', background: '#fffbeb', borderRadius: '6px' }}>
                <strong>Clicked:</strong> C({clicked.n},{clicked.k}) = {clicked.value.toString()}
                <br />
                {clicked.edge ? (
                  <span>Edge of triangle &rarr; always 1</span>
                ) : (
                  <span>
                    Sum of two above: C({clicked.n - 1},{clicked.k - 1}) + C({clicked.n - 1},{clicked.k}) = {' '}
                    {clicked.left.toString()} + {clicked.right.toString()} = {clicked.value.toString()}
                  </span>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="quick-examples">
        <h4>Quick Examples</h4>
        <div className="examples-grid">
          <button className="example-btn" onClick={() => loadExample(5, 'none')}>5 rows</button>
          <button className="example-btn" onClick={() => loadExample(10, 'none')}>10 rows</button>
          <button className="example-btn" onClick={() => loadExample(15, 'odd')}>15 rows (Sierpinski)</button>
          <button className="example-btn" onClick={() => loadExample(20, 'odd')}>20 rows (odd)</button>
          <button className="example-btn" onClick={() => loadExample(12, 'multiples')}>12 rows (multiples)</button>
          <button className="example-btn" onClick={() => loadExample(25, 'odd')}>25 rows (Sierpinski)</button>
        </div>
      </div>
    </div>
  );
};

export default PascalsTriangleGenerator;
