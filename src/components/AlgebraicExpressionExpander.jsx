import { useState, useEffect } from 'react';
import './EducationCalculator.css';

const AlgebraicExpressionExpander = () => {
    const [a, setA] = useState(1);
    const [b, setB] = useState(1);
    const [n, setN] = useState(2);
    const [expanded, setExpanded] = useState('');

    const factorials = [1];
    for (let i = 1; i <= 20; i++) factorials.push(factorials[i - 1] * i);

    const nCr = (n, r) => {
        if (r < 0 || r > n) return 0;
        return factorials[n] / (factorials[r] * factorials[n - r]);
    };

    const expand = () => {
        const N = parseInt(n);
        const A = parseFloat(a);
        const B = parseFloat(b); // Can be negative

        if (isNaN(N) || isNaN(A) || isNaN(B)) {
            setExpanded("Invalid Input");
            return;
        }

        if (N < 0) {
            setExpanded("Exponent must be non-negative integer");
            return;
        }
        if (N > 20) {
            setExpanded("Exponent too large (max 20)");
            return;
        }

        let terms = [];
        // (ax + b)^n = sum(k=0 to n) C(n,k) (ax)^(n-k) (b)^k
        // term = coeff * x^(n-k)
        // coeff = C(n,k) * a^(n-k) * b^k

        for (let k = 0; k <= N; k++) {
            const powerX = N - k;
            const combinations = nCr(N, k);
            const coeffA = Math.pow(A, powerX);
            const coeffB = Math.pow(B, k);
            const coeff = combinations * coeffA * coeffB;

            if (Math.abs(coeff) < 1e-9) continue; // Skip zero terms

            let sign = coeff >= 0 ? " + " : " - ";
            if (k === 0 && coeff >= 0) sign = ""; // First term positive no sign needed (unless we want to be explicit)
            if (k === 0 && coeff < 0) sign = "-"; // First term negative just minus

            let absCoeff = Math.abs(coeff);
            // Format coeff: integer if possible, else 2 decimals
            let coeffStr = Number.isInteger(absCoeff) ? absCoeff.toString() : absCoeff.toFixed(2);

            // If coeff is 1 and powerX > 0, don't show "1" (e.g. x^2 not 1x^2)
            if (powerX > 0 && Math.abs(absCoeff - 1) < 1e-9) coeffStr = "";

            let term = "";
            if (powerX === 0) {
                term = `${sign}${absCoeff}`; // Just constant
            } else if (powerX === 1) {
                term = `${sign}${coeffStr}x`;
            } else {
                term = `${sign}${coeffStr}x^${powerX}`;
            }
            terms.push(term);
        }

        if (terms.length === 0) setExpanded("0");
        else setExpanded(terms.join(""));
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Algebraic Expression Expander</h2>
                <p className="calculator-description">Expand (ax + b)<sup>n</sup> using Binomial Theorem</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="edu-row" style={{ alignItems: 'center', fontSize: '1.2em' }}>
                        <span>(</span>
                        <input type="number" value={a} onChange={(e) => setA(e.target.value)} className="short-input" style={{ width: '60px' }} />
                        <span>x + </span>
                        <input type="number" value={b} onChange={(e) => setB(e.target.value)} className="short-input" style={{ width: '60px' }} />
                        <span>)</span>
                        <sup style={{ marginLeft: '5px' }}>
                            <input type="number" value={n} onChange={(e) => setN(Math.min(20, Math.max(0, parseInt(e.target.value))))} className="short-input" style={{ width: '50px', fontSize: '0.8em' }} />
                        </sup>
                    </div>
                    <button onClick={expand} className="edu-action">Expand</button>
                </div>
                {expanded && (
                    <div className="calculator-results">
                        <div className="result-card">
                            <div className="result-label">Expanded Form</div>
                            <div className="result-value" style={{ fontFamily: 'monospace', fontSize: '1.1em' }}>
                                {expanded}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AlgebraicExpressionExpander;
