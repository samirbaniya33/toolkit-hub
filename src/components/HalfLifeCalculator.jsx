import { useState, useMemo } from 'react';
import './EducationCalculator.css';

const UNIT_TO_SECONDS = {
  seconds: 1,
  minutes: 60,
  hours: 3600,
  days: 86400,
  years: 365.25 * 86400,
};

const ISOTOPES = {
  'Carbon-14': { halfLife: 5730, unit: 'years' },
  'Uranium-238': { halfLife: 4.5e9, unit: 'years' },
  'Iodine-131': { halfLife: 8, unit: 'days' },
  'Cobalt-60': { halfLife: 5.27, unit: 'years' },
  'Plutonium-239': { halfLife: 24100, unit: 'years' },
  'Tritium': { halfLife: 12.32, unit: 'years' },
};

const toSeconds = (value, unit) => Number(value) * UNIT_TO_SECONDS[unit];
const fromSeconds = (seconds, unit) => seconds / UNIT_TO_SECONDS[unit];

const formatNum = (n, digits = 6) => {
  if (!Number.isFinite(n)) return '—';
  if (n === 0) return '0';
  const abs = Math.abs(n);
  if (abs >= 1e6 || abs < 1e-3) return n.toExponential(digits - 1);
  return Number(n.toPrecision(digits)).toString();
};

const HalfLifeCalculator = () => {
  const [mode, setMode] = useState('remaining'); // remaining | time | halflife | constant
  const [initial, setInitial] = useState('100');
  const [final, setFinal] = useState('25');
  const [halfLife, setHalfLife] = useState('5730');
  const [halfLifeUnit, setHalfLifeUnit] = useState('years');
  const [time, setTime] = useState('11460');
  const [timeUnit, setTimeUnit] = useState('years');

  const result = useMemo(() => {
    const N0 = Number(initial);
    const Nf = Number(final);
    const T = Number(halfLife);
    const t = Number(time);

    if (mode === 'remaining') {
      if (!Number.isFinite(N0) || !Number.isFinite(T) || !Number.isFinite(t) || T <= 0) {
        return { error: 'Enter valid positive initial, half-life, and time' };
      }
      const Tsec = toSeconds(T, halfLifeUnit);
      const tsec = toSeconds(t, timeUnit);
      const halves = tsec / Tsec;
      const Nt = N0 * Math.pow(0.5, halves);
      const lambda = Math.log(2) / Tsec;
      return {
        mode,
        Nt,
        percent: (Nt / N0) * 100,
        halves,
        lambda,
        N0,
        T,
        halfLifeUnit,
        t,
        timeUnit,
        Tsec,
      };
    }

    if (mode === 'time') {
      if (!Number.isFinite(N0) || !Number.isFinite(Nf) || !Number.isFinite(T) || T <= 0 || N0 <= 0 || Nf <= 0 || Nf > N0) {
        return { error: 'Enter valid values: 0 < final ≤ initial, half-life > 0' };
      }
      const Tsec = toSeconds(T, halfLifeUnit);
      const halves = Math.log(N0 / Nf) / Math.log(2);
      const tsec = halves * Tsec;
      const lambda = Math.log(2) / Tsec;
      return {
        mode,
        time: fromSeconds(tsec, timeUnit),
        timeUnit,
        halves,
        lambda,
        Nt: Nf,
        N0,
        percent: (Nf / N0) * 100,
        T,
        halfLifeUnit,
        Tsec,
        t: fromSeconds(tsec, timeUnit),
      };
    }

    if (mode === 'halflife') {
      if (!Number.isFinite(N0) || !Number.isFinite(Nf) || !Number.isFinite(t) || t <= 0 || N0 <= 0 || Nf <= 0 || Nf > N0) {
        return { error: 'Enter valid values: 0 < final ≤ initial, time > 0' };
      }
      const tsec = toSeconds(t, timeUnit);
      const halves = Math.log(N0 / Nf) / Math.log(2);
      const Tsec = tsec / halves;
      const lambda = Math.log(2) / Tsec;
      return {
        mode,
        halfLife: fromSeconds(Tsec, halfLifeUnit),
        halfLifeUnit,
        halves,
        lambda,
        Nt: Nf,
        N0,
        percent: (Nf / N0) * 100,
        T: fromSeconds(Tsec, halfLifeUnit),
        t,
        timeUnit,
        Tsec,
      };
    }

    if (mode === 'constant') {
      if (!Number.isFinite(T) || T <= 0) return { error: 'Enter a positive half-life' };
      const Tsec = toSeconds(T, halfLifeUnit);
      const lambda = Math.log(2) / Tsec;
      const meanLifetime = 1 / lambda;
      return {
        mode,
        lambda,
        lambdaUnit: `1/${halfLifeUnit.slice(0, -1)}`,
        lambdaInChosen: Math.log(2) / Number(halfLife),
        meanLifetime: fromSeconds(meanLifetime, halfLifeUnit),
        T,
        halfLifeUnit,
        Tsec,
      };
    }

    return null;
  }, [mode, initial, final, halfLife, halfLifeUnit, time, timeUnit]);

  // Build decay curve SVG points
  const decayCurve = useMemo(() => {
    if (!result || result.error || mode === 'constant') return null;
    const N0 = result.N0 || Number(initial) || 100;
    const Tsec = result.Tsec;
    if (!Tsec || !Number.isFinite(Tsec)) return null;
    // Plot from 0 to ~ max(t, 4*T)
    const tMax = Math.max(result.t ? toSeconds(result.t, result.timeUnit) : 0, 4 * Tsec);
    const points = [];
    const steps = 60;
    for (let i = 0; i <= steps; i++) {
      const tSec = (i / steps) * tMax;
      const N = N0 * Math.pow(0.5, tSec / Tsec);
      points.push({ t: tSec, N });
    }
    const width = 420;
    const height = 160;
    const padL = 40;
    const padR = 10;
    const padT = 10;
    const padB = 25;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;
    const xScale = (t) => padL + (t / tMax) * plotW;
    const yScale = (n) => padT + (1 - n / N0) * plotH;
    const path = points
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xScale(p.t).toFixed(1)} ${yScale(p.N).toFixed(1)}`)
      .join(' ');

    // Current time marker
    const tCurSec = result.t ? toSeconds(result.t, result.timeUnit) : null;
    const curX = tCurSec != null ? xScale(tCurSec) : null;
    const curY = tCurSec != null ? yScale(N0 * Math.pow(0.5, tCurSec / Tsec)) : null;

    return { width, height, padL, padT, plotW, plotH, padB, path, N0, tMax, curX, curY };
  }, [result, mode, initial]);

  const applyIsotope = (name) => {
    const iso = ISOTOPES[name];
    if (!iso) return;
    setHalfLife(String(iso.halfLife));
    setHalfLifeUnit(iso.unit);
  };

  const loadExample = (ex) => {
    setMode(ex.mode);
    if (ex.initial !== undefined) setInitial(ex.initial);
    if (ex.final !== undefined) setFinal(ex.final);
    if (ex.halfLife !== undefined) setHalfLife(ex.halfLife);
    if (ex.halfLifeUnit !== undefined) setHalfLifeUnit(ex.halfLifeUnit);
    if (ex.time !== undefined) setTime(ex.time);
    if (ex.timeUnit !== undefined) setTimeUnit(ex.timeUnit);
  };

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Half-Life Calculator</h2>
        <p className="calculator-description">
          Calculate radioactive decay using N(t) = N₀ · (1/2)^(t/T½). Solve for remaining amount, elapsed time, half-life, or decay constant λ. Supports common isotopes including Carbon-14, Uranium-238, and Iodine-131.
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Mode</label>
            <div className="input-wrapper">
              <select className="calculator-input" value={mode} onChange={(e) => setMode(e.target.value)}>
                <option value="remaining">Remaining amount</option>
                <option value="time">Time elapsed</option>
                <option value="halflife">Half-life</option>
                <option value="constant">Decay constant</option>
              </select>
            </div>
          </div>

          {(mode === 'remaining' || mode === 'time' || mode === 'halflife') && (
            <div className="input-group">
              <label className="input-label">Initial amount N₀</label>
              <div className="input-wrapper">
                <input
                  className="calculator-input"
                  type="number"
                  value={initial}
                  onChange={(e) => setInitial(e.target.value)}
                />
              </div>
            </div>
          )}

          {(mode === 'time' || mode === 'halflife') && (
            <div className="input-group">
              <label className="input-label">Final amount N</label>
              <div className="input-wrapper">
                <input
                  className="calculator-input"
                  type="number"
                  value={final}
                  onChange={(e) => setFinal(e.target.value)}
                />
              </div>
            </div>
          )}

          {(mode === 'remaining' || mode === 'time' || mode === 'constant') && (
            <>
              <div className="input-group">
                <label className="input-label">Half-life T½</label>
                <div className="input-wrapper">
                  <input
                    className="calculator-input"
                    type="number"
                    value={halfLife}
                    onChange={(e) => setHalfLife(e.target.value)}
                  />
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Half-life unit</label>
                <div className="input-wrapper">
                  <select
                    className="calculator-input"
                    value={halfLifeUnit}
                    onChange={(e) => setHalfLifeUnit(e.target.value)}
                  >
                    {Object.keys(UNIT_TO_SECONDS).map((u) => (
                      <option key={u} value={u}>{u}</option>
                    ))}
                  </select>
                </div>
              </div>
            </>
          )}

          {(mode === 'remaining' || mode === 'halflife') && (
            <>
              <div className="input-group">
                <label className="input-label">Time elapsed t</label>
                <div className="input-wrapper">
                  <input
                    className="calculator-input"
                    type="number"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                  />
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Time unit</label>
                <div className="input-wrapper">
                  <select
                    className="calculator-input"
                    value={timeUnit}
                    onChange={(e) => setTimeUnit(e.target.value)}
                  >
                    {Object.keys(UNIT_TO_SECONDS).map((u) => (
                      <option key={u} value={u}>{u}</option>
                    ))}
                  </select>
                </div>
              </div>
            </>
          )}

          {mode === 'time' && (
            <div className="input-group">
              <label className="input-label">Output time unit</label>
              <div className="input-wrapper">
                <select
                  className="calculator-input"
                  value={timeUnit}
                  onChange={(e) => setTimeUnit(e.target.value)}
                >
                  {Object.keys(UNIT_TO_SECONDS).map((u) => (
                    <option key={u} value={u}>{u}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          <div className="input-group">
            <label className="input-label">Isotope preset</label>
            <div className="input-wrapper">
              <select
                className="calculator-input"
                value=""
                onChange={(e) => e.target.value && applyIsotope(e.target.value)}
              >
                <option value="">-- select isotope --</option>
                {Object.keys(ISOTOPES).map((name) => (
                  <option key={name} value={name}>{name} ({ISOTOPES[name].halfLife} {ISOTOPES[name].unit})</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {result && (
          <div className="calculator-results">
            {result.error ? (
              <div style={{ color: '#b91c1c' }}>{result.error}</div>
            ) : (
              <>
                <h3>Results</h3>
                {result.mode === 'remaining' && (
                  <div style={{ fontFamily: 'monospace', fontSize: '0.95rem' }}>
                    <div>Remaining N(t) = <strong>{formatNum(result.Nt)}</strong></div>
                    <div>Percentage remaining: {formatNum(result.percent, 5)}%</div>
                    <div>Number of half-lives elapsed: {formatNum(result.halves, 5)}</div>
                    <div>Decay constant λ = {formatNum(result.lambda)} s⁻¹</div>
                  </div>
                )}
                {result.mode === 'time' && (
                  <div style={{ fontFamily: 'monospace', fontSize: '0.95rem' }}>
                    <div>Time elapsed t = <strong>{formatNum(result.time)} {result.timeUnit}</strong></div>
                    <div>Number of half-lives: {formatNum(result.halves, 5)}</div>
                    <div>Percentage remaining: {formatNum(result.percent, 5)}%</div>
                    <div>Decay constant λ = {formatNum(result.lambda)} s⁻¹</div>
                  </div>
                )}
                {result.mode === 'halflife' && (
                  <div style={{ fontFamily: 'monospace', fontSize: '0.95rem' }}>
                    <div>Half-life T½ = <strong>{formatNum(result.halfLife)} {result.halfLifeUnit}</strong></div>
                    <div>Number of half-lives: {formatNum(result.halves, 5)}</div>
                    <div>Percentage remaining: {formatNum(result.percent, 5)}%</div>
                    <div>Decay constant λ = {formatNum(result.lambda)} s⁻¹</div>
                  </div>
                )}
                {result.mode === 'constant' && (
                  <div style={{ fontFamily: 'monospace', fontSize: '0.95rem' }}>
                    <div>Decay constant λ = ln(2)/T½</div>
                    <div>λ = <strong>{formatNum(result.lambdaInChosen)} per {result.halfLifeUnit.slice(0, -1)}</strong></div>
                    <div>λ = {formatNum(result.lambda)} s⁻¹</div>
                    <div>Mean lifetime τ = 1/λ = {formatNum(result.meanLifetime)} {result.halfLifeUnit}</div>
                  </div>
                )}

                {decayCurve && (
                  <div style={{ marginTop: '16px' }}>
                    <h3>Decay Curve</h3>
                    <svg width={decayCurve.width} height={decayCurve.height} style={{ background: '#f9fafb', borderRadius: '4px', maxWidth: '100%' }}>
                      {/* Axes */}
                      <line
                        x1={decayCurve.padL}
                        y1={decayCurve.padT}
                        x2={decayCurve.padL}
                        y2={decayCurve.padT + decayCurve.plotH}
                        stroke="#9ca3af"
                      />
                      <line
                        x1={decayCurve.padL}
                        y1={decayCurve.padT + decayCurve.plotH}
                        x2={decayCurve.padL + decayCurve.plotW}
                        y2={decayCurve.padT + decayCurve.plotH}
                        stroke="#9ca3af"
                      />
                      {/* Grid lines at 50%, 25%, 12.5% */}
                      {[0.5, 0.25, 0.125].map((frac, i) => {
                        const y = decayCurve.padT + (1 - frac) * decayCurve.plotH;
                        return (
                          <g key={i}>
                            <line x1={decayCurve.padL} y1={y} x2={decayCurve.padL + decayCurve.plotW} y2={y} stroke="#e5e7eb" strokeDasharray="3 3" />
                            <text x={decayCurve.padL - 4} y={y + 3} textAnchor="end" fontSize="10" fill="#6b7280">{(frac * 100).toFixed(1)}%</text>
                          </g>
                        );
                      })}
                      {/* Curve */}
                      <path d={decayCurve.path} fill="none" stroke="#2563eb" strokeWidth="2" />
                      {/* Current time marker */}
                      {decayCurve.curX != null && (
                        <>
                          <line
                            x1={decayCurve.curX}
                            y1={decayCurve.padT}
                            x2={decayCurve.curX}
                            y2={decayCurve.padT + decayCurve.plotH}
                            stroke="#dc2626"
                            strokeDasharray="4 2"
                          />
                          <circle cx={decayCurve.curX} cy={decayCurve.curY} r="4" fill="#dc2626" />
                        </>
                      )}
                      <text x={decayCurve.padL} y={decayCurve.padT + decayCurve.plotH + 16} fontSize="10" fill="#6b7280">t = 0</text>
                      <text x={decayCurve.padL + decayCurve.plotW} y={decayCurve.padT + decayCurve.plotH + 16} textAnchor="end" fontSize="10" fill="#6b7280">t = {formatNum(fromSeconds(decayCurve.tMax, result.halfLifeUnit || timeUnit), 3)} {result.halfLifeUnit || timeUnit}</text>
                    </svg>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>

      <div className="quick-examples">
        <h4>Quick Examples</h4>
        <div className="examples-grid">
          <button
            className="example-btn"
            onClick={() => loadExample({ mode: 'remaining', initial: '100', halfLife: '5730', halfLifeUnit: 'years', time: '11460', timeUnit: 'years' })}
          >
            Carbon-14 after 11,460 yrs
          </button>
          <button
            className="example-btn"
            onClick={() => loadExample({ mode: 'time', initial: '100', final: '25', halfLife: '5730', halfLifeUnit: 'years', timeUnit: 'years' })}
          >
            Carbon dating 25% left
          </button>
          <button
            className="example-btn"
            onClick={() => loadExample({ mode: 'remaining', initial: '200', halfLife: '8', halfLifeUnit: 'days', time: '24', timeUnit: 'days' })}
          >
            Iodine-131 medical
          </button>
          <button
            className="example-btn"
            onClick={() => loadExample({ mode: 'remaining', initial: '1000', halfLife: '24100', halfLifeUnit: 'years', time: '100000', timeUnit: 'years' })}
          >
            Pu-239 nuclear waste
          </button>
          <button
            className="example-btn"
            onClick={() => loadExample({ mode: 'halflife', initial: '1000', final: '500', time: '5.27', timeUnit: 'years', halfLifeUnit: 'years' })}
          >
            Find Co-60 half-life
          </button>
          <button
            className="example-btn"
            onClick={() => loadExample({ mode: 'constant', halfLife: '12.32', halfLifeUnit: 'years' })}
          >
            Tritium decay constant
          </button>
        </div>
      </div>
    </div>
  );
};

export default HalfLifeCalculator;
