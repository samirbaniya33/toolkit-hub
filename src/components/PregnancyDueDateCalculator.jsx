import { useEffect, useState } from 'react';
import './PregnancyDueDateCalculator.css';

const PregnancyDueDateCalculator = () => {
  const [lastPeriod, setLastPeriod] = useState('');
  const [cycleLength, setCycleLength] = useState('28');
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!lastPeriod) {
      setResult(null);
      return;
    }
    const cycle = parseFloat(cycleLength);
    if (isNaN(cycle) || cycle <= 0) {
      setResult(null);
      return;
    }
    const start = new Date(lastPeriod);
    if (isNaN(start.getTime())) {
      setResult(null);
      return;
    }
    const baseDays = 280 + (cycle - 28);
    const dueDate = new Date(start);
    dueDate.setDate(dueDate.getDate() + baseDays);

    setResult({ dueDate });
  }, [lastPeriod, cycleLength]);

  const formatDate = (date) => date.toLocaleDateString('en-IN');

  return (
    <div className="pregnancy-calculator">
      <div className="calculator-header">
        <h2>Pregnancy Due Date Calculator</h2>
        <p className="calculator-description">
          Estimate due date based on last period start date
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
        </div>

        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Estimated Due Date</div>
              <div className="result-value primary-value">
                {formatDate(result.dueDate)}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PregnancyDueDateCalculator;
