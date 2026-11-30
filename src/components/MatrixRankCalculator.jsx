import { useState, useEffect } from 'react';
import './EducationCalculator.css';

const MatrixRankCalculator = () => {
    const [size, setSize] = useState(3);
    const [matrix, setMatrix] = useState(Array(9).fill(0));
    const [rank, setRank] = useState(null);

    useEffect(() => {
        setMatrix(Array(size * size).fill(0).map((_, i) => (Math.floor(Math.random() * 10))));
        setRank(null);
    }, [size]);

    const updateMatrix = (idx, val) => {
        const newMat = [...matrix];
        newMat[idx] = parseFloat(val) || 0;
        setMatrix(newMat);
    };

    const calculateRank = () => {
        const n = size;
        let mat = [];
        for (let i = 0; i < n; i++) {
            mat[i] = [];
            for (let j = 0; j < n; j++) {
                mat[i][j] = matrix[i * n + j];
            }
        }

        // Gaussian elimination to REF
        let rankCount = 0;
        const rows = n;
        const cols = n;

        let pivotRow = 0;
        for (let col = 0; col < cols && pivotRow < rows; col++) {
            // Find pivot
            let maxVal = Math.abs(mat[pivotRow][col]);
            let maxRow = pivotRow;
            for (let k = pivotRow + 1; k < rows; k++) {
                if (Math.abs(mat[k][col]) > maxVal) {
                    maxVal = Math.abs(mat[k][col]);
                    maxRow = k;
                }
            }

            if (maxVal < 1e-9) {
                continue; // Column is zero, move to next col
            }

            // Swap
            [mat[pivotRow], mat[maxRow]] = [mat[maxRow], mat[pivotRow]];

            // Eliminate
            for (let i = pivotRow + 1; i < rows; i++) {
                const factor = mat[i][col] / mat[pivotRow][col];
                for (let j = col; j < cols; j++) {
                    mat[i][j] -= factor * mat[pivotRow][j];
                }
            }
            pivotRow++;
            rankCount++;
        }

        setRank(rankCount);
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Matrix Rank Calculator</h2>
                <p className="calculator-description">Calculate the rank of a matrix</p>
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
                    <button onClick={calculateRank} className="edu-action">Calculate Rank</button>
                </div>

                {rank !== null && (
                    <div className="calculator-results">
                        <div className="result-card">
                            <div className="result-label">Rank</div>
                            <div className="result-value big-number">{rank}</div>
                            <div className="result-meta">
                                {rank === size ? "Full Rank (Invertible)" : "Rank Deficient (Singular)"}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MatrixRankCalculator;
