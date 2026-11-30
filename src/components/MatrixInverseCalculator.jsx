import { useState, useEffect } from 'react';
import './EducationCalculator.css';

const MatrixInverseCalculator = () => {
    const [size, setSize] = useState(3);
    const [matrix, setMatrix] = useState(Array(9).fill(0));
    const [inverse, setInverse] = useState(null);
    const [status, setStatus] = useState("");

    useEffect(() => {
        // Resize matrix when size changes
        setMatrix(Array(size * size).fill(0).map((_, i) => (i % (size + 1) === 0 ? 1 : 0))); // Identity default
        setInverse(null);
        setStatus("");
    }, [size]);

    const updateMatrix = (idx, val) => {
        const newMat = [...matrix];
        newMat[idx] = parseFloat(val) || 0;
        setMatrix(newMat);
    };

    const calculateInverse = () => {
        const n = size;
        // Create augmented matrix [A | I]
        let aug = [];
        for (let i = 0; i < n; i++) {
            aug[i] = [];
            for (let j = 0; j < n; j++) {
                aug[i][j] = matrix[i * n + j];
            }
            for (let j = 0; j < n; j++) {
                aug[i][n + j] = (i === j) ? 1 : 0;
            }
        }

        // Gaussian elimination
        for (let i = 0; i < n; i++) {
            // Find pivot
            let pivot = aug[i][i];
            let pivotRow = i;
            for (let k = i + 1; k < n; k++) {
                if (Math.abs(aug[k][i]) > Math.abs(pivot)) {
                    pivot = aug[k][i];
                    pivotRow = k;
                }
            }

            if (Math.abs(pivot) < 1e-9) {
                setStatus("Matrix is singular (not invertible). Determinant is 0.");
                setInverse(null);
                return;
            }

            // Swap rows
            if (pivotRow !== i) {
                [aug[i], aug[pivotRow]] = [aug[pivotRow], aug[i]];
            }

            // Scale row to make pivot 1
            for (let j = i; j < 2 * n; j++) {
                aug[i][j] /= pivot;
            }

            // Eliminate other rows
            for (let k = 0; k < n; k++) {
                if (k !== i) {
                    const factor = aug[k][i];
                    for (let j = i; j < 2 * n; j++) {
                        aug[k][j] -= factor * aug[i][j];
                    }
                }
            }
        }

        // Extract inverse
        const inv = [];
        for (let i = 0; i < n; i++) {
            for (let j = 0; j < n; j++) {
                inv.push(aug[i][n + j]);
            }
        }

        setInverse(inv);
        setStatus("");
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Matrix Inverse Calculator</h2>
                <p className="calculator-description">Calculate the inverse of a square matrix</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="input-group">
                        <label>Matrix Size</label>
                        <select value={size} onChange={(e) => setSize(parseInt(e.target.value))}>
                            <option value="2">2 x 2</option>
                            <option value="3">3 x 3</option>
                            <option value="4">4 x 4</option>
                        </select>
                    </div>
                    <div className="input-group">
                        <label>Input Matrix</label>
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
                    <button onClick={calculateInverse} className="edu-action">Calculate Inverse</button>
                </div>

                {status && (
                    <div className="calculator-results">
                        <div className="result-card error">
                            {status}
                        </div>
                    </div>
                )}

                {inverse && (
                    <div className="calculator-results">
                        <div className="result-card">
                            <div className="result-label">Inverse Matrix (A⁻¹)</div>
                            <div className="edu-matrix" style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}>
                                {inverse.map((val, idx) => (
                                    <div key={idx} className="result-value">
                                        {Math.abs(val) < 1e-6 ? 0 : val.toFixed(4)}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MatrixInverseCalculator;
