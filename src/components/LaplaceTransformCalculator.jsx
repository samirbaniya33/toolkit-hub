import { useState } from 'react';
import './EducationCalculator.css';

const LaplaceTransformCalculator = () => {
    const [mode, setMode] = useState('forward'); // forward, inverse
    const [selectedFunc, setSelectedFunc] = useState('1');
    const [param, setParam] = useState(1);
    const [result, setResult] = useState(null);

    // Common Laplace Transform pairs
    const transforms = [
        { id: '1', name: '1 (Constant)', f: '1', F: '1/s', domain: 's > 0' },
        { id: 't', name: 't', f: 't', F: '1/s²', domain: 's > 0' },
        { id: 't^n', name: 't^n', f: 't^n', F: 'n!/s^(n+1)', domain: 's > 0', hasParam: true, paramLabel: 'n' },
        { id: 'e^at', name: 'e^(at)', f: 'e^(at)', F: '1/(s-a)', domain: 's > a', hasParam: true, paramLabel: 'a' },
        { id: 'sin', name: 'sin(ωt)', f: 'sin(ωt)', F: 'ω/(s² + ω²)', domain: 's > 0', hasParam: true, paramLabel: 'ω' },
        { id: 'cos', name: 'cos(ωt)', f: 'cos(ωt)', F: 's/(s² + ω²)', domain: 's > 0', hasParam: true, paramLabel: 'ω' },
        { id: 'sinh', name: 'sinh(at)', f: 'sinh(at)', F: 'a/(s² - a²)', domain: 's > |a|', hasParam: true, paramLabel: 'a' },
        { id: 'cosh', name: 'cosh(at)', f: 'cosh(at)', F: 's/(s² - a²)', domain: 's > |a|', hasParam: true, paramLabel: 'a' },
        { id: 'te^at', name: 't·e^(at)', f: 't·e^(at)', F: '1/(s-a)²', domain: 's > a', hasParam: true, paramLabel: 'a' },
        { id: 'delta', name: 'δ(t) (Dirac)', f: 'δ(t)', F: '1', domain: 'all s' },
        { id: 'u', name: 'u(t-a) (Step)', f: 'u(t-a)', F: 'e^(-as)/s', domain: 's > 0', hasParam: true, paramLabel: 'a' },
    ];

    const calculate = () => {
        const tf = transforms.find(t => t.id === selectedFunc);
        if (!tf) return;

        const a = parseFloat(param);
        let fDisplay = tf.f;
        let FDisplay = tf.F;

        // Substitute parameter if applicable
        if (tf.hasParam && tf.paramLabel) {
            const regex = new RegExp(tf.paramLabel, 'g');
            fDisplay = fDisplay.replace(regex, a.toString());
            FDisplay = FDisplay.replace(regex, a.toString());
        }

        setResult({
            name: tf.name,
            f: fDisplay,
            F: FDisplay,
            domain: tf.domain,
            paramValue: tf.hasParam ? a : null
        });
    };

    const currentTf = transforms.find(t => t.id === selectedFunc);

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Laplace Transform Calculator</h2>
                <p className="calculator-description">Common Transform Pairs (ℒ{'{f(t)}'} = F(s))</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="input-group">
                        <label>Select Function f(t)</label>
                        <select value={selectedFunc} onChange={(e) => setSelectedFunc(e.target.value)} className="calculator-input">
                            {transforms.map(t => (
                                <option key={t.id} value={t.id}>{t.name}</option>
                            ))}
                        </select>
                    </div>

                    {currentTf?.hasParam && (
                        <div className="input-group">
                            <label>Parameter {currentTf.paramLabel}</label>
                            <input type="number" value={param} onChange={(e) => setParam(e.target.value)} step="0.1" />
                        </div>
                    )}

                    <button onClick={calculate} className="edu-action">Get Transform</button>
                </div>

                {result && (
                    <div className="calculator-results">
                        <div className="edu-grid">
                            <div className="result-card">
                                <div className="result-label">Time Domain f(t)</div>
                                <div className="result-value" style={{ fontFamily: 'serif', fontSize: '1.2em' }}>{result.f}</div>
                            </div>
                            <div className="result-card primary">
                                <div className="result-label">Frequency Domain F(s)</div>
                                <div className="result-value primary-value" style={{ fontFamily: 'serif', fontSize: '1.2em' }}>{result.F}</div>
                            </div>
                            <div className="result-card full-width">
                                <div className="result-label">Region of Convergence</div>
                                <div className="result-value">{result.domain}</div>
                            </div>
                        </div>
                    </div>
                )}

                <div style={{ marginTop: '20px', padding: '15px', background: '#f5f5f5', borderRadius: '8px' }}>
                    <h4 style={{ margin: '0 0 10px 0', fontSize: '0.9em' }}>Common Laplace Transform Table</h4>
                    <table style={{ width: '100%', fontSize: '0.8em', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ background: '#e0e0e0' }}>
                                <th style={{ padding: '8px', textAlign: 'left' }}>f(t)</th>
                                <th style={{ padding: '8px', textAlign: 'left' }}>F(s) = ℒ{'{f(t)}'}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {transforms.slice(0, 8).map(t => (
                                <tr key={t.id}>
                                    <td style={{ padding: '6px', borderBottom: '1px solid #ddd', fontFamily: 'serif' }}>{t.f}</td>
                                    <td style={{ padding: '6px', borderBottom: '1px solid #ddd', fontFamily: 'serif' }}>{t.F}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default LaplaceTransformCalculator;
