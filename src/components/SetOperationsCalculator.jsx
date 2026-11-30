import { useState } from 'react';
import './EducationCalculator.css';

const SetOperationsCalculator = () => {
    const [setA, setSetA] = useState('1, 2, 3, 4, 5');
    const [setB, setSetB] = useState('4, 5, 6, 7, 8');
    const [result, setResult] = useState(null);

    const parseSet = (str) => {
        return [...new Set(str.split(',').map(s => s.trim()).filter(s => s !== ''))];
    };

    const calculate = () => {
        const A = parseSet(setA);
        const B = parseSet(setB);

        const union = [...new Set([...A, ...B])];
        const intersection = A.filter(x => B.includes(x));
        const differenceAB = A.filter(x => !B.includes(x));
        const differenceBA = B.filter(x => !A.includes(x));
        const symmetricDiff = [...differenceAB, ...differenceBA];

        // Power Set of A (limit to 10 elements)
        let powerSet = [];
        if (A.length <= 10) {
            const n = A.length;
            for (let i = 0; i < (1 << n); i++) {
                let subset = [];
                for (let j = 0; j < n; j++) {
                    if (i & (1 << j)) subset.push(A[j]);
                }
                powerSet.push(subset);
            }
        }

        setResult({
            A, B,
            union,
            intersection,
            differenceAB,
            differenceBA,
            symmetricDiff,
            powerSet: A.length <= 10 ? powerSet : null
        });
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Set Operations Calculator</h2>
                <p className="calculator-description">Union, Intersection, Difference, Power Set</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="input-group">
                        <label>Set A (comma-separated)</label>
                        <input value={setA} onChange={(e) => setSetA(e.target.value)} className="calculator-input" />
                    </div>
                    <div className="input-group">
                        <label>Set B (comma-separated)</label>
                        <input value={setB} onChange={(e) => setSetB(e.target.value)} className="calculator-input" />
                    </div>
                    <button onClick={calculate} className="edu-action">Calculate</button>
                </div>

                {result && (
                    <div className="calculator-results">
                        <div className="edu-grid">
                            <div className="result-card">
                                <div className="result-label">A ∪ B (Union)</div>
                                <div className="result-value" style={{ fontSize: '0.85em' }}>&#123;{result.union.join(', ')}&#125;</div>
                                <div className="result-meta">Size: {result.union.length}</div>
                            </div>
                            <div className="result-card primary">
                                <div className="result-label">A ∩ B (Intersection)</div>
                                <div className="result-value primary-value" style={{ fontSize: '0.85em' }}>&#123;{result.intersection.join(', ')}&#125;</div>
                                <div className="result-meta">Size: {result.intersection.length}</div>
                            </div>
                            <div className="result-card">
                                <div className="result-label">A - B</div>
                                <div className="result-value" style={{ fontSize: '0.85em' }}>&#123;{result.differenceAB.join(', ')}&#125;</div>
                            </div>
                            <div className="result-card">
                                <div className="result-label">B - A</div>
                                <div className="result-value" style={{ fontSize: '0.85em' }}>&#123;{result.differenceBA.join(', ')}&#125;</div>
                            </div>
                            <div className="result-card full-width">
                                <div className="result-label">A  B (Symmetric Diff)</div>
                                <div className="result-value" style={{ fontSize: '0.85em' }}>&#123;{result.symmetricDiff.join(', ')}&#125;</div>
                            </div>
                            {result.powerSet && (
                                <div className="result-card full-width">
                                    <div className="result-label">Power Set of A (2^{result.A.length} = {result.powerSet.length} subsets)</div>
                                    <div className="result-value" style={{ fontSize: '0.75em', maxHeight: '100px', overflowY: 'auto' }}>
                                        {result.powerSet.map((s, i) => `{${s.join(',')}}`).join(', ')}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SetOperationsCalculator;
