import { useState, useEffect } from 'react';
import './EducationCalculator.css';

const VectorCalculator = () => {
    const [mode, setMode] = useState('operations'); // operations, projection, gs
    const [dim, setDim] = useState(3);

    // Inputs for Ops and Projection
    const [u, setU] = useState([1, 2, 3]);
    const [v, setV] = useState([4, 5, 6]);

    // Inputs for Gram-Schmidt
    const [vectors, setVectors] = useState([[1, 1, 0], [1, 0, 1], [0, 1, 1]]);

    const [result, setResult] = useState(null);

    useEffect(() => {
        setU(Array(dim).fill(0));
        setV(Array(dim).fill(0));

        // Reset Vectors for GS
        let newVecs = [];
        for (let i = 0; i < dim; i++) {
            newVecs.push(Array(dim).fill(0).map((_, j) => (i === j ? 1 : 0)));
        }
        setVectors(newVecs);
        setResult(null);
    }, [dim]);

    const handleVecChange = (setter, idx, val, vecState) => {
        const newVec = [...vecState];
        newVec[idx] = parseFloat(val) || 0;
        setter(newVec);
    };

    const handleGSChange = (vecIdx, compIdx, val) => {
        const newVecs = [...vectors];
        newVecs[vecIdx] = [...newVecs[vecIdx]];
        newVecs[vecIdx][compIdx] = parseFloat(val) || 0;
        setVectors(newVecs);
    };

    const dot = (a, b) => a.reduce((sum, val, i) => sum + val * b[i], 0);
    const mag = (a) => Math.sqrt(dot(a, a));

    const calculateOps = () => {
        const d = dot(u, v);
        const mU = mag(u);
        const mV = mag(v);

        let angleRad = 0;
        let angleDeg = 0;
        if (mU > 1e-9 && mV > 1e-9) {
            let cos = d / (mU * mV);
            if (cos > 1) cos = 1; if (cos < -1) cos = -1; // clamp
            angleRad = Math.acos(cos);
            angleDeg = angleRad * (180 / Math.PI);
        }

        let cross = null;
        if (dim === 3) {
            cross = [
                u[1] * v[2] - u[2] * v[1],
                u[2] * v[0] - u[0] * v[2],
                u[0] * v[1] - u[1] * v[0]
            ];
        }

        setResult({ dot: d, magU: mU, magV: mV, angleRad, angleDeg, cross });
    };

    const calculateProjection = () => {
        const uv = dot(u, v);
        const vv = dot(v, v);

        if (Math.abs(vv) < 1e-9) {
            setResult({ error: "Vector v cannot be zero vector" });
            return;
        }

        const scalar = uv / vv;
        const proj = v.map(val => val * scalar);

        setResult({ scalar, proj, rej: u.map((val, i) => val - proj[i]) });
    };

    const calculateGS = () => {
        let orth = [];
        let norm = [];
        let gsVecs = vectors.slice(0, vectors.length); // copy

        for (let i = 0; i < gsVecs.length; i++) {
            let u_i = [...gsVecs[i]];
            for (let j = 0; j < i; j++) {
                const dotVal = dot(gsVecs[i], norm[j]);
                for (let k = 0; k < dim; k++) {
                    u_i[k] -= dotVal * norm[j][k];
                }
            }
            const m = Math.sqrt(dot(u_i, u_i));
            if (m < 1e-9) {
                orth.push(Array(dim).fill(0));
                norm.push(Array(dim).fill(0));
            } else {
                orth.push(u_i);
                norm.push(u_i.map(x => x / m));
            }
        }
        setResult({ orth, norm });
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Vector Calculator</h2>
                <div className="mode-toggle">
                    <button className={mode === 'operations' ? 'active' : ''} onClick={() => { setMode('operations'); setResult(null); }}>Operations</button>
                    <button className={mode === 'projection' ? 'active' : ''} onClick={() => { setMode('projection'); setResult(null); }}>Projection</button>
                    <button className={mode === 'gs' ? 'active' : ''} onClick={() => { setMode('gs'); setResult(null); }}>Gram-Schmidt</button>
                </div>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="input-group">
                        <label>Dimension</label>
                        <select value={dim} onChange={(e) => setDim(parseInt(e.target.value))}>
                            <option value="2">2D</option>
                            <option value="3">3D</option>
                            <option value="4">4D</option>
                        </select>
                    </div>

                    {(mode === 'projection' || mode === 'operations') && (
                        <>
                            <div className="input-group">
                                <label>Vector **{mode === 'projection' ? 'u' : 'A'}**</label>
                                <div className="edu-row">
                                    {u.map((val, i) => (
                                        <input key={i} type="number" value={val} onChange={(e) => handleVecChange(setU, i, e.target.value, u)} className="short-input" />
                                    ))}
                                </div>
                            </div>
                            <div className="input-group">
                                <label>Vector **{mode === 'projection' ? 'v' : 'B'}**</label>
                                <div className="edu-row">
                                    {v.map((val, i) => (
                                        <input key={i} type="number" value={val} onChange={(e) => handleVecChange(setV, i, e.target.value, v)} className="short-input" />
                                    ))}
                                </div>
                            </div>
                            {mode === 'projection' ? (
                                <button onClick={calculateProjection} className="edu-action">Calculate Projection</button>
                            ) : (
                                <button onClick={calculateOps} className="edu-action">Calculate Operations</button>
                            )}
                        </>
                    )}

                    {mode === 'gs' && (
                        <>
                            <p>Enter set of vectors:</p>
                            {vectors.map((vec, idx) => (
                                <div className="input-group" key={idx}>
                                    <label>Vector {idx + 1}</label>
                                    <div className="edu-row">
                                        {vec.map((val, i) => (
                                            <input key={i} type="number" value={val} onChange={(e) => handleGSChange(idx, i, e.target.value)} className="short-input" />
                                        ))}
                                    </div>
                                </div>
                            ))}
                            <button onClick={calculateGS} className="edu-action">Orthogonalize</button>
                        </>
                    )}
                </div>

                {result && (
                    <div className="calculator-results">
                        {mode === 'operations' && (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Dot Product (A·B)</div>
                                    <div className="result-value primary-value">{result.dot.toFixed(4)}</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Angle (θ)</div>
                                    <div className="result-value">{result.angleDeg.toFixed(2)}°</div>
                                    <div className="result-meta">{result.angleRad.toFixed(4)} rad</div>
                                </div>
                                {result.cross && (
                                    <div className="result-card">
                                        <div className="result-label">Cross Product (AxB)</div>
                                        <div className="result-value">[{result.cross.map(x => x.toFixed(3)).join(', ')}]</div>
                                    </div>
                                )}
                                <div className="result-card">
                                    <div className="result-label">Magnitude |A|</div>
                                    <div className="result-value">{result.magU.toFixed(4)}</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Magnitude |B|</div>
                                    <div className="result-value">{result.magV.toFixed(4)}</div>
                                </div>
                            </div>
                        )}
                        {mode === 'projection' && (
                            <>
                                <div className="result-card">
                                    <div className="result-label">Projection (proj_v u)</div>
                                    <div className="result-value">[{result.proj.map(x => x.toFixed(3)).join(', ')}]</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Scalar Component</div>
                                    <div className="result-value">{result.scalar.toFixed(4)}</div>
                                </div>
                            </>
                        )}
                        {mode === 'gs' && (
                            <>
                                <div className="result-card">
                                    <div className="result-label">Orthogonal Vectors</div>
                                    {result.orth.map((vec, i) => (
                                        <div key={i} className="result-value" style={{ fontSize: '0.9em', marginTop: '5px' }}>
                                            u{i + 1}: [{vec.map(x => x.toFixed(3)).join(', ')}]
                                        </div>
                                    ))}
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Orthonormal Vectors</div>
                                    {result.norm.map((vec, i) => (
                                        <div key={i} className="result-value" style={{ fontSize: '0.9em', marginTop: '5px' }}>
                                            e{i + 1}: [{vec.map(x => x.toFixed(3)).join(', ')}]
                                        </div>
                                    ))}
                                </div>
                            </>
                        )}
                        {result.error && <div className="result-card error">{result.error}</div>}
                    </div>
                )}
            </div>
        </div>
    );
};

export default VectorCalculator;
