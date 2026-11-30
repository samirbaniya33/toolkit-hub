import { useEffect, useState } from 'react';
import './MutualFundReturnCalculator.css';
import { formatIndianCurrency, formatIndianNumber, formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import BenchmarkComparisonChart from './BenchmarkComparisonChart';
import { useSettings } from '../contexts/SettingsContext';

const MutualFundReturnCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [mode, setMode] = useState('lumpsum'); // lumpsum | sip
  const [lumpsumInvestment, setLumpsumInvestment] = useState(formatIndianNumberInput('500000'));
  const [sipAmount, setSipAmount] = useState(formatIndianNumberInput('10000'));
  const [durationYears, setDurationYears] = useState('5');
  const [finalValue, setFinalValue] = useState(formatIndianNumberInput('800000'));
  const [result, setResult] = useState(null);

  useEffect(() => {
    const years = parseFormattedNumber(durationYears);
    const fv = parseFormattedNumber(finalValue);

    if (isNaN(years) || years <= 0 || isNaN(fv) || fv < 0) {
      setResult(null);
      return;
    }

    if (mode === 'lumpsum') {
      const inv = parseFormattedNumber(lumpsumInvestment);
      if (isNaN(inv) || inv <= 0) {
        setResult(null);
        return;
      }
      const cagr = Math.pow(fv / inv, 1 / years) - 1;
      const absoluteReturn = fv - inv;
      const returnPct = (absoluteReturn / inv) * 100;
      setResult({
        mode,
        invested: inv,
        cagr,
        returnPct,
        absoluteReturn
      });
    } else {
      const sip = parseFormattedNumber(sipAmount);
      if (isNaN(sip) || sip <= 0) {
        setResult(null);
        return;
      }
      const months = years * 12;
      const irrMonthly = solveIrrForSip({
        contribution: sip,
        periods: months,
        finalValue: fv
      });
      const annualIrr = Math.pow(1 + irrMonthly, 12) - 1;
      const invested = sip * months;
      const absoluteReturn = fv - invested;
      const returnPct = invested > 0 ? (absoluteReturn / invested) * 100 : 0;

      setResult({
        mode,
        invested,
        irrMonthly,
        annualIrr,
        absoluteReturn,
        returnPct
      });
    }
  }, [mode, lumpsumInvestment, sipAmount, durationYears, finalValue]);

  const solveIrrForSip = ({ contribution, periods, finalValue }) => {
    const pmt = contribution;
    const fv = finalValue;
    const futureValueAtRate = (rate) => {
      if (Math.abs(rate) < 1e-8) {
        return pmt * periods;
      }
      const growth = Math.pow(1 + rate, periods);
      const annuity = pmt * ((growth - 1) / rate);
      return annuity;
    };

    let low = -0.99;
    let high = 5;
    let mid = 0;
    let iterations = 0;
    while (iterations < 100) {
      mid = (low + high) / 2;
      const guess = futureValueAtRate(mid);
      if (Math.abs(guess - fv) < 1e-4) {
        return mid;
      }
      if (guess > fv) {
        high = mid;
      } else {
        low = mid;
      }
      iterations += 1;
    }
    return mid;
  };

  return (
    <div className="mutual-fund-calculator">
      <div className="calculator-header">
        <h2>Mutual Fund Return Calculator</h2>
        <p className="calculator-description">
          Estimate mutual fund returns for SIP or lump sum investments
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Investment Mode</label>
            <div className="input-wrapper">
              <select
                className="calculator-input"
                value={mode}
                onChange={(e) => setMode(e.target.value)}
              >
                <option value="lumpsum">Lump Sum</option>
                <option value="sip">SIP (Monthly)</option>
              </select>
            </div>
          </div>

          {mode === 'lumpsum' ? (
            <div className="input-group">
              <label className="input-label">Lump Sum Investment</label>
              <div className="input-wrapper">
                <span className="input-prefix">{currencySymbol}</span>
                <input
                  type="text"
                  value={lumpsumInvestment}
                  onChange={(e) => setLumpsumInvestment(formatIndianNumberInput(e.target.value))}
                  onBlur={(e) => {
                    const numericValue = parseFormattedNumber(e.target.value);
                    setLumpsumInvestment(Number.isFinite(numericValue) ? formatIndianNumber(numericValue) : '');
                  }}
                  className="calculator-input"
                  inputMode="numeric"
                />
              </div>
            </div>
          ) : (
            <div className="input-group">
              <label className="input-label">Monthly SIP Amount</label>
              <div className="input-wrapper">
                <span className="input-prefix">{currencySymbol}</span>
                <input
                  type="text"
                  value={sipAmount}
                  onChange={(e) => setSipAmount(formatIndianNumberInput(e.target.value))}
                  onBlur={(e) => {
                    const numericValue = parseFormattedNumber(e.target.value);
                    setSipAmount(Number.isFinite(numericValue) ? formatIndianNumber(numericValue) : '');
                  }}
                  className="calculator-input"
                  inputMode="numeric"
                />
              </div>
            </div>
          )}

          <div className="input-group">
            <label className="input-label">Duration</label>
            <div className="input-wrapper">
                <input
                type="text"
                value={durationYears}
                onChange={(e) => setDurationYears(e.target.value)}
                className="calculator-input"
                inputMode="decimal"
              />
              <span className="input-suffix">Years</span>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Final Value</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={finalValue}
                onChange={(e) => setFinalValue(formatIndianNumberInput(e.target.value))}
                onBlur={(e) => {
                  const numericValue = parseFormattedNumber(e.target.value);
                  setFinalValue(Number.isFinite(numericValue) ? formatIndianNumber(numericValue) : '');
                }}
                className="calculator-input"
                inputMode="numeric"
              />
            </div>
          </div>
        </div>

        {result && (
          <div className="calculator-results">
            <div className="results-top-grid">
              <div className="result-card primary mf-return-hero-card">
                <div className="result-label">
                  {result.mode === 'lumpsum' ? 'CAGR' : 'SIP XIRR (Approx)'}
                </div>
                <div className="result-value primary-value">
                  {((result.mode === 'lumpsum' ? result.cagr : result.annualIrr) * 100).toFixed(2)}%
                </div>
              </div>
              <div className="result-grid compact-stats-grid">
                <div className="result-card">
                  <div className="result-label">Total Invested</div>
                  <div className="result-value">{fmtCurrency(result.invested)}</div>
                </div>
                <div className="result-card">
                  <div className="result-label">Absolute Return</div>
                  <div className="result-value">{fmtCurrency(result.absoluteReturn)}</div>
                </div>
                <div className="result-card">
                  <div className="result-label">Return %</div>
                  <div className="result-value">{result.returnPct.toFixed(2)}%</div>
                </div>
                {result.mode === 'sip' && (
                  <div className="result-card">
                    <div className="result-label">IRR (Monthly)</div>
                    <div className="result-value">{(result.irrMonthly * 100).toFixed(2)}%</div>
                  </div>
                )}
              </div>
            </div>

            <BenchmarkComparisonChart
              investmentAmount={result.invested}
              finalValue={parseFormattedNumber(finalValue)}
              years={parseFormattedNumber(durationYears)}
              monthlyInvestment={result.mode === 'sip' ? parseFormattedNumber(sipAmount) : 0}
              mode={result.mode}
              label="Your Mutual Fund"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default MutualFundReturnCalculator;
