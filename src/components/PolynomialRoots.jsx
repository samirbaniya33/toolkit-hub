import { useState, useEffect } from 'react';
import './EducationCalculator.css';

const PolynomialRoots = () => {
    const [degree, setDegree] = useState(2);
    const [coeffs, setCoeffs] = useState([1, 0, -1]); // Representing x^2 - 1
    const [roots, setRoots] = useState([]);

    useEffect(() => {
        // Reset coeffs when degree changes
        if (coeffs.length !== degree + 1) {
            setCoeffs(new Array(degree + 1).fill(0).map((_, i) => (i === 0 ? 1 : 0)));
        }
    }, [degree]);

    const handleCoeffChange = (index, value) => {
        const newCoeffs = [...coeffs];
        newCoeffs[index] = parseFloat(value) || 0;
        setCoeffs(newCoeffs);
    };

    const solve = () => {
        // Simple Durand-Kerner method for finding all roots (real and complex)
        const n = degree;
        const maxIter = 100;
        const tolerance = 1e-6;

        // Normalize coefficients so leading term is 1
        const a0 = coeffs[0];
        if (Math.abs(a0) < 1e-9) {
            // Not a polynomial of degree n
            setRoots([{ real: NaN, imag: NaN, error: "Leading coefficient cannot be zero" }]);
            return;
        }

        const normCoeffs = coeffs.map(c => c / a0);

        // Initial guess: roots of unity * radius
        let currentRoots = [];
        const radius = 0.4 + 0.9 * Math.random();
        for (let i = 0; i < n; i++) {
            const angle = (2 * Math.PI * i) / n;
            currentRoots.push({ real: radius * Math.cos(angle), imag: radius * Math.sin(angle) });
        }

        for (let iter = 0; iter < maxIter; iter++) {
            let maxDiff = 0;
            for (let i = 0; i < n; i++) {
                const z = currentRoots[i];

                // Evaluate P(z)
                let pVal = { real: normCoeffs[0], imag: 0 }; // Should be 1 after normalization
                // Horner's method for complex numbers
                // P(z) = a0*z^n + a1*z^(n-1) + ... + an
                // We used normCoeffs, so a0=1. 
                // Let's perform careful evaluation.

                let val = { real: normCoeffs[0], imag: 0 };
                for (let j = 1; j <= n; j++) {
                    // val = val * z + coeff[j]
                    const nextReal = val.real * z.real - val.imag * z.imag + normCoeffs[j];
                    const nextImag = val.real * z.imag + val.imag * z.real;
                    val = { real: nextReal, imag: nextImag };
                }

                // Evaluate Product (z - z_j) for j != i
                let prod = { real: 1, imag: 0 };
                for (let j = 0; j < n; j++) {
                    if (i === j) continue;
                    const diff = { real: z.real - currentRoots[j].real, imag: z.imag - currentRoots[j].imag };
                    const nextProdReal = prod.real * diff.real - prod.imag * diff.imag;
                    const nextProdImag = prod.real * diff.imag + prod.imag * diff.real;
                    prod = { real: nextProdReal, imag: nextProdImag };
                }

                // Delta = P(z) / Product
                // Division: (a+bi)/(c+di) = ((ac+bd) + (bc-ad)i) / (c^2+d^2)
                const denom = prod.real * prod.real + prod.imag * prod.imag;
                if (denom < 1e-12) continue; // Singularity

                const deltaReal = (val.real * prod.real + val.imag * prod.imag) / denom;
                const deltaImag = (val.imag * prod.real - val.real * prod.imag) / denom;

                currentRoots[i].real -= deltaReal;
                currentRoots[i].imag -= deltaImag;

                const diffMag = Math.sqrt(deltaReal * deltaReal + deltaImag * deltaImag);
                if (diffMag > maxDiff) maxDiff = diffMag;
            }
            if (maxDiff < tolerance) break;
        }

        setRoots(currentRoots);
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Polynomial Root Solver</h2>
                <p className="calculator-description">Find all roots (real and complex) of a polynomial</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="input-group">
                        <label className="input-label">Degree (1-10)</label>
                        <input className="calculator-input" type="number" min="1" max="10" value={degree} onChange={(e) => setDegree(Math.min(10, Math.max(1, parseInt(e.target.value))))} />
                    </div>
                    <div className="edu-row" style={{ flexWrap: 'wrap' }}>
                        {coeffs.map((c, i) => (
                            <div className="input-group" key={i} style={{ flex: '0 0 80px' }}>
                                <label className="input-label" style={{ fontSize: '0.8em' }}>
                                    x<sup>{degree - i}</sup>
                                </label>
                                <input className="calculator-input" type="number" value={c} onChange={(e) => handleCoeffChange(i, e.target.value)} />
                            </div>
                        ))}
                    </div>
                    <button onClick={solve} className="edu-action">Find Roots</button>
                </div>
                {roots.length > 0 && (
                    <div className="calculator-results">
                        {roots[0].error ? (
                            <div className="result-card error">{roots[0].error}</div>
                        ) : (
                            roots.map((r, i) => (
                                <div key={i} className="result-card">
                                    <div className="result-label">Root {i + 1}</div>
                                    <div className="result-value">
                                        {Math.abs(r.real) < 1e-6 ? 0 : r.real.toFixed(4)}
                                        {r.imag >= 0 ? " + " : " - "}
                                        {Math.abs(r.imag) < 1e-6 ? 0 : Math.abs(r.imag).toFixed(4)}i
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default PolynomialRoots;
