import { useState } from 'react';
import { parseFormula, calculateMolarMass } from '../data/periodicTable';
import './EducationCalculator.css';

const YieldCalculator = () => {
    const [mode, setMode] = useState('yield'); // yield, limiting

    // Yield mode
    const [productFormula, setProductFormula] = useState('H2O');
    const [theoreticalMass, setTheoreticalMass] = useState(36);
    const [actualMass, setActualMass] = useState(32);

    // Limiting reagent mode
    const [reagent1Formula, setReagent1Formula] = useState('H2');
    const [reagent1Mass, setReagent1Mass] = useState(4);
    const [reagent1Coeff, setReagent1Coeff] = useState(2);
    const [reagent2Formula, setReagent2Formula] = useState('O2');
    const [reagent2Mass, setReagent2Mass] = useState(32);
    const [reagent2Coeff, setReagent2Coeff] = useState(1);
    const [productCoeff, setProductCoeff] = useState(2);

    const [result, setResult] = useState(null);

    const calculate = () => {
        if (mode === 'yield') {
            const theoretical = parseFloat(theoreticalMass);
            const actual = parseFloat(actualMass);

            if (isNaN(theoretical) || isNaN(actual) || theoretical <= 0) {
                setResult({ error: "Invalid mass values" });
                return;
            }

            const percentYield = (actual / theoretical) * 100;

            // Also calculate molar mass of product
            const elements = parseFormula(productFormula);
            const molarMass = calculateMolarMass(elements);
            const theoreticalMoles = molarMass ? theoretical / molarMass : null;

            setResult({
                mode: 'yield',
                percentYield,
                theoretical,
                actual,
                molarMass,
                theoreticalMoles
            });

        } else if (mode === 'limiting') {
            // Parse reagents
            const el1 = parseFormula(reagent1Formula);
            const el2 = parseFormula(reagent2Formula);
            const elProd = parseFormula(productFormula);

            const mm1 = calculateMolarMass(el1);
            const mm2 = calculateMolarMass(el2);
            const mmProd = calculateMolarMass(elProd);

            if (!mm1 || !mm2 || !mmProd) {
                setResult({ error: "Invalid formula(s)" });
                return;
            }

            const mass1 = parseFloat(reagent1Mass);
            const mass2 = parseFloat(reagent2Mass);
            const coeff1 = parseFloat(reagent1Coeff);
            const coeff2 = parseFloat(reagent2Coeff);
            const coeffProd = parseFloat(productCoeff);

            // Calculate moles
            const moles1 = mass1 / mm1;
            const moles2 = mass2 / mm2;

            // Calculate moles available per reaction (divide by coefficient)
            const molesPerReaction1 = moles1 / coeff1;
            const molesPerReaction2 = moles2 / coeff2;

            // Limiting reagent is the one with fewer moles per reaction
            let limiting, excess, limitingMoles;
            if (molesPerReaction1 < molesPerReaction2) {
                limiting = { formula: reagent1Formula, moles: moles1, coeff: coeff1 };
                excess = { formula: reagent2Formula, moles: moles2, coeff: coeff2 };
                limitingMoles = molesPerReaction1;
            } else {
                limiting = { formula: reagent2Formula, moles: moles2, coeff: coeff2 };
                excess = { formula: reagent1Formula, moles: moles1, coeff: coeff1 };
                limitingMoles = molesPerReaction2;
            }

            // Theoretical yield of product
            const theoreticalMolesProd = limitingMoles * coeffProd;
            const theoreticalMassProd = theoreticalMolesProd * mmProd;

            // Excess reagent remaining
            const excessUsedMoles = limitingMoles * excess.coeff;
            const excessRemainingMoles = excess.moles - excessUsedMoles;

            setResult({
                mode: 'limiting',
                limiting,
                excess,
                theoreticalMolesProd,
                theoreticalMassProd,
                excessRemainingMoles,
                productFormula,
                mmProd
            });
        }
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Yield & Limiting Reagent Calculator</h2>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="edu-row" style={{ justifyContent: 'center', marginBottom: '16px' }}>
                        <button
                            className={`edu-action ${mode === 'yield' ? '' : 'secondary'}`}
                            onClick={() => { setMode('yield'); setResult(null); }}
                            style={mode === 'yield' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}
                        >
                            Percent Yield
                        </button>
                        <button
                            className={`edu-action ${mode === 'limiting' ? '' : 'secondary'}`}
                            onClick={() => { setMode('limiting'); setResult(null); }}
                            style={mode === 'limiting' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}
                        >
                            Limiting Reagent
                        </button>
                    </div>

                    {mode === 'yield' && (
                        <>
                            <div className="input-group">
                                <label className="input-label">Product Formula</label>
                                <div className="input-wrapper">
                                    <input className="calculator-input" value={productFormula} onChange={(e) => setProductFormula(e.target.value)} style={{ fontFamily: 'monospace' }} />
                                </div>
                            </div>
                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">Theoretical Yield (g)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={theoreticalMass} onChange={(e) => setTheoreticalMass(e.target.value)} />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Actual Yield (g)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={actualMass} onChange={(e) => setActualMass(e.target.value)} />
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    {mode === 'limiting' && (
                        <>
                            <div className="result-card" style={{ marginBottom: '20px', padding: '15px' }}>
                                <div className="result-label">Chemical Equation</div>
                                <div className="result-value" style={{ fontFamily: 'serif', fontSize: '1.2em' }}>
                                    {reagent1Coeff}{reagent1Formula} + {reagent2Coeff}{reagent2Formula} → {productCoeff}{productFormula}
                                </div>
                            </div>

                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">Reagent 1</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" value={reagent1Formula} onChange={(e) => setReagent1Formula(e.target.value)} style={{ fontFamily: 'monospace' }} placeholder="Formula" />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Mass (g)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={reagent1Mass} onChange={(e) => setReagent1Mass(e.target.value)} />
                                    </div>
                                </div>
                                <div className="input-group" style={{ flex: '0 0 80px' }}>
                                    <label className="input-label">Coeff</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={reagent1Coeff} onChange={(e) => setReagent1Coeff(e.target.value)} min="1" />
                                    </div>
                                </div>
                            </div>

                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">Reagent 2</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" value={reagent2Formula} onChange={(e) => setReagent2Formula(e.target.value)} style={{ fontFamily: 'monospace' }} placeholder="Formula" />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="input-label">Mass (g)</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={reagent2Mass} onChange={(e) => setReagent2Mass(e.target.value)} />
                                    </div>
                                </div>
                                <div className="input-group" style={{ flex: '0 0 80px' }}>
                                    <label className="input-label">Coeff</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={reagent2Coeff} onChange={(e) => setReagent2Coeff(e.target.value)} min="1" />
                                    </div>
                                </div>
                            </div>

                            <div className="edu-row">
                                <div className="input-group">
                                    <label className="input-label">Product</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" value={productFormula} onChange={(e) => setProductFormula(e.target.value)} style={{ fontFamily: 'monospace' }} placeholder="Formula" />
                                    </div>
                                </div>
                                <div className="input-group" style={{ flex: '0 0 80px' }}>
                                    <label className="input-label">Coeff</label>
                                    <div className="input-wrapper">
                                        <input className="calculator-input" type="number" value={productCoeff} onChange={(e) => setProductCoeff(e.target.value)} min="1" />
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    <button onClick={calculate} className="edu-action" style={{ marginTop: '10px' }}>Calculate</button>
                </div>

                {result && (
                    <div className="calculator-results">
                        {result.error ? (
                            <div className="result-card error">{result.error}</div>
                        ) : result.mode === 'yield' ? (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Percent Yield</div>
                                    <div className="result-value primary-value">{result.percentYield.toFixed(2)}%</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Theoretical</div>
                                    <div className="result-value">{result.theoretical} g</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Actual</div>
                                    <div className="result-value">{result.actual} g</div>
                                </div>
                            </div>
                        ) : (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Limiting Reagent</div>
                                    <div className="result-value primary-value" style={{ fontFamily: 'serif', fontSize: '1.3em' }}>{result.limiting.formula}</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Excess Reagent</div>
                                    <div className="result-value">{result.excess.formula}</div>
                                    <div className="result-meta">{result.excessRemainingMoles.toFixed(4)} mol remaining</div>
                                </div>
                                <div className="result-card primary">
                                    <div className="result-label">Theoretical Yield of {result.productFormula}</div>
                                    <div className="result-value primary-value">{result.theoreticalMassProd.toFixed(4)} g</div>
                                    <div className="result-meta">{result.theoreticalMolesProd.toFixed(4)} mol</div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default YieldCalculator;
