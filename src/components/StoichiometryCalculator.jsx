import { useState } from 'react';
import { periodicTable, parseFormula, calculateMolarMass, AVOGADRO } from '../data/periodicTable';
import './EducationCalculator.css';

const StoichiometryCalculator = () => {
    const [formula, setFormula] = useState('H2O');
    const [inputType, setInputType] = useState('mass'); // mass, moles, particles
    const [inputValue, setInputValue] = useState(18);
    const [result, setResult] = useState(null);

    const calculate = () => {
        try {
            const elements = parseFormula(formula);
            const molarMass = calculateMolarMass(elements);
            if (!molarMass) {
                setResult({ error: "Invalid formula or unknown element" });
                return;
            }

            const val = parseFloat(inputValue);
            if (isNaN(val) || val < 0) {
                setResult({ error: "Invalid input value" });
                return;
            }

            let moles, mass, particles;

            if (inputType === 'mass') {
                mass = val;
                moles = mass / molarMass;
                particles = moles * AVOGADRO;
            } else if (inputType === 'moles') {
                moles = val;
                mass = moles * molarMass;
                particles = moles * AVOGADRO;
            } else if (inputType === 'particles') {
                particles = val;
                moles = particles / AVOGADRO;
                mass = moles * molarMass;
            }

            setResult({
                formula,
                molarMass,
                mass,
                moles,
                particles
            });
        } catch (e) {
            setResult({ error: "Calculation error" });
        }
    };

    const formatScientific = (num) => {
        if (num === 0) return '0';
        const exp = Math.floor(Math.log10(Math.abs(num)));
        if (exp > 6 || exp < -3) {
            return num.toExponential(4);
        }
        return num.toFixed(4);
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Stoichiometry Calculator</h2>
                <p className="calculator-description">Convert between mass, moles, and particles</p>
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
                                style={{ fontFamily: 'monospace' }}
                            />
                        </div>
                    </div>
                    <div className="edu-row">
                        <div className="input-group">
                            <label className="input-label">Input Type</label>
                            <div className="input-wrapper">
                                <select className="calculator-input" value={inputType} onChange={(e) => setInputType(e.target.value)}>
                                    <option value="mass">Mass (grams)</option>
                                    <option value="moles">Moles</option>
                                    <option value="particles">Particles</option>
                                </select>
                            </div>
                        </div>
                        <div className="input-group">
                            <label className="input-label">Value</label>
                            <div className="input-wrapper">
                                <input className="calculator-input" type="number" value={inputValue} onChange={(e) => setInputValue(e.target.value)} />
                            </div>
                        </div>
                    </div>
                    <button onClick={calculate} className="edu-action">Convert</button>
                </div>

                {result && (
                    <div className="calculator-results">
                        {result.error ? (
                            <div className="result-card error">{result.error}</div>
                        ) : (
                            <div className="edu-grid">
                                <div className="result-card">
                                    <div className="result-label">Molar Mass</div>
                                    <div className="result-value">{result.molarMass.toFixed(3)} g/mol</div>
                                </div>
                                <div className="result-card primary">
                                    <div className="result-label">Mass</div>
                                    <div className="result-value primary-value">{formatScientific(result.mass)} g</div>
                                </div>
                                <div className="result-card primary">
                                    <div className="result-label">Moles</div>
                                    <div className="result-value primary-value">{formatScientific(result.moles)} mol</div>
                                </div>
                                <div className="result-card primary">
                                    <div className="result-label">Particles</div>
                                    <div className="result-value primary-value">{formatScientific(result.particles)}</div>
                                    <div className="result-meta">molecules/atoms</div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default StoichiometryCalculator;
