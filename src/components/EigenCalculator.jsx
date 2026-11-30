import { useState, useEffect } from 'react';
import './EducationCalculator.css';

const EigenCalculator = () => {
    const [size, setSize] = useState(2);
    const [matrix, setMatrix] = useState([1, 0, 0, 1]); // Identity
    const [result, setResult] = useState(null);

    useEffect(() => {
        setMatrix(Array(size * size).fill(0).map((_, i) => (i % (size + 1) === 0 ? 1 : 0)));
        setResult(null);
    }, [size]);

    const updateMatrix = (idx, val) => {
        const newMat = [...matrix];
        newMat[idx] = parseFloat(val) || 0;
        setMatrix(newMat);
    };

    const calculateEigen = () => {
        const n = size;
        let A = [];
        for (let i = 0; i < n; i++) {
            A[i] = [];
            for (let j = 0; j < n; j++) A[i][j] = matrix[i * n + j];
        }

        // QR Algorithm for Eigenvalues
        // Iterate A_k+1 = R_k * Q_k
        const maxIter = 50;
        let Ak = A.map(row => [...row]);

        for (let iter = 0; iter < maxIter; iter++) {
            // QR Decomposition of Ak
            // Gram-Schmidt
            let Q = Array(n).fill(0).map(() => Array(n).fill(0));
            let R = Array(n).fill(0).map(() => Array(n).fill(0));

            let uCols = [];
            let eCols = [];

            // Get columns
            let aCols = [];
            for (let j = 0; j < n; j++) {
                let col = [];
                for (let i = 0; i < n; i++) col.push(Ak[i][j]);
                aCols.push(col);
            }

            for (let k = 0; k < n; k++) {
                let u = [...aCols[k]];
                for (let j = 0; j < k; j++) {
                    // proj
                    let dot = 0;
                    for (let i = 0; i < n; i++) dot += aCols[k][i] * eCols[j][i];
                    for (let i = 0; i < n; i++) u[i] -= dot * eCols[j][i];
                }
                let mag = Math.sqrt(u.reduce((s, v) => s + v * v, 0));
                if (mag < 1e-9) mag = 1e-9; // Avoid div by zero
                let e = u.map(v => v / mag);
                eCols.push(e);
            }

            // Q is columns e
            for (let j = 0; j < n; j++) {
                for (let i = 0; i < n; i++) Q[i][j] = eCols[j][i];
            }

            // R = Q^T * Ak
            for (let i = 0; i < n; i++) {
                for (let j = 0; j < n; j++) { // R is upper triangular, so j>=i ideally, but let's compute full
                    let sum = 0;
                    for (let k = 0; k < n; k++) sum += Q[k][i] * Ak[k][j];
                    R[i][j] = sum;
                }
            }

            // Next Ak = R * Q
            let nextAk = Array(n).fill(0).map(() => Array(n).fill(0));
            for (let i = 0; i < n; i++) {
                for (let j = 0; j < n; j++) {
                    let sum = 0;
                    for (let k = 0; k < n; k++) sum += R[i][k] * Q[k][j];
                    nextAk[i][j] = sum;
                }
            }
            Ak = nextAk;
        }

        // Eigenvalues are diagonal elements of Ak (approximated)
        const eigenvalues = Ak.map((row, i) => row[i]);

        // Eigenvectors
        // For each eigenvalue, solve (A - lambda I)v = 0
        // Standard Gaussian elimination to find null space

        const eigenvectors = eigenvalues.map(lambda => {
            // Matrix M = A - lambda I
            let M = A.map((row, r) => row.map((val, c) => (r === c ? val - lambda : val)));

            // We want v such that Mv = 0.
            // Since lambda is approx, M is singular-ish.
            // Use SVD or just set one variable finding others?
            // For 2x2:
            if (n === 2) {
                if (Math.abs(M[0][0]) > 1e-9 || Math.abs(M[0][1]) > 1e-9) {
                    return [-M[0][1], M[0][0]]; // [-b, a] creates orthogonal to [a, b]
                }
                if (Math.abs(M[1][0]) > 1e-9 || Math.abs(M[1][1]) > 1e-9) {
                    return [-M[1][1], M[1][0]];
                }
                return [1, 0];
            }
            // For 3x3, hard (cross product of two rows works if rank 2)
            if (n === 3) {
                // Cross product of Row 0 and Row 1
                let v = [
                    M[0][1] * M[1][2] - M[0][2] * M[1][1],
                    M[0][2] * M[1][0] - M[0][0] * M[1][2],
                    M[0][0] * M[1][1] - M[0][1] * M[1][0]
                ];
                if (Math.abs(v[0]) + Math.abs(v[1]) + Math.abs(v[2]) > 1e-5) return v;
                // Try Row 0 and Row 2
                v = [
                    M[0][1] * M[2][2] - M[0][2] * M[2][1],
                    M[0][2] * M[2][0] - M[0][0] * M[2][2],
                    M[0][0] * M[2][1] - M[0][1] * M[2][0]
                ];
                if (Math.abs(v[0]) + Math.abs(v[1]) + Math.abs(v[2]) > 1e-5) return v;
                return [1, 0, 0]; // Default
            }
            return Array(n).fill(1); // Not implemented for n > 3
        });

        // Normalize eigenvectors
        const normEigenvectors = eigenvectors.map(v => {
            const mag = Math.sqrt(v.reduce((s, x) => s + x * x, 0));
            return v.map(x => x / (mag || 1));
        });

        setResult({ eigenvalues, eigenvectors: normEigenvectors });
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Eigenvalue & Eigenvector Calculator</h2>
                <p className="calculator-description">Calculate eigenvalues and eigenvectors</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="input-group">
                        <label>Matrix Size</label>
                        <select value={size} onChange={(e) => setSize(parseInt(e.target.value))}>
                            <option value="2">2 x 2</option>
                            <option value="3">3 x 3</option>
                        </select>
                    </div>
                    <div className="input-group">
                        <label>Input Matrix A</label>
                        <div className="edu-matrix" style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}>
                            {matrix.map((val, idx) => (
                                <input
                                    key={idx}
                                    type="number"
                                    value={val}
                                    onChange={(e) => updateMatrix(idx, e.target.value)}
                                    className="calculator-input"
                                />
                            ))}
                        </div>
                    </div>
                    <button onClick={calculateEigen} className="edu-action">Calculate Eigenvalues</button>
                </div>

                {result && (
                    <div className="calculator-results">
                        <div className="result-card">
                            <div className="result-label">Eigenvalues (λ)</div>
                            <div className="edu-row" style={{ flexWrap: 'wrap', gap: '10px' }}>
                                {result.eigenvalues.map((v, i) => (
                                    <div key={i} className="result-value pill">λ{i + 1} = {v.toFixed(4)}</div>
                                ))}
                            </div>
                        </div>
                        <div className="result-card">
                            <div className="result-label">Eigenvectors (v)</div>
                            {result.eigenvectors.map((vec, i) => (
                                <div key={i} style={{ marginBottom: '5px' }}>
                                    <strong>v{i + 1}: </strong>
                                    [{vec.map(x => x.toFixed(3)).join(', ')}]
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default EigenCalculator;
