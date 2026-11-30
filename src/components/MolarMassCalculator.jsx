import { useState } from 'react';
import { periodicTable, parseFormula, calculateMolarMass, AVOGADRO } from '../data/periodicTable';
import './EducationCalculator.css';

const MolarMassCalculator = () => {
    const [formula, setFormula] = useState('H2O');
    const [result, setResult] = useState(null);

    const calculate = () => {
        try {
            const elements = parseFormula(formula);
            if (Object.keys(elements).length === 0) {
                setResult({ error: "Invalid formula" });
                return;
            }

            const molarMass = calculateMolarMass(elements);
            if (molarMass === null) {
                setResult({ error: "Unknown element in formula" });
                return;
            }

            // Build breakdown
            const breakdown = [];
            for (const sym in elements) {
                const el = periodicTable[sym];
                const count = elements[sym];
                const mass = el.atomicMass * count;
                const percent = (mass / molarMass) * 100;
                breakdown.push({
                    symbol: sym,
                    name: el.name,
                    count,
                    atomicMass: el.atomicMass,
                    totalMass: mass,
                    percent
                });
            }

            setResult({
                formula,
                molarMass,
                breakdown
            });
        } catch (e) {
            setResult({ error: "Parse error" });
        }
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Molar Mass Calculator</h2>
                <p className="calculator-description">Enter a chemical formula (e.g., H2O, NaCl, Ca(OH)2)</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="input-group">
                        <label className="input-label">Chemical Formula</label>
                        <div className="input-wrapper">
                            <input
                                value={formula}
                                onChange={(e) => setFormula(e.target.value)}
                                className="calculator-input"
                                placeholder="H2O, NaCl, Ca(OH)2"
                                style={{ fontFamily: 'monospace', fontSize: '1.2em' }}
                            />
                        </div>
                    </div>
                    <button onClick={calculate} className="edu-action">Calculate</button>
                </div>

                {result && (
                    <div className="calculator-results">
                        {result.error ? (
                            <div className="result-card error">{result.error}</div>
                        ) : (
                            <>
                                <div className="result-card primary">
                                    <div className="result-label">Molar Mass of {result.formula}</div>
                                    <div className="result-value primary-value">{result.molarMass.toFixed(4)} g/mol</div>
                                </div>

                                <div className="result-card full-width">
                                    <div className="result-label">Composition Breakdown</div>
                                    <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch', marginTop: '10px' }}>
                                        <table style={{ width: '100%', minWidth: '400px', borderCollapse: 'collapse', fontSize: '0.9em' }}>
                                            <thead>
                                                <tr style={{ background: '#f0f0f0' }}>
                                                    <th style={{ padding: '8px', border: '1px solid #ddd', whiteSpace: 'nowrap' }}>Element</th>
                                                    <th style={{ padding: '8px', border: '1px solid #ddd', whiteSpace: 'nowrap' }}>Count</th>
                                                    <th style={{ padding: '8px', border: '1px solid #ddd', whiteSpace: 'nowrap' }}>Atomic Mass</th>
                                                    <th style={{ padding: '8px', border: '1px solid #ddd', whiteSpace: 'nowrap' }}>Mass</th>
                                                    <th style={{ padding: '8px', border: '1px solid #ddd', whiteSpace: 'nowrap' }}>%</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {result.breakdown.map((el, i) => (
                                                    <tr key={i}>
                                                        <td style={{ padding: '8px', border: '1px solid #ddd', whiteSpace: 'nowrap' }}>{el.symbol} ({el.name})</td>
                                                        <td style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'center' }}>{el.count}</td>
                                                        <td style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'right' }}>{el.atomicMass.toFixed(3)}</td>
                                                        <td style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'right' }}>{el.totalMass.toFixed(3)}</td>
                                                        <td style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'right' }}>{el.percent.toFixed(2)}%</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MolarMassCalculator;
