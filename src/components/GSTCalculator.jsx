import { useState, useEffect } from 'react';
import './GSTCalculator.css';
import { formatIndianNumberInput, parseFormattedNumber } from '../utils/numberFormat';
import { useSettings } from '../contexts/SettingsContext';

const GSTCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [amount, setAmount] = useState('');
  const [gstRate, setGstRate] = useState('18');
  const [calculationType, setCalculationType] = useState('exclusive'); // exclusive or inclusive
  const [result, setResult] = useState(null);

  const commonGSTRates = [
    { value: '0', label: '0% (Exempt)' },
    { value: '0.25', label: '0.25%' },
    { value: '3', label: '3%' },
    { value: '5', label: '5%' },
    { value: '12', label: '12%' },
    { value: '18', label: '18%' },
    { value: '28', label: '28%' }
  ];

  useEffect(() => {
    if (amount && gstRate) {
      const amountValue = parseFormattedNumber(amount);
      const rate = parseFormattedNumber(gstRate);

      if (!isNaN(amountValue) && !isNaN(rate) && amountValue > 0 && rate >= 0) {
        calculateGST(amountValue, rate, calculationType);
      } else {
        setResult(null);
      }
    } else {
      setResult(null);
    }
  }, [amount, gstRate, calculationType]);

  const calculateGST = (amountValue, rate, calcType) => {
    let originalAmount, gstAmount, finalAmount, cgst, sgst, igst;

    if (calcType === 'exclusive') {
      // GST Exclusive: Add GST to the amount
      originalAmount = amountValue;
      gstAmount = (originalAmount * rate) / 100;
      finalAmount = originalAmount + gstAmount;
    } else {
      // GST Inclusive: Extract GST from the amount
      finalAmount = amountValue;
      originalAmount = (finalAmount * 100) / (100 + rate);
      gstAmount = finalAmount - originalAmount;
    }

    // Split GST into CGST and SGST (for intra-state) or IGST (for inter-state)
    // For simplicity, showing both scenarios
    cgst = gstAmount / 2;
    sgst = gstAmount / 2;
    igst = gstAmount;

    setResult({
      originalAmount,
      gstAmount,
      finalAmount,
      gstRate: rate,
      calculationType: calcType,
      cgst,
      sgst,
      igst,
      gstPercentage: rate
    });
  };

  const formatCurrency = (amount) => {
    return fmtCurrency(amount, { maximumFractionDigits: 2 });
  };

  const handleExampleClick = (amountVal, rate, type) => {
    setAmount(amountVal.toString());
    setGstRate(rate.toString());
    setCalculationType(type);
  };

  const handleGSTRateClick = (rate) => {
    setGstRate(rate);
  };

  return (
    <div className="gst-calculator">
      <div className="calculator-header">
        <h2>Goods and Services Tax (GST) Calculator</h2>
        <p className="calculator-description">
          Calculate GST (Goods and Services Tax) for your products/services
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="calc-type-selector-container">
            <label className="input-label">Calculation Type</label>
            <div className="calc-type-selector">
              <button
                className={`calc-type-btn ${calculationType === 'exclusive' ? 'active' : ''}`}
                onClick={() => setCalculationType('exclusive')}
              >
                GST Exclusive
                <span className="calc-type-desc">Add GST to amount</span>
              </button>
              <button
                className={`calc-type-btn ${calculationType === 'inclusive' ? 'active' : ''}`}
                onClick={() => setCalculationType('inclusive')}
              >
                GST Inclusive
                <span className="calc-type-desc">Extract GST from amount</span>
              </button>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">
              {calculationType === 'exclusive' ? 'Amount (Before GST)' : 'Amount (Including GST)'}
            </label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="text"
                value={amount}
                onChange={(e) => setAmount(formatIndianNumberInput(e.target.value))}
                placeholder={calculationType === 'exclusive' ? '10000' : '11800'}
                className="calculator-input"
                min="0"
                step="0.01"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">GST Rate</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={gstRate}
                onChange={(e) => setGstRate(formatIndianNumberInput(e.target.value))}
                placeholder="18"
                className="calculator-input"
                min="0"
                max="100"
                step="0.01"
              />
              <span className="input-suffix">%</span>
            </div>
          </div>

          <div className="gst-rate-buttons">
            <label className="input-label">Quick GST Rates</label>
            <div className="gst-rate-grid">
              {commonGSTRates.map((rate) => (
                <button
                  key={rate.value}
                  className={`gst-rate-btn ${gstRate === rate.value ? 'active' : ''}`}
                  onClick={() => handleGSTRateClick(rate.value)}
                >
                  {rate.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">
                {result.calculationType === 'exclusive' ? 'Final Amount (With GST)' : 'Original Amount (Before GST)'}
              </div>
              <div className="result-value primary-value">
                {result.calculationType === 'exclusive'
                  ? formatCurrency(result.finalAmount)
                  : formatCurrency(result.originalAmount)}
              </div>
              <div className="gst-rate-badge">{result.gstRate}% GST</div>
            </div>

            <div className="result-grid">
              <div className="result-card">
                <div className="result-label">
                  {result.calculationType === 'exclusive' ? 'Original Amount' : 'Total Amount'}
                </div>
                <div className="result-value">
                  {result.calculationType === 'exclusive'
                    ? formatCurrency(result.originalAmount)
                    : formatCurrency(result.finalAmount)}
                </div>
                <div className="result-meta">
                  {result.calculationType === 'exclusive' ? 'Before GST' : 'Including GST'}
                </div>
              </div>

              <div className="result-card">
                <div className="result-label">GST Amount</div>
                <div className="result-value gst-value">{formatCurrency(result.gstAmount)}</div>
                <div className="result-meta">@ {result.gstRate}%</div>
              </div>
            </div>

            <div className="breakdown-section">
              <h3 className="breakdown-title">GST Breakdown</h3>
              <div className="gst-split-container">
                <div className="gst-split-option">
                  <h4 className="split-title">For Intra-State Transaction</h4>
                  <div className="split-items">
                    <div className="split-item">
                      <span className="split-label">CGST ({(result.gstRate / 2).toFixed(2)}%)</span>
                      <span className="split-value">{formatCurrency(result.cgst)}</span>
                    </div>
                    <div className="split-item">
                      <span className="split-label">SGST ({(result.gstRate / 2).toFixed(2)}%)</span>
                      <span className="split-value">{formatCurrency(result.sgst)}</span>
                    </div>
                    <div className="split-item total">
                      <span className="split-label">Total GST</span>
                      <span className="split-value">{formatCurrency(result.gstAmount)}</span>
                    </div>
                  </div>
                </div>

                <div className="gst-split-divider">OR</div>

                <div className="gst-split-option">
                  <h4 className="split-title">For Inter-State Transaction</h4>
                  <div className="split-items">
                    <div className="split-item">
                      <span className="split-label">IGST ({result.gstRate}%)</span>
                      <span className="split-value">{formatCurrency(result.igst)}</span>
                    </div>
                    <div className="split-item total">
                      <span className="split-label">Total GST</span>
                      <span className="split-value">{formatCurrency(result.gstAmount)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="formula-section">
              <h3 className="formula-title">Calculation Details</h3>
              <div className="calculation-steps">
                {result.calculationType === 'exclusive' ? (
                  <>
                    <div className="calc-step">
                      <span className="step-label">Original Amount:</span>
                      <span className="step-value">{formatCurrency(result.originalAmount)}</span>
                    </div>
                    <div className="calc-step">
                      <span className="step-label">GST @ {result.gstRate}%:</span>
                      <span className="step-value">{formatCurrency(result.gstAmount)}</span>
                    </div>
                    <div className="calc-step final">
                      <span className="step-label">Final Amount:</span>
                      <span className="step-value">{formatCurrency(result.finalAmount)}</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="calc-step">
                      <span className="step-label">Total Amount (with GST):</span>
                      <span className="step-value">{formatCurrency(result.finalAmount)}</span>
                    </div>
                    <div className="calc-step">
                      <span className="step-label">GST @ {result.gstRate}%:</span>
                      <span className="step-value">{formatCurrency(result.gstAmount)}</span>
                    </div>
                    <div className="calc-step final">
                      <span className="step-label">Original Amount (before GST):</span>
                      <span className="step-value">{formatCurrency(result.originalAmount)}</span>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="formula-section">
              <h3 className="formula-title">GST Information</h3>
              <div className="formula-description">
                <ul>
                  <li><strong>CGST:</strong> Central Goods and Services Tax (collected by Central Govt)</li>
                  <li><strong>SGST:</strong> State Goods and Services Tax (collected by State Govt)</li>
                  <li><strong>IGST:</strong> Integrated GST (for inter-state transactions, collected by Central Govt)</li>
                  <li><strong>Intra-State:</strong> Transaction within the same state (CGST + SGST)</li>
                  <li><strong>Inter-State:</strong> Transaction between different states (IGST)</li>
                </ul>
                <div className="formula-note">
                  <strong>Note:</strong> GST rates vary by product/service category. Common rates are 0%, 5%, 12%, 18%, and 28%. Some essential items are GST exempt (0%), while luxury items attract the highest rate (28%).
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="quick-examples">
        <p className="examples-title">Quick Examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={() => handleExampleClick(10000, 18, 'exclusive')}>
            ₹10K + 18% GST
          </button>
          <button className="example-button" onClick={() => handleExampleClick(11800, 18, 'inclusive')}>
            ₹11.8K (incl. 18% GST)
          </button>
          <button className="example-button" onClick={() => handleExampleClick(50000, 12, 'exclusive')}>
            ₹50K + 12% GST
          </button>
          <button className="example-button" onClick={() => handleExampleClick(25000, 5, 'exclusive')}>
            ₹25K + 5% GST
          </button>
        </div>
      </div>
    </div>
  );
};

export default GSTCalculator;
