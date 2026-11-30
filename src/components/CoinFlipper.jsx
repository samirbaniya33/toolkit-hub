import { useState, useMemo } from 'react';
import './EducationCalculator.css';

const CoinFlipper = () => {
  const [numFlips, setNumFlips] = useState(10);
  const [results, setResults] = useState([]);

  const effectiveFlips = Math.max(1, Math.min(1000, parseInt(numFlips) || 1));

  const flipCoins = () => {
    const flips = [];
    for (let i = 0; i < effectiveFlips; i++) {
      flips.push(Math.random() < 0.5 ? 'H' : 'T');
    }
    setResults(flips);
  };

  const stats = useMemo(() => {
    if (results.length === 0) return null;
    const heads = results.filter(r => r === 'H').length;
    const tails = results.length - heads;
    const headsPct = (heads / results.length) * 100;
    const tailsPct = (tails / results.length) * 100;
    const deviation = Math.abs(headsPct - 50);

    // Ratio (simplified)
    let ratioH = heads;
    let ratioT = tails;
    const gcd = (a, b) => b === 0 ? a : gcd(b, a % b);
    if (heads > 0 && tails > 0) {
      const g = gcd(heads, tails);
      ratioH = heads / g;
      ratioT = tails / g;
    }

    // Streaks
    let longestH = 0;
    let longestT = 0;
    let curH = 0;
    let curT = 0;
    results.forEach(r => {
      if (r === 'H') {
        curH++;
        curT = 0;
        if (curH > longestH) longestH = curH;
      } else {
        curT++;
        curH = 0;
        if (curT > longestT) longestT = curT;
      }
    });

    return {
      heads,
      tails,
      headsPct,
      tailsPct,
      deviation,
      ratioH,
      ratioT,
      longestH,
      longestT
    };
  }, [results]);

  const visibleFlips = results.slice(0, 100);

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Coin Flipper</h2>
        <p className="calculator-description">
          Flip coins and explore probability with detailed stats
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="edu-row">
            <div className="input-group">
              <label className="input-label">Number of Flips (1–1000)</label>
              <div className="input-wrapper">
                <input
                  type="number"
                  className="calculator-input"
                  value={numFlips}
                  onChange={(e) => setNumFlips(e.target.value)}
                  min="1"
                  max="1000"
                />
              </div>
            </div>
          </div>

          <div style={{
            display: 'flex',
            gap: '16px',
            marginTop: '16px',
            alignItems: 'center',
            flexWrap: 'wrap'
          }}>
            <button
              onClick={flipCoins}
              style={{
                padding: '12px 28px',
                background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                color: 'white',
                border: 'none',
                borderRadius: '10px',
                cursor: 'pointer',
                fontSize: '15px',
                fontWeight: 700,
                boxShadow: '0 2px 8px rgba(245, 158, 11, 0.3)'
              }}
            >
              Flip {effectiveFlips} {effectiveFlips === 1 ? 'Coin' : 'Coins'}
            </button>

            {results.length > 0 && (
              <button
                onClick={() => setResults([])}
                style={{
                  padding: '10px 18px',
                  background: '#f1f5f9',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: 500,
                  color: '#475569'
                }}
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {stats && (
          <div className="calculator-results" style={{ marginTop: '24px' }}>
            <div className="edu-grid">
              <div className="result-card">
                <div className="result-label">Heads</div>
                <div className="result-value" style={{ color: '#d97706' }}>{stats.heads}</div>
                <div className="result-meta">{stats.headsPct.toFixed(2)}%</div>
              </div>
              <div className="result-card">
                <div className="result-label">Tails</div>
                <div className="result-value" style={{ color: '#2563eb' }}>{stats.tails}</div>
                <div className="result-meta">{stats.tailsPct.toFixed(2)}%</div>
              </div>
              <div className="result-card">
                <div className="result-label">Ratio H:T</div>
                <div className="result-value" style={{ fontSize: '18px' }}>
                  {stats.ratioH}:{stats.ratioT}
                </div>
              </div>
              <div className="result-card">
                <div className="result-label">Deviation from 50/50</div>
                <div className="result-value">{stats.deviation.toFixed(2)}%</div>
              </div>
            </div>

            <div className="edu-grid" style={{ marginTop: '16px' }}>
              <div className="result-card">
                <div className="result-label">Longest Heads Streak</div>
                <div className="result-value" style={{ color: '#d97706' }}>{stats.longestH}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Longest Tails Streak</div>
                <div className="result-value" style={{ color: '#2563eb' }}>{stats.longestT}</div>
              </div>
            </div>

            {/* H vs T percentage bar */}
            {results.length > 1 && (
              <div style={{ marginTop: '20px' }}>
                <div style={{ fontSize: '13px', color: '#64748b', marginBottom: '10px', fontWeight: 600 }}>
                  H vs T Distribution:
                </div>
                <div style={{
                  display: 'flex',
                  height: '36px',
                  borderRadius: '10px',
                  overflow: 'hidden',
                  border: '1px solid #e2e8f0'
                }}>
                  <div style={{
                    width: `${stats.headsPct}%`,
                    background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontWeight: 700,
                    fontSize: '13px',
                    transition: 'width 0.3s'
                  }}>
                    {stats.headsPct >= 10 ? `H ${stats.headsPct.toFixed(1)}%` : ''}
                  </div>
                  <div style={{
                    width: `${stats.tailsPct}%`,
                    background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontWeight: 700,
                    fontSize: '13px',
                    transition: 'width 0.3s'
                  }}>
                    {stats.tailsPct >= 10 ? `T ${stats.tailsPct.toFixed(1)}%` : ''}
                  </div>
                </div>
              </div>
            )}

            {/* Visual coin row */}
            <div style={{ marginTop: '20px' }}>
              <div style={{ fontSize: '13px', color: '#64748b', marginBottom: '10px', fontWeight: 600 }}>
                Results {results.length > 100 ? `(first 100 of ${results.length})` : `(${results.length})`}:
              </div>
              <div style={{
                background: '#f8fafc',
                padding: '14px',
                borderRadius: '10px',
                border: '1px solid #e2e8f0',
                display: 'flex',
                flexWrap: 'wrap',
                gap: '6px'
              }}>
                {visibleFlips.map((r, i) => (
                  <div key={i} style={{
                    width: '30px',
                    height: '30px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '13px',
                    color: 'white',
                    background: r === 'H'
                      ? 'linear-gradient(135deg, #f59e0b, #d97706)'
                      : 'linear-gradient(135deg, #3b82f6, #2563eb)',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                  }}>
                    {r}
                  </div>
                ))}
              </div>
            </div>

            <div className="formula-section" style={{ marginTop: '16px' }}>
              <h3 className="formula-title">Probability Notes</h3>
              <div className="formula-description" style={{ fontSize: '13px', color: '#475569' }}>
                Expected: 50% heads, 50% tails. With {results.length} flips, the standard deviation
                of the heads count is √(n × 0.5 × 0.5) = {Math.sqrt(results.length * 0.25).toFixed(2)}.
                Your deviation from expected: {Math.abs(stats.heads - results.length / 2).toFixed(1)} flips.
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="quick-examples">
        <p className="examples-title">Try These:</p>
        <div className="examples-grid">
          <button
            className="example-button"
            onClick={() => setNumFlips(1)}
          >
            1 flip
          </button>
          <button
            className="example-button"
            onClick={() => setNumFlips(10)}
          >
            10 flips
          </button>
          <button
            className="example-button"
            onClick={() => setNumFlips(100)}
          >
            100 flips
          </button>
          <button
            className="example-button"
            onClick={() => setNumFlips(1000)}
          >
            1000 flips
          </button>
        </div>
      </div>
    </div>
  );
};

export default CoinFlipper;
