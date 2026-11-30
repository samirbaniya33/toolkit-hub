import { useState, useMemo } from 'react';
import './EducationCalculator.css';
import { useSettings } from '../contexts/SettingsContext';

const TipCalculator = () => {
  const { currencySymbol, formatCurrency: fmtCurrency } = useSettings();
  const [billAmount, setBillAmount] = useState('');
  const [tipPercent, setTipPercent] = useState(15);
  const [customTip, setCustomTip] = useState('');
  const [people, setPeople] = useState(1);
  const [roundUp, setRoundUp] = useState(false);
  const [useCustom, setUseCustom] = useState(false);

  const quickTips = [10, 15, 18, 20, 25];

  const result = useMemo(() => {
    const bill = parseFloat(billAmount);
    if (!bill || bill <= 0) return null;

    const tip = useCustom ? parseFloat(customTip) || 0 : tipPercent;
    const tipAmount = bill * (tip / 100);
    let total = bill + tipAmount;

    if (roundUp) {
      total = Math.ceil(total);
    }

    const actualTip = total - bill;
    const perPerson = total / people;
    const tipPerPerson = actualTip / people;

    return {
      tipAmount: actualTip,
      total,
      perPerson,
      tipPerPerson,
      effectiveTipPercent: ((actualTip / bill) * 100).toFixed(1),
    };
  }, [billAmount, tipPercent, customTip, people, roundUp, useCustom]);

  const formatCurrency = (amount) => {
    return fmtCurrency(amount, { maximumFractionDigits: 2 });
  };

  const loadExample = (bill, tip, numPeople, round) => {
    setBillAmount(bill.toString());
    setTipPercent(tip);
    setPeople(numPeople);
    setRoundUp(round);
    setUseCustom(false);
    setCustomTip('');
  };

  const examples = [
    { label: '₹500 bill, 15% tip, 2 people', bill: 500, tip: 15, people: 2, round: false },
    { label: '₹1200 bill, 20% tip, 4 people', bill: 1200, tip: 20, people: 4, round: false },
    { label: '₹350 bill, 10% tip, solo', bill: 350, tip: 10, people: 1, round: false },
    { label: '₹2500 bill, 18% tip, 6 people', bill: 2500, tip: 18, people: 6, round: false },
    { label: '₹800 bill, 25% tip, rounded up', bill: 800, tip: 25, people: 1, round: true },
    { label: '₹3000 bill, 20% tip, 3 people, rounded', bill: 3000, tip: 20, people: 3, round: true },
  ];

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Tip Calculator</h2>
        <p className="calculator-description">Calculate tips and split bills easily</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="input-group">
            <label className="input-label">Bill Amount</label>
            <div className="input-wrapper">
              <span className="input-prefix">{currencySymbol}</span>
              <input
                type="number"
                className="calculator-input"
                value={billAmount}
                onChange={(e) => setBillAmount(e.target.value)}
                placeholder="e.g. 500"
                min="0"
                step="0.01"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Tip Percentage</label>
            <div className="edu-row" style={{ gap: '8px', flexWrap: 'wrap' }}>
              {quickTips.map((t) => (
                <button
                  key={t}
                  className={!useCustom && tipPercent === t ? 'active' : ''}
                  onClick={() => { setTipPercent(t); setUseCustom(false); }}
                  style={{ minWidth: '50px' }}
                >
                  {t}%
                </button>
              ))}
              <button
                className={useCustom ? 'active' : ''}
                onClick={() => setUseCustom(true)}
              >
                Custom
              </button>
            </div>
            {useCustom && (
              <div className="input-wrapper" style={{ marginTop: '8px' }}>
                <input
                  type="number"
                  className="calculator-input"
                  value={customTip}
                  onChange={(e) => setCustomTip(e.target.value)}
                  placeholder="Enter custom %"
                  min="0"
                  max="100"
                />
                <span className="input-suffix">%</span>
              </div>
            )}
          </div>

          <div className="edu-row">
            <div className="input-group">
              <label className="input-label">Number of People</label>
              <div className="input-wrapper">
                <input
                  type="number"
                  className="calculator-input"
                  value={people}
                  onChange={(e) => setPeople(Math.max(1, parseInt(e.target.value) || 1))}
                  min="1"
                />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Round Up Total</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', paddingTop: '4px' }}>
                <button
                  onClick={() => setRoundUp(!roundUp)}
                  style={{
                    padding: '8px 20px',
                    borderRadius: '20px',
                    border: `2px solid ${roundUp ? '#4CAF50' : '#e0e6ed'}`,
                    background: roundUp ? '#f0fdf4' : '#fff',
                    color: roundUp ? '#166534' : '#6b7280',
                    fontWeight: 600,
                    cursor: 'pointer',
                    fontSize: '14px',
                  }}
                >
                  {roundUp ? 'ON' : 'OFF'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Total Amount</div>
              <div className="result-value primary-value">{formatCurrency(result.total)}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Tip Amount</div>
              <div className="result-value">{formatCurrency(result.tipAmount)}</div>
            </div>
            <div className="result-card">
              <div className="result-label">Effective Tip</div>
              <div className="result-value">{result.effectiveTipPercent}%</div>
            </div>
            {people > 1 && (
              <>
                <div className="result-card" style={{ background: '#f0f9ff', border: '1px solid #bae6fd' }}>
                  <div className="result-label" style={{ color: '#0369a1' }}>Per Person Total</div>
                  <div className="result-value" style={{ color: '#0c4a6e' }}>{formatCurrency(result.perPerson)}</div>
                </div>
                <div className="result-card">
                  <div className="result-label">Per Person Tip</div>
                  <div className="result-value">{formatCurrency(result.tipPerPerson)}</div>
                </div>
                <div className="result-card">
                  <div className="result-label">Splitting Among</div>
                  <div className="result-value">{people} people</div>
                </div>
              </>
            )}
          </div>
        )}

        <div className="quick-examples" style={{ padding: '16px' }}>
          <p className="examples-title" style={{ fontWeight: 600, marginBottom: '10px', fontSize: '14px', color: '#374151' }}>Try an example:</p>
          <div className="examples-grid">
            {examples.map((ex, i) => (
              <button key={i} className="example-button" onClick={() => loadExample(ex.bill, ex.tip, ex.people, ex.round)}
                style={{ padding: '8px 14px', fontSize: '13px', border: '1px solid #e5e7eb', borderRadius: '8px', background: '#fff', cursor: 'pointer', textAlign: 'left' }}>
                {ex.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TipCalculator;
