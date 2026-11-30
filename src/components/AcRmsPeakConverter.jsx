import { useEffect, useState } from 'react';
import './EducationCalculator.css';

const WAVEFORMS = {
  sine: {
    label: 'Sine',
    // ratios relative to Vpeak
    rms: 1 / Math.SQRT2,
    avg: 2 / Math.PI, // absolute-value average
  },
  square: {
    label: 'Square',
    rms: 1,
    avg: 1,
  },
  triangle: {
    label: 'Triangle',
    rms: 1 / Math.sqrt(3),
    avg: 0.5,
  },
  sawtooth: {
    label: 'Sawtooth',
    rms: 1 / Math.sqrt(3),
    avg: 0.5,
  },
};

const AcRmsPeakConverter = () => {
  const [waveform, setWaveform] = useState('sine');
  const [activeField, setActiveField] = useState('rms');
  const [rms, setRms] = useState('230');
  const [peak, setPeak] = useState('');
  const [pp, setPp] = useState('');
  const [avg, setAvg] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const wf = WAVEFORMS[waveform];
    let vPeak = NaN;
    const parse = (v) => {
      const n = parseFloat(v);
      return isNaN(n) ? NaN : n;
    };

    if (activeField === 'rms') {
      const v = parse(rms);
      if (!isNaN(v)) vPeak = v / wf.rms;
    } else if (activeField === 'peak') {
      vPeak = parse(peak);
    } else if (activeField === 'pp') {
      const v = parse(pp);
      if (!isNaN(v)) vPeak = v / 2;
    } else if (activeField === 'avg') {
      const v = parse(avg);
      if (!isNaN(v)) vPeak = v / wf.avg;
    }

    if (isNaN(vPeak)) {
      setResult(null);
      return;
    }

    const vRms = vPeak * wf.rms;
    const vPp = vPeak * 2;
    const vAvg = vPeak * wf.avg;

    setResult({ vPeak, vRms, vPp, vAvg });

    if (activeField !== 'rms') setRms(vRms.toFixed(4));
    if (activeField !== 'peak') setPeak(vPeak.toFixed(4));
    if (activeField !== 'pp') setPp(vPp.toFixed(4));
    if (activeField !== 'avg') setAvg(vAvg.toFixed(4));
  }, [waveform, activeField, rms, peak, pp, avg]);

  const setExample = (wf, field, val) => {
    setWaveform(wf);
    setActiveField(field);
    if (field === 'rms') setRms(String(val));
    if (field === 'peak') setPeak(String(val));
    if (field === 'pp') setPp(String(val));
    if (field === 'avg') setAvg(String(val));
  };

  const renderWaveformSvg = () => {
    const w = 280;
    const h = 120;
    const cx = w / 2;
    const cy = h / 2;
    const amp = 40;
    let path = '';
    if (waveform === 'sine') {
      for (let x = 0; x <= w; x++) {
        const y = cy - amp * Math.sin((x / w) * 4 * Math.PI);
        path += (x === 0 ? 'M' : 'L') + x + ',' + y.toFixed(1) + ' ';
      }
    } else if (waveform === 'square') {
      const period = w / 2;
      for (let x = 0; x <= w; x++) {
        const phase = (x % period) / period;
        const y = cy - (phase < 0.5 ? amp : -amp);
        path += (x === 0 ? 'M' : 'L') + x + ',' + y.toFixed(1) + ' ';
      }
    } else if (waveform === 'triangle') {
      const period = w / 2;
      for (let x = 0; x <= w; x++) {
        const phase = (x % period) / period; // 0..1
        let v;
        if (phase < 0.25) v = phase * 4;
        else if (phase < 0.75) v = 2 - phase * 4;
        else v = phase * 4 - 4;
        const y = cy - amp * v;
        path += (x === 0 ? 'M' : 'L') + x + ',' + y.toFixed(1) + ' ';
      }
    } else if (waveform === 'sawtooth') {
      const period = w / 2;
      for (let x = 0; x <= w; x++) {
        const phase = (x % period) / period;
        const v = phase * 2 - 1;
        const y = cy - amp * v;
        path += (x === 0 ? 'M' : 'L') + x + ',' + y.toFixed(1) + ' ';
      }
    }
    return (
      <svg viewBox={`0 0 ${w} ${h}`} width="100%" style={{ maxWidth: w }}>
        <line x1="0" y1={cy} x2={w} y2={cy} stroke="#9ca3af" strokeDasharray="3 3" />
        <line x1={cx} y1="0" x2={cx} y2={h} stroke="#9ca3af" strokeDasharray="3 3" />
        <path d={path} fill="none" stroke="#3b82f6" strokeWidth="2" />
      </svg>
    );
  };

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>AC RMS / Peak Converter</h2>
        <p className="calculator-description">
          Convert between RMS, Peak, Peak-to-Peak and Average values for common AC waveforms
        </p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Waveform</label>
            <select
              className="calculator-input"
              value={waveform}
              onChange={(e) => setWaveform(e.target.value)}
            >
              {Object.entries(WAVEFORMS).map(([k, v]) => (
                <option key={k} value={k}>{v.label}</option>
              ))}
            </select>
          </div>

          <div className="input-group">
            <label className="input-label">RMS Voltage (Vrms)</label>
            <div className="input-wrapper">
              <input
                className="calculator-input"
                type="number"
                value={rms}
                onFocus={() => setActiveField('rms')}
                onChange={(e) => { setActiveField('rms'); setRms(e.target.value); }}
                step="0.1"
              />
              <span className="input-suffix">V</span>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Peak Voltage (Vpeak)</label>
            <div className="input-wrapper">
              <input
                className="calculator-input"
                type="number"
                value={peak}
                onFocus={() => setActiveField('peak')}
                onChange={(e) => { setActiveField('peak'); setPeak(e.target.value); }}
                step="0.1"
              />
              <span className="input-suffix">V</span>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Peak-to-Peak (Vpp)</label>
            <div className="input-wrapper">
              <input
                className="calculator-input"
                type="number"
                value={pp}
                onFocus={() => setActiveField('pp')}
                onChange={(e) => { setActiveField('pp'); setPp(e.target.value); }}
                step="0.1"
              />
              <span className="input-suffix">V</span>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Average Voltage (Vavg, |abs|)</label>
            <div className="input-wrapper">
              <input
                className="calculator-input"
                type="number"
                value={avg}
                onFocus={() => setActiveField('avg')}
                onChange={(e) => { setActiveField('avg'); setAvg(e.target.value); }}
                step="0.1"
              />
              <span className="input-suffix">V</span>
            </div>
          </div>
        </div>

        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Peak Voltage</div>
              <div className="result-value primary-value">{result.vPeak.toFixed(4)} V</div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
              <div className="result-card">
                <div className="result-label">RMS</div>
                <div className="result-value">{result.vRms.toFixed(4)} V</div>
              </div>
              <div className="result-card">
                <div className="result-label">Peak</div>
                <div className="result-value">{result.vPeak.toFixed(4)} V</div>
              </div>
              <div className="result-card">
                <div className="result-label">Peak-to-Peak</div>
                <div className="result-value">{result.vPp.toFixed(4)} V</div>
              </div>
              <div className="result-card">
                <div className="result-label">Average</div>
                <div className="result-value">{result.vAvg.toFixed(4)} V</div>
              </div>
            </div>

            <div className="result-card" style={{ marginTop: 12 }}>
              <div className="result-label" style={{ marginBottom: 8 }}>{WAVEFORMS[waveform].label} Waveform</div>
              {renderWaveformSvg()}
            </div>
          </div>
        )}
      </div>

      <div className="quick-examples">
        <p className="examples-title">Examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={() => setExample('sine', 'rms', 230)}>
            230V mains (RMS)
          </button>
          <button className="example-button" onClick={() => setExample('sine', 'rms', 120)}>
            120V US mains
          </button>
          <button className="example-button" onClick={() => setExample('sine', 'peak', 12)}>
            12V peak sine
          </button>
          <button className="example-button" onClick={() => setExample('sine', 'pp', 5)}>
            5V pp scope reading
          </button>
          <button className="example-button" onClick={() => setExample('square', 'peak', 3.3)}>
            3.3V square wave
          </button>
          <button className="example-button" onClick={() => setExample('triangle', 'peak', 10)}>
            10V triangle
          </button>
        </div>
      </div>
    </div>
  );
};

export default AcRmsPeakConverter;
