import { useState, useEffect } from 'react';
import './EducationCalculator.css';

const BayesianCalculator = () => {
    const [pA, setPA] = useState(0.01);        // Prior P(A)
    const [pB_A, setPB_A] = useState(0.99);    // Sensitivity P(B|A)
    const [pB_notA, setPB_notA] = useState(0.05); // False Positive Rate P(B|not A)
    const [result, setResult] = useState(null);

    const calculate = () => {
        const prior = parseFloat(pA);
        const sensitivity = parseFloat(pB_A);
        const falsePositive = parseFloat(pB_notA);

        if ([prior, sensitivity, falsePositive].some(v => isNaN(v) || v < 0 || v > 1)) {
            setResult({ error: "Probabilities must be between 0 and 1" });
            return;
        }

        const pNotA = 1 - prior;
        const pB = (sensitivity * prior) + (falsePositive * pNotA);

        // P(A|B) = P(B|A) * P(A) / P(B)
        const posterior = (sensitivity * prior) / pB;

        setResult({
            posterior,
            pB
        });
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Bayesian Probability Calculator</h2>
                <p className="calculator-description">Calculate Posterior Probability P(A|B) using Bayes' Theorem</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="input-group">
                        <label>Prior Probability P(A)</label>
                        <input className="calculator-input" type="number" step="0.01" value={pA} onChange={(e) => setPA(e.target.value)} />
                        <small>Prevalence or Base Rate</small>
                    </div>
                    <div className="edu-row">
                        <div className="input-group">
                            <label>Sensitivity P(B|A)</label>
                            <input className="calculator-input" type="number" step="0.01" value={pB_A} onChange={(e) => setPB_A(e.target.value)} />
                            <small>True Positive Rate</small>
                        </div>
                        <div className="input-group">
                            <label>False Positive P(B|¬A)</label>
                            <input className="calculator-input" type="number" step="0.01" value={pB_notA} onChange={(e) => setPB_notA(e.target.value)} />
                            <small>P(Test + | Healthy)</small>
                        </div>
                    </div>
                    <button onClick={calculate} className="edu-action">Calculate Posterior</button>
                </div>
                {result && (
                    <div className="calculator-results">
                        {result.error ? (
                            <div className="result-card error">{result.error}</div>
                        ) : (
                            <div className="result-card primary">
                                <div className="result-label">Posterior Probability P(A|B)</div>
                                <div className="result-value primary-value">{(result.posterior * 100).toFixed(2)}%</div>
                                <div className="result-meta">Value: {result.posterior.toFixed(4)}</div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default BayesianCalculator;
