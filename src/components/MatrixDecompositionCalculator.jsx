import { useState, useEffect } from 'react';
import './EducationCalculator.css';

const MatrixDecompositionCalculator = () => {
    const [size, setSize] = useState(3);
    const [matrix, setMatrix] = useState(Array(9).fill(0));
    const [type, setType] = useState('lu');
    const [result, setResult] = useState(null);

    useEffect(() => {
        setMatrix(Array(size * size).fill(0));
        setResult(null);
    }, [size]);

    const updateMatrix = (idx, val) => {
        const newMat = [...matrix];
        newMat[idx] = parseFloat(val) || 0;
        setMatrix(newMat);
    };

    const calculateDecomposition = () => {
        const n = size;
        const mat = [];
        for (let i = 0; i < n; i++) {
            mat[i] = [];
            for (let j = 0; j < n; j++) {
                mat[i][j] = matrix[i * n + j];
            }
        }

        if (type === 'lu') {
            // Doolittle Algorithm
            let L = Array(n).fill(0).map(() => Array(n).fill(0));
            let U = Array(n).fill(0).map(() => Array(n).fill(0));

            for (let i = 0; i < n; i++) {
                // Upper Triangular
                for (let k = i; k < n; k++) {
                    let sum = 0;
                    for (let j = 0; j < i; j++) sum += (L[i][j] * U[j][k]);
                    U[i][k] = mat[i][k] - sum;
                }

                // Lower Triangular
                for (let k = i; k < n; k++) {
                    if (i === k) L[i][i] = 1;
                    else {
                        let sum = 0;
                        for (let j = 0; j < i; j++) sum += (L[k][j] * U[j][i]);
                        L[k][i] = (mat[k][i] - sum) / U[i][i];
                    }
                }
            }
            setResult({ L, U });
        } else if (type === 'qr') {
            // Gram-Schmidt Process
            let Q = Array(n).fill(0).map(() => Array(n).fill(0));
            let R = Array(n).fill(0).map(() => Array(n).fill(0));

            // Extract columns of A as vectors
            let aCols = [];
            for (let j = 0; j < n; j++) {
                let col = [];
                for (let i = 0; i < n; i++) col.push(mat[i][j]);
                aCols.push(col);
            }

            let uCols = [];
            let eCols = [];

            for (let k = 0; k < n; k++) {
                let u = [...aCols[k]];
                for (let j = 0; j < k; j++) {
                    // u_k = a_k - sum(proj_ej(a_k))
                    // proj_e(a) = (a.e) * e
                    const dot = dotProduct(aCols[k], eCols[j]);
                    for (let i = 0; i < n; i++) u[i] -= dot * eCols[j][i];
                }
                uCols.push(u);

                const mag = Math.sqrt(dotProduct(u, u));
                if (mag < 1e-9) {
                    setResult({ error: "Matrix columns are linearly dependent. QR not possible." });
                    return;
                }

                let e = u.map(val => val / mag);
                eCols.push(e);
            }

            // Construct Q from eCols
            for (let j = 0; j < n; j++) {
                for (let i = 0; i < n; i++) Q[i][j] = eCols[j][i];
            }

            // Construct R = Q^T A
            // R_ij = e_i . a_j (since Q is orthogonal)
            // Or simpler: compute based on Gram-Schmidt properties
            // But Q^T A works generally
            for (let i = 0; i < n; i++) {
                for (let j = 0; j < n; j++) {
                    if (i <= j) { // R is upper triangular
                        let sum = 0;
                        for (let k = 0; k < n; k++) sum += Q[k][i] * mat[k][j];
                        R[i][j] = sum;
                    } else {
                        R[i][j] = 0;
                    }
                }
            }
            setResult({ Q, R });
        } else if (type === 'svd') {
            if (n !== 2) {
                setResult({ error: "SVD currently supported only for 2x2 matrices." });
                return;
            }
            // 2x2 SVD
            // A = U S V^T
            // Calculate A^T A
            const At = [[mat[0][0], mat[1][0]], [mat[0][1], mat[1][1]]];
            const AtA = [
                [At[0][0] * mat[0][0] + At[0][1] * mat[1][0], At[0][0] * mat[0][1] + At[0][1] * mat[1][1]],
                [At[1][0] * mat[0][0] + At[1][1] * mat[1][0], At[1][0] * mat[0][1] + At[1][1] * mat[1][1]]
            ];

            // Eigenvalues of AtA
            // lambda^2 - tr*lambda + det = 0
            const tr = AtA[0][0] + AtA[1][1];
            const det = AtA[0][0] * AtA[1][1] - AtA[0][1] * AtA[1][0];
            const disc = Math.sqrt(tr * tr - 4 * det);
            const l1 = (tr + disc) / 2;
            const l2 = (tr - disc) / 2;

            const s1 = Math.sqrt(Math.abs(l1));
            const s2 = Math.sqrt(Math.abs(l2));

            const S = [[s1, 0], [0, s2]];

            // V columns are eigenvectors of AtA
            // For each lambda, (AtA - lambda I)v = 0
            const getEigenvector = (lambda) => {
                const m00 = AtA[0][0] - lambda;
                const m01 = AtA[0][1];
                // m00 x + m01 y = 0 => x = -m01, y = m00 (if not zero vector)
                if (Math.abs(m00) < 1e-9 && Math.abs(m01) < 1e-9) return [1, 0];
                let v = [-m01, m00];
                if (Math.abs(v[0]) < 1e-9 && Math.abs(v[1]) < 1e-9) v = [1, 0];
                const mag = Math.sqrt(v[0] * v[0] + v[1] * v[1]);
                return [v[0] / mag, v[1] / mag];
            };

            const v1 = getEigenvector(l1);
            const v2 = getEigenvector(l2);
            const V = [[v1[0], v2[0]], [v1[1], v2[1]]]; // As columns

            // U = A V S^-1
            // u_i = A v_i / s_i
            const getUCol = (vi, sigma) => {
                if (sigma < 1e-9) return [0, 0]; // Can be anything orthogonal
                const avi = [
                    mat[0][0] * vi[0] + mat[0][1] * vi[1],
                    mat[1][0] * vi[0] + mat[1][1] * vi[1]
                ];
                return [avi[0] / sigma, avi[1] / sigma];
            };

            let u1 = getUCol(v1, s1);
            let u2 = getUCol(v2, s2);

            // Fix strict orthogonality if numerical error
            const U = [[u1[0], u2[0]], [u1[1], u2[1]]];

            setResult({ U, S, V }); // V is usually V^T in decomposition form U S V^T. Here returned as V matrix.
            // Actually standard SVD is usually U, Sigma, V^T. Let's return V^T effectively.
            // Usually denoted A = U Sigma V^T. My V columns are eigenvectors of A^T A.
            // So V is correct. The V^T would be the transpose of this V.
        }
    };

    const dotProduct = (v1, v2) => {
        return v1.reduce((sum, val, i) => sum + val * v2[i], 0);
    };

    const renderMatrix = (m, label) => (
        <div className="result-group">
            <div className="result-label">{label}</div>
            <div className={`edu-matrix matrix-${m.length}`}>
                {m.flat().map((v, i) => (
                    <div key={i} className="result-value">
                        {Math.abs(v) < 1e-6 ? 0 : v.toFixed(3)}
                    </div>
                ))}
            </div>
        </div>
    );

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Matrix Decomposition</h2>
                <div className="mode-toggle">
                    <button className={type === 'lu' ? 'active' : ''} onClick={() => setType('lu')}>LU</button>
                    <button className={type === 'qr' ? 'active' : ''} onClick={() => setType('qr')}>QR</button>
                    <button className={type === 'svd' ? 'active' : ''} onClick={() => setType('svd')}>SVD</button>
                </div>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="input-group">
                        <label>Matrix Size</label>
                        <select value={size} onChange={(e) => {
                            const newSize = parseInt(e.target.value);
                            setSize(newSize);
                            setResult(null);
                        }}>
                            <option value="2">2 x 2</option>
                            <option value="3">3 x 3</option>
                            {type !== 'svd' && <option value="4">4 x 4</option>}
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
                    <button onClick={calculateDecomposition} className="edu-action">Decompose</button>
                </div>

                {result && (
                    <div className="calculator-results">
                        {type === 'lu' && (
                            <div className="edu-grid">
                                {renderMatrix(result.L, "L (Lower)")}
                                {renderMatrix(result.U, "U (Upper)")}
                            </div>
                        )}
                        {type === 'qr' && (
                            <div className="edu-grid">
                                {renderMatrix(result.Q, "Q (Orthogonal)")}
                                {renderMatrix(result.R, "R (Upper)")}
                            </div>
                        )}
                        {type === 'svd' && (
                            <div className="edu-grid" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
                                {renderMatrix(result.U, "U")}
                                {renderMatrix(result.S, "Σ (Sigma)")}
                                {renderMatrix(result.V, "V")}
                            </div>
                        )}
                        {result.error && <div className="result-card error">{result.error}</div>}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MatrixDecompositionCalculator;
