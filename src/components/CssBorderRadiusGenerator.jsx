import { useState, useMemo } from 'react';
import './EducationCalculator.css';

const CssBorderRadiusGenerator = () => {
    const [allCorners, setAllCorners] = useState(true);
    const [radius, setRadius] = useState(20);
    const [topLeft, setTopLeft] = useState(20);
    const [topRight, setTopRight] = useState(20);
    const [bottomRight, setBottomRight] = useState(20);
    const [bottomLeft, setBottomLeft] = useState(20);
    const [copied, setCopied] = useState(false);

    const borderRadius = useMemo(() => {
        if (allCorners) return `${radius}px`;
        return `${topLeft}px ${topRight}px ${bottomRight}px ${bottomLeft}px`;
    }, [allCorners, radius, topLeft, topRight, bottomRight, bottomLeft]);

    const cssCode = `border-radius: ${borderRadius};`;

    const handleCopy = () => { navigator.clipboard.writeText(cssCode); setCopied(true); setTimeout(() => setCopied(false), 1500); };

    const presets = [
        { label: 'None', values: [0, 0, 0, 0] },
        { label: 'Rounded', values: [10, 10, 10, 10] },
        { label: 'Pill', values: [50, 50, 50, 50] },
        { label: 'Leaf', values: [50, 0, 50, 0] },
        { label: 'Drop', values: [50, 50, 0, 50] },
    ];

    const applyPreset = (values) => {
        setAllCorners(false);
        setTopLeft(values[0]); setTopRight(values[1]); setBottomRight(values[2]); setBottomLeft(values[3]);
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>CSS Border Radius Generator</h2>
                <p className="calculator-description">Generate CSS border-radius visually</p>
            </div>
            <div className="calculator-body">
                <style>{`
                    @media (max-width: 768px) {
                        .border-radius-grid {
                            grid-template-columns: 1fr !important;
                        }
                        .border-radius-preview {
                            width: 150px !important;
                            height: 150px !important;
                        }
                        .border-radius-presets {
                            flex-wrap: wrap !important;
                        }
                    }
                `}</style>
                <div className="calculator-inputs">
                    <div className="border-radius-preview" style={{ width: '200px', height: '200px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', borderRadius, margin: '20px auto', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 'bold' }}>Preview</div>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '15px' }}>
                        <input type="checkbox" checked={allCorners} onChange={(e) => setAllCorners(e.target.checked)} /> All corners same
                    </label>
                    {allCorners ? (
                        <div className="input-group"><label className="input-label">Radius: {radius}px</label><input className="calculator-input" type="range" min="0" max="100" value={radius} onChange={(e) => setRadius(parseInt(e.target.value))} /></div>
                    ) : (
                        <div className="edu-row border-radius-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                            <div className="input-group"><label className="input-label">Top Left: {topLeft}px</label><input className="calculator-input" type="range" min="0" max="100" value={topLeft} onChange={(e) => setTopLeft(parseInt(e.target.value))} /></div>
                            <div className="input-group"><label className="input-label">Top Right: {topRight}px</label><input className="calculator-input" type="range" min="0" max="100" value={topRight} onChange={(e) => setTopRight(parseInt(e.target.value))} /></div>
                            <div className="input-group"><label className="input-label">Bottom Left: {bottomLeft}px</label><input className="calculator-input" type="range" min="0" max="100" value={bottomLeft} onChange={(e) => setBottomLeft(parseInt(e.target.value))} /></div>
                            <div className="input-group"><label className="input-label">Bottom Right: {bottomRight}px</label><input className="calculator-input" type="range" min="0" max="100" value={bottomRight} onChange={(e) => setBottomRight(parseInt(e.target.value))} /></div>
                        </div>
                    )}
                    <div className="edu-row" style={{ gap: '8px', marginTop: '15px' }}>
                        {presets.map((p) => (<button key={p.label} onClick={() => applyPreset(p.values)} style={{ fontSize: '12px' }}>{p.label}</button>))}
                    </div>
                </div>
                <div className="calculator-results">
                    <div className="result-card primary"><div className="result-label">CSS Code <button onClick={handleCopy} style={{ marginLeft: '10px', padding: '4px 12px', fontSize: '12px' }}>{copied ? 'Copied!' : 'Copy'}</button></div><div className="result-value" style={{ fontFamily: 'monospace' }}>{cssCode}</div></div>
                </div>
            </div>
        </div>
    );
};

export default CssBorderRadiusGenerator;
