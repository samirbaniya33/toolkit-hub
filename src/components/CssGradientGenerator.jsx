import { useState, useMemo } from 'react';
import './EducationCalculator.css';

const CssGradientGenerator = () => {
    const [type, setType] = useState('linear');
    const [angle, setAngle] = useState(90);
    const [color1, setColor1] = useState('#667eea');
    const [color2, setColor2] = useState('#764ba2');
    const [stop1, setStop1] = useState(0);
    const [stop2, setStop2] = useState(100);
    const [copied, setCopied] = useState(false);

    const gradient = useMemo(() => {
        if (type === 'linear') return `linear-gradient(${angle}deg, ${color1} ${stop1}%, ${color2} ${stop2}%)`;
        return `radial-gradient(circle, ${color1} ${stop1}%, ${color2} ${stop2}%)`;
    }, [type, angle, color1, color2, stop1, stop2]);

    const cssCode = `background: ${gradient};`;

    const handleCopy = () => { navigator.clipboard.writeText(cssCode); setCopied(true); setTimeout(() => setCopied(false), 1500); };

    const presets = [
        { c1: '#667eea', c2: '#764ba2' },
        { c1: '#f093fb', c2: '#f5576c' },
        { c1: '#4facfe', c2: '#00f2fe' },
        { c1: '#43e97b', c2: '#38f9d7' },
        { c1: '#fa709a', c2: '#fee140' },
        { c1: '#a18cd1', c2: '#fbc2eb' },
    ];

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>CSS Gradient Generator</h2>
                <p className="calculator-description">Create beautiful CSS gradients</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div style={{ width: '100%', height: '150px', background: gradient, borderRadius: '12px', marginBottom: '20px' }} />
                    <div className="edu-row">
                        <button onClick={() => setType('linear')} className={type === 'linear' ? 'active' : ''}>Linear</button>
                        <button onClick={() => setType('radial')} className={type === 'radial' ? 'active' : ''}>Radial</button>
                    </div>
                    {type === 'linear' && (
                        <div className="input-group"><label className="input-label">Angle: {angle}°</label><input className="calculator-input" type="range" min="0" max="360" value={angle} onChange={(e) => setAngle(parseInt(e.target.value))} /></div>
                    )}
                    <div className="edu-row">
                        <div className="input-group"><label className="input-label">Color 1</label><div style={{ display: 'flex', gap: '10px' }}><input type="color" value={color1} onChange={(e) => setColor1(e.target.value)} style={{ width: '50px', height: '35px' }} /><input className="calculator-input" value={color1} onChange={(e) => setColor1(e.target.value)} style={{ fontFamily: 'monospace' }} /></div></div>
                        <div className="input-group"><label className="input-label">Color 2</label><div style={{ display: 'flex', gap: '10px' }}><input type="color" value={color2} onChange={(e) => setColor2(e.target.value)} style={{ width: '50px', height: '35px' }} /><input className="calculator-input" value={color2} onChange={(e) => setColor2(e.target.value)} style={{ fontFamily: 'monospace' }} /></div></div>
                    </div>
                    <div className="edu-row">
                        <div className="input-group"><label className="input-label">Stop 1: {stop1}%</label><input className="calculator-input" type="range" min="0" max="100" value={stop1} onChange={(e) => setStop1(parseInt(e.target.value))} /></div>
                        <div className="input-group"><label className="input-label">Stop 2: {stop2}%</label><input className="calculator-input" type="range" min="0" max="100" value={stop2} onChange={(e) => setStop2(parseInt(e.target.value))} /></div>
                    </div>
                    <div className="edu-row" style={{ gap: '8px', flexWrap: 'wrap' }}>
                        {presets.map((p, i) => (<div key={i} onClick={() => { setColor1(p.c1); setColor2(p.c2); }} style={{ width: '40px', height: '40px', background: `linear-gradient(135deg, ${p.c1}, ${p.c2})`, borderRadius: '8px', cursor: 'pointer' }} />))}
                    </div>
                </div>
                <div className="calculator-results">
                    <div className="result-card primary"><div className="result-label">CSS Code <button onClick={handleCopy} style={{ marginLeft: '10px', padding: '4px 12px', fontSize: '12px' }}>{copied ? 'Copied!' : 'Copy'}</button></div><div className="result-value" style={{ fontFamily: 'monospace' }}>{cssCode}</div></div>
                </div>
            </div>
        </div>
    );
};

export default CssGradientGenerator;
