import { useEffect, useState } from 'react';
import './EducationCalculator.css';

const TaxInclusivePricingCalculator = () => {
  const [mode, setMode] = useState('add'); // add | remove
  const [taxType, setTaxType] = useState('intra'); // intra | inter
  const [amount, setAmount] = useState('1000');
  const [taxRate, setTaxRate] = useState('18');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const amt = parseFloat(amount);
    const rate = parseFloat(taxRate);
    if (isNaN(amt) || isNaN(rate) || amt < 0) {
      setResult(null);
      return;
    }
    let net = 0;
    let tax = 0;
    let total = 0;
    if (mode === 'add') {
      tax = (amt * rate) / 100;
      total = amt + tax;
      net = amt;
    } else {
      net = amt / (1 + rate / 100);
      tax = amt - net;
      total = amt;
    }
    const cgst = taxType === 'intra' ? tax / 2 : 0;
    const sgst = taxType === 'intra' ? tax / 2 : 0;
    const igst = taxType === 'inter' ? tax : 0;
    setResult({ net, tax, total, cgst, sgst, igst });
  }, [mode, amount, taxRate, taxType]);

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Tax-Inclusive Pricing Calculator</h2>
        <p className="calculator-description">Add or remove tax from a price</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="edu-row">
            <div className="input-group">
              <label className="input-label">Mode</label>
              <div className="input-wrapper">
                <select className="calculator-input" value={mode} onChange={(e) => setMode(e.target.value)}>
                  <option value="add">Add tax to net price</option>
                  <option value="remove">Remove tax from gross price</option>
                </select>
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Tax Type</label>
              <div className="input-wrapper">
                <select className="calculator-input" value={taxType} onChange={(e) => setTaxType(e.target.value)}>
                  <option value="intra">Intra-state (CGST + SGST)</option>
                  <option value="inter">Inter-state (IGST)</option>
                </select>
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">{mode === 'add' ? 'Net Price' : 'Gross Price'}</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Tax Rate</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={taxRate} onChange={(e) => setTaxRate(e.target.value)} />
                <span className="input-suffix">%</span>
              </div>
            </div>
          </div>
        </div>
        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Total Price</div>
              <div className="result-value primary-value">{result.total.toFixed(2)}</div>
            </div>
            <div className="edu-grid">
              <div className="result-card">
                <div className="result-label">Net</div>
                <div className="result-value">{result.net.toFixed(2)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Tax</div>
                <div className="result-value">{result.tax.toFixed(2)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">CGST</div>
                <div className="result-value">{result.cgst.toFixed(2)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">SGST</div>
                <div className="result-value">{result.sgst.toFixed(2)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">IGST</div>
                <div className="result-value">{result.igst.toFixed(2)}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TaxInclusivePricingCalculator;
