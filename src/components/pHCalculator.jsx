import { useState } from 'react';
import './EducationCalculator.css';

const PHCalculator = () => {
    const [mode, setMode] = useState('ph'); // ph, poh, h, oh
    const [inputValue, setInputValue] = useState(7);
    const [result, setResult] = useState(null);

    const calculate = () => {
        const val = parseFloat(inputValue);
        let pH, pOH, H, OH;

        // Kw = [H+][OH-] = 1e-14 at 25°C
        // pH + pOH = 14
        // pH = -log[H+]
        // pOH = -log[OH-]

        if (mode === 'ph') {
            pH = val;
            pOH = 14 - pH;
            H = Math.pow(10, -pH);
            OH = Math.pow(10, -pOH);
        } else if (mode === 'poh') {
            pOH = val;
            pH = 14 - pOH;
            H = Math.pow(10, -pH);
            OH = Math.pow(10, -pOH);
        } else if (mode === 'h') {
            H = val;
            pH = -Math.log10(H);
            pOH = 14 - pH;
            OH = Math.pow(10, -pOH);
        } else if (mode === 'oh') {
            OH = val;
            pOH = -Math.log10(OH);
            pH = 14 - pOH;
            H = Math.pow(10, -pH);
        }

        // Determine acidity
        let character = 'Neutral';
        if (pH < 7) character = 'Acidic';
        else if (pH > 7) character = 'Basic (Alkaline)';

        setResult({ pH, pOH, H, OH, character });
    };

    const formatScientific = (num) => {
        if (num === 0) return '0';
        return num.toExponential(4);
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>pH Calculator</h2>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="edu-row" style={{ justifyContent: 'center', marginBottom: '16px', flexWrap: 'wrap' }}>
                        <button className={`edu-action ${mode === 'ph' ? '' : 'secondary'}`} onClick={() => { setMode('ph'); setResult(null); }} style={mode === 'ph' ? {} : { padding: '8px 16px', fontSize: '14px', background: 'transparent', color: '#666', border: '1px solid #ccc' }}>From pH</button>
                        <button className={`edu-action ${mode === 'poh' ? '' : 'secondary'}`} onClick={() => { setMode('poh'); setResult(null); }} style={mode === 'poh' ? {} : { padding: '8px 16px', fontSize: '14px', background: 'transparent', color: '#666', border: '1px solid #ccc' }}>From pOH</button>
                        <button className={`edu-action ${mode === 'h' ? '' : 'secondary'}`} onClick={() => { setMode('h'); setResult(null); }} style={mode === 'h' ? {} : { padding: '8px 16px', fontSize: '14px', background: 'transparent', color: '#666', border: '1px solid #ccc' }}>From [H⁺]</button>
                        <button className={`edu-action ${mode === 'oh' ? '' : 'secondary'}`} onClick={() => { setMode('oh'); setResult(null); }} style={mode === 'oh' ? {} : { padding: '8px 16px', fontSize: '14px', background: 'transparent', color: '#666', border: '1px solid #ccc' }}>From [OH⁻]</button>
                    </div>

                    <div className="input-group">
                        <label className="input-label">
                            {mode === 'ph' ? 'pH value' :
                                mode === 'poh' ? 'pOH value' :
                                    mode === 'h' ? '[H⁺] concentration (M)' :
                                        '[OH⁻] concentration (M)'}
                        </label>
                        <div className="input-wrapper">
                            <input
                                className="calculator-input"
                                type="number"
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                step={mode === 'h' || mode === 'oh' ? '0.0000001' : '0.1'}
                            />
                        </div>
                    </div>
                    <button onClick={calculate} className="edu-action">Calculate</button>
                </div>

                {result && (
                    <div className="calculator-results">
                        <div className="edu-grid">
                            <div className="result-card primary">
                                <div className="result-label">pH</div>
                                <div className="result-value primary-value">{result.pH.toFixed(4)}</div>
                            </div>
                            <div className="result-card">
                                <div className="result-label">pOH</div>
                                <div className="result-value">{result.pOH.toFixed(4)}</div>
                            </div>
                            <div className="result-card">
                                <div className="result-label">[H⁺]</div>
                                <div className="result-value">{formatScientific(result.H)} M</div>
                            </div>
                            <div className="result-card">
                                <div className="result-label">[OH⁻]</div>
                                <div className="result-value">{formatScientific(result.OH)} M</div>
                            </div>
                            <div className="result-card full-width">
                                <div className="result-label">Character</div>
                                <div className="result-value" style={{
                                    color: result.pH < 7 ? '#ef4444' : result.pH > 7 ? '#3b82f6' : '#22c55e'
                                }}>
                                    {result.character}
                                </div>
                            </div>
                        </div>

                        {/* pH Scale Visual */}
                        <div style={{ marginTop: '20px', padding: '15px', background: '#f5f5f5', borderRadius: '8px' }}>
                            <div className="result-label">pH Scale</div>
                            <div style={{
                                position: 'relative', height: '30px', marginTop: '10px', borderRadius: '4px',
                                background: 'linear-gradient(to right, #ef4444, #f97316, #eab308, #22c55e, #3b82f6, #8b5cf6)'
                            }}>
                                <div style={{
                                    position: 'absolute',
                                    left: `${(result.pH / 14) * 100}%`,
                                    top: '-5px',
                                    transform: 'translateX(-50%)',
                                    fontSize: '20px'
                                }}></div>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8em', marginTop: '5px' }}>
                                <span>0 (Acidic)</span>
                                <span>7 (Neutral)</span>
                                <span>14 (Basic)</span>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PHCalculator;
