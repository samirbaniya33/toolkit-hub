import { useState } from 'react';
import './LoanEMICalculator.css';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';
import { compareLoanPrepayment } from '../utils/loanPayments';

const example = {
  balance: '5,00,000',
  annualRate: '8',
  months: '120',
  extra: '50,000',
  firstMonth: '12',
  interval: '0',
};

const fields = [
  { key: 'balance', label: 'Outstanding Loan Balance', money: true },
  { key: 'annualRate', label: 'Annual Interest Rate', suffix: '%' },
  { key: 'months', label: 'Remaining Term', suffix: 'Months', whole: true },
  { key: 'extra', label: 'Extra Payment Amount', money: true },
  { key: 'firstMonth', label: 'First Extra Payment Month', whole: true },
];

const formatMonths = (months) => `${months} ${months === 1 ? 'month' : 'months'}`;

const LoanPrepaymentCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [inputs, setInputs] = useState(example);
  const { balance, annualRate, months, extra, firstMonth, interval } = Object.fromEntries(
    Object.entries(inputs).map(([key, value]) => [key, parseFormattedNumber(value)])
  );
  const hasEmptyInput = fields.some(({ key }) => inputs[key] === '');
  const validAmounts = Number.isFinite(balance) && Number.isFinite(extra) &&
    Number.isFinite(annualRate) && balance > 0 && extra > 0 && annualRate >= 0 &&
    Number.isFinite(balance * (1 + annualRate / 1200 * months));
  const validTerm = Number.isInteger(months) && months >= 1 && months <= 1200;
  const validStart = Number.isInteger(firstMonth) && firstMonth >= 1 && firstMonth <= months;

  let error = '';
  let result = null;
  if (!hasEmptyInput) {
    if (!validAmounts) {
      error = 'Enter positive payment and balance amounts and a nonnegative interest rate.';
    } else if (!validTerm) {
      error = 'Enter a remaining term from 1 to 1,200 whole months.';
    } else if (!validStart) {
      error = 'Enter a first extra payment month within the remaining term.';
    } else {
      result = compareLoanPrepayment({ balance, annualRate, months, extra, firstMonth, interval });
    }
  }

  const formatCurrency = (amount) =>
    fmtCurrency(amount, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const updateInput = (key, value) => {
    setInputs((current) => ({ ...current, [key]: value }));
  };

  return (
    <div className="loan-emi-calculator">
      <div className="calculator-header">
        <h2>Loan Prepayment Calculator</h2>
        <p className="calculator-description">
          See how extra payments affect your total interest and remaining term.
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          {fields.map(({ key, label, money, suffix, whole }) => (
            <div className="input-group" key={key}>
              <label className="input-label" htmlFor={`loan-prepayment-${key}`}>{label}</label>
              <div className="input-wrapper">
                {money && <span className="input-prefix">{currencySymbol}</span>}
                <input
                  id={`loan-prepayment-${key}`}
                  type="text"
                  inputMode={whole ? 'numeric' : 'decimal'}
                  className="calculator-input"
                  value={inputs[key]}
                  onChange={(event) => updateInput(key, formatIndianNumberInput(event.target.value))}
                />
                {suffix && <span className="input-suffix">{suffix}</span>}
              </div>
            </div>
          ))}

          <div className="input-group">
            <label className="input-label" htmlFor="loan-prepayment-interval">Payment Frequency</label>
            <div className="input-wrapper">
              <select
                id="loan-prepayment-interval"
                className="calculator-input"
                value={inputs.interval}
                onChange={(event) => updateInput('interval', event.target.value)}
              >
                <option value="0">One-time</option>
                <option value="1">Monthly</option>
                <option value="12">Yearly</option>
              </select>
            </div>
          </div>
          {error && <p role="alert">{error}</p>}
        </div>

        {result && (
          <div className="calculator-results">
            <div className="result-card primary emi-hero-card">
              <div className="result-label">Interest Saved</div>
              <div className="result-value primary-value">{formatCurrency(result.interestSaved)}</div>
              <div className="emi-tenure-badge">{formatMonths(result.monthsSaved)} saved</div>
            </div>
            <div className="emi-stats-row">
              {[
                ['Regular Monthly Payment', formatCurrency(result.payment)],
                ['Interest Without Prepayment', formatCurrency(result.originalInterest)],
                ['Interest With Prepayment', formatCurrency(result.interest)],
                ['New Payoff Term', formatMonths(result.payoffMonth)],
              ].map(([label, value]) => (
                <div className="emi-stat-card" key={label}>
                  <div className="emi-stat-label">{label}</div>
                  <div className="emi-stat-value">{value}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="quick-examples">
        <p className="examples-title">Quick examples</p>
        <p className="examples-subtitle">
          Estimates assume a fixed rate and monthly payment. Extra payments go toward principal after the regular payment. Fees are excluded.
        </p>
        <div className="examples-grid">
          <button className="example-button" type="button" onClick={() => setInputs(example)}>
            One-time Prepayment
          </button>
          <button className="example-button" type="button"
            onClick={() => setInputs({ ...example, extra: '5,000', firstMonth: '1', interval: '1' })}>
            Monthly Prepayment
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoanPrepaymentCalculator;
