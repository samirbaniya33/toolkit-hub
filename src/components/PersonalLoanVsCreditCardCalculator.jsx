import { useEffect, useState } from 'react';
import './PersonalLoanVsCreditCardCalculator.css';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const PersonalLoanVsCreditCardCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [amount, setAmount] = useState(formatIndianNumberInput('200000'));
  const [loanRate, setLoanRate] = useState('12');
  const [loanTenureMonths, setLoanTenureMonths] = useState('24');
  const [cardRate, setCardRate] = useState('30');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const principal = parseFormattedNumber(amount);
    const lRate = parseFormattedNumber(loanRate);
    const lMonths = parseFormattedNumber(loanTenureMonths);
    const cRate = parseFormattedNumber(cardRate);
    if ([principal, lRate, lMonths, cRate].some((v) => isNaN(v)) || principal <= 0 || lMonths <= 0) {
      setResult(null);
      return;
    }

    const loanMonthlyRate = lRate / 100 / 12;
    const loanEmi =
      loanMonthlyRate === 0
        ? principal / lMonths
        : (principal * loanMonthlyRate * Math.pow(1 + loanMonthlyRate, lMonths)) /
          (Math.pow(1 + loanMonthlyRate, lMonths) - 1);
    const loanTotalPayable = loanEmi * lMonths;
    const loanInterest = loanTotalPayable - principal;

    const cardMonthlyRate = cRate / 100 / 12;
    let cardBalance = principal;
    let months = 0;
    let cardInterest = 0;
    const payment = loanEmi;
    let cardError = null;

    if (payment <= cardBalance * cardMonthlyRate) {
      cardError = 'Loan EMI is too low to pay off the card balance.';
    } else {
      while (cardBalance > 0 && months < 600) {
        const interest = cardBalance * cardMonthlyRate;
        cardInterest += interest;
        cardBalance = cardBalance + interest - payment;
        months += 1;
        if (cardBalance < 0) cardBalance = 0;
      }
    }

    setResult({
      loanEmi,
      loanTotalPayable,
      loanInterest,
      cardMonths: months,
      cardInterest,
      cardError,
      cardTotalPayable: principal + cardInterest
    });
  }, [amount, loanRate, loanTenureMonths, cardRate]);

  const formatCurrency = (amountValue) =>
    fmtCurrency(amountValue, { maximumFractionDigits: 0 });

  return (
    <div className="loan-vs-card-calculator">
      <div className="calculator-header">
        <h2>Personal Loan vs Credit Card Comparison</h2>
        <p className="calculator-description">
          Compare cost of a personal loan vs paying credit card balance
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Amount Required</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={amount}
                onChange={(e) => setAmount(formatIndianNumberInput(e.target.value))}
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Personal Loan Rate</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={loanRate}
                onChange={(e) => setLoanRate(formatIndianNumberInput(e.target.value))}
                className="calculator-input"
                min="0"
                step="0.1"
              />
              <span className="input-suffix">%</span>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Personal Loan Tenure</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={loanTenureMonths}
                onChange={(e) => setLoanTenureMonths(formatIndianNumberInput(e.target.value))}
                className="calculator-input"
                min="0"
              />
              <span className="input-suffix">Months</span>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Credit Card APR</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={cardRate}
                onChange={(e) => setCardRate(formatIndianNumberInput(e.target.value))}
                className="calculator-input"
                min="0"
                step="0.1"
              />
              <span className="input-suffix">%</span>
            </div>
          </div>
        </div>

        {result && (
          <div className="calculator-results">
            <div className="results-top-grid">
              <div className="result-card primary loan-vs-card-hero">
                <div className="result-label">Personal Loan EMI</div>
                <div className="result-value primary-value">
                  {formatCurrency(result.loanEmi)}
                </div>
              </div>
              <div className="result-grid compact-stats-grid">
                <div className="result-card">
                  <div className="result-label">Loan Interest</div>
                  <div className="result-value">{formatCurrency(result.loanInterest)}</div>
                </div>
                <div className="result-card">
                  <div className="result-label">Loan Total Payable</div>
                  <div className="result-value">{formatCurrency(result.loanTotalPayable)}</div>
                </div>
                <div className="result-card">
                  <div className="result-label">Card Payoff Months</div>
                  <div className="result-value">
                    {result.cardError ? 'N/A' : result.cardMonths}
                  </div>
                </div>
                <div className="result-card">
                  <div className="result-label">Card Interest</div>
                  <div className="result-value">
                    {result.cardError ? 'N/A' : formatCurrency(result.cardInterest)}
                  </div>
                </div>
              </div>
            </div>
            {result.cardError && (
              <div className="result-card error-card">{result.cardError}</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default PersonalLoanVsCreditCardCalculator;
