import { useEffect, useState } from 'react';
import './EducationCalculator.css';

const GearRatioCalculator = () => {
  const [mode, setMode] = useState('two'); // two | multi | speedTorque

  // Two-gear mode
  const [driverT, setDriverT] = useState('20');
  const [drivenT, setDrivenT] = useState('40');
  const [inputRpm, setInputRpm] = useState('1000');

  // Multi-stage
  const [stages, setStages] = useState([
    { driver: '20', driven: '40' },
    { driver: '15', driven: '30' },
  ]);
  const [multiInputRpm, setMultiInputRpm] = useState('1000');

  // Speed/torque
  const [stInputRpm, setStInputRpm] = useState('3000');
  const [stInputTorque, setStInputTorque] = useState('10');
  const [stRatio, setStRatio] = useState('4');

  const [result, setResult] = useState(null);

  useEffect(() => {
    if (mode === 'two') {
      const d1 = parseFloat(driverT);
      const d2 = parseFloat(drivenT);
      const rpm = parseFloat(inputRpm);
      if (isNaN(d1) || isNaN(d2) || d1 <= 0 || d2 <= 0) {
        setResult(null);
        return;
      }
      const ratio = d2 / d1; // gear ratio (driven / driver)
      const outRpm = !isNaN(rpm) ? rpm / ratio : null;
      const mechAdv = ratio;
      setResult({
        kind: 'two',
        ratio,
        mechAdv,
        outRpm,
        direction: 'Opposite (reversed)',
        simplified: simplifyRatio(d2, d1),
      });
    } else if (mode === 'multi') {
      const parsed = stages.map((s) => ({
        driver: parseFloat(s.driver),
        driven: parseFloat(s.driven),
      }));
      if (parsed.some((s) => isNaN(s.driver) || isNaN(s.driven) || s.driver <= 0 || s.driven <= 0)) {
        setResult(null);
        return;
      }
      const stageRatios = parsed.map((s) => s.driven / s.driver);
      const totalRatio = stageRatios.reduce((a, b) => a * b, 1);
      const rpm = parseFloat(multiInputRpm);
      let currentRpm = rpm;
      const rpmPerStage = [];
      for (const r of stageRatios) {
        if (!isNaN(currentRpm)) {
          currentRpm = currentRpm / r;
          rpmPerStage.push(currentRpm);
        }
      }
      setResult({
        kind: 'multi',
        totalRatio,
        stageRatios,
        outRpm: !isNaN(rpm) ? currentRpm : null,
        rpmPerStage,
        mechAdv: totalRatio,
      });
    } else if (mode === 'speedTorque') {
      const rpm = parseFloat(stInputRpm);
      const tq = parseFloat(stInputTorque);
      const r = parseFloat(stRatio);
      if (isNaN(rpm) || isNaN(tq) || isNaN(r) || r === 0) {
        setResult(null);
        return;
      }
      const outRpm = rpm / r;
      const outTorque = tq * r; // ideal (no losses)
      const inputPower = (2 * Math.PI * rpm * tq) / 60; // W if torque in N·m
      const outputPower = (2 * Math.PI * outRpm * outTorque) / 60;
      setResult({
        kind: 'speedTorque',
        outRpm,
        outTorque,
        inputPower,
        outputPower,
        ratio: r,
      });
    }
  }, [mode, driverT, drivenT, inputRpm, stages, multiInputRpm, stInputRpm, stInputTorque, stRatio]);

  const simplifyRatio = (a, b) => {
    const gcd = (x, y) => (y === 0 ? x : gcd(y, x % y));
    const g = gcd(Math.round(a), Math.round(b));
    if (g === 0) return `${a}:${b}`;
    return `${Math.round(a / g)}:${Math.round(b / g)}`;
  };

  const updateStage = (idx, field, val) => {
    const newStages = stages.map((s, i) => (i === idx ? { ...s, [field]: val } : s));
    setStages(newStages);
  };

  const addStage = () => {
    if (stages.length < 4) setStages([...stages, { driver: '20', driven: '40' }]);
  };

  const removeStage = () => {
    if (stages.length > 2) setStages(stages.slice(0, -1));
  };

  const setTwoExample = (d1, d2, rpm) => {
    setMode('two');
    setDriverT(String(d1));
    setDrivenT(String(d2));
    setInputRpm(String(rpm));
  };

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Gear Ratio Calculator</h2>
        <p className="calculator-description">
          Calculate gear ratios, mechanical advantage, output speed and torque
        </p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="mode-toggle" style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
            <button
              className="example-button"
              onClick={() => setMode('two')}
              style={mode === 'two' ? { background: '#3b82f6', color: '#fff' } : {}}
            >
              Two Gears
            </button>
            <button
              className="example-button"
              onClick={() => setMode('multi')}
              style={mode === 'multi' ? { background: '#3b82f6', color: '#fff' } : {}}
            >
              Multi-stage
            </button>
            <button
              className="example-button"
              onClick={() => setMode('speedTorque')}
              style={mode === 'speedTorque' ? { background: '#3b82f6', color: '#fff' } : {}}
            >
              Speed / Torque
            </button>
          </div>

          {mode === 'two' && (
            <>
              <div className="input-group">
                <label className="input-label">Driver gear (input) teeth</label>
                <div className="input-wrapper">
                  <input
                    className="calculator-input"
                    type="number"
                    value={driverT}
                    onChange={(e) => setDriverT(e.target.value)}
                  />
                  <span className="input-suffix">T</span>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Driven gear (output) teeth</label>
                <div className="input-wrapper">
                  <input
                    className="calculator-input"
                    type="number"
                    value={drivenT}
                    onChange={(e) => setDrivenT(e.target.value)}
                  />
                  <span className="input-suffix">T</span>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Input RPM (optional)</label>
                <div className="input-wrapper">
                  <input
                    className="calculator-input"
                    type="number"
                    value={inputRpm}
                    onChange={(e) => setInputRpm(e.target.value)}
                  />
                  <span className="input-suffix">rpm</span>
                </div>
              </div>
            </>
          )}

          {mode === 'multi' && (
            <>
              <div className="input-group">
                <label className="input-label">Input RPM</label>
                <div className="input-wrapper">
                  <input
                    className="calculator-input"
                    type="number"
                    value={multiInputRpm}
                    onChange={(e) => setMultiInputRpm(e.target.value)}
                  />
                  <span className="input-suffix">rpm</span>
                </div>
              </div>
              {stages.map((s, i) => (
                <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <div className="input-group">
                    <label className="input-label">Stage {i + 1} driver</label>
                    <div className="input-wrapper">
                      <input
                        className="calculator-input"
                        type="number"
                        value={s.driver}
                        onChange={(e) => updateStage(i, 'driver', e.target.value)}
                      />
                      <span className="input-suffix">T</span>
                    </div>
                  </div>
                  <div className="input-group">
                    <label className="input-label">Stage {i + 1} driven</label>
                    <div className="input-wrapper">
                      <input
                        className="calculator-input"
                        type="number"
                        value={s.driven}
                        onChange={(e) => updateStage(i, 'driven', e.target.value)}
                      />
                      <span className="input-suffix">T</span>
                    </div>
                  </div>
                </div>
              ))}
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="example-button" onClick={addStage} disabled={stages.length >= 4}>
                  + Add Stage
                </button>
                <button className="example-button" onClick={removeStage} disabled={stages.length <= 2}>
                  − Remove Stage
                </button>
              </div>
            </>
          )}

          {mode === 'speedTorque' && (
            <>
              <div className="input-group">
                <label className="input-label">Input Speed</label>
                <div className="input-wrapper">
                  <input
                    className="calculator-input"
                    type="number"
                    value={stInputRpm}
                    onChange={(e) => setStInputRpm(e.target.value)}
                  />
                  <span className="input-suffix">rpm</span>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Input Torque</label>
                <div className="input-wrapper">
                  <input
                    className="calculator-input"
                    type="number"
                    value={stInputTorque}
                    onChange={(e) => setStInputTorque(e.target.value)}
                  />
                  <span className="input-suffix">N·m</span>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Gear Ratio (driven:driver)</label>
                <div className="input-wrapper">
                  <input
                    className="calculator-input"
                    type="number"
                    value={stRatio}
                    onChange={(e) => setStRatio(e.target.value)}
                    step="0.1"
                  />
                  <span className="input-suffix">:1</span>
                </div>
              </div>
            </>
          )}
        </div>

        {result && result.kind === 'two' && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Gear Ratio</div>
              <div className="result-value primary-value">
                {result.simplified} ({result.ratio.toFixed(4)}:1)
              </div>
            </div>
            <div className="edu-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
              <div className="result-card">
                <div className="result-label">Mechanical Advantage</div>
                <div className="result-value">{result.mechAdv.toFixed(4)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Output RPM</div>
                <div className="result-value">
                  {result.outRpm !== null ? result.outRpm.toFixed(2) + ' rpm' : '-'}
                </div>
              </div>
              <div className="result-card">
                <div className="result-label">Torque Multiplier</div>
                <div className="result-value">{result.ratio.toFixed(4)}×</div>
              </div>
              <div className="result-card">
                <div className="result-label">Rotation</div>
                <div className="result-value" style={{ fontSize: '0.9em' }}>{result.direction}</div>
              </div>
            </div>

            <div className="result-card" style={{ marginTop: 12 }}>
              <div className="result-label" style={{ marginBottom: 8 }}>Gear Diagram</div>
              <svg viewBox="0 0 320 200" width="100%" style={{ maxWidth: 360 }}>
                {/* Driver gear */}
                <circle cx="90" cy="100" r="45" fill="none" stroke="currentColor" strokeWidth="2" />
                <circle cx="90" cy="100" r="8" fill="currentColor" />
                {Array.from({ length: 12 }).map((_, i) => {
                  const angle = (i / 12) * Math.PI * 2;
                  const x1 = 90 + Math.cos(angle) * 45;
                  const y1 = 100 + Math.sin(angle) * 45;
                  const x2 = 90 + Math.cos(angle) * 52;
                  const y2 = 100 + Math.sin(angle) * 52;
                  return (
                    <line key={`d1-${i}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth="2" />
                  );
                })}
                <text x="90" y="175" textAnchor="middle" fontSize="12" fill="currentColor">
                  Driver: {driverT}T
                </text>

                {/* Driven gear */}
                <circle cx="220" cy="100" r="60" fill="none" stroke="currentColor" strokeWidth="2" />
                <circle cx="220" cy="100" r="10" fill="currentColor" />
                {Array.from({ length: 16 }).map((_, i) => {
                  const angle = (i / 16) * Math.PI * 2;
                  const x1 = 220 + Math.cos(angle) * 60;
                  const y1 = 100 + Math.sin(angle) * 60;
                  const x2 = 220 + Math.cos(angle) * 68;
                  const y2 = 100 + Math.sin(angle) * 68;
                  return (
                    <line key={`d2-${i}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth="2" />
                  );
                })}
                <text x="220" y="190" textAnchor="middle" fontSize="12" fill="currentColor">
                  Driven: {drivenT}T
                </text>

                {/* Arrows showing rotation */}
                <text x="90" y="104" textAnchor="middle" fontSize="14" fill="#3b82f6">↻</text>
                <text x="220" y="104" textAnchor="middle" fontSize="14" fill="#10b981">↺</text>
              </svg>
            </div>
          </div>
        )}

        {result && result.kind === 'multi' && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Total Gear Ratio</div>
              <div className="result-value primary-value">{result.totalRatio.toFixed(4)}:1</div>
            </div>
            <div className="edu-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
              <div className="result-card">
                <div className="result-label">Output RPM</div>
                <div className="result-value">
                  {result.outRpm !== null ? result.outRpm.toFixed(2) + ' rpm' : '-'}
                </div>
              </div>
              <div className="result-card">
                <div className="result-label">Torque Multiplier</div>
                <div className="result-value">{result.mechAdv.toFixed(4)}×</div>
              </div>
            </div>
            <div className="result-card">
              <div className="result-label" style={{ marginBottom: 8 }}>Per-stage details</div>
              <div style={{ fontSize: 12 }}>
                {result.stageRatios.map((r, i) => (
                  <div key={i} style={{ padding: '4px 0', borderBottom: '1px solid rgba(128,128,128,0.2)' }}>
                    Stage {i + 1}: ratio {r.toFixed(4)}:1
                    {result.rpmPerStage[i] !== undefined &&
                      ` → ${result.rpmPerStage[i].toFixed(2)} rpm`}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {result && result.kind === 'speedTorque' && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Output Speed</div>
              <div className="result-value primary-value">{result.outRpm.toFixed(2)} rpm</div>
            </div>
            <div className="edu-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
              <div className="result-card">
                <div className="result-label">Output Torque</div>
                <div className="result-value">{result.outTorque.toFixed(4)} N·m</div>
              </div>
              <div className="result-card">
                <div className="result-label">Gear Ratio</div>
                <div className="result-value">{result.ratio.toFixed(3)}:1</div>
              </div>
              <div className="result-card">
                <div className="result-label">Input Power</div>
                <div className="result-value">{result.inputPower.toFixed(3)} W</div>
              </div>
              <div className="result-card">
                <div className="result-label">Output Power (ideal)</div>
                <div className="result-value">{result.outputPower.toFixed(3)} W</div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="quick-examples">
        <p className="examples-title">Examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={() => setTwoExample(20, 40, 1000)}>
            20T / 40T (2:1)
          </button>
          <button className="example-button" onClick={() => setTwoExample(52, 14, 90)}>
            Bicycle 52T / 14T
          </button>
          <button className="example-button" onClick={() => setTwoExample(12, 48, 3000)}>
            Car gearbox 4:1
          </button>
          <button className="example-button" onClick={() => setTwoExample(8, 120, 5)}>
            Watch escapement 15:1
          </button>
          <button
            className="example-button"
            onClick={() => {
              setMode('multi');
              setStages([
                { driver: '20', driven: '60' },
                { driver: '15', driven: '45' },
              ]);
              setMultiInputRpm('1800');
            }}
          >
            2-stage reduction 9:1
          </button>
          <button
            className="example-button"
            onClick={() => {
              setMode('speedTorque');
              setStInputRpm('3000');
              setStInputTorque('10');
              setStRatio('5');
            }}
          >
            3000 rpm, 10 N·m, 5:1
          </button>
        </div>
      </div>
    </div>
  );
};

export default GearRatioCalculator;
