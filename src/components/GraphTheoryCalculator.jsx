import { useState } from 'react';
import './EducationCalculator.css';

const GraphTheoryCalculator = () => {
    const [mode, setMode] = useState('matrix'); // matrix, edges
    const [size, setSize] = useState(4);
    const [matrix, setMatrix] = useState([
        [0, 1, 1, 0],
        [1, 0, 1, 1],
        [1, 1, 0, 1],
        [0, 1, 1, 0]
    ]);
    const [result, setResult] = useState(null);

    const handleSizeChange = (n) => {
        const newSize = Math.max(2, Math.min(10, parseInt(n) || 2));
        setSize(newSize);
        const newMatrix = Array(newSize).fill(0).map((_, i) =>
            Array(newSize).fill(0).map((_, j) => (matrix[i]?.[j] ?? 0))
        );
        setMatrix(newMatrix);
        setResult(null);
    };

    const handleCellChange = (i, j, val) => {
        const newMatrix = matrix.map(row => [...row]);
        const v = parseInt(val) || 0;
        newMatrix[i][j] = v;
        newMatrix[j][i] = v; // Symmetric for undirected
        setMatrix(newMatrix);
    };

    const calculate = () => {
        const n = size;
        const degrees = [];
        let totalEdges = 0;

        for (let i = 0; i < n; i++) {
            let deg = 0;
            for (let j = 0; j < n; j++) {
                deg += matrix[i][j];
                if (i <= j) totalEdges += matrix[i][j];
            }
            degrees.push(deg);
        }

        // Check connectivity via BFS
        const visited = new Set();
        const queue = [0];
        visited.add(0);
        while (queue.length > 0) {
            const curr = queue.shift();
            for (let j = 0; j < n; j++) {
                if (matrix[curr][j] > 0 && !visited.has(j)) {
                    visited.add(j);
                    queue.push(j);
                }
            }
        }
        const isConnected = visited.size === n;

        // Degree sequence
        const degreeSeq = [...degrees].sort((a, b) => b - a);

        setResult({
            degrees,
            degreeSeq,
            totalEdges,
            isConnected,
            vertices: n
        });
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Graph Theory Calculator</h2>
                <p className="calculator-description">Adjacency Matrix, Degrees, Connectivity</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="input-group">
                        <label>Number of Vertices</label>
                        <input type="number" value={size} onChange={(e) => handleSizeChange(e.target.value)} min="2" max="10" />
                    </div>

                    <div className="input-group">
                        <label>Adjacency Matrix (Undirected - Auto-symmetric)</label>
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ borderCollapse: 'collapse', marginTop: '5px' }}>
                                <thead>
                                    <tr>
                                        <th></th>
                                        {Array(size).fill(0).map((_, j) => <th key={j} style={{ padding: '5px' }}>{j}</th>)}
                                    </tr>
                                </thead>
                                <tbody>
                                    {matrix.map((row, i) => (
                                        <tr key={i}>
                                            <td style={{ padding: '5px', fontWeight: 'bold' }}>{i}</td>
                                            {row.map((val, j) => (
                                                <td key={j}>
                                                    <input
                                                        type="number"
                                                        value={val}
                                                        onChange={(e) => handleCellChange(i, j, e.target.value)}
                                                        style={{ width: '35px', textAlign: 'center' }}
                                                        min="0"
                                                        disabled={i > j}
                                                    />
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <button onClick={calculate} className="edu-action">Analyze Graph</button>
                </div>

                {result && (
                    <div className="calculator-results">
                        <div className="edu-grid">
                            <div className="result-card primary">
                                <div className="result-label">Total Edges</div>
                                <div className="result-value primary-value">{result.totalEdges}</div>
                            </div>
                            <div className="result-card">
                                <div className="result-label">Connected?</div>
                                <div className="result-value" style={{ color: result.isConnected ? '#22c55e' : '#ef4444' }}>
                                    {result.isConnected ? 'Yes' : 'No'}
                                </div>
                            </div>
                            <div className="result-card full-width">
                                <div className="result-label">Degree of Each Vertex</div>
                                <div className="result-value" style={{ fontSize: '0.9em' }}>
                                    {result.degrees.map((d, i) => `V${i}: ${d}`).join(', ')}
                                </div>
                            </div>
                            <div className="result-card full-width">
                                <div className="result-label">Degree Sequence</div>
                                <div className="result-value" style={{ fontSize: '0.9em' }}>
                                    [{result.degreeSeq.join(', ')}]
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default GraphTheoryCalculator;
