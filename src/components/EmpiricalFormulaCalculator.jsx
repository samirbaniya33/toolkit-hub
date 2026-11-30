import { useState } from 'react';
import { periodicTable } from '../data/periodicTable';
import './EducationCalculator.css';

const EmpiricalFormulaCalculator = () => {
    const [elements, setElements] = useState([
        { symbol: 'C', percent: 40.0 },
        { symbol: 'H', percent: 6.7 },
        { symbol: 'O', percent: 53.3 }
    ]);
    const [molarMassKnown, setMolarMassKnown] = useState('');
    const [result, setResult] = useState(null);

    const addElement = () => {
        setElements([...elements, { symbol: '', percent: 0 }]);
    };

    const removeElement = (idx) => {
        setElements(elements.filter((_, i) => i !== idx));
    };

    const updateElement = (idx, field, value) => {
        const newElements = [...elements];
        newElements[idx][field] = value;
        setElements(newElements);
    };

    const gcd = (a, b) => b < 0.001 ? a : gcd(b, a % b);
    const gcdArray = (arr) => arr.reduce((a, b) => gcd(a, b));

    const calculate = () => {
        try {
            // Validate elements
            const validElements = elements.filter(e => e.symbol && periodicTable[e.symbol] && e.percent > 0);
            if (validElements.length === 0) {
                setResult({ error: "No valid elements" });
                return;
            }

            // Calculate moles of each element (assume 100g sample)
            const moles = validElements.map(e => ({
                symbol: e.symbol,
                percent: parseFloat(e.percent),
                atomicMass: periodicTable[e.symbol].atomicMass,
                moles: parseFloat(e.percent) / periodicTable[e.symbol].atomicMass
            }));

            // Find smallest mole value
            const minMoles = Math.min(...moles.map(m => m.moles));

            // Divide by smallest to get ratios
            moles.forEach(m => {
                m.ratio = m.moles / minMoles;
            });

            // Round ratios to nearest 0.5 and then to whole numbers
            // Multiply if needed to get whole numbers
            let multiplier = 1;
            for (let mult = 1; mult <= 6; mult++) {
                let allWhole = true;
                for (const m of moles) {
                    const scaled = m.ratio * mult;
                    if (Math.abs(scaled - Math.round(scaled)) > 0.1) {
                        allWhole = false;
                        break;
                    }
                }
                if (allWhole) {
                    multiplier = mult;
                    break;
                }
            }

            moles.forEach(m => {
                m.subscript = Math.round(m.ratio * multiplier);
            });

            // Build empirical formula
            let empiricalFormula = '';
            let empiricalMass = 0;
            moles.forEach(m => {
                empiricalFormula += m.symbol;
                if (m.subscript > 1) empiricalFormula += m.subscript;
                empiricalMass += periodicTable[m.symbol].atomicMass * m.subscript;
            });

            // Molecular formula if molar mass known
            let molecularFormula = empiricalFormula;
            let molecularMultiplier = 1;
            if (molarMassKnown && parseFloat(molarMassKnown) > 0) {
                molecularMultiplier = Math.round(parseFloat(molarMassKnown) / empiricalMass);
                if (molecularMultiplier > 1) {
                    molecularFormula = moles.map(m =>
                        m.symbol + (m.subscript * molecularMultiplier > 1 ? m.subscript * molecularMultiplier : '')
                    ).join('');
                }
            }

            setResult({
                steps: moles,
                empiricalFormula,
                empiricalMass,
                molecularFormula,
                molecularMultiplier
            });
        } catch (e) {
            setResult({ error: "Calculation error" });
        }
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Empirical & Molecular Formula Calculator</h2>
                <p className="calculator-description">From percent composition</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="input-group">
                        <label className="input-label">Elements and Percent Composition</label>
                        {elements.map((el, idx) => (
                            <div key={idx} className="edu-row" style={{ alignItems: 'center', marginBottom: '8px', gap: '10px' }}>
                                <div className="input-wrapper" style={{ flex: 1 }}>
                                    <input
                                        className="calculator-input"
                                        value={el.symbol}
                                        onChange={(e) => updateElement(idx, 'symbol', e.target.value)}
                                        placeholder="Symbol (e.g. C)"
                                    />
                                </div>
                                <div className="input-wrapper" style={{ flex: 1 }}>
                                    <input
                                        className="calculator-input"
                                        type="number"
                                        value={el.percent}
                                        onChange={(e) => updateElement(idx, 'percent', e.target.value)}
                                        placeholder="Percent"
                                    />
                                    <span className="input-suffix">%</span>
                                </div>
                                {elements.length > 1 && (
                                    <button
                                        onClick={() => removeElement(idx)}
                                        style={{
                                            background: '#fff0f0',
                                            border: '1px solid #ffcdd2',
                                            color: '#d32f2f',
                                            borderRadius: '8px',
                                            width: '42px',
                                            height: '42px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            cursor: 'pointer',
                                            fontSize: '20px',
                                            flexShrink: 0,
                                            transition: 'all 0.2s'
                                        }}
                                        title="Remove Element"
                                        onMouseOver={(e) => e.target.style.background = '#ffebee'}
                                        onMouseOut={(e) => e.target.style.background = '#fff0f0'}
                                    >
                                        ×
                                    </button>
                                )}
                            </div>
                        ))}
                        <button
                            onClick={addElement}
                            className="edu-action secondary"
                            style={{
                                width: '100%',
                                marginTop: '8px'
                            }}
                        >
                            + Add Another Element
                        </button>
                    </div>

                    <div className="input-group">
                        <label className="input-label">Known Molar Mass (Optional)</label>
                        <div className="input-wrapper">
                            <input
                                className="calculator-input"
                                type="number"
                                value={molarMassKnown}
                                onChange={(e) => setMolarMassKnown(e.target.value)}
                                placeholder="e.g. 180.16"
                            />
                            <span className="input-suffix">g/mol</span>
                        </div>
                        <div className="edu-note">Required for Molecular Formula calculation</div>
                    </div>

                    <button onClick={calculate} className="edu-action" style={{ marginTop: '10px' }}>
                        Calculate Formula
                    </button>
                </div>

                {result && (
                    <div className="calculator-results">
                        {result.error ? (
                            <div className="result-card error">{result.error}</div>
                        ) : (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Empirical Formula</div>
                                    <div className="result-value primary-value" style={{ fontFamily: 'serif', fontSize: '1.5em' }}>{result.empiricalFormula}</div>
                                    <div className="result-meta">Mass: {result.empiricalMass.toFixed(2)} g/mol</div>
                                </div>
                                {result.molecularMultiplier > 1 && (
                                    <div className="result-card primary">
                                        <div className="result-label">Molecular Formula</div>
                                        <div className="result-value primary-value" style={{ fontFamily: 'serif', fontSize: '1.5em' }}>{result.molecularFormula}</div>
                                        <div className="result-meta">n = {result.molecularMultiplier}</div>
                                    </div>
                                )}
                                <div className="result-card full-width">
                                    <div className="result-label">Calculation Steps</div>
                                    <table style={{ width: '100%', fontSize: '0.85em', borderCollapse: 'collapse', marginTop: '8px' }}>
                                        <thead>
                                            <tr style={{ background: '#f0f0f0' }}>
                                                <th style={{ padding: '6px', border: '1px solid #ddd' }}>Element</th>
                                                <th style={{ padding: '6px', border: '1px solid #ddd' }}>%</th>
                                                <th style={{ padding: '6px', border: '1px solid #ddd' }}>Moles</th>
                                                <th style={{ padding: '6px', border: '1px solid #ddd' }}>Ratio</th>
                                                <th style={{ padding: '6px', border: '1px solid #ddd' }}>Subscript</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {result.steps.map((s, i) => (
                                                <tr key={i}>
                                                    <td style={{ padding: '6px', border: '1px solid #ddd' }}>{s.symbol}</td>
                                                    <td style={{ padding: '6px', border: '1px solid #ddd' }}>{s.percent.toFixed(2)}</td>
                                                    <td style={{ padding: '6px', border: '1px solid #ddd' }}>{s.moles.toFixed(4)}</td>
                                                    <td style={{ padding: '6px', border: '1px solid #ddd' }}>{s.ratio.toFixed(2)}</td>
                                                    <td style={{ padding: '6px', border: '1px solid #ddd', fontWeight: 'bold' }}>{s.subscript}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default EmpiricalFormulaCalculator;
