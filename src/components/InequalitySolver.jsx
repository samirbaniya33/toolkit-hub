import { useState, useEffect } from 'react';
import './EducationCalculator.css';

const InequalitySolver = () => {
    const [type, setType] = useState('quadratic');
    const [a, setA] = useState(1);
    const [b, setB] = useState(0);
    const [c, setC] = useState(-1);
    const [sign, setSign] = useState('>'); // >, <, >=, <=
    const [solution, setSolution] = useState('');

    useEffect(() => {
        solve();
    }, [type, a, b, c, sign]);

    const solve = () => {
        const A = parseFloat(a);
        const B = parseFloat(b);
        const C = parseFloat(c);

        if (isNaN(A) || isNaN(B) || (type === 'quadratic' && isNaN(C))) {
            setSolution("Invalid input");
            return;
        }

        if (type === 'linear') {
            // ax + b {sign} 0
            if (Math.abs(A) < 1e-9) {
                // b {sign} 0
                let isTrue = false;
                if (sign === '>') isTrue = B > 0;
                else if (sign === '<') isTrue = B < 0;
                else if (sign === '>=') isTrue = B >= 0;
                else if (sign === '<=') isTrue = B <= 0;

                setSolution(isTrue ? "All Real Numbers (x ∈ R)" : "No Solution (x ∈ ∅)");
                return;
            }

            const val = -B / A;
            let newSign = sign;
            if (A < 0) {
                // Flip sign
                if (sign === '>') newSign = '<';
                else if (sign === '<') newSign = '>';
                else if (sign === '>=') newSign = '<=';
                else if (sign === '<=') newSign = '>=';
            }

            setSolution(`x ${newSign} ${val.toFixed(4)}`);

        } else {
            // ax^2 + bx + c {sign} 0
            if (Math.abs(A) < 1e-9) {
                setSolution("Coefficient 'a' cannot be zero for quadratic inequality. Use Linear mode.");
                return;
            }

            const disc = B * B - 4 * A * C;

            if (disc < 0) {
                // No real roots. Parabola is entirely above or below axis.
                // Check value at x=0 (i.e., c)
                const val = C;
                let isTrue = false;
                if (sign === '>') isTrue = val > 0; // If a > 0, always true. If a < 0, always false.
                else if (sign === '<') isTrue = val < 0;
                else if (sign === '>=') isTrue = val >= 0;
                else if (sign === '<=') isTrue = val <= 0;
                // Actually simpler: if a > 0, Curve > 0 always.

                // Re-eval logic:
                // if D < 0, ax^2+bx+c has same sign as 'a' for all x.
                let alwaysTrue = false;
                if (sign.includes('>') && A > 0) alwaysTrue = true;
                if (sign.includes('<') && A < 0) alwaysTrue = true;

                setSolution(alwaysTrue ? "All Real Numbers (x ∈ R)" : "No Solution (x ∈ ∅)");

            } else if (Math.abs(disc) < 1e-9) {
                // One root: x = -b/2a
                const r = -B / (2 * A);
                // Touches axis at r.
                // If sign is > or < (strict), exclude r.
                // If >= or <=, include r.

                if (sign === '>') {
                    setSolution(A > 0 ? `x ∈ R \\ {${r.toFixed(4)}}` : "No Solution");
                } else if (sign === '<') {
                    setSolution(A < 0 ? `x ∈ R \\ {${r.toFixed(4)}}` : "No Solution");
                } else if (sign === '>=') {
                    setSolution(A > 0 ? "All Real Numbers (x ∈ R)" : `x = ${r.toFixed(4)}`);
                } else if (sign === '<=') {
                    setSolution(A < 0 ? "All Real Numbers (x ∈ R)" : `x = ${r.toFixed(4)}`);
                }

            } else {
                // Two distinct roots
                let r1 = (-B - Math.sqrt(disc)) / (2 * A);
                let r2 = (-B + Math.sqrt(disc)) / (2 * A);
                if (r1 > r2) [r1, r2] = [r2, r1]; // Ensure r1 < r2

                // Check test point between roots (e.g., midpoint)
                // or use rule: 
                // a > 0: positive outside (x < r1 U x > r2), negative inside (r1 < x < r2)
                // a < 0: negative outside, positive inside.

                const isPositive = A > 0; // True if parabola opens up (+ inf at ends)

                // We want ax^2+bx+c {sign} 0
                // Logic:
                // > 0: correspond to "Positive" regions
                // < 0: correspond to "Negative" regions

                let region = '';

                if (sign === '>') {
                    region = isPositive ? 'outside' : 'inside';
                } else if (sign === '<') {
                    region = isPositive ? 'inside' : 'outside';
                } else if (sign === '>=') {
                    region = isPositive ? 'outside_eq' : 'inside_eq';
                } else if (sign === '<=') {
                    region = isPositive ? 'inside_eq' : 'outside_eq';
                }

                if (region === 'outside') {
                    setSolution(`x < ${r1.toFixed(4)} or x > ${r2.toFixed(4)}`);
                } else if (region === 'inside') {
                    setSolution(`${r1.toFixed(4)} < x < ${r2.toFixed(4)}`);
                } else if (region === 'outside_eq') {
                    setSolution(`x ≤ ${r1.toFixed(4)} or x ≥ ${r2.toFixed(4)}`);
                } else if (region === 'inside_eq') {
                    setSolution(`${r1.toFixed(4)} ≤ x ≤ ${r2.toFixed(4)}`);
                }
            }
        }
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Inequality Solver</h2>
                <p className="calculator-description">Solve Linear and Quadratic Inequalities</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="input-group">
                        <label>Type</label>
                        <select value={type} onChange={(e) => setType(e.target.value)}>
                            <option value="linear">Linear (ax + b)</option>
                            <option value="quadratic">Quadratic (ax² + bx + c)</option>
                        </select>
                    </div>
                    <div className="edu-row">
                        <input type="number" value={a} onChange={(e) => setA(e.target.value)} placeholder="a" className="short-input" />
                        <span>{type === 'quadratic' ? 'x² + ' : 'x + '}</span>
                        <input type="number" value={b} onChange={(e) => setB(e.target.value)} placeholder="b" className="short-input" />
                        {type === 'quadratic' && (
                            <>
                                <span>x + </span>
                                <input type="number" value={c} onChange={(e) => setC(e.target.value)} placeholder="c" className="short-input" />
                            </>
                        )}
                        <select value={sign} onChange={(e) => setSign(e.target.value)} className="short-select">
                            <option value=">">&gt;</option>
                            <option value="<">&lt;</option>
                            <option value=">=">≥</option>
                            <option value="<=">≤</option>
                        </select>
                        <span>0</span>
                    </div>
                </div>
                <div className="calculator-results">
                    <div className="result-card">
                        <div className="result-label">Solution</div>
                        <div className="result-value" style={{ fontSize: '1.2em', color: '#2563eb' }}>
                            {solution}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default InequalitySolver;
