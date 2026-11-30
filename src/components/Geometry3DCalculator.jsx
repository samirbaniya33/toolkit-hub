import { useState, useEffect } from 'react';
import './EducationCalculator.css';

const Geometry3DCalculator = () => {
    const [p1, setP1] = useState({ x: 0, y: 0, z: 0 });
    const [p2, setP2] = useState({ x: 1, y: 2, z: 3 });
    const [result, setResult] = useState(null);

    const calculate = () => {
        const x1 = parseFloat(p1.x), y1 = parseFloat(p1.y), z1 = parseFloat(p1.z);
        const x2 = parseFloat(p2.x), y2 = parseFloat(p2.y), z2 = parseFloat(p2.z);

        const dx = x2 - x1;
        const dy = y2 - y1;
        const dz = z2 - z1;

        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
        const mid = { x: (x1 + x2) / 2, y: (y1 + y2) / 2, z: (z1 + z2) / 2 };

        // Parametric Equation of Line: r = p1 + t(p2-p1)
        // x = x1 + (dx)t
        // y = y1 + (dy)t
        // z = z1 + (dz)t
        const vector = { i: dx, j: dy, k: dz };

        setResult({ dist, mid, vector });
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>3D Geometry Calculator</h2>
                <p className="calculator-description">Distance, Midpoint, and Vector between two 3D points</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="input-group">
                        <label>Point 1 (x, y, z)</label>
                        <div className="edu-row">
                            <input type="number" placeholder="x" value={p1.x} onChange={e => setP1({ ...p1, x: e.target.value })} />
                            <input type="number" placeholder="y" value={p1.y} onChange={e => setP1({ ...p1, y: e.target.value })} />
                            <input type="number" placeholder="z" value={p1.z} onChange={e => setP1({ ...p1, z: e.target.value })} />
                        </div>
                    </div>
                    <div className="input-group">
                        <label>Point 2 (x, y, z)</label>
                        <div className="edu-row">
                            <input type="number" placeholder="x" value={p2.x} onChange={e => setP2({ ...p2, x: e.target.value })} />
                            <input type="number" placeholder="y" value={p2.y} onChange={e => setP2({ ...p2, y: e.target.value })} />
                            <input type="number" placeholder="z" value={p2.z} onChange={e => setP2({ ...p2, z: e.target.value })} />
                        </div>
                    </div>
                    <button onClick={calculate} className="edu-action">Calculate</button>
                </div>

                {result && (
                    <div className="calculator-results">
                        <div className="edu-grid">
                            <div className="result-card primary">
                                <div className="result-label">Distance (3D)</div>
                                <div className="result-value primary-value">{result.dist.toFixed(4)}</div>
                            </div>
                            <div className="result-card">
                                <div className="result-label">Midpoint</div>
                                <div className="result-value">({result.mid.x.toFixed(2)}, {result.mid.y.toFixed(2)}, {result.mid.z.toFixed(2)})</div>
                            </div>
                            <div className="result-card full-width">
                                <div className="result-label">Vector P1 → P2</div>
                                <div className="result-value">
                                    {result.vector.i.toFixed(2)}i
                                    {result.vector.j >= 0 ? '+' : ''}{result.vector.j.toFixed(2)}j
                                    {result.vector.k >= 0 ? '+' : ''}{result.vector.k.toFixed(2)}k
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Geometry3DCalculator;
