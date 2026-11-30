import { useEffect, useMemo, useState } from 'react';
import './SWPCalculator.css';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const SWPCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [initialCorpus, setInitialCorpus] = useState(formatIndianNumberInput('1000000'));
  const [monthlyWithdrawal, setMonthlyWithdrawal] = useState(formatIndianNumberInput('15000'));
  const [annualReturn, setAnnualReturn] = useState('8');
  const [annualInflation, setAnnualInflation] = useState('6');
  const [useInflation, setUseInflation] = useState(true);
  const [durationYears, setDurationYears] = useState('20');
  const [result, setResult] = useState(null);

  const months = useMemo(() => {
    const yrs = parseFormattedNumber(durationYears);
    if (isNaN(yrs) || yrs <= 0) return 0;
    return Math.round(yrs * 12);
  }, [durationYears]);

  useEffect(() => {
    const corpus = parseFormattedNumber(initialCorpus);
    const withdrawal = parseFormattedNumber(monthlyWithdrawal);
    const ret = parseFormattedNumber(annualReturn);
    const infl = parseFormattedNumber(annualInflation);

    if ([corpus, withdrawal, ret].some((v) => isNaN(v)) || corpus <= 0 || withdrawal < 0 || months <= 0) {
      setResult(null);
      return;
    }

    const monthlyRate = ret / 100 / 12;
    const inflationRate = useInflation && !isNaN(infl) ? infl / 100 / 12 : 0;

    let balance = corpus;
    let currentWithdrawal = withdrawal;
    let totalWithdrawn = 0;
    let depletedMonth = null;
    const schedule = [];

    for (let m = 1; m <= months; m += 1) {
      balance *= 1 + monthlyRate;
      balance -= currentWithdrawal;
      totalWithdrawn += currentWithdrawal;
      if (balance <= 0 && depletedMonth === null) {
        depletedMonth = m;
      }
      if (m % 12 === 0 || m === months || (depletedMonth && m === depletedMonth)) {
        schedule.push({
          year: Math.ceil(m / 12),
          balance: Math.max(0, balance),
          withdrawal: currentWithdrawal
        });
      }
      currentWithdrawal *= 1 + inflationRate;
    }

    setResult({
      endingBalance: Math.max(0, balance),
      totalWithdrawn,
      depletedMonth,
      schedule
    });
  }, [initialCorpus, monthlyWithdrawal, annualReturn, annualInflation, useInflation, months]);

  const formatCurrency = (amount) => {
    return fmtCurrency(amount, { maximumFractionDigits: 0 });
  };

  return (
    <div className="swp-calculator">
      <div className="calculator-header">
        <h2>Systematic Withdrawal Plan (SWP) Calculator</h2>
        <p className="calculator-description">
          Estimate how long a corpus can sustain monthly withdrawals
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Initial Corpus</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={initialCorpus}
                onChange={(e) => setInitialCorpus(formatIndianNumberInput(e.target.value))}
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Monthly Withdrawal</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={monthlyWithdrawal}
                onChange={(e) => setMonthlyWithdrawal(formatIndianNumberInput(e.target.value))}
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Expected Annual Return</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={annualReturn}
                onChange={(e) => setAnnualReturn(formatIndianNumberInput(e.target.value))}
                className="calculator-input"
                min="0"
                step="0.1"
              />
              <span className="input-suffix">%</span>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Annual Inflation</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={annualInflation}
                onChange={(e) => setAnnualInflation(formatIndianNumberInput(e.target.value))}
                className="calculator-input"
                min="0"
                step="0.1"
              />
              <span className="input-suffix">%</span>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Inflation-adjusted Withdrawals</label>
            <div className="toggle-row">
              <label className="toggle-pill">
                <input
                  type="checkbox"
                  checked={useInflation}
                  onChange={(e) => setUseInflation(e.target.checked)}
                />
                <span>Increase withdrawals with inflation</span>
              </label>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Duration to Simulate</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={durationYears}
                onChange={(e) => setDurationYears(formatIndianNumberInput(e.target.value))}
                className="calculator-input"
                min="0"
              />
              <span className="input-suffix">Years</span>
            </div>
          </div>
        </div>

        {result && (
          <div className="calculator-results">
            <div className="results-top-grid">
              <div className="result-card primary swp-hero-card">
                <div className="result-label">Ending Balance</div>
                <div className="result-value primary-value">
                  {formatCurrency(result.endingBalance)}
                </div>
              </div>
              <div className="result-grid compact-stats-grid">
                <div className="result-card">
                  <div className="result-label">Total Withdrawn</div>
                  <div className="result-value">{formatCurrency(result.totalWithdrawn)}</div>
                </div>
                <div className="result-card">
                  <div className="result-label">Depletion (Month)</div>
                  <div className="result-value">
                    {result.depletedMonth ? `Month ${result.depletedMonth}` : 'Not depleted'}
                  </div>
                </div>
                <div className="result-card">
                  <div className="result-label">Simulation Period</div>
                  <div className="result-value">{months} Months</div>
                </div>
              </div>
            </div>

            <div className="swp-schedule">
              <div className="schedule-title">Yearly Snapshot</div>
              <div className="schedule-grid">
                {result.schedule.map((row) => (
                  <div key={row.year} className="schedule-card">
                    <div className="schedule-year">Year {row.year}</div>
                    <div className="schedule-balance">{formatCurrency(row.balance)}</div>
                    <div className="schedule-withdrawal">
                      Withdrawal: {formatCurrency(row.withdrawal)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SWPCalculator;
