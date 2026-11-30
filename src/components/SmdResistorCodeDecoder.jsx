import { useEffect, useState } from 'react';
import './EducationCalculator.css';

// EIA-96 standard 1% resistor value lookup table (index 1..96)
const EIA96_TABLE = [
  null, // index 0 unused
  100, 102, 105, 107, 110, 113, 115, 118, 121, 124,
  127, 130, 133, 137, 140, 143, 147, 150, 154, 158,
  162, 165, 169, 174, 178, 182, 187, 191, 196, 200,
  205, 210, 215, 221, 226, 232, 237, 243, 249, 255,
  261, 267, 274, 280, 287, 294, 301, 309, 316, 324,
  332, 340, 348, 357, 365, 374, 383, 392, 402, 412,
  422, 432, 442, 453, 464, 475, 487, 499, 511, 523,
  536, 549, 562, 576, 590, 604, 619, 634, 649, 665,
  681, 698, 715, 732, 750, 768, 787, 806, 825, 845,
  866, 887, 909, 931, 953, 976,
];

const EIA96_MULTIPLIERS = {
  Z: 0.001,
  Y: 0.01,
  R: 0.01,
  X: 0.1,
  S: 0.1,
  A: 1,
  B: 10,
  H: 10,
  C: 100,
  D: 1e3,
  E: 1e4,
  F: 1e5,
  G: 1e6,
};

const formatR = (r) => {
  if (!isFinite(r) || r < 0) return '-';
  if (r >= 1e6) return (r / 1e6).toFixed(3) + ' MΩ';
  if (r >= 1e3) return (r / 1e3).toFixed(3) + ' kΩ';
  return r.toFixed(3) + ' Ω';
};

const SmdResistorCodeDecoder = () => {
  const [mode, setMode] = useState('auto'); // auto | reverse
  const [codeInput, setCodeInput] = useState('472');
  const [resistanceInput, setResistanceInput] = useState('4700');
  const [result, setResult] = useState(null);

  const decodeCode = (raw) => {
    const code = raw.trim().toUpperCase();
    if (!code) return null;

    // EIA-96: 2 digits + letter
    const eia = code.match(/^(\d{2})([A-Z])$/);
    if (eia) {
      const idx = parseInt(eia[1], 10);
      const letter = eia[2];
      if (idx >= 1 && idx <= 96 && EIA96_TABLE[idx] != null && EIA96_MULTIPLIERS[letter] != null) {
        const base = EIA96_TABLE[idx];
        const mult = EIA96_MULTIPLIERS[letter];
        const value = base * mult;
        return {
          type: 'EIA-96',
          code,
          base,
          mult,
          value,
          explanation: `Index ${idx} → ${base}, letter ${letter} → ×${mult}`,
        };
      }
    }

    // 3-digit: DD × 10^D
    if (/^\d{3}$/.test(code)) {
      const sig = parseInt(code.slice(0, 2), 10);
      const mult = parseInt(code.slice(2), 10);
      const value = sig * Math.pow(10, mult);
      return {
        type: '3-digit',
        code,
        value,
        explanation: `${sig} × 10^${mult} = ${value} Ω`,
      };
    }

    // 4-digit: DDD × 10^D (1% precision)
    if (/^\d{4}$/.test(code)) {
      const sig = parseInt(code.slice(0, 3), 10);
      const mult = parseInt(code.slice(3), 10);
      const value = sig * Math.pow(10, mult);
      return {
        type: '4-digit (1%)',
        code,
        value,
        explanation: `${sig} × 10^${mult} = ${value} Ω`,
      };
    }

    // 3-digit with R as decimal (e.g. 4R7 = 4.7Ω)
    if (/^\d?R\d+$/i.test(code) || /^\d+R\d?$/i.test(code)) {
      const value = parseFloat(code.replace(/R/i, '.'));
      if (isFinite(value)) {
        return {
          type: 'R-decimal',
          code,
          value,
          explanation: `R = decimal point → ${value} Ω`,
        };
      }
    }

    return null;
  };

  useEffect(() => {
    if (mode === 'auto') {
      const decoded = decodeCode(codeInput);
      if (!decoded) {
        setResult(null);
        return;
      }
      setResult({ kind: 'decode', ...decoded });
    } else {
      const r = parseFloat(resistanceInput);
      if (isNaN(r) || r <= 0) {
        setResult(null);
        return;
      }
      // 3-digit reverse
      let d3 = null;
      {
        let sig = r;
        let mult = 0;
        while (sig >= 100) {
          sig /= 10;
          mult += 1;
        }
        while (sig > 0 && sig < 10 && mult > 0) {
          sig *= 10;
          mult -= 1;
        }
        const sRound = Math.round(sig);
        if (sRound >= 10 && mult >= 0 && mult <= 9) {
          d3 = `${sRound}${mult}`;
        }
      }
      // 4-digit reverse
      let d4 = null;
      {
        let sig = r;
        let mult = 0;
        while (sig >= 1000) {
          sig /= 10;
          mult += 1;
        }
        while (sig > 0 && sig < 100 && mult > 0) {
          sig *= 10;
          mult -= 1;
        }
        const sRound = Math.round(sig);
        if (sRound >= 100 && mult >= 0 && mult <= 9) {
          d4 = `${sRound}${mult}`;
        }
      }
      // EIA-96 reverse: find closest base in table and appropriate multiplier
      let eia = null;
      {
        const letters = ['Z', 'Y', 'X', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
        // Find best match across all letters
        let best = null;
        letters.forEach((L) => {
          const m = EIA96_MULTIPLIERS[L];
          const target = r / m;
          if (target >= 99.5 && target <= 980) {
            // find closest in table
            let closest = 1;
            let diff = Infinity;
            for (let i = 1; i <= 96; i += 1) {
              const d = Math.abs(EIA96_TABLE[i] - target);
              if (d < diff) {
                diff = d;
                closest = i;
              }
            }
            const actual = EIA96_TABLE[closest] * m;
            const err = Math.abs(actual - r) / r;
            if (!best || err < best.err) {
              best = { code: `${String(closest).padStart(2, '0')}${L}`, actual, err };
            }
          }
        });
        if (best) eia = best;
      }
      setResult({ kind: 'reverse', r, d3, d4, eia });
    }
  }, [mode, codeInput, resistanceInput]);

  const setExample = (code) => {
    setMode('auto');
    setCodeInput(code);
  };

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>SMD Resistor Code Decoder</h2>
        <p className="calculator-description">
          Decode 3-digit, 4-digit and EIA-96 surface-mount resistor markings
        </p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="mode-toggle" style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
            <button
              className="example-button"
              onClick={() => setMode('auto')}
              style={mode === 'auto' ? { background: '#3b82f6', color: '#fff' } : {}}
            >
              Decode Code
            </button>
            <button
              className="example-button"
              onClick={() => setMode('reverse')}
              style={mode === 'reverse' ? { background: '#3b82f6', color: '#fff' } : {}}
            >
              Reverse (Ω → Code)
            </button>
          </div>

          {mode === 'auto' ? (
            <div className="input-group">
              <label className="input-label">SMD Code (3-digit, 4-digit, or EIA-96)</label>
              <div className="input-wrapper">
                <input
                  className="calculator-input"
                  type="text"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  placeholder="472"
                />
              </div>
            </div>
          ) : (
            <div className="input-group">
              <label className="input-label">Resistance (Ω)</label>
              <div className="input-wrapper">
                <input
                  className="calculator-input"
                  type="number"
                  value={resistanceInput}
                  onChange={(e) => setResistanceInput(e.target.value)}
                />
                <span className="input-suffix">Ω</span>
              </div>
            </div>
          )}
        </div>

        {result && result.kind === 'decode' && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Resistance ({result.type})</div>
              <div className="result-value primary-value">{formatR(result.value)}</div>
            </div>
            <div className="edu-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
              <div className="result-card">
                <div className="result-label">Ω</div>
                <div className="result-value">{result.value.toLocaleString()} Ω</div>
              </div>
              <div className="result-card">
                <div className="result-label">kΩ</div>
                <div className="result-value">{(result.value / 1e3).toLocaleString()} kΩ</div>
              </div>
              <div className="result-card">
                <div className="result-label">MΩ</div>
                <div className="result-value">{(result.value / 1e6).toLocaleString()} MΩ</div>
              </div>
            </div>
            <div className="result-card">
              <div className="result-label">Decoding</div>
              <div className="result-value" style={{ fontSize: 14 }}>{result.explanation}</div>
            </div>
          </div>
        )}

        {result && result.kind === 'reverse' && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Target</div>
              <div className="result-value primary-value">{formatR(result.r)}</div>
            </div>
            <div className="result-card">
              <div className="result-label">3-digit code</div>
              <div className="result-value">{result.d3 || 'Out of range'}</div>
            </div>
            <div className="result-card">
              <div className="result-label">4-digit code (1%)</div>
              <div className="result-value">{result.d4 || 'Out of range'}</div>
            </div>
            <div className="result-card">
              <div className="result-label">EIA-96 (closest)</div>
              <div className="result-value">
                {result.eia
                  ? `${result.eia.code} → ${formatR(result.eia.actual)} (err ${(result.eia.err * 100).toFixed(2)}%)`
                  : 'Out of range'}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="quick-examples">
        <p className="examples-title">Examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={() => setExample('472')}>
            472 (4.7 kΩ)
          </button>
          <button className="example-button" onClick={() => setExample('4701')}>
            4701 (4.7 kΩ 1%)
          </button>
          <button className="example-button" onClick={() => setExample('103')}>
            103 (10 kΩ)
          </button>
          <button className="example-button" onClick={() => setExample('01A')}>
            01A (100 Ω)
          </button>
          <button className="example-button" onClick={() => setExample('75X')}>
            75X (5.62 Ω)
          </button>
          <button className="example-button" onClick={() => setExample('68C')}>
            68C (49.9 kΩ)
          </button>
        </div>
      </div>
    </div>
  );
};

export default SmdResistorCodeDecoder;
