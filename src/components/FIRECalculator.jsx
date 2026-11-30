import { useEffect, useState } from 'react';
import './FIRECalculator.css';
import FinanceMiniChart from './FinanceMiniChart';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import BenchmarkComparisonChart from './BenchmarkComparisonChart';
import { useSettings } from '../contexts/SettingsContext';

const compressSeries = (data, maxPoints = 14) => {
  if (!data || data.length <= maxPoints) return data;
  const out = [];
  const step = (data.length - 1) / (maxPoints - 1);
  for (let i = 0; i < maxPoints; i += 1) {
    const index = Math.round(i * step);
    out.push(data[index]);
  }
  return out;
};

const FIRECalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [currentAge, setCurrentAge] = useState('30');
  const [currentAssets, setCurrentAssets] = useState(formatIndianNumberInput('500000'));
  const [annualExpenses, setAnnualExpenses] = useState(formatIndianNumberInput('600000'));
  const [annualSavings, setAnnualSavings] = useState(formatIndianNumberInput('300000'));
  const [realReturn, setRealReturn] = useState('4');
  const [swr, setSwr] = useState('4');
  const [useNominal, setUseNominal] = useState(false);
  const [inflationRate, setInflationRate] = useState('6');
  const [incomeGrowth, setIncomeGrowth] = useState('0');
  const [growExpenses, setGrowExpenses] = useState(true);
  const [result, setResult] = useState(null);

  useEffect(() => {
    const age = parseFormattedNumber(currentAge);
    const assets = parseFormattedNumber(currentAssets);
    const expenses = parseFormattedNumber(annualExpenses);
    const savings = parseFormattedNumber(annualSavings);
    const rr = parseFormattedNumber(realReturn);
    const safeRate = parseFormattedNumber(swr);
    const inflation = parseFormattedNumber(inflationRate);
    const incomeG = parseFormattedNumber(incomeGrowth);

    if (assets >= 0 && expenses > 0 && safeRate > 0) {
      let fireCorpus = expenses / (safeRate / 100);
      const rate = useNominal
        ? (rr - (isNaN(inflation) ? 0 : inflation)) / 100
        : rr / 100;

      let yearsToFire = null;
      if (rate > -1 && savings >= 0) {
        let years = 0;
        let corpus = assets;
        let expensesBase = expenses;
        let savingsBase = savings;
        const maxYears = 100;
        const yearlyProjection = [{ label: 'Now', value: assets }];

        while (corpus < fireCorpus && years < maxYears) {
          const growthMultiplier = 1 + (isNaN(incomeG) ? 0 : incomeG) / 100;
          corpus = corpus * (1 + rate) + savingsBase;
          savingsBase *= growthMultiplier;
          if (growExpenses && useNominal && !isNaN(inflation)) {
            expensesBase *= 1 + inflation / 100;
            fireCorpus = expensesBase / (safeRate / 100);
          }
          years += 1;
          yearlyProjection.push({
            label: `Yr ${years}`,
            value: corpus,
          });
        }

        if (corpus >= fireCorpus) {
          yearsToFire = years;
        }

        const projectionChart = compressSeries(yearlyProjection).map((point) => ({
          ...point,
          color: 'linear-gradient(180deg, #16a085 0%, #11806a 100%)',
        }));

        setResult({
          age,
          assets,
          expenses,
          savings,
          rate,
          safeRate,
          fireCorpus,
          yearsToFire,
          fireAge: yearsToFire !== null ? age + yearsToFire : null,
          usedRealRate: rate,
          expenseGrowthEnabled: growExpenses,
          projectionChart,
        });
        return;
      }
      setResult({
        age,
        assets,
        expenses,
        savings,
        rate,
        safeRate,
        fireCorpus,
        yearsToFire,
        fireAge: yearsToFire !== null ? age + yearsToFire : null,
        usedRealRate: rate,
        expenseGrowthEnabled: growExpenses,
        projectionChart: [{ label: 'Now', value: assets, color: 'linear-gradient(180deg, #16a085 0%, #11806a 100%)' }],
      });
    } else {
      setResult(null);
    }
  }, [currentAge, currentAssets, annualExpenses, annualSavings, realReturn, swr, useNominal, inflationRate, incomeGrowth, growExpenses]);

  const formatCurrency = (amount) => {
    return fmtCurrency(amount, { maximumFractionDigits: 0 });
  };

  return (
    <div className="fire-calculator">
      <div className="calculator-header">
        <h2>Financial Independence, Retire Early (FIRE) Calculator</h2>
        <p className="calculator-description">
          Estimate your FIRE corpus, years to FIRE, and target retirement age
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Current Age</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={currentAge}
                onChange={(e) => setCurrentAge(formatIndianNumberInput(e.target.value))}
                className="calculator-input"
                min="0"
              />
              <span className="input-suffix">Years</span>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Current Invested Assets</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={currentAssets}
                onChange={(e) => setCurrentAssets(formatIndianNumberInput(e.target.value))}
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Annual Expenses</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={annualExpenses}
                onChange={(e) => setAnnualExpenses(formatIndianNumberInput(e.target.value))}
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Annual Savings</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={annualSavings}
                onChange={(e) => setAnnualSavings(formatIndianNumberInput(e.target.value))}
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Expected Real Return</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={realReturn}
                onChange={(e) => setRealReturn(formatIndianNumberInput(e.target.value))}
                className="calculator-input"
                min="-5"
                step="0.1"
              />
              <span className="input-suffix">%</span>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Use Nominal Return</label>
            <div className="toggle-row">
              <label className="toggle-pill">
                <input
                  type="checkbox"
                  checked={useNominal}
                  onChange={(e) => setUseNominal(e.target.checked)}
                />
                <span>Subtract Inflation</span>
              </label>
              <span className="toggle-hint">If enabled, real return = nominal − inflation</span>
            </div>
          </div>

          {useNominal && (
            <div className="input-group">
              <label className="input-label">Inflation Rate</label>
              <div className="input-wrapper">
                <input
                  type="text"
                  value={inflationRate}
                  onChange={(e) => setInflationRate(formatIndianNumberInput(e.target.value))}
                  className="calculator-input"
                  min="-5"
                  step="0.1"
                />
                <span className="input-suffix">%</span>
              </div>
            </div>
          )}

          {useNominal && (
            <div className="input-group">
              <label className="input-label">Inflation on Expenses</label>
              <div className="toggle-row">
                <label className="toggle-pill">
                  <input
                    type="checkbox"
                    checked={growExpenses}
                    onChange={(e) => setGrowExpenses(e.target.checked)}
                  />
                  <span>Grow expenses annually</span>
                </label>
                <span className="toggle-hint">
                  If enabled, annual expenses increase by inflation each year.
                </span>
              </div>
            </div>
          )}

          <div className="input-group">
            <label className="input-label">Income Growth</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={incomeGrowth}
                onChange={(e) => setIncomeGrowth(formatIndianNumberInput(e.target.value))}
                className="calculator-input"
                min="-10"
                step="0.1"
              />
              <span className="input-suffix">%</span>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Safe Withdrawal Rate (SWR)</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={swr}
                onChange={(e) => setSwr(formatIndianNumberInput(e.target.value))}
                className="calculator-input"
                min="1"
                step="0.1"
              />
              <span className="input-suffix">%</span>
            </div>
          </div>
        </div>

        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">FIRE Corpus Required</div>
              <div className="result-value primary-value">{formatCurrency(result.fireCorpus)}</div>
            </div>
            <div className="result-grid">
              <div className="result-card">
                <div className="result-label">Years to FIRE</div>
                <div className="result-value">
                  {result.yearsToFire === null ? '—' : `${result.yearsToFire} years`}
                </div>
              </div>
              <div className="result-card">
                <div className="result-label">FIRE Age</div>
                <div className="result-value">
                  {result.fireAge === null ? '—' : `${Math.round(result.fireAge)} yrs`}
                </div>
              </div>
              <div className="result-card">
                <div className="result-label">Current Assets</div>
                <div className="result-value">{formatCurrency(result.assets)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Annual Savings</div>
                <div className="result-value">{formatCurrency(result.savings)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Used Real Return</div>
                <div className="result-value">{(result.usedRealRate * 100).toFixed(2)}%</div>
              </div>
              {useNominal && (
                <div className="result-card">
                  <div className="result-label">Expenses Indexed</div>
                  <div className="result-value">
                    {result.expenseGrowthEnabled ? 'Yes' : 'No'}
                  </div>
                </div>
              )}
            </div>
            {/* <FinanceMiniChart
              title="Corpus Growth Projection"
              items={result.projectionChart}
              valueFormatter={formatCurrency}
            /> */}

            {result.yearsToFire !== null && (
              <BenchmarkComparisonChart
                investmentAmount={result.assets}
                finalValue={result.fireCorpus}
                years={result.yearsToFire}
                mode="lumpsum"
                label="Your FIRE Plan"
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default FIRECalculator;
