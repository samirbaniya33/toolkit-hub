import { useEffect, useMemo, useState } from 'react';
import './EducationCalculator.css';

// AWG data: diameter (mm), diameter (in), area (mm²), area (cmil),
// ampacity chassis (A), ampacity power transmission (A), resistance (Ω/km)
// Values taken from standard AWG reference tables.
const AWG_TABLE = [
  { awg: '0000', dMm: 11.684, dIn: 0.46, areaMm2: 107.2193, cmil: 211600, chassis: 380, power: 302, ohmKm: 0.1608 },
  { awg: '000', dMm: 10.404, dIn: 0.4096, areaMm2: 85.0288, cmil: 167800, chassis: 328, power: 239, ohmKm: 0.2028 },
  { awg: '00', dMm: 9.2658, dIn: 0.3648, areaMm2: 67.4309, cmil: 133100, chassis: 283, power: 190, ohmKm: 0.2557 },
  { awg: '0', dMm: 8.2515, dIn: 0.3249, areaMm2: 53.4751, cmil: 105600, chassis: 245, power: 150, ohmKm: 0.3224 },
  { awg: '1', dMm: 7.3481, dIn: 0.2893, areaMm2: 42.4077, cmil: 83690, chassis: 211, power: 119, ohmKm: 0.4066 },
  { awg: '2', dMm: 6.5437, dIn: 0.2576, areaMm2: 33.6308, cmil: 66370, chassis: 181, power: 94, ohmKm: 0.5127 },
  { awg: '3', dMm: 5.8273, dIn: 0.2294, areaMm2: 26.6705, cmil: 52640, chassis: 158, power: 75, ohmKm: 0.6465 },
  { awg: '4', dMm: 5.1894, dIn: 0.2043, areaMm2: 21.1506, cmil: 41740, chassis: 135, power: 60, ohmKm: 0.8152 },
  { awg: '5', dMm: 4.6213, dIn: 0.1819, areaMm2: 16.7732, cmil: 33100, chassis: 118, power: 47, ohmKm: 1.028 },
  { awg: '6', dMm: 4.1154, dIn: 0.162, areaMm2: 13.3018, cmil: 26250, chassis: 101, power: 37, ohmKm: 1.296 },
  { awg: '7', dMm: 3.6649, dIn: 0.1443, areaMm2: 10.5488, cmil: 20820, chassis: 89, power: 30, ohmKm: 1.634 },
  { awg: '8', dMm: 3.2636, dIn: 0.1285, areaMm2: 8.3656, cmil: 16510, chassis: 73, power: 24, ohmKm: 2.061 },
  { awg: '9', dMm: 2.9064, dIn: 0.1144, areaMm2: 6.6342, cmil: 13090, chassis: 64, power: 19, ohmKm: 2.599 },
  { awg: '10', dMm: 2.5882, dIn: 0.1019, areaMm2: 5.2612, cmil: 10380, chassis: 55, power: 15, ohmKm: 3.277 },
  { awg: '11', dMm: 2.3048, dIn: 0.0907, areaMm2: 4.1723, cmil: 8230, chassis: 47, power: 12, ohmKm: 4.132 },
  { awg: '12', dMm: 2.0525, dIn: 0.0808, areaMm2: 3.3088, cmil: 6530, chassis: 41, power: 9.3, ohmKm: 5.211 },
  { awg: '13', dMm: 1.8278, dIn: 0.072, areaMm2: 2.6241, cmil: 5180, chassis: 35, power: 7.4, ohmKm: 6.571 },
  { awg: '14', dMm: 1.6277, dIn: 0.0641, areaMm2: 2.0809, cmil: 4110, chassis: 32, power: 5.9, ohmKm: 8.286 },
  { awg: '15', dMm: 1.4495, dIn: 0.0571, areaMm2: 1.6502, cmil: 3260, chassis: 28, power: 4.7, ohmKm: 10.45 },
  { awg: '16', dMm: 1.2908, dIn: 0.0508, areaMm2: 1.3087, cmil: 2580, chassis: 22, power: 3.7, ohmKm: 13.17 },
  { awg: '17', dMm: 1.1495, dIn: 0.0453, areaMm2: 1.0378, cmil: 2050, chassis: 19, power: 2.9, ohmKm: 16.61 },
  { awg: '18', dMm: 1.024, dIn: 0.0403, areaMm2: 0.8230, cmil: 1620, chassis: 16, power: 2.3, ohmKm: 20.95 },
  { awg: '19', dMm: 0.9116, dIn: 0.0359, areaMm2: 0.6527, cmil: 1290, chassis: 14, power: 1.8, ohmKm: 26.42 },
  { awg: '20', dMm: 0.8118, dIn: 0.032, areaMm2: 0.5176, cmil: 1020, chassis: 11, power: 1.5, ohmKm: 33.31 },
  { awg: '21', dMm: 0.723, dIn: 0.0285, areaMm2: 0.4105, cmil: 810, chassis: 9, power: 1.2, ohmKm: 42.00 },
  { awg: '22', dMm: 0.6438, dIn: 0.0253, areaMm2: 0.3255, cmil: 642, chassis: 7, power: 0.92, ohmKm: 52.96 },
  { awg: '23', dMm: 0.5733, dIn: 0.0226, areaMm2: 0.2582, cmil: 509, chassis: 4.7, power: 0.729, ohmKm: 66.79 },
  { awg: '24', dMm: 0.5106, dIn: 0.0201, areaMm2: 0.2047, cmil: 404, chassis: 3.5, power: 0.577, ohmKm: 84.22 },
  { awg: '25', dMm: 0.4547, dIn: 0.0179, areaMm2: 0.1624, cmil: 320, chassis: 2.7, power: 0.457, ohmKm: 106.2 },
  { awg: '26', dMm: 0.4049, dIn: 0.0159, areaMm2: 0.1288, cmil: 254, chassis: 2.2, power: 0.361, ohmKm: 133.9 },
  { awg: '27', dMm: 0.3606, dIn: 0.0142, areaMm2: 0.1021, cmil: 202, chassis: 1.7, power: 0.288, ohmKm: 168.9 },
  { awg: '28', dMm: 0.3211, dIn: 0.0126, areaMm2: 0.0810, cmil: 160, chassis: 1.4, power: 0.226, ohmKm: 212.9 },
  { awg: '29', dMm: 0.2859, dIn: 0.0113, areaMm2: 0.0642, cmil: 127, chassis: 1.2, power: 0.182, ohmKm: 268.5 },
  { awg: '30', dMm: 0.2546, dIn: 0.01, areaMm2: 0.0509, cmil: 100.5, chassis: 0.86, power: 0.142, ohmKm: 338.6 },
  { awg: '31', dMm: 0.2268, dIn: 0.00893, areaMm2: 0.0404, cmil: 79.7, chassis: 0.7, power: 0.113, ohmKm: 426.9 },
  { awg: '32', dMm: 0.2019, dIn: 0.00795, areaMm2: 0.032, cmil: 63.21, chassis: 0.53, power: 0.091, ohmKm: 538.3 },
  { awg: '33', dMm: 0.1798, dIn: 0.00708, areaMm2: 0.0254, cmil: 50.13, chassis: 0.43, power: 0.072, ohmKm: 678.8 },
  { awg: '34', dMm: 0.1601, dIn: 0.0063, areaMm2: 0.0201, cmil: 39.75, chassis: 0.33, power: 0.056, ohmKm: 856.0 },
  { awg: '35', dMm: 0.1426, dIn: 0.00561, areaMm2: 0.016, cmil: 31.52, chassis: 0.27, power: 0.044, ohmKm: 1079 },
  { awg: '36', dMm: 0.127, dIn: 0.005, areaMm2: 0.0127, cmil: 25.0, chassis: 0.21, power: 0.035, ohmKm: 1361 },
  { awg: '37', dMm: 0.1131, dIn: 0.00445, areaMm2: 0.01, cmil: 19.83, chassis: 0.17, power: 0.0289, ohmKm: 1716 },
  { awg: '38', dMm: 0.1007, dIn: 0.00397, areaMm2: 0.00797, cmil: 15.72, chassis: 0.13, power: 0.0228, ohmKm: 2164 },
  { awg: '39', dMm: 0.0897, dIn: 0.00353, areaMm2: 0.00632, cmil: 12.47, chassis: 0.11, power: 0.0175, ohmKm: 2729 },
  { awg: '40', dMm: 0.0799, dIn: 0.00314, areaMm2: 0.00501, cmil: 9.89, chassis: 0.09, power: 0.0137, ohmKm: 3441 },
];

const WireGaugeCalculator = () => {
  const [mode, setMode] = useState('lookup'); // lookup | byCurrent | voltageDrop
  const [awg, setAwg] = useState('12');
  const [currentNeeded, setCurrentNeeded] = useState('10');
  const [useChassis, setUseChassis] = useState(true);
  const [vdAwg, setVdAwg] = useState('12');
  const [vdLength, setVdLength] = useState('50'); // meters
  const [vdCurrent, setVdCurrent] = useState('10');

  const lookup = useMemo(() => AWG_TABLE.find((r) => r.awg === awg), [awg]);

  const recommended = useMemo(() => {
    const I = parseFloat(currentNeeded);
    if (isNaN(I) || I <= 0) return null;
    // Find smallest AWG number (largest wire) that handles I
    const sorted = [...AWG_TABLE];
    for (let i = sorted.length - 1; i >= 0; i--) {
      const cap = useChassis ? sorted[i].chassis : sorted[i].power;
      if (cap >= I) return sorted[i];
    }
    return null;
  }, [currentNeeded, useChassis]);

  const voltageDrop = useMemo(() => {
    const entry = AWG_TABLE.find((r) => r.awg === vdAwg);
    const L = parseFloat(vdLength);
    const I = parseFloat(vdCurrent);
    if (!entry || isNaN(L) || isNaN(I) || L < 0 || I < 0) return null;
    // Round trip length for voltage drop (both conductors)
    const resistancePerMeter = entry.ohmKm / 1000;
    const totalResistance = resistancePerMeter * L * 2;
    const drop = I * totalResistance;
    return { resistance: totalResistance, drop, entry };
  }, [vdAwg, vdLength, vdCurrent]);

  useEffect(() => {}, []);

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Wire Gauge (AWG) Calculator</h2>
        <p className="calculator-description">
          Look up AWG properties, find minimum gauge for a current, or compute voltage drop
        </p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="mode-toggle" style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
            <button
              className="example-button"
              onClick={() => setMode('lookup')}
              style={mode === 'lookup' ? { background: '#3b82f6', color: '#fff' } : {}}
            >
              AWG Lookup
            </button>
            <button
              className="example-button"
              onClick={() => setMode('byCurrent')}
              style={mode === 'byCurrent' ? { background: '#3b82f6', color: '#fff' } : {}}
            >
              Find AWG by Current
            </button>
            <button
              className="example-button"
              onClick={() => setMode('voltageDrop')}
              style={mode === 'voltageDrop' ? { background: '#3b82f6', color: '#fff' } : {}}
            >
              Voltage Drop
            </button>
          </div>

          {mode === 'lookup' && (
            <div className="input-group">
              <label className="input-label">Select AWG</label>
              <div className="input-wrapper">
                <select
                  className="calculator-input"
                  value={awg}
                  onChange={(e) => setAwg(e.target.value)}
                >
                  {AWG_TABLE.map((r) => (
                    <option key={r.awg} value={r.awg}>
                      AWG {r.awg}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {mode === 'byCurrent' && (
            <>
              <div className="input-group">
                <label className="input-label">Required Current</label>
                <div className="input-wrapper">
                  <input
                    className="calculator-input"
                    type="number"
                    value={currentNeeded}
                    onChange={(e) => setCurrentNeeded(e.target.value)}
                  />
                  <span className="input-suffix">A</span>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Application Type</label>
                <div className="input-wrapper">
                  <select
                    className="calculator-input"
                    value={useChassis ? 'chassis' : 'power'}
                    onChange={(e) => setUseChassis(e.target.value === 'chassis')}
                  >
                    <option value="chassis">Chassis wiring (short runs)</option>
                    <option value="power">Power transmission (long runs)</option>
                  </select>
                </div>
              </div>
            </>
          )}

          {mode === 'voltageDrop' && (
            <>
              <div className="input-group">
                <label className="input-label">Wire AWG</label>
                <div className="input-wrapper">
                  <select
                    className="calculator-input"
                    value={vdAwg}
                    onChange={(e) => setVdAwg(e.target.value)}
                  >
                    {AWG_TABLE.map((r) => (
                      <option key={r.awg} value={r.awg}>
                        AWG {r.awg}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">One-way Length</label>
                <div className="input-wrapper">
                  <input
                    className="calculator-input"
                    type="number"
                    value={vdLength}
                    onChange={(e) => setVdLength(e.target.value)}
                  />
                  <span className="input-suffix">m</span>
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Current</label>
                <div className="input-wrapper">
                  <input
                    className="calculator-input"
                    type="number"
                    value={vdCurrent}
                    onChange={(e) => setVdCurrent(e.target.value)}
                  />
                  <span className="input-suffix">A</span>
                </div>
              </div>
            </>
          )}
        </div>

        {mode === 'lookup' && lookup && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">AWG {lookup.awg}</div>
              <div className="result-value primary-value">
                {lookup.dMm.toFixed(3)} mm ({lookup.dIn.toFixed(4)} in)
              </div>
            </div>
            <div className="edu-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
              <div className="result-card">
                <div className="result-label">Cross-section</div>
                <div className="result-value">{lookup.areaMm2.toFixed(4)} mm²</div>
              </div>
              <div className="result-card">
                <div className="result-label">Circular Mils</div>
                <div className="result-value">{lookup.cmil.toLocaleString()} cmil</div>
              </div>
              <div className="result-card">
                <div className="result-label">Chassis Ampacity</div>
                <div className="result-value">{lookup.chassis} A</div>
              </div>
              <div className="result-card">
                <div className="result-label">Power Transmission</div>
                <div className="result-value">{lookup.power} A</div>
              </div>
              <div className="result-card">
                <div className="result-label">Resistance</div>
                <div className="result-value">{lookup.ohmKm.toFixed(4)} Ω/km</div>
              </div>
              <div className="result-card">
                <div className="result-label">Resistance (per 1000ft)</div>
                <div className="result-value">{(lookup.ohmKm * 0.3048).toFixed(4)} Ω</div>
              </div>
            </div>
          </div>
        )}

        {mode === 'byCurrent' && recommended && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Minimum Recommended Gauge</div>
              <div className="result-value primary-value">AWG {recommended.awg}</div>
            </div>
            <div className="edu-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
              <div className="result-card">
                <div className="result-label">Diameter</div>
                <div className="result-value">{recommended.dMm.toFixed(3)} mm</div>
              </div>
              <div className="result-card">
                <div className="result-label">Ampacity ({useChassis ? 'chassis' : 'power'})</div>
                <div className="result-value">
                  {useChassis ? recommended.chassis : recommended.power} A
                </div>
              </div>
              <div className="result-card">
                <div className="result-label">Cross-section</div>
                <div className="result-value">{recommended.areaMm2.toFixed(4)} mm²</div>
              </div>
              <div className="result-card">
                <div className="result-label">Resistance</div>
                <div className="result-value">{recommended.ohmKm.toFixed(4)} Ω/km</div>
              </div>
            </div>
          </div>
        )}

        {mode === 'voltageDrop' && voltageDrop && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Voltage Drop (round trip)</div>
              <div className="result-value primary-value">{voltageDrop.drop.toFixed(4)} V</div>
            </div>
            <div className="edu-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
              <div className="result-card">
                <div className="result-label">Total Resistance</div>
                <div className="result-value">{voltageDrop.resistance.toFixed(5)} Ω</div>
              </div>
              <div className="result-card">
                <div className="result-label">Power Lost in Wire</div>
                <div className="result-value">
                  {(voltageDrop.drop * parseFloat(vdCurrent)).toFixed(3)} W
                </div>
              </div>
              <div className="result-card">
                <div className="result-label">Wire</div>
                <div className="result-value">AWG {voltageDrop.entry.awg}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Drop per meter</div>
                <div className="result-value">
                  {(voltageDrop.drop / parseFloat(vdLength || 1)).toFixed(5)} V/m
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="result-card" style={{ marginTop: 16 }}>
          <div className="result-label" style={{ marginBottom: 8 }}>Common AWG Quick Reference</div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', fontSize: 12, borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={{ textAlign: 'left', padding: 4 }}>AWG</th>
                  <th style={{ textAlign: 'left', padding: 4 }}>Ø (mm)</th>
                  <th style={{ textAlign: 'left', padding: 4 }}>Area (mm²)</th>
                  <th style={{ textAlign: 'left', padding: 4 }}>Chassis (A)</th>
                  <th style={{ textAlign: 'left', padding: 4 }}>Power (A)</th>
                  <th style={{ textAlign: 'left', padding: 4 }}>Ω/km</th>
                </tr>
              </thead>
              <tbody>
                {['4', '6', '8', '10', '12', '14', '16', '18', '20', '22', '24'].map((a) => {
                  const r = AWG_TABLE.find((x) => x.awg === a);
                  return (
                    <tr key={a}>
                      <td style={{ padding: 4 }}>{r.awg}</td>
                      <td style={{ padding: 4 }}>{r.dMm.toFixed(2)}</td>
                      <td style={{ padding: 4 }}>{r.areaMm2.toFixed(3)}</td>
                      <td style={{ padding: 4 }}>{r.chassis}</td>
                      <td style={{ padding: 4 }}>{r.power}</td>
                      <td style={{ padding: 4 }}>{r.ohmKm.toFixed(3)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="quick-examples">
        <p className="examples-title">Examples:</p>
        <div className="examples-grid">
          <button
            className="example-button"
            onClick={() => { setMode('lookup'); setAwg('12'); }}
          >
            AWG 12 (15A circuit)
          </button>
          <button
            className="example-button"
            onClick={() => { setMode('lookup'); setAwg('14'); }}
          >
            AWG 14 (household)
          </button>
          <button
            className="example-button"
            onClick={() => { setMode('byCurrent'); setCurrentNeeded('50'); setUseChassis(false); }}
          >
            AWG for 50A (power)
          </button>
          <button
            className="example-button"
            onClick={() => { setMode('lookup'); setAwg('24'); }}
          >
            AWG 24 (signal)
          </button>
          <button
            className="example-button"
            onClick={() => { setMode('voltageDrop'); setVdAwg('10'); setVdLength('30'); setVdCurrent('20'); }}
          >
            Drop: 10AWG, 30m, 20A
          </button>
          <button
            className="example-button"
            onClick={() => { setMode('byCurrent'); setCurrentNeeded('15'); setUseChassis(true); }}
          >
            AWG for 15A (chassis)
          </button>
        </div>
      </div>
    </div>
  );
};

export default WireGaugeCalculator;
