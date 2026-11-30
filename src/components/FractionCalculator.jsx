import { useEffect, useState } from 'react';
import './EducationCalculator.css';

const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));

const simplify = (num, den) => {
  const g = gcd(Math.abs(num), Math.abs(den));
  return { num: num / g, den: den / g };
};

const FractionCalculator = () => {
  const [aNum, setANum] = useState('1');
  const [aDen, setADen] = useState('2');
  const [bNum, setBNum] = useState('1');
  const [bDen, setBDen] = useState('3');
  const [op, setOp] = useState('add');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const an = parseFloat(aNum);
    const ad = parseFloat(aDen);
    const bn = parseFloat(bNum);
    const bd = parseFloat(bDen);
    if ([an, ad, bn, bd].some((v) => isNaN(v)) || ad === 0 || bd === 0) {
      setResult(null);
      return;
    }
    let num = 0;
    let den = 1;
    if (op === 'add') {
      num = an * bd + bn * ad;
      den = ad * bd;
    } else if (op === 'sub') {
      num = an * bd - bn * ad;
      den = ad * bd;
    } else if (op === 'mul') {
      num = an * bn;
      den = ad * bd;
    } else {
      num = an * bd;
      den = ad * bn;
    }
    const simplified = simplify(num, den);
    setResult({
      num,
      den,
      simplified,
      decimal: num / den
    });
  }, [aNum, aDen, bNum, bDen, op]);

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Fraction Calculator</h2>
        <p className="calculator-description">Add, subtract, multiply or divide fractions</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="edu-row">
            <div className="input-group">
              <label className="input-label">Fraction A</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={aNum} onChange={(e) => setANum(e.target.value)} />
                <span className="input-suffix">/</span>
                <input className="calculator-input" type="number" value={aDen} onChange={(e) => setADen(e.target.value)} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Operation</label>
              <div className="input-wrapper">
                <select className="calculator-input" value={op} onChange={(e) => setOp(e.target.value)}>
                  <option value="add">+</option>
                  <option value="sub">−</option>
                  <option value="mul">×</option>
                  <option value="div">÷</option>
                </select>
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Fraction B</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={bNum} onChange={(e) => setBNum(e.target.value)} />
                <span className="input-suffix">/</span>
                <input className="calculator-input" type="number" value={bDen} onChange={(e) => setBDen(e.target.value)} />
              </div>
            </div>
          </div>
        </div>
        {result && (
          <div className="calculator-results">
            <div className="result-card primary">
              <div className="result-label">Result</div>
              <div className="result-value primary-value">
                {result.simplified.num}/{result.simplified.den}
              </div>
            </div>
            <div className="edu-grid">
              <div className="result-card">
                <div className="result-label">Decimal</div>
                <div className="result-value">{result.decimal.toFixed(4)}</div>
              </div>
              <div className="result-card">
                <div className="result-label">Unsimplified</div>
                <div className="result-value">
                  {result.num}/{result.den}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FractionCalculator;
