import { useState } from 'react';
import { parseFormula } from '../data/periodicTable';
import './EducationCalculator.css';

const ReactionBalancer = () => {
    const [reactants, setReactants] = useState('H2 + O2');
    const [products, setProducts] = useState('H2O');
    const [result, setResult] = useState(null);

    const balance = () => {
        try {
            // Parse reactants and products
            const reactantList = reactants.split('+').map(s => s.trim()).filter(s => s);
            const productList = products.split('+').map(s => s.trim()).filter(s => s);

            if (reactantList.length === 0 || productList.length === 0) {
                setResult({ error: "Enter reactants and products" });
                return;
            }

            const compounds = [...reactantList, ...productList];
            const numReactants = reactantList.length;

            // Parse each compound
            const parsed = compounds.map(c => parseFormula(c));

            // Get all unique elements
            const allElements = new Set();
            parsed.forEach(p => Object.keys(p).forEach(e => allElements.add(e)));
            const elements = Array.from(allElements);

            // Build matrix: rows = elements, cols = compounds
            // Reactants have positive coefficients, products have negative
            const matrix = [];
            for (const el of elements) {
                const row = [];
                for (let i = 0; i < compounds.length; i++) {
                    const count = parsed[i][el] || 0;
                    // Products are on right side, so subtract
                    row.push(i < numReactants ? count : -count);
                }
                matrix.push(row);
            }

            // Solve using simple integer approach for small equations
            // Try integer coefficients from 1 to 10
            const n = compounds.length;

            const tryCoeffs = (coeffs) => {
                for (const el of elements) {
                    let sum = 0;
                    for (let i = 0; i < n; i++) {
                        const count = parsed[i][el] || 0;
                        if (i < numReactants) sum += count * coeffs[i];
                        else sum -= count * coeffs[i];
                    }
                    if (sum !== 0) return false;
                }
                return true;
            };

            // Brute force search (for small equations)
            const maxCoeff = 10;
            const search = (idx, current) => {
                if (idx === n) {
                    return tryCoeffs(current) ? [...current] : null;
                }
                for (let c = 1; c <= maxCoeff; c++) {
                    const found = search(idx + 1, [...current, c]);
                    if (found) return found;
                }
                return null;
            };

            const solution = search(0, []);

            if (!solution) {
                setResult({ error: "Could not balance (try simpler equation)" });
                return;
            }

            // Find GCD to simplify coefficients
            const gcd = (a, b) => b === 0 ? a : gcd(b, a % b);
            const gcdAll = solution.reduce((a, b) => gcd(a, b));
            const simplified = solution.map(c => c / gcdAll);

            // Build balanced equation string
            const reactantPart = reactantList.map((r, i) =>
                (simplified[i] > 1 ? simplified[i] : '') + r
            ).join(' + ');

            const productPart = productList.map((p, i) =>
                (simplified[numReactants + i] > 1 ? simplified[numReactants + i] : '') + p
            ).join(' + ');

            setResult({
                balanced: `${reactantPart} → ${productPart}`,
                coefficients: simplified,
                compounds,
                numReactants
            });

        } catch (e) {
            setResult({ error: "Parse error: " + e.message });
        }
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Chemical Equation Balancer</h2>
                <p className="calculator-description">Enter unbalanced reaction</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="input-group">
                        <label className="input-label">Reactants (use + to separate)</label>
                        <div className="input-wrapper">
                            <input
                                value={reactants}
                                onChange={(e) => setReactants(e.target.value)}
                                className="calculator-input"
                                style={{ fontFamily: 'monospace' }}
                                placeholder="H2 + O2"
                            />
                        </div>
                    </div>
                    <div className="input-group">
                        <label className="input-label">Products (use + to separate)</label>
                        <div className="input-wrapper">
                            <input
                                value={products}
                                onChange={(e) => setProducts(e.target.value)}
                                className="calculator-input"
                                style={{ fontFamily: 'monospace' }}
                                placeholder="H2O"
                            />
                        </div>
                    </div>
                    <button onClick={balance} className="edu-action">Balance Equation</button>
                </div>

                {result && (
                    <div className="calculator-results">
                        {result.error ? (
                            <div className="result-card error">{result.error}</div>
                        ) : (
                            <div className="edu-grid">
                                <div className="result-card primary full-width">
                                    <div className="result-label">Balanced Equation</div>
                                    <div className="result-value primary-value" style={{ fontFamily: 'serif', fontSize: '1.3em' }}>
                                        {result.balanced}
                                    </div>
                                </div>
                                <div className="result-card full-width">
                                    <div className="result-label">Coefficients</div>
                                    <div className="result-value" style={{ fontSize: '0.9em' }}>
                                        {result.compounds.map((c, i) => (
                                            <span key={i} style={{ marginRight: '15px' }}>
                                                {c}: <strong>{result.coefficients[i]}</strong>
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                <div style={{ marginTop: '20px', padding: '15px', background: '#f5f5f5', borderRadius: '8px', fontSize: '0.85em' }}>
                    <strong>Examples:</strong>
                    <ul style={{ margin: '5px 0', paddingLeft: '20px' }}>
                        <li>H2 + O2 → H2O</li>
                        <li>Fe + O2 → Fe2O3</li>
                        <li>CH4 + O2 → CO2 + H2O</li>
                        <li>NaOH + H2SO4 → Na2SO4 + H2O</li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default ReactionBalancer;
