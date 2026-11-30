import { useEffect, useState } from 'react';
import './OvulationCalculator.css';

const OvulationCalculator = () => {
  const [lastPeriod, setLastPeriod] = useState('');
  const [cycleLength, setCycleLength] = useState('28');
  const [lutealPhase, setLutealPhase] = useState('14');
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!lastPeriod) {
      setResult(null);
      return;
    }
    const cycle = parseFloat(cycleLength);
    const luteal = parseFloat(lutealPhase);
    if (isNaN(cycle) || isNaN(luteal) || cycle <= 0 || luteal <= 0) {
      setResult(null);
      return;
    }
    const start = new Date(lastPeriod);
    if (isNaN(start.getTime())) {
      setResult(null);
      return;
    }
    const ovulation = new Date(start);
    ovulation.setDate(ovulation.getDate() + (cycle - luteal));
    const fertileStart = new Date(ovulation);
    fertileStart.setDate(fertileStart.getDate() - 5);
    const fertileEnd = new Date(ovulation);
    fertileEnd.setDate(fertileEnd.getDate() + 1);
    const nextPeriod = new Date(start);
    nextPeriod.setDate(nextPeriod.getDate() + cycle);

    setResult({ ovulation, fertileStart, fertileEnd, nextPeriod });
  }, [lastPeriod, cycleLength, lutealPhase]);

  const formatDate = (date) => date.toLocaleDateString('en-IN');

  return (
    <div className="ovulation-calculator">
      <div className="calculator-header">
        <h2>Ovulation / Fertility Calculator</h2>
        <p className="calculator-description">
          Estimate ovulation date and fertile window
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Last Period Start Date</label>
            <div className="input-wrapper">
              <input
                type="date"
                value={lastPeriod}
                onChange={(e) => setLastPeriod(e.target.value)}
                className="calculator-input"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Cycle Length</label>
            <div className="input-wrapper">
              <input
                type="number"
                value={cycleLength}
                onChange={(e) => setCycleLength(e.target.value)}
                className="calculator-input"
                min="0"
              />
              <span className="input-suffix">Days</span>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Luteal Phase Length</label>
            <div className="input-wrapper">
              <input
                type="number"
                value={lutealPhase}
                onChange={(e) => setLutealPhase(e.target.value)}
                className="calculator-input"
                min="0"
              />
              <span className="input-suffix">Days</span>
            </div>
          </div>
        </div>

        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Estimated Ovulation</div>
              <div className="result-value primary-value">
                {formatDate(result.ovulation)}
              </div>
            </div>
            <div className="result-grid">
              <div className="result-card">
                <div className="result-label">Fertile Window</div>
                <div className="result-value">
                  {formatDate(result.fertileStart)} - {formatDate(result.fertileEnd)}
                </div>
              </div>
              <div className="result-card">
                <div className="result-label">Next Period</div>
                <div className="result-value">{formatDate(result.nextPeriod)}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default OvulationCalculator;
