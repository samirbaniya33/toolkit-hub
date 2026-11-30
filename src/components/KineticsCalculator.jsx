import { useState } from 'react';
import './EducationCalculator.css';

const KineticsCalculator = () => {
    const [mode, setMode] = useState('rate'); // rate, first, second, halflife, arrhenius

    // Rate Law: rate = k[A]^m[B]^n
    const [rateConstant, setRateConstant] = useState(0.1);
    const [concA, setConcA] = useState(1.0);
    const [concB, setConcB] = useState(1.0);
    const [orderA, setOrderA] = useState(1);
    const [orderB, setOrderB] = useState(0);

    // First/Second Order
    const [initialConc, setInitialConc] = useState(1.0);
    const [time, setTime] = useState(10);
    const [k, setK] = useState(0.1);

    // Arrhenius: k = A·e^(-Ea/RT)
    const [activationEnergy, setActivationEnergy] = useState(50); // kJ/mol
    const [preExpFactor, setPreExpFactor] = useState(1e10); // A
    const [temp1, setTemp1] = useState(300); // K
    const [temp2, setTemp2] = useState(350); // K
    const [k1, setK1] = useState(0.01); // rate constant at T1

    const [result, setResult] = useState(null);

    const R = 8.314; // J/(mol·K)

    const calculate = () => {
        if (mode === 'rate') {
            const kVal = parseFloat(rateConstant);
            const A = parseFloat(concA);
            const B = parseFloat(concB);
            const m = parseFloat(orderA);
            const n = parseFloat(orderB);

            // rate = k[A]^m[B]^n
            const rate = kVal * Math.pow(A, m) * Math.pow(B, n);
            const overallOrder = m + n;

            setResult({
                mode: 'rate',
                rate,
                rateConstant: kVal,
                overallOrder,
                rateExpression: `rate = k[A]^${m}${n > 0 ? `[B]^${n}` : ''}`
            });
        } else if (mode === 'first') {
            const A0 = parseFloat(initialConc);
            const t = parseFloat(time);
            const kVal = parseFloat(k);

            // First order: [A] = [A]₀·e^(-kt)
            // ln[A] = ln[A]₀ - kt
            const At = A0 * Math.exp(-kVal * t);
            const halfLife = Math.log(2) / kVal;
            const percentRemaining = (At / A0) * 100;

            setResult({
                mode: 'first',
                At,
                A0,
                t,
                k: kVal,
                halfLife,
                percentRemaining,
                integratedLaw: '[A] = [A]₀·e^(-kt)'
            });
        } else if (mode === 'second') {
            const A0 = parseFloat(initialConc);
            const t = parseFloat(time);
            const kVal = parseFloat(k);

            // Second order: 1/[A] = 1/[A]₀ + kt
            const At = 1 / (1 / A0 + kVal * t);
            const halfLife = 1 / (kVal * A0);
            const percentRemaining = (At / A0) * 100;

            setResult({
                mode: 'second',
                At,
                A0,
                t,
                k: kVal,
                halfLife,
                percentRemaining,
                integratedLaw: '1/[A] = 1/[A]₀ + kt'
            });
        } else if (mode === 'halflife') {
            const A0 = parseFloat(initialConc);
            const kVal = parseFloat(k);
            const order = parseFloat(orderA);

            let halfLife, formula;
            if (order === 0) {
                halfLife = A0 / (2 * kVal);
                formula = 't₁/₂ = [A]₀ / 2k';
            } else if (order === 1) {
                halfLife = Math.log(2) / kVal;
                formula = 't₁/₂ = ln(2) / k = 0.693 / k';
            } else if (order === 2) {
                halfLife = 1 / (kVal * A0);
                formula = 't₁/₂ = 1 / (k[A]₀)';
            } else {
                halfLife = (Math.pow(2, order - 1) - 1) / (kVal * (order - 1) * Math.pow(A0, order - 1));
                formula = 'General nth order formula';
            }

            setResult({
                mode: 'halflife',
                halfLife,
                order,
                k: kVal,
                A0,
                formula
            });
        } else if (mode === 'arrhenius') {
            const Ea = parseFloat(activationEnergy) * 1000; // Convert to J/mol
            const A = parseFloat(preExpFactor);
            const T1 = parseFloat(temp1);
            const T2 = parseFloat(temp2);

            // k = A·e^(-Ea/RT)
            const k1Calc = A * Math.exp(-Ea / (R * T1));
            const k2Calc = A * Math.exp(-Ea / (R * T2));

            // Two-point form: ln(k2/k1) = (Ea/R)(1/T1 - 1/T2)
            const ratio = k2Calc / k1Calc;

            // Calculate Ea from two rate constants
            const k1Val = parseFloat(k1);
            const EaFromK = R * Math.log(k2Calc / k1Val) / (1 / T1 - 1 / T2) / 1000; // kJ/mol

            setResult({
                mode: 'arrhenius',
                k1: k1Calc,
                k2: k2Calc,
                ratio,
                Ea: parseFloat(activationEnergy),
                A,
                T1,
                T2,
                equation: 'k = A·e^(-Eₐ/RT)'
            });
        }
    };

    const formatScientific = (num) => {
        if (Math.abs(num) < 0.001 || Math.abs(num) > 10000) {
            return num.toExponential(4);
        }
        return num.toFixed(6);
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Chemical Kinetics Calculator</h2>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="edu-row" style={{ justifyContent: 'center', marginBottom: '16px' }}>
                        <button className={`edu-action ${mode === 'rate' ? '' : 'secondary'}`} onClick={() => { setMode('rate'); setResult(null); }} style={mode === 'rate' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Rate Law</button>
                        <button className={`edu-action ${mode === 'first' ? '' : 'secondary'}`} onClick={() => { setMode('first'); setResult(null); }} style={mode === 'first' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>1st Order</button>
                        <button className={`edu-action ${mode === 'second' ? '' : 'secondary'}`} onClick={() => { setMode('second'); setResult(null); }} style={mode === 'second' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>2nd Order</button>
                        <button className={`edu-action ${mode === 'halflife' ? '' : 'secondary'}`} onClick={() => { setMode('halflife'); setResult(null); }} style={mode === 'halflife' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Half-Life</button>
                        <button className={`edu-action ${mode === 'arrhenius' ? '' : 'secondary'}`} onClick={() => { setMode('arrhenius'); setResult(null); }} style={mode === 'arrhenius' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Arrhenius</button>
                    </div>

                    {mode === 'rate' && (
                        <>
                            <div className="edu-note">rate = k[A][B]ⁿ</div>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">Rate constant k</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={rateConstant} onChange={(e) => setRateConstant(e.target.value)} step="0.01" />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">[A] (M)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={concA} onChange={(e) => setConcA(e.target.value)} step="0.1" />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Order m</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={orderA} onChange={(e) => setOrderA(e.target.value)} min="0" />
                                    </div>
                                </div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">[B] (M)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={concB} onChange={(e) => setConcB(e.target.value)} step="0.1" />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Order n</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={orderB} onChange={(e) => setOrderB(e.target.value)} min="0" />
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    {(mode === 'first' || mode === 'second') && (
                        <>
                            <div className="edu-note">
                                {mode === 'first' ? '[A] = [A]₀·e^(-kt)' : '1/[A] = 1/[A]₀ + kt'}
                            </div>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">[A]₀ (M)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={initialConc} onChange={(e) => setInitialConc(e.target.value)} step="0.1" />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">k (rate constant)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={k} onChange={(e) => setK(e.target.value)} step="0.01" />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Time t</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={time} onChange={(e) => setTime(e.target.value)} />
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    {mode === 'halflife' && (
                        <>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">Reaction Order</label>
                                    <div className="input-wrapper">
                                        <select className="calculator-input" value={orderA} onChange={(e) => setOrderA(e.target.value)}>
                                            <option value="0">Zero Order</option>
                                            <option value="1">First Order</option>
                                            <option value="2">Second Order</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">k (rate constant)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={k} onChange={(e) => setK(e.target.value)} step="0.01" />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">[A]₀ (M)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={initialConc} onChange={(e) => setInitialConc(e.target.value)} step="0.1" />
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    {mode === 'arrhenius' && (
                        <>
                            <div className="edu-note">k = A·e^(-Eₐ/RT)</div>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">Eₐ (kJ/mol)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={activationEnergy} onChange={(e) => setActivationEnergy(e.target.value)} />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">A (pre-exponential)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={preExpFactor} onChange={(e) => setPreExpFactor(e.target.value)} />
                                    </div>
                                </div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">T₁ (K)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={temp1} onChange={(e) => setTemp1(e.target.value)} />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">T₂ (K)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={temp2} onChange={(e) => setTemp2(e.target.value)} />
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    <button onClick={calculate} className="edu-action" style={{ marginTop: '15px' }}>Calculate</button>
                </div>

                {result && (
                    <div className="calculator-results">
                        <div className="edu-grid">
                            {result.mode === 'rate' && (
                                <>
                                    <div className="result-card primary">
                                        <div className="result-label">Reaction Rate</div>
                                        <div className="result-value primary-value">{formatScientific(result.rate)} M/s</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Overall Order</div>
                                        <div className="result-value">{result.overallOrder}</div>
                                    </div>
                                    <div className="result-card full-width">
                                        <div className="result-label">Rate Expression</div>
                                        <div className="result-value" style={{ fontFamily: 'serif' }}>{result.rateExpression}</div>
                                    </div>
                                </>
                            )}
                            {(result.mode === 'first' || result.mode === 'second') && (
                                <>
                                    <div className="result-card primary">
                                        <div className="result-label">[A] at t = {result.t}</div>
                                        <div className="result-value primary-value">{formatScientific(result.At)} M</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Half-Life (t₁/₂)</div>
                                        <div className="result-value">{formatScientific(result.halfLife)}</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">% Remaining</div>
                                        <div className="result-value">{result.percentRemaining.toFixed(2)}%</div>
                                    </div>
                                    <div className="result-card full-width">
                                        <div className="result-label">Integrated Rate Law</div>
                                        <div className="result-value" style={{ fontFamily: 'serif' }}>{result.integratedLaw}</div>
                                    </div>
                                </>
                            )}
                            {result.mode === 'halflife' && (
                                <>
                                    <div className="result-card primary">
                                        <div className="result-label">Half-Life (t₁/₂)</div>
                                        <div className="result-value primary-value">{formatScientific(result.halfLife)}</div>
                                    </div>
                                    <div className="result-card full-width">
                                        <div className="result-label">Formula Used</div>
                                        <div className="result-value" style={{ fontFamily: 'serif' }}>{result.formula}</div>
                                    </div>
                                </>
                            )}
                            {result.mode === 'arrhenius' && (
                                <>
                                    <div className="result-card">
                                        <div className="result-label">k at T₁ = {result.T1} K</div>
                                        <div className="result-value">{formatScientific(result.k1)}</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">k at T₂ = {result.T2} K</div>
                                        <div className="result-value">{formatScientific(result.k2)}</div>
                                    </div>
                                    <div className="result-card primary">
                                        <div className="result-label">k₂/k₁ Ratio</div>
                                        <div className="result-value primary-value">{result.ratio.toFixed(4)}</div>
                                    </div>
                                    <div className="result-card full-width">
                                        <div className="result-label">Arrhenius Equation</div>
                                        <div className="result-value" style={{ fontFamily: 'serif' }}>{result.equation}</div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                )}

                <div style={{ marginTop: '20px', padding: '15px', background: '#f5f5f5', borderRadius: '8px', fontSize: '0.85em' }}>
                    <h4 style={{ margin: '0 0 10px 0' }}>Kinetics Formulas Summary</h4>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead><tr style={{ background: '#e0e0e0' }}><th style={{ padding: '6px' }}>Order</th><th style={{ padding: '6px' }}>Rate Law</th><th style={{ padding: '6px' }}>Integrated</th><th style={{ padding: '6px' }}>t₁/₂</th></tr></thead>
                        <tbody>
                            <tr><td style={{ padding: '6px', border: '1px solid #ddd' }}>0</td><td style={{ padding: '6px', border: '1px solid #ddd' }}>rate = k</td><td style={{ padding: '6px', border: '1px solid #ddd' }}>[A] = [A]₀ - kt</td><td style={{ padding: '6px', border: '1px solid #ddd' }}>[A]₀/2k</td></tr>
                            <tr><td style={{ padding: '6px', border: '1px solid #ddd' }}>1</td><td style={{ padding: '6px', border: '1px solid #ddd' }}>rate = k[A]</td><td style={{ padding: '6px', border: '1px solid #ddd' }}>ln[A] = ln[A]₀ - kt</td><td style={{ padding: '6px', border: '1px solid #ddd' }}>0.693/k</td></tr>
                            <tr><td style={{ padding: '6px', border: '1px solid #ddd' }}>2</td><td style={{ padding: '6px', border: '1px solid #ddd' }}>rate = k[A]²</td><td style={{ padding: '6px', border: '1px solid #ddd' }}>1/[A] = 1/[A]₀ + kt</td><td style={{ padding: '6px', border: '1px solid #ddd' }}>1/(k[A]₀)</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default KineticsCalculator;
