import { useState, useEffect } from 'react';
import './MortgageAffordabilityCalculator.css';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const MortgageAffordabilityCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [monthlyIncome, setMonthlyIncome] = useState('');
  const [monthlyDebts, setMonthlyDebts] = useState('0');
  const [downPayment, setDownPayment] = useState('');
  const [interestRate, setInterestRate] = useState('8.5');
  const [loanTenure, setLoanTenure] = useState('20');
  const [propertyTax, setPropertyTax] = useState('0');
  const [homeInsurance, setHomeInsurance] = useState('0');
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (monthlyIncome && downPayment && interestRate && loanTenure) {
      const income = parseFormattedNumber(monthlyIncome);
      const debts = parseFormattedNumber(monthlyDebts) || 0;
      const down = parseFormattedNumber(downPayment);
      const rate = parseFormattedNumber(interestRate);
      const tenure = parseFormattedNumber(loanTenure);
      const tax = parseFormattedNumber(propertyTax) || 0;
      const insurance = parseFormattedNumber(homeInsurance) || 0;

      if (!isNaN(income) && !isNaN(down) && !isNaN(rate) && !isNaN(tenure) &&
          income > 0 && down >= 0 && rate > 0 && tenure > 0) {
        calculateAffordability(income, debts, down, rate, tenure, tax, insurance);
      } else {
        setResult(null);
      }
    } else {
      setResult(null);
    }
  }, [monthlyIncome, monthlyDebts, downPayment, interestRate, loanTenure, propertyTax, homeInsurance]);

  const calculateAffordability = (income, debts, down, rate, tenure, tax, insurance) => {
    // Maximum affordable monthly payment (28% of gross monthly income - front-end ratio)
    const frontEndRatio = 0.28;
    const maxMonthlyPayment = income * frontEndRatio;

    // Back-end ratio (36% of gross income including all debts)
    const backEndRatio = 0.36;
    const maxMonthlyWithDebts = income * backEndRatio;
    const maxPaymentAfterDebts = maxMonthlyWithDebts - debts;

    // Use the lower of the two
    const affordableMonthlyPayment = Math.min(maxMonthlyPayment, maxPaymentAfterDebts);

    // Subtract property tax and insurance from affordable payment to get EMI budget
    const emiBudget = affordableMonthlyPayment - tax - insurance;

    if (emiBudget <= 0) {
      setResult({
        error: true,
        message: 'Your current debts and expenses are too high. Consider reducing debts or increasing income.'
      });
      return;
    }

    // Calculate maximum loan amount based on EMI budget
    const months = tenure * 12;
    const monthlyRate = rate / 12 / 100;

    // Reverse EMI formula to find principal: P = EMI × ((1+r)^n - 1) / (r × (1+r)^n)
    const maxLoanAmount = emiBudget * (Math.pow(1 + monthlyRate, months) - 1) /
                          (monthlyRate * Math.pow(1 + monthlyRate, months));

    // Maximum home price = max loan + down payment
    const maxHomePrice = maxLoanAmount + down;

    // Calculate actual EMI for the max loan
    const actualEMI = maxLoanAmount * monthlyRate * Math.pow(1 + monthlyRate, months) /
                      (Math.pow(1 + monthlyRate, months) - 1);

    // Total payment over loan period
    const totalPayment = actualEMI * months;
    const totalInterest = totalPayment - maxLoanAmount;

    // Calculate DTI (Debt-to-Income) ratios
    const frontEndDTI = (affordableMonthlyPayment / income) * 100;
    const backEndDTI = ((affordableMonthlyPayment + debts) / income) * 100;

    setResult({
      error: false,
      monthlyIncome: income,
      monthlyDebts: debts,
      downPayment: down,
      interestRate: rate,
      tenure: tenure,
      maxHomePrice,
      maxLoanAmount,
      affordableMonthlyPayment,
      emiBudget,
      actualEMI,
      totalPayment,
      totalInterest,
      propertyTax: tax,
      homeInsurance: insurance,
      frontEndDTI,
      backEndDTI,
      maxMonthlyPayment,
      maxPaymentAfterDebts,
      loanToValue: (maxLoanAmount / maxHomePrice) * 100,
      downPaymentPercent: (down / maxHomePrice) * 100
    });
  };

  const formatCurrency = (amount) => {
    return fmtCurrency(amount, { maximumFractionDigits: 0 });
  };

  const handleExampleClick = (income, debts, down) => {
    setMonthlyIncome(income.toString());
    setMonthlyDebts(debts.toString());
    setDownPayment(down.toString());
  };

  return (
    <div className="mortgage-affordability-calculator">
      <div className="calculator-header">
        <h2>Mortgage Affordability Calculator</h2>
        <p className="calculator-description">
          Calculate how much home you can afford based on your income and expenses
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Gross Monthly Income</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={monthlyIncome}
                onChange={(e) => setMonthlyIncome(formatIndianNumberInput(e.target.value))}
                placeholder="100000"
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Monthly Debt Payments</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={monthlyDebts}
                onChange={(e) => setMonthlyDebts(formatIndianNumberInput(e.target.value))}
                placeholder="0"
                className="calculator-input"
                min="0"
              />
            </div>
            <div className="input-hint">Car loans, personal loans, credit cards, etc.</div>
          </div>

          <div className="input-group">
            <label className="input-label">Down Payment Available</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={downPayment}
                onChange={(e) => setDownPayment(formatIndianNumberInput(e.target.value))}
                placeholder="1000000"
                className="calculator-input"
                min="0"
              />
            </div>
            <div className="input-hint">Typically 10-20% of home price</div>
          </div>

          <div className="input-group">
            <label className="input-label">Interest Rate (Annual)</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={interestRate}
                onChange={(e) => setInterestRate(formatIndianNumberInput(e.target.value))}
                placeholder="8.5"
                className="calculator-input"
                min="0"
                step="0.1"
              />
              <span className="input-suffix">%</span>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Loan Tenure</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={loanTenure}
                onChange={(e) => setLoanTenure(formatIndianNumberInput(e.target.value))}
                placeholder="20"
                className="calculator-input"
                min="1"
                max="30"
              />
              <span className="input-suffix">Years</span>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Monthly Property Tax (Optional)</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={propertyTax}
                onChange={(e) => setPropertyTax(formatIndianNumberInput(e.target.value))}
                placeholder="0"
                className="calculator-input"
                min="0"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Monthly Home Insurance (Optional)</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={homeInsurance}
                onChange={(e) => setHomeInsurance(formatIndianNumberInput(e.target.value))}
                placeholder="0"
                className="calculator-input"
                min="0"
              />
            </div>
          </div>
        </div>

        {result && !result.error && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Maximum Home Price You Can Afford</div>
              <div className="result-value primary-value">{formatCurrency(result.maxHomePrice)}</div>
              <div className="affordability-badge">Based on {result.frontEndDTI.toFixed(1)}% DTI</div>
            </div>

            <div className="result-grid">
              <div className="result-card">
                <div className="result-label">Maximum Loan Amount</div>
                <div className="result-value">{formatCurrency(result.maxLoanAmount)}</div>
                <div className="result-meta">{result.loanToValue.toFixed(1)}% LTV</div>
              </div>

              <div className="result-card">
                <div className="result-label">Down Payment</div>
                <div className="result-value down-value">{formatCurrency(result.downPayment)}</div>
                <div className="result-meta">{result.downPaymentPercent.toFixed(1)}% of home price</div>
              </div>

              <div className="result-card">
                <div className="result-label">Monthly EMI</div>
                <div className="result-value emi-value">{formatCurrency(result.actualEMI)}</div>
                <div className="result-meta">Principal + Interest</div>
              </div>
            </div>

            <div className="breakdown-section">
              <h3 className="breakdown-title">Monthly Payment Breakdown</h3>
              <div className="payment-breakdown">
                <div className="payment-item">
                  <span className="payment-label">EMI (Principal + Interest)</span>
                  <span className="payment-value">{formatCurrency(result.actualEMI)}</span>
                </div>
                {result.propertyTax > 0 && (
                  <div className="payment-item">
                    <span className="payment-label">Property Tax</span>
                    <span className="payment-value">{formatCurrency(result.propertyTax)}</span>
                  </div>
                )}
                {result.homeInsurance > 0 && (
                  <div className="payment-item">
                    <span className="payment-label">Home Insurance</span>
                    <span className="payment-value">{formatCurrency(result.homeInsurance)}</span>
                  </div>
                )}
                <div className="payment-item total">
                  <span className="payment-label">Total Monthly Payment</span>
                  <span className="payment-value">{formatCurrency(result.affordableMonthlyPayment)}</span>
                </div>
              </div>
            </div>

            <div className="breakdown-section">
              <h3 className="breakdown-title">Debt-to-Income (DTI) Analysis</h3>
              <div className="dti-analysis">
                <div className="dti-item">
                  <div className="dti-header">
                    <span className="dti-label">Front-End DTI</span>
                    <span className="dti-percentage">{result.frontEndDTI.toFixed(1)}%</span>
                  </div>
                  <div className="dti-bar">
                    <div className="dti-fill front-end" style={{ width: `${Math.min(result.frontEndDTI, 100)}%` }}></div>
                  </div>
                  <div className="dti-desc">Housing costs / Gross income (Recommended: ≤28%)</div>
                </div>

                <div className="dti-item">
                  <div className="dti-header">
                    <span className="dti-label">Back-End DTI</span>
                    <span className="dti-percentage">{result.backEndDTI.toFixed(1)}%</span>
                  </div>
                  <div className="dti-bar">
                    <div className="dti-fill back-end" style={{ width: `${Math.min(result.backEndDTI, 100)}%` }}></div>
                  </div>
                  <div className="dti-desc">All debts / Gross income (Recommended: ≤36%)</div>
                </div>
              </div>
            </div>

            <div className="formula-section">
              <h3 className="formula-title">Affordability Summary</h3>
              <div className="summary-grid">
                <div className="summary-item">
                  <span className="summary-label">Gross Monthly Income</span>
                  <span className="summary-value">{formatCurrency(result.monthlyIncome)}</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Monthly Debts</span>
                  <span className="summary-value">{formatCurrency(result.monthlyDebts)}</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Interest Rate</span>
                  <span className="summary-value">{result.interestRate}%</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Loan Tenure</span>
                  <span className="summary-value">{result.tenure} years</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Total Interest Paid</span>
                  <span className="summary-value">{formatCurrency(result.totalInterest)}</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Total Payment</span>
                  <span className="summary-value">{formatCurrency(result.totalPayment)}</span>
                </div>
              </div>
            </div>

            <div className="formula-section">
              <h3 className="formula-title">Important Information</h3>
              <div className="formula-description">
                <ul>
                  <li><strong>28/36 Rule:</strong> Maximum 28% of income for housing, 36% for all debts</li>
                  <li><strong>Down Payment:</strong> Minimum 10-20% recommended for better rates</li>
                  <li><strong>LTV Ratio:</strong> Lower loan-to-value ratio often gets better interest rates</li>
                  <li><strong>Hidden Costs:</strong> Consider maintenance, HOA fees, utilities</li>
                  <li><strong>Emergency Fund:</strong> Maintain 3-6 months expenses as buffer</li>
                  <li><strong>Future Plans:</strong> Account for income changes, family planning</li>
                </ul>
                <div className="formula-note">
                  <strong>Note:</strong> This calculator provides estimates based on standard lending criteria. Actual approval depends on credit score, employment history, and lender policies. Always consult with financial advisors and lenders for personalized advice.
                </div>
              </div>
            </div>
          </div>
        )}

        {result && result.error && (
          <div className="error-result">
            <div className="error-icon"></div>
            <div className="error-message">{result.message}</div>
            <div className="error-suggestion">
              Try reducing your monthly debts or increasing your down payment.
            </div>
          </div>
        )}
      </div>

      <div className="quick-examples">
        <p className="examples-title">Quick Examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={() => handleExampleClick(100000, 0, 1000000)}>
            ₹1L income, ₹0 debts, ₹10L down
          </button>
          <button className="example-button" onClick={() => handleExampleClick(150000, 20000, 1500000)}>
            ₹1.5L income, ₹20K debts, ₹15L down
          </button>
          <button className="example-button" onClick={() => handleExampleClick(200000, 30000, 2000000)}>
            ₹2L income, ₹30K debts, ₹20L down
          </button>
          <button className="example-button" onClick={() => handleExampleClick(250000, 40000, 3000000)}>
            ₹2.5L income, ₹40K debts, ₹30L down
          </button>
        </div>
      </div>
    </div>
  );
};

export default MortgageAffordabilityCalculator;
