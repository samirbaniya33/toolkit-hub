import { useState, useMemo } from 'react';
import './EducationCalculator.css';

const CssBoxShadowGenerator = () => {
    const [horizontal, setHorizontal] = useState(5);
    const [vertical, setVertical] = useState(5);
    const [blur, setBlur] = useState(15);
    const [spread, setSpread] = useState(0);
    const [color, setColor] = useState('#000000');
    const [opacity, setOpacity] = useState(25);
    const [inset, setInset] = useState(false);
    const [copied, setCopied] = useState(false);

    const shadowValue = useMemo(() => {
        const r = parseInt(color.slice(1, 3), 16);
        const g = parseInt(color.slice(3, 5), 16);
        const b = parseInt(color.slice(5, 7), 16);
        const rgba = `rgba(${r}, ${g}, ${b}, ${opacity / 100})`;
        return `${inset ? 'inset ' : ''}${horizontal}px ${vertical}px ${blur}px ${spread}px ${rgba}`;
    }, [horizontal, vertical, blur, spread, color, opacity, inset]);

    const cssCode = `box-shadow: ${shadowValue};`;

    const handleCopy = () => { navigator.clipboard.writeText(cssCode); setCopied(true); setTimeout(() => setCopied(false), 1500); };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>CSS Box Shadow Generator</h2>
                <p className="calculator-description">Generate CSS box-shadow visually</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div style={{ width: '200px', height: '200px', background: '#fff', borderRadius: '12px', margin: '20px auto', boxShadow: shadowValue, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#666' }}>Preview</div>
                    <div className="edu-row">
                        <div className="input-group"><label className="input-label">Horizontal: {horizontal}px</label><input className="calculator-input" type="range" min="-50" max="50" value={horizontal} onChange={(e) => setHorizontal(parseInt(e.target.value))} /></div>
                        <div className="input-group"><label className="input-label">Vertical: {vertical}px</label><input className="calculator-input" type="range" min="-50" max="50" value={vertical} onChange={(e) => setVertical(parseInt(e.target.value))} /></div>
                    </div>
                    <div className="edu-row">
                        <div className="input-group"><label className="input-label">Blur: {blur}px</label><input className="calculator-input" type="range" min="0" max="100" value={blur} onChange={(e) => setBlur(parseInt(e.target.value))} /></div>
                        <div className="input-group"><label className="input-label">Spread: {spread}px</label><input className="calculator-input" type="range" min="-50" max="50" value={spread} onChange={(e) => setSpread(parseInt(e.target.value))} /></div>
                    </div>
                    <div className="edu-row">
                        <div className="input-group"><label className="input-label">Color</label><input type="color" value={color} onChange={(e) => setColor(e.target.value)} style={{ width: '60px', height: '40px' }} /></div>
                        <div className="input-group"><label className="input-label">Opacity: {opacity}%</label><input className="calculator-input" type="range" min="0" max="100" value={opacity} onChange={(e) => setOpacity(parseInt(e.target.value))} /></div>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><input type="checkbox" checked={inset} onChange={(e) => setInset(e.target.checked)} /> Inset</label>
                    </div>
                </div>
                <div className="calculator-results">
                    <div className="result-card primary">
                        <div className="result-label">CSS Code <button onClick={handleCopy} style={{ marginLeft: '10px', padding: '4px 12px', fontSize: '12px' }}>{copied ? 'Copied!' : 'Copy'}</button></div>
                        <div className="result-value" style={{ fontFamily: 'monospace' }}>{cssCode}</div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CssBoxShadowGenerator;
