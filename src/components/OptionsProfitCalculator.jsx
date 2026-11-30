import { useEffect, useState } from 'react';
import './EducationCalculator.css';

const OptionsProfitCalculator = () => {
  const [optionType, setOptionType] = useState('call');
  const [strikePrice, setStrikePrice] = useState('100');
  const [premium, setPremium] = useState('5');
  const [underlyingPrice, setUnderlyingPrice] = useState('120');
  const [contracts, setContracts] = useState('1');
  const [multiplier, setMultiplier] = useState('1');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const strike = parseFloat(strikePrice);
    const prem = parseFloat(premium);
    const underlying = parseFloat(underlyingPrice);
    const qty = parseFloat(contracts);
    const mult = parseFloat(multiplier);

    if ([strike, prem, underlying, qty, mult].some((v) => isNaN(v)) || strike <= 0 || qty <= 0 || mult <= 0) {
      setResult(null);
      return;
    }

    const intrinsic = optionType === 'call' ? Math.max(0, underlying - strike) : Math.max(0, strike - underlying);
    const profitPerUnit = intrinsic - prem;
    const totalProfit = profitPerUnit * qty * mult;
    const breakeven = optionType === 'call' ? strike + prem : strike - prem;

    setResult({
      intrinsic,
      profitPerUnit,
      totalProfit,
      breakeven,
    });
  }, [optionType, strikePrice, premium, underlyingPrice, contracts, multiplier]);

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Options Profit Calculator</h2>
        <p className="calculator-description">Profit at expiry for a single leg</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="edu-row">
            <button type="button" onClick={() => setOptionType('call')} className={optionType === 'call' ? 'active' : ''}>
              Call
            </button>
            <button type="button" onClick={() => setOptionType('put')} className={optionType === 'put' ? 'active' : ''}>
              Put
            </button>
          </div>
          <div className="edu-row">
            <div className="input-group">
              <label className="input-label">Strike Price</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={strikePrice} onChange={(e) => setStrikePrice(e.target.value)} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Premium Paid</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={premium} onChange={(e) => setPremium(e.target.value)} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Underlying Price at Expiry</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={underlyingPrice} onChange={(e) => setUnderlyingPrice(e.target.value)} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Contracts</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={contracts} onChange={(e) => setContracts(e.target.value)} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Contract Multiplier</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={multiplier} onChange={(e) => setMultiplier(e.target.value)} />
              </div>
            </div>
          </div>
        </div>
        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Total Profit / Loss</div>
              <div className="result-value primary-value">{result.totalProfit.toFixed(2)}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Break-even Price</div>
              <div className="result-value">{result.breakeven.toFixed(2)}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Intrinsic Value</div>
              <div className="result-value">{result.intrinsic.toFixed(2)}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Profit per Unit</div>
              <div className="result-value">{result.profitPerUnit.toFixed(2)}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default OptionsProfitCalculator;
