import { useEffect, useMemo, useState } from 'react';
import './XIRRCalculator.css';
import { formatIndianCurrency, formatIndianNumber, formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';

const XIRRCalculator = () => {
  const [cashflows, setCashflows] = useState([
    { date: '', amount: '' },
    { date: '', amount: '' }
  ]);
  const [result, setResult] = useState(null);

  const parsedFlows = useMemo(() => {
    return cashflows
      .map((cf) => ({
        date: cf.date ? new Date(cf.date) : null,
        amount: parseFormattedNumber(cf.amount)
      }))
      .filter((cf) => cf.date && !isNaN(cf.amount));
  }, [cashflows]);

  useEffect(() => {
    if (parsedFlows.length < 2) {
      setResult(null);
      return;
    }
    const hasPositive = parsedFlows.some((cf) => cf.amount > 0);
    const hasNegative = parsedFlows.some((cf) => cf.amount < 0);
    if (!hasPositive || !hasNegative) {
      setResult({ error: 'Add at least one positive and one negative cash flow.' });
      return;
    }

    const xirr = calculateXIRR(parsedFlows);
    if (!isFinite(xirr)) {
      setResult({ error: 'Unable to compute XIRR for these cash flows.' });
      return;
    }

    const invested = parsedFlows
      .filter((cf) => cf.amount < 0)
      .reduce((sum, cf) => sum + Math.abs(cf.amount), 0);
    const returned = parsedFlows
      .filter((cf) => cf.amount > 0)
      .reduce((sum, cf) => sum + cf.amount, 0);

    setResult({
      xirr,
      invested,
      returned
    });
  }, [parsedFlows]);

  const calculateXIRR = (flows) => {
    const sorted = [...flows].sort((a, b) => a.date - b.date);
    const start = sorted[0].date;
    const daysBetween = (d) => (d - start) / (1000 * 60 * 60 * 24);

    const xnpv = (rate) =>
      sorted.reduce((sum, cf) => {
        const days = daysBetween(cf.date);
        return sum + cf.amount / Math.pow(1 + rate, days / 365);
      }, 0);

    const dxnpv = (rate) =>
      sorted.reduce((sum, cf) => {
        const days = daysBetween(cf.date);
        const exponent = days / 365;
        return sum - (exponent * cf.amount) / Math.pow(1 + rate, exponent + 1);
      }, 0);

    const guesses = [0.1, 0.2, 0.05, 0.3, 0.5, -0.1];

    for (let g = 0; g < guesses.length; g += 1) {
      let rate = guesses[g];
      for (let i = 0; i < 50; i += 1) {
        const f = xnpv(rate);
        const df = dxnpv(rate);
        if (!isFinite(f) || !isFinite(df) || Math.abs(df) < 1e-10) break;
        const next = rate - f / df;
        if (Math.abs(next - rate) < 1e-7) return next;
        rate = next;
      }
    }
    return NaN;
  };

  const updateFlow = (index, key, value) => {
    setCashflows((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [key]: value };
      return next;
    });
  };

  const addFlow = () => {
    setCashflows((prev) => [...prev, { date: '', amount: '' }]);
  };

  const removeFlow = (index) => {
    setCashflows((prev) => prev.filter((_, idx) => idx !== index));
  };

  return (
    <div className="xirr-calculator">
      <div className="calculator-header">
        <h2>Extended IRR (XIRR) Calculator</h2>
        <p className="calculator-description">
          Calculate IRR for irregular cash flows using exact dates
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="xirr-table">
            <div className="xirr-row xirr-header">
              <div>Date</div>
              <div>Cash Flow (₹)</div>
              <div></div>
            </div>
            {cashflows.map((cf, idx) => (
              <div key={idx} className="xirr-row">
                <input
                  type="date"
                  value={cf.date}
                  onChange={(e) => updateFlow(idx, 'date', e.target.value)}
                />
                <input
                  type="text"
                  value={cf.amount}
                  onChange={(e) => updateFlow(idx, 'amount', formatIndianNumberInput(e.target.value))}
                  onBlur={(e) => {
                    const numericValue = parseFormattedNumber(e.target.value);
                    updateFlow(idx, 'amount', Number.isFinite(numericValue) ? formatIndianNumber(numericValue) : '');
                  }}
                  placeholder={idx === 0 ? '-100000' : '25000'}
                  inputMode="numeric"
                />
                <button
                  type="button"
                  className="remove-flow"
                  onClick={() => removeFlow(idx)}
                  disabled={cashflows.length <= 2}
                >
                  Remove
                </button>
              </div>
            ))}
            <button type="button" className="add-flow" onClick={addFlow}>
              + Add Cash Flow
            </button>
          </div>
        </div>

        {result && (
          <div className="calculator-results">
            {result.error ? (
              <div className="xirr-error">{result.error}</div>
            ) : (
              <div className="results-top-grid">
                <div className="result-card primary xirr-hero-card">
                  <div className="result-label">XIRR</div>
                  <div className="result-value primary-value">
                    {(result.xirr * 100).toFixed(2)}%
                  </div>
                </div>
                <div className="result-grid compact-stats-grid">
                  <div className="result-card">
                    <div className="result-label">Total Invested</div>
                    <div className="result-value">{formatIndianCurrency(result.invested)}</div>
                  </div>
                  <div className="result-card">
                    <div className="result-label">Total Returned</div>
                    <div className="result-value">{formatIndianCurrency(result.returned)}</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default XIRRCalculator;
