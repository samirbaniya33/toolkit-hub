import { useEffect, useState } from 'react';
import './EducationCalculator.css';

const hexToRgb = (hex) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? { r: parseInt(result[1], 16), g: parseInt(result[2], 16), b: parseInt(result[3], 16) } : null;
};

const rgbToHex = (r, g, b) => '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('').toUpperCase();

const rgbToHsl = (r, g, b) => {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2;
    if (max === min) { h = s = 0; }
    else {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
            case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
            case g: h = ((b - r) / d + 2) / 6; break;
            case b: h = ((r - g) / d + 4) / 6; break;
        }
    }
    return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
};

const hslToRgb = (h, s, l) => {
    h /= 360; s /= 100; l /= 100;
    let r, g, b;
    if (s === 0) { r = g = b = l; }
    else {
        const hue2rgb = (p, q, t) => { if (t < 0) t += 1; if (t > 1) t -= 1; if (t < 1 / 6) return p + (q - p) * 6 * t; if (t < 1 / 2) return q; if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6; return p; };
        const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
        const p = 2 * l - q;
        r = hue2rgb(p, q, h + 1 / 3); g = hue2rgb(p, q, h); b = hue2rgb(p, q, h - 1 / 3);
    }
    return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) };
};

const ColorConverter = () => {
    const [hex, setHex] = useState('#3B82F6');
    const [rgb, setRgb] = useState({ r: 59, g: 130, b: 246 });
    const [hsl, setHsl] = useState({ h: 217, s: 91, l: 60 });
    const [copied, setCopied] = useState('');

    useEffect(() => {
        const rgbVal = hexToRgb(hex);
        if (rgbVal) {
            setRgb(rgbVal);
            setHsl(rgbToHsl(rgbVal.r, rgbVal.g, rgbVal.b));
        }
    }, [hex]);

    const handleRgbChange = (key, val) => {
        const newRgb = { ...rgb, [key]: Math.max(0, Math.min(255, parseInt(val) || 0)) };
        setRgb(newRgb);
        setHex(rgbToHex(newRgb.r, newRgb.g, newRgb.b));
        setHsl(rgbToHsl(newRgb.r, newRgb.g, newRgb.b));
    };

    const handleHslChange = (key, val) => {
        const max = key === 'h' ? 360 : 100;
        const newHsl = { ...hsl, [key]: Math.max(0, Math.min(max, parseInt(val) || 0)) };
        setHsl(newHsl);
        const newRgb = hslToRgb(newHsl.h, newHsl.s, newHsl.l);
        setRgb(newRgb);
        setHex(rgbToHex(newRgb.r, newRgb.g, newRgb.b));
    };

    const handleCopy = (text, label) => { navigator.clipboard.writeText(text); setCopied(label); setTimeout(() => setCopied(''), 1500); };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Color Converter</h2>
                <p className="calculator-description">Convert between HEX, RGB, and HSL color formats</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="edu-row" style={{ alignItems: 'center' }}>
                        <div style={{ width: '100px', height: '100px', background: hex, borderRadius: '12px', border: '2px solid #e5e7eb' }} />
                        <input type="color" value={hex} onChange={(e) => setHex(e.target.value.toUpperCase())} style={{ width: '60px', height: '60px', cursor: 'pointer' }} />
                    </div>
                    <div className="edu-row">
                        <div className="input-group">
                            <label className="input-label">HEX</label>
                            <input className="calculator-input" value={hex} onChange={(e) => setHex(e.target.value.toUpperCase())} style={{ fontFamily: 'monospace' }} />
                        </div>
                    </div>
                    <div className="edu-row">
                        <div className="input-group"><label className="input-label">R</label><input className="calculator-input" type="number" min="0" max="255" value={rgb.r} onChange={(e) => handleRgbChange('r', e.target.value)} /></div>
                        <div className="input-group"><label className="input-label">G</label><input className="calculator-input" type="number" min="0" max="255" value={rgb.g} onChange={(e) => handleRgbChange('g', e.target.value)} /></div>
                        <div className="input-group"><label className="input-label">B</label><input className="calculator-input" type="number" min="0" max="255" value={rgb.b} onChange={(e) => handleRgbChange('b', e.target.value)} /></div>
                    </div>
                    <div className="edu-row">
                        <div className="input-group"><label className="input-label">H°</label><input className="calculator-input" type="number" min="0" max="360" value={hsl.h} onChange={(e) => handleHslChange('h', e.target.value)} /></div>
                        <div className="input-group"><label className="input-label">S%</label><input className="calculator-input" type="number" min="0" max="100" value={hsl.s} onChange={(e) => handleHslChange('s', e.target.value)} /></div>
                        <div className="input-group"><label className="input-label">L%</label><input className="calculator-input" type="number" min="0" max="100" value={hsl.l} onChange={(e) => handleHslChange('l', e.target.value)} /></div>
                    </div>
                </div>
                <div className="calculator-results">
                    <div className="result-card" style={{ position: 'relative' }}>
                        <button onClick={() => handleCopy(hex, 'hex')} style={{ position: 'absolute', top: '8px', right: '8px', padding: '4px', borderRadius: '4px', border: '1px solid #ddd', background: copied === 'hex' ? '#dcfce7' : '#f9fafb', cursor: 'pointer', color: copied === 'hex' ? '#22c55e' : '#666', display: 'flex', alignItems: 'center' }} title="Copy"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg></button>
                        <div className="result-label">HEX</div><div className="result-value" style={{ fontFamily: 'monospace' }}>{hex}</div>
                    </div>
                    <div className="result-card" style={{ position: 'relative' }}>
                        <button onClick={() => handleCopy(`rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`, 'rgb')} style={{ position: 'absolute', top: '8px', right: '8px', padding: '4px', borderRadius: '4px', border: '1px solid #ddd', background: copied === 'rgb' ? '#dcfce7' : '#f9fafb', cursor: 'pointer', color: copied === 'rgb' ? '#22c55e' : '#666', display: 'flex', alignItems: 'center' }} title="Copy"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg></button>
                        <div className="result-label">RGB</div><div className="result-value" style={{ fontFamily: 'monospace' }}>rgb({rgb.r}, {rgb.g}, {rgb.b})</div>
                    </div>
                    <div className="result-card" style={{ position: 'relative' }}>
                        <button onClick={() => handleCopy(`hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`, 'hsl')} style={{ position: 'absolute', top: '8px', right: '8px', padding: '4px', borderRadius: '4px', border: '1px solid #ddd', background: copied === 'hsl' ? '#dcfce7' : '#f9fafb', cursor: 'pointer', color: copied === 'hsl' ? '#22c55e' : '#666', display: 'flex', alignItems: 'center' }} title="Copy"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg></button>
                        <div className="result-label">HSL</div><div className="result-value" style={{ fontFamily: 'monospace' }}>hsl({hsl.h}, {hsl.s}%, {hsl.l}%)</div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ColorConverter;
