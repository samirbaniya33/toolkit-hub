import { useEffect, useState } from 'react';
import './LoanComparisonCalculator.css';
import FinanceMiniChart from './FinanceMiniChart';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const LoanComparisonCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [loanA, setLoanA] = useState({
    amount: '1000000',
    rate: '9',
    tenure: '20',
    fees: '0',
    prepay: '0'
  });
  const [loanB, setLoanB] = useState({
    amount: '1000000',
    rate: '8.5',
    tenure: '20',
    fees: '0',
    prepay: '0'
  });
  const [tenureType, setTenureType] = useState('years');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const a = normalizeLoan(loanA, tenureType);
    const b = normalizeLoan(loanB, tenureType);

    if (!a || !b) {
      setResult(null);
      return;
    }

    setResult({
      a,
      b,
      better: a.totalPayable < b.totalPayable ? 'A' : 'B'
    });
  }, [loanA, loanB, tenureType]);

  const normalizeLoan = (loan, type) => {
    const principal = parseFormattedNumber(loan.amount);
    const annualRate = parseFormattedNumber(loan.rate);
    const tenure = parseFormattedNumber(loan.tenure);
    const fees = parseFormattedNumber(loan.fees) || 0;
    const prepayRate = parseFormattedNumber(loan.prepay) || 0;

    if (principal <= 0 || annualRate <= 0 || tenure <= 0) return null;

    const tenureMonths = type === 'years' ? tenure * 12 : tenure;
    const monthlyRate = annualRate / 12 / 100;

    const emi =
      (principal * monthlyRate * Math.pow(1 + monthlyRate, tenureMonths)) /
      (Math.pow(1 + monthlyRate, tenureMonths) - 1);

    const totalPayable = emi * tenureMonths + fees;
    const totalInterest = totalPayable - principal - fees;
    const prepayCost = (principal * prepayRate) / 100;

    return {
      principal,
      annualRate,
      tenureMonths,
      fees,
      prepayRate,
      prepayCost,
      emi,
      totalPayable,
      totalInterest
    };
  };

  const formatCurrency = (amount) => {
    return fmtCurrency(amount, { maximumFractionDigits: 0 });
  };

  const handleLoanChange = (key, field, value) => {
    if (key === 'A') {
      setLoanA((prev) => ({ ...prev, [field]: value }));
    } else {
      setLoanB((prev) => ({ ...prev, [field]: value }));
    }
  };

  const handleFormattedLoanChange = (key, field, value) => {
    const nextValue = field === 'amount' || field === 'fees'
      ? formatIndianNumberInput(value)
      : value;
    handleLoanChange(key, field, nextValue);
  };

  return (
    <div className="loan-comparison-calculator">
      <div className="calculator-header">
        <h2>Loan Comparison Calculator</h2>
        <p className="calculator-description">
          Compare two loan offers by EMI, total interest, and overall cost
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="tenure-toggle">
            <button
              className={`toggle-btn ${tenureType === 'months' ? 'active' : ''}`}
              onClick={() => setTenureType('months')}
            >
              Months
            </button>
            <button
              className={`toggle-btn ${tenureType === 'years' ? 'active' : ''}`}
              onClick={() => setTenureType('years')}
            >
              Years
            </button>
          </div>

          <div className="loan-compare-grid">
            {['A', 'B'].map((key) => (
              <div key={key} className="loan-card">
                <div className="loan-card-title">Loan {key}</div>

                <div className="input-group">
                  <label className="input-label">Loan Amount</label>
                  <div className="input-wrapper">
                    <span className="input-prefix">{currencySymbol}</span>
                    <input
                      type="text"
                      value={key === 'A' ? loanA.amount : loanB.amount}
                      onChange={(e) => handleFormattedLoanChange(key, 'amount', e.target.value)}
                      className="calculator-input"
                      min="0"
                    />
                  </div>
                </div>

                <div className="input-group">
                  <label className="input-label">Interest Rate (Annual)</label>
                  <div className="input-wrapper">
                    <input
                      type="text"
                      value={key === 'A' ? loanA.rate : loanB.rate}
                      onChange={(e) => handleFormattedLoanChange(key, 'rate', e.target.value)}
                      className="calculator-input"
                      min="0"
                      step="0.1"
                    />
                    <span className="input-suffix">%</span>
                  </div>
                </div>

                <div className="input-group">
                  <label className="input-label">Tenure</label>
                  <div className="input-wrapper">
                    <input
                      type="text"
                      value={key === 'A' ? loanA.tenure : loanB.tenure}
                      onChange={(e) => handleFormattedLoanChange(key, 'tenure', e.target.value)}
                      className="calculator-input"
                      min="0"
                    />
                    <span className="input-suffix">{tenureType === 'years' ? 'Years' : 'Months'}</span>
                  </div>
                </div>

                <div className="input-group">
                  <label className="input-label">Processing Fees</label>
                  <div className="input-wrapper">
                    <span className="input-prefix">{currencySymbol}</span>
                    <input
                      type="text"
                      value={key === 'A' ? loanA.fees : loanB.fees}
                      onChange={(e) => handleFormattedLoanChange(key, 'fees', e.target.value)}
                      className="calculator-input"
                      min="0"
                    />
                  </div>
                </div>

                <div className="input-group">
                  <label className="input-label">Prepayment Charges</label>
                  <div className="input-wrapper">
                    <input
                      type="text"
                      value={key === 'A' ? loanA.prepay : loanB.prepay}
                      onChange={(e) => handleFormattedLoanChange(key, 'prepay', e.target.value)}
                      className="calculator-input"
                      min="0"
                      step="0.1"
                    />
                    <span className="input-suffix">%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {result && (
          <div className="calculator-results">
            <div className="results-top-grid">
              <div className="result-card primary comparison-hero-card">
                <div className="result-label">Better Offer</div>
                <div className="result-value primary-value">Loan {result.better}</div>
              </div>

              <div className="result-grid compact-stats-grid">
                {['A', 'B'].map((key) => {
                  const data = key === 'A' ? result.a : result.b;
                  return (
                    <div key={key} className="result-card">
                      <div className="result-label">Loan {key}</div>
                      <div className="result-value">{formatCurrency(data.emi)} EMI</div>
                      <div className="result-subvalue">Total Interest: {formatCurrency(data.totalInterest)}</div>
                      <div className="result-subvalue">Total Payable: {formatCurrency(data.totalPayable)}</div>
                      <div className="result-subvalue">Prepay Cost: {formatCurrency(data.prepayCost)}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* <FinanceMiniChart
              title="Loan Cost Comparison"
              valueFormatter={formatCurrency}
              items={[
                { label: 'A EMI', value: result.a.emi, color: 'linear-gradient(180deg, #3498db 0%, #2874a6 100%)' },
                { label: 'B EMI', value: result.b.emi, color: 'linear-gradient(180deg, #5dade2 0%, #2e86c1 100%)' },
                { label: 'A Total', value: result.a.totalPayable, color: 'linear-gradient(180deg, #e67e22 0%, #ca6f1e 100%)' },
                { label: 'B Total', value: result.b.totalPayable, color: 'linear-gradient(180deg, #f5b041 0%, #d68910 100%)' },
              ]}
            /> */}

            <div className="refinance-panel">
              <div className="refinance-title">Refinance / Switch Analysis</div>
              <div className="refinance-grid">
                <div className="refinance-item">
                  <span>Switching Cost (to Loan B)</span>
                  <strong>{formatCurrency(result.b.prepayCost + result.b.fees)}</strong>
                </div>
                <div className="refinance-item">
                  <span>EMI Savings</span>
                  <strong>{formatCurrency(result.a.emi - result.b.emi)}</strong>
                </div>
                <div className="refinance-item">
                  <span>Breakeven (months)</span>
                  <strong>
                    {result.a.emi > result.b.emi
                      ? Math.ceil((result.b.prepayCost + result.b.fees) / (result.a.emi - result.b.emi))
                      : '—'}
                  </strong>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LoanComparisonCalculator;
