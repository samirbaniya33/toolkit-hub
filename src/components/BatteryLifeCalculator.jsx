import { Fragment, useEffect, useState } from 'react';
import './EducationCalculator.css';

const BatteryLifeCalculator = () => {
  const [mode, setMode] = useState('constant'); // constant | variable | capacity
  const [capacity, setCapacity] = useState('2500');
  const [capacityUnit, setCapacityUnit] = useState('mAh'); // mAh | Ah
  const [voltage, setVoltage] = useState('3.7');
  const [current, setCurrent] = useState('150');
  const [efficiency, setEfficiency] = useState('80');
  const [desiredRuntime, setDesiredRuntime] = useState('24');
  const [loads, setLoads] = useState([
    { label: 'Active', current: '100', duration: '2' },
    { label: 'Sleep', current: '1', duration: '22' },
  ]);
  const [result, setResult] = useState(null);

  const formatTime = (hours) => {
    if (!isFinite(hours) || hours <= 0) return '-';
    if (hours < 1) return (hours * 60).toFixed(1) + ' min';
    if (hours < 48) return hours.toFixed(2) + ' h';
    const days = hours / 24;
    if (days < 14) return days.toFixed(2) + ' days';
    const weeks = days / 7;
    if (weeks < 52) return weeks.toFixed(2) + ' weeks';
    return (days / 365).toFixed(2) + ' years';
  };

  const formatPower = (w) => {
    if (!isFinite(w)) return '-';
    if (Math.abs(w) >= 1) return w.toFixed(3) + ' W';
    if (Math.abs(w) >= 1e-3) return (w * 1e3).toFixed(3) + ' mW';
    return (w * 1e6).toFixed(3) + ' µW';
  };

  useEffect(() => {
    const cap = parseFloat(capacity);
    const V = parseFloat(voltage);
    const eff = parseFloat(efficiency) / 100;

    if (isNaN(cap) || isNaN(V) || isNaN(eff) || cap <= 0 || V <= 0) {
      setResult(null);
      return;
    }
    // Work in mAh
    const capMah = capacityUnit === 'Ah' ? cap * 1000 : cap;
    const energyWh = (capMah / 1000) * V;

    if (mode === 'constant') {
      const I = parseFloat(current);
      if (isNaN(I) || I <= 0) {
        setResult(null);
        return;
      }
      const runtimeH = (capMah * eff) / I;
      const powerW = (I / 1000) * V;
      setResult({
        kind: 'constant',
        runtimeH,
        days: runtimeH / 24,
        weeks: runtimeH / (24 * 7),
        energyWh,
        powerW,
        capMah,
      });
    } else if (mode === 'variable') {
      // Average current weighted by duration
      let totalDuration = 0;
      let weighted = 0;
      const valid = loads.every((l) => {
        const c = parseFloat(l.current);
        const d = parseFloat(l.duration);
        if (isNaN(c) || isNaN(d) || c < 0 || d <= 0) return false;
        weighted += c * d;
        totalDuration += d;
        return true;
      });
      if (!valid || totalDuration <= 0) {
        setResult(null);
        return;
      }
      const avgI = weighted / totalDuration;
      const runtimeH = (capMah * eff) / avgI;
      const powerW = (avgI / 1000) * V;
      setResult({
        kind: 'variable',
        avgI,
        runtimeH,
        days: runtimeH / 24,
        weeks: runtimeH / (24 * 7),
        energyWh,
        powerW,
      });
    } else {
      const I = parseFloat(current);
      const t = parseFloat(desiredRuntime);
      if (isNaN(I) || isNaN(t) || I <= 0 || t <= 0) {
        setResult(null);
        return;
      }
      const requiredMah = (I * t) / eff;
      const requiredAh = requiredMah / 1000;
      const requiredWh = requiredAh * V;
      setResult({
        kind: 'capacity',
        requiredMah,
        requiredAh,
        requiredWh,
      });
    }
  }, [mode, capacity, capacityUnit, voltage, current, efficiency, desiredRuntime, loads]);

  const updateLoad = (i, field, value) => {
    setLoads((prev) => prev.map((l, idx) => (idx === i ? { ...l, [field]: value } : l)));
  };
  const addLoad = () => setLoads((prev) => [...prev, { label: 'Mode', current: '10', duration: '1' }]);
  const removeLoad = (i) => setLoads((prev) => prev.filter((_, idx) => idx !== i));

  const setExample = (m, cap, unit, v, i, eff) => {
    setMode('constant');
    setCapacity(String(cap));
    setCapacityUnit(unit);
    setVoltage(String(v));
    setCurrent(String(i));
    setEfficiency(String(eff));
  };

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Battery Life Calculator</h2>
        <p className="calculator-description">
          Estimate how long a battery will power a device based on capacity, voltage and current draw
        </p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="mode-toggle" style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
            <button
              className="example-button"
              onClick={() => setMode('constant')}
              style={mode === 'constant' ? { background: '#3b82f6', color: '#fff' } : {}}
            >
              Constant load
            </button>
            <button
              className="example-button"
              onClick={() => setMode('variable')}
              style={mode === 'variable' ? { background: '#3b82f6', color: '#fff' } : {}}
            >
              Variable load
            </button>
            <button
              className="example-button"
              onClick={() => setMode('capacity')}
              style={mode === 'capacity' ? { background: '#3b82f6', color: '#fff' } : {}}
            >
              Find capacity needed
            </button>
          </div>

          <div className="input-group">
            <label className="input-label">Battery Capacity</label>
            <div className="input-wrapper">
              <input
                className="calculator-input"
                type="number"
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
              />
              <select
                className="input-suffix"
                value={capacityUnit}
                onChange={(e) => setCapacityUnit(e.target.value)}
                style={{ background: 'transparent', border: 'none' }}
              >
                <option value="mAh">mAh</option>
                <option value="Ah">Ah</option>
              </select>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Battery Voltage</label>
            <div className="input-wrapper">
              <input
                className="calculator-input"
                type="number"
                value={voltage}
                onChange={(e) => setVoltage(e.target.value)}
                step="0.1"
              />
              <span className="input-suffix">V</span>
            </div>
          </div>

          {(mode === 'constant' || mode === 'capacity') && (
            <div className="input-group">
              <label className="input-label">Device Current Draw</label>
              <div className="input-wrapper">
                <input
                  className="calculator-input"
                  type="number"
                  value={current}
                  onChange={(e) => setCurrent(e.target.value)}
                />
                <span className="input-suffix">mA</span>
              </div>
            </div>
          )}

          {mode === 'capacity' && (
            <div className="input-group">
              <label className="input-label">Desired Runtime</label>
              <div className="input-wrapper">
                <input
                  className="calculator-input"
                  type="number"
                  value={desiredRuntime}
                  onChange={(e) => setDesiredRuntime(e.target.value)}
                />
                <span className="input-suffix">hours</span>
              </div>
            </div>
          )}

          {mode === 'variable' && (
            <div className="input-group">
              <label className="input-label">Load Profile (per 24h cycle)</label>
              {loads.map((l, i) => (
                <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: 8, marginBottom: 6 }}>
                  <input
                    className="calculator-input"
                    placeholder="label"
                    value={l.label}
                    onChange={(e) => updateLoad(i, 'label', e.target.value)}
                  />
                  <input
                    className="calculator-input"
                    type="number"
                    placeholder="mA"
                    value={l.current}
                    onChange={(e) => updateLoad(i, 'current', e.target.value)}
                  />
                  <input
                    className="calculator-input"
                    type="number"
                    placeholder="hours"
                    value={l.duration}
                    onChange={(e) => updateLoad(i, 'duration', e.target.value)}
                  />
                  <button className="example-button" onClick={() => removeLoad(i)}>×</button>
                </div>
              ))}
              <button className="example-button" onClick={addLoad}>+ Add load</button>
            </div>
          )}

          <div className="input-group">
            <label className="input-label">Battery Efficiency (typically 70-85%)</label>
            <div className="input-wrapper">
              <input
                className="calculator-input"
                type="number"
                value={efficiency}
                onChange={(e) => setEfficiency(e.target.value)}
                step="1"
                min="1"
                max="100"
              />
              <span className="input-suffix">%</span>
            </div>
          </div>
        </div>

        {result && result.kind === 'constant' && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Estimated Runtime</div>
              <div className="result-value primary-value">{formatTime(result.runtimeH)}</div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
              <div className="result-card">
                <div className="result-label">Hours</div>
                <div className="result-value">{result.runtimeH.toFixed(2)} h</div>
              </div>
              <div className="result-card">
                <div className="result-label">Days</div>
                <div className="result-value">{result.days.toFixed(2)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Weeks</div>
                <div className="result-value">{result.weeks.toFixed(2)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Total Energy</div>
                <div className="result-value">{result.energyWh.toFixed(3)} Wh</div>
              </div>
              <div className="result-card">
                <div className="result-label">Power Consumption</div>
                <div className="result-value">{formatPower(result.powerW)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Usable Capacity</div>
                <div className="result-value">{(result.capMah * (parseFloat(efficiency) / 100)).toFixed(0)} mAh</div>
              </div>
            </div>
          </div>
        )}

        {result && result.kind === 'variable' && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Estimated Runtime</div>
              <div className="result-value primary-value">{formatTime(result.runtimeH)}</div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
              <div className="result-card">
                <div className="result-label">Average Current</div>
                <div className="result-value">{result.avgI.toFixed(2)} mA</div>
              </div>
              <div className="result-card">
                <div className="result-label">Average Power</div>
                <div className="result-value">{formatPower(result.powerW)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Days</div>
                <div className="result-value">{result.days.toFixed(2)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Weeks</div>
                <div className="result-value">{result.weeks.toFixed(2)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Total Energy</div>
                <div className="result-value">{result.energyWh.toFixed(3)} Wh</div>
              </div>
            </div>
          </div>
        )}

        {result && result.kind === 'capacity' && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Required Battery Capacity</div>
              <div className="result-value primary-value">{result.requiredMah.toFixed(0)} mAh</div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
              <div className="result-card">
                <div className="result-label">In Ah</div>
                <div className="result-value">{result.requiredAh.toFixed(3)} Ah</div>
              </div>
              <div className="result-card">
                <div className="result-label">In Wh</div>
                <div className="result-value">{result.requiredWh.toFixed(3)} Wh</div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="quick-examples">
        <p className="examples-title">Examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={() => setExample('constant', 2500, 'mAh', 1.5, 50, 80)}>
            AA → Arduino (50 mA)
          </button>
          <button className="example-button" onClick={() => setExample('constant', 4000, 'mAh', 3.7, 500, 85)}>
            Smartphone battery
          </button>
          <button className="example-button" onClick={() => setExample('constant', 225, 'mAh', 3, 0.05, 75)}>
            CR2032 IoT sensor
          </button>
          <button className="example-button" onClick={() => setExample('constant', 5000, 'mAh', 11.1, 20000, 85)}>
            RC car 3S LiPo
          </button>
          <button className="example-button" onClick={() => setExample('constant', 100, 'Ah', 12, 3000, 80)}>
            Car battery (12V 100Ah)
          </button>
          <button className="example-button" onClick={() => setExample('constant', 10000, 'mAh', 5, 1000, 80)}>
            Power bank → phone
          </button>
        </div>
      </div>
    </div>
  );
};

export default BatteryLifeCalculator;
