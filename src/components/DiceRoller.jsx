import { useState, useMemo } from 'react';
import './EducationCalculator.css';

const DiceRoller = () => {
  const [numDice, setNumDice] = useState(2);
  const [sides, setSides] = useState(6);
  const [customSides, setCustomSides] = useState(6);
  const [dropLowest, setDropLowest] = useState(false);
  const [currentRoll, setCurrentRoll] = useState(null);
  const [history, setHistory] = useState([]);

  const effectiveSides = sides === 'custom' ? Math.max(2, parseInt(customSides) || 2) : parseInt(sides);
  const effectiveDice = Math.max(1, Math.min(100, parseInt(numDice) || 1));

  const rollDice = () => {
    const rolls = [];
    for (let i = 0; i < effectiveDice; i++) {
      rolls.push(Math.floor(Math.random() * effectiveSides) + 1);
    }

    let usedRolls = rolls;
    let droppedIdx = -1;
    if (dropLowest && rolls.length > 1) {
      const minVal = Math.min(...rolls);
      droppedIdx = rolls.indexOf(minVal);
      usedRolls = rolls.filter((_, i) => i !== droppedIdx);
    }

    const sum = usedRolls.reduce((a, b) => a + b, 0);
    const min = Math.min(...usedRolls);
    const max = Math.max(...usedRolls);
    const avg = sum / usedRolls.length;

    const result = {
      rolls,
      usedRolls,
      droppedIdx,
      sum,
      min,
      max,
      avg,
      numDice: effectiveDice,
      sides: effectiveSides,
      dropLowest,
      time: new Date().toLocaleTimeString()
    };

    setCurrentRoll(result);
    setHistory(prev => [result, ...prev].slice(0, 20));
  };

  // Theoretical stats for the dice configuration
  const theoretical = useMemo(() => {
    const n = effectiveDice;
    const s = effectiveSides;
    const theoMin = n;
    const theoMax = n * s;
    const theoMean = n * (s + 1) / 2;
    // Most likely sum (mode) is near the mean for 2+ dice; for 1 die all equal
    const mostLikely = n === 1 ? `1-${s} (all equal)` : Math.round(theoMean).toString();
    return { theoMin, theoMax, theoMean, mostLikely };
  }, [effectiveDice, effectiveSides]);

  // Distribution histogram from history
  const distribution = useMemo(() => {
    if (history.length === 0) return null;
    const counts = {};
    let maxCount = 0;
    history.forEach(h => {
      counts[h.sum] = (counts[h.sum] || 0) + 1;
      if (counts[h.sum] > maxCount) maxCount = counts[h.sum];
    });
    const sums = Object.keys(counts).map(Number).sort((a, b) => a - b);
    return { counts, maxCount, sums };
  }, [history]);

  const dieFace = (val, sides) => {
    if (sides === 6) {
      const faces = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
      return faces[val - 1];
    }
    return val.toString();
  };

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Dice Roller</h2>
        <p className="calculator-description">
          Roll any combination of dice with detailed statistics
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="edu-row">
            <div className="input-group">
              <label className="input-label">Number of Dice (1–100)</label>
              <div className="input-wrapper">
                <input
                  type="number"
                  className="calculator-input"
                  value={numDice}
                  onChange={(e) => setNumDice(e.target.value)}
                  min="1"
                  max="100"
                />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Sides per Die</label>
              <div className="input-wrapper">
                <select
                  className="calculator-input"
                  value={sides}
                  onChange={(e) => setSides(e.target.value)}
                >
                  <option value="4">d4</option>
                  <option value="6">d6</option>
                  <option value="8">d8</option>
                  <option value="10">d10</option>
                  <option value="12">d12</option>
                  <option value="20">d20</option>
                  <option value="100">d100</option>
                  <option value="custom">Custom</option>
                </select>
              </div>
            </div>
            {sides === 'custom' && (
              <div className="input-group">
                <label className="input-label">Custom Sides</label>
                <div className="input-wrapper">
                  <input
                    type="number"
                    className="calculator-input"
                    value={customSides}
                    onChange={(e) => setCustomSides(e.target.value)}
                    min="2"
                  />
                </div>
              </div>
            )}
          </div>

          <div style={{
            display: 'flex',
            gap: '16px',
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
                checked={dropLowest}
                onChange={(e) => setDropLowest(e.target.checked)}
                style={{ width: '18px', height: '18px', cursor: 'pointer' }}
              />
              Drop lowest die
            </label>

            <button
              onClick={rollDice}
              style={{
                padding: '12px 28px',
                background: 'linear-gradient(135deg, #4CAF50, #45a049)',
                color: 'white',
                border: 'none',
                borderRadius: '10px',
                cursor: 'pointer',
                fontSize: '15px',
                fontWeight: 700,
                boxShadow: '0 2px 8px rgba(76, 175, 80, 0.3)'
              }}
            >
              Roll {effectiveDice}d{effectiveSides}
            </button>

            {history.length > 0 && (
              <button
                onClick={() => { setHistory([]); setCurrentRoll(null); }}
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

        <div className="calculator-results" style={{ marginTop: '24px' }}>
          {currentRoll && (
            <>
              <div className="result-card primary">
                <div className="result-label">Sum</div>
                <div className="result-value primary-value">{currentRoll.sum}</div>
              </div>

              <div className="edu-grid" style={{ marginTop: '16px' }}>
                <div className="result-card">
                  <div className="result-label">Min</div>
                  <div className="result-value">{currentRoll.min}</div>
                </div>
                <div className="result-card">
                  <div className="result-label">Max</div>
                  <div className="result-value">{currentRoll.max}</div>
                </div>
                <div className="result-card">
                  <div className="result-label">Average</div>
                  <div className="result-value">{currentRoll.avg.toFixed(2)}</div>
                </div>
              </div>

              <div style={{ marginTop: '20px' }}>
                <div style={{ fontSize: '13px', color: '#64748b', marginBottom: '10px', fontWeight: 600 }}>
                  Individual Rolls:
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {currentRoll.rolls.map((r, i) => {
                    const dropped = i === currentRoll.droppedIdx;
                    return (
                      <div key={i} style={{
                        width: '44px',
                        height: '44px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: '8px',
                        background: dropped ? '#fee2e2' : 'linear-gradient(135deg, #3b82f6, #2563eb)',
                        color: dropped ? '#991b1b' : 'white',
                        fontWeight: 700,
                        fontSize: currentRoll.sides === 6 ? '26px' : '15px',
                        textDecoration: dropped ? 'line-through' : 'none',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.08)'
                      }}>
                        {dieFace(r, currentRoll.sides)}
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          <div className="edu-grid" style={{ marginTop: '20px' }}>
            <div className="result-card">
              <div className="result-label">Theoretical Min</div>
              <div className="result-value">{theoretical.theoMin}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Theoretical Max</div>
              <div className="result-value">{theoretical.theoMax}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Expected Mean</div>
              <div className="result-value">{theoretical.theoMean.toFixed(2)}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Most Likely Sum</div>
              <div className="result-value" style={{ fontSize: '16px' }}>{theoretical.mostLikely}</div>
            </div>
          </div>

          {distribution && history.length >= 2 && (
            <div style={{ marginTop: '20px' }}>
              <div style={{ fontSize: '13px', color: '#64748b', marginBottom: '10px', fontWeight: 600 }}>
                Distribution of Sums ({history.length} rolls):
              </div>
              <div style={{
                background: '#f8fafc',
                padding: '16px',
                borderRadius: '10px',
                border: '1px solid #e2e8f0',
                display: 'flex',
                alignItems: 'flex-end',
                gap: '4px',
                height: '140px',
                overflowX: 'auto'
              }}>
                {distribution.sums.map(s => {
                  const count = distribution.counts[s];
                  const height = (count / distribution.maxCount) * 100;
                  return (
                    <div key={s} style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      minWidth: '32px',
                      flex: '0 0 auto'
                    }}>
                      <div style={{ fontSize: '10px', color: '#475569', marginBottom: '2px' }}>{count}</div>
                      <div style={{
                        width: '100%',
                        height: `${height}%`,
                        background: 'linear-gradient(180deg, #3b82f6, #2563eb)',
                        borderRadius: '4px 4px 0 0',
                        minHeight: '2px'
                      }}></div>
                      <div style={{ fontSize: '10px', color: '#64748b', marginTop: '4px' }}>{s}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {history.length > 0 && (
            <div style={{ marginTop: '20px' }}>
              <div style={{ fontSize: '13px', color: '#64748b', marginBottom: '10px', fontWeight: 600 }}>
                Roll History (last {history.length}):
              </div>
              <div style={{
                background: '#f8fafc',
                borderRadius: '10px',
                border: '1px solid #e2e8f0',
                maxHeight: '200px',
                overflowY: 'auto'
              }}>
                {history.map((h, i) => (
                  <div key={i} style={{
                    padding: '8px 14px',
                    borderBottom: i < history.length - 1 ? '1px solid #e2e8f0' : 'none',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: '13px'
                  }}>
                    <span style={{ color: '#64748b' }}>
                      {h.numDice}d{h.sides}: [{h.rolls.join(', ')}]
                    </span>
                    <span style={{ fontWeight: 700, color: '#1e293b' }}>
                      = {h.sum}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="quick-examples">
        <p className="examples-title">Common Configurations:</p>
        <div className="examples-grid">
          <button
            className="example-button"
            onClick={() => { setNumDice(2); setSides('6'); setDropLowest(false); }}
          >
            2d6 (board games)
          </button>
          <button
            className="example-button"
            onClick={() => { setNumDice(1); setSides('20'); setDropLowest(false); }}
          >
            1d20 (D&amp;D attack)
          </button>
          <button
            className="example-button"
            onClick={() => { setNumDice(4); setSides('6'); setDropLowest(true); }}
          >
            4d6 drop lowest
          </button>
          <button
            className="example-button"
            onClick={() => { setNumDice(100); setSides('6'); setDropLowest(false); }}
          >
            100d6 (statistics)
          </button>
        </div>
      </div>
    </div>
  );
};

export default DiceRoller;
