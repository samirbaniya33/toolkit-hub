import { useState, useRef, useEffect } from 'react';
import './EducationCalculator.css';

const VectorFieldVisualizer = () => {
    const canvasRef = useRef(null);
    const [pFunc, setPFunc] = useState('-y');  // dx/dt = P(x,y)
    const [qFunc, setQFunc] = useState('x');   // dy/dt = Q(x,y)
    const [range, setRange] = useState(5);
    const [density, setDensity] = useState(15);

    const zoomBtnStyle = {
        width: 36, height: 36, borderRadius: 8, border: 'none',
        background: 'rgba(255,255,255,0.9)', fontSize: 20, fontWeight: 700,
        cursor: 'pointer', color: '#374151',
        boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
        display: 'flex', alignItems: 'center', justifyContent: 'center'
    };

    const handleZoomIn = () => {
        setRange(prev => Math.max(0.5, parseFloat(prev) * 0.7));
    };

    const handleZoomOut = () => {
        setRange(prev => parseFloat(prev) * 1.4);
    };

    const parseFunc = (str) => {
        try {
            let jsStr = str.replace(/\^/g, '**');
            const mathFuncs = ['sin', 'cos', 'tan', 'exp', 'log', 'sqrt', 'abs', 'PI', 'E'];
            mathFuncs.forEach(fn => {
                jsStr = jsStr.replace(new RegExp(`\\b${fn}\\b`, 'g'), `Math.${fn}`);
            });
            return new Function('x', 'y', `return ${jsStr};`);
        } catch (e) { return null; }
    };

    const draw = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;

        const r = parseFloat(range);
        const n = parseInt(density);
        const cx = width / 2;
        const cy = height / 2;
        const scale = Math.min(width, height) / (2 * r);

        const toCanvasX = x => cx + x * scale;
        const toCanvasY = y => cy - y * scale;

        // Clear
        ctx.fillStyle = '#1a1a2e';
        ctx.fillRect(0, 0, width, height);

        // Axes
        ctx.strokeStyle = '#444';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, cy);
        ctx.lineTo(width, cy);
        ctx.moveTo(cx, 0);
        ctx.lineTo(cx, height);
        ctx.stroke();

        // Vector Field
        const P = parseFunc(pFunc);
        const Q = parseFunc(qFunc);
        if (!P || !Q) return;

        const step = (2 * r) / n;
        const arrowLen = scale * step * 0.4;

        for (let xi = 0; xi <= n; xi++) {
            for (let yi = 0; yi <= n; yi++) {
                const x = -r + xi * step;
                const y = -r + yi * step;

                try {
                    const dx = P(x, y);
                    const dy = Q(x, y);
                    const mag = Math.sqrt(dx * dx + dy * dy);

                    if (mag > 0.001) {
                        const nx = dx / mag;
                        const ny = dy / mag;

                        const sx = toCanvasX(x);
                        const sy = toCanvasY(y);
                        const ex = sx + nx * arrowLen;
                        const ey = sy - ny * arrowLen;

                        // Color by magnitude
                        const hue = Math.min(mag * 30, 240);
                        ctx.strokeStyle = `hsl(${hue}, 80%, 60%)`;
                        ctx.lineWidth = 1.5;

                        // Draw arrow
                        ctx.beginPath();
                        ctx.moveTo(sx, sy);
                        ctx.lineTo(ex, ey);
                        ctx.stroke();

                        // Arrowhead
                        const angle = Math.atan2(ey - sy, ex - sx);
                        const headLen = 5;
                        ctx.beginPath();
                        ctx.moveTo(ex, ey);
                        ctx.lineTo(ex - headLen * Math.cos(angle - 0.4), ey - headLen * Math.sin(angle - 0.4));
                        ctx.moveTo(ex, ey);
                        ctx.lineTo(ex - headLen * Math.cos(angle + 0.4), ey - headLen * Math.sin(angle + 0.4));
                        ctx.stroke();
                    }
                } catch (e) { }
            }
        }
    };

    useEffect(() => {
        draw();
    }, [pFunc, qFunc, range, density]);

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Vector Field Visualizer</h2>
                <p className="calculator-description">F(x,y) = (P, Q)</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="edu-row">
                        <div className="input-group"><label>P(x,y) = dx/dt</label><input value={pFunc} onChange={(e) => setPFunc(e.target.value)} /></div>
                        <div className="input-group"><label>Q(x,y) = dy/dt</label><input value={qFunc} onChange={(e) => setQFunc(e.target.value)} /></div>
                    </div>
                    <div className="edu-row">
                        <div className="input-group"><label>Range (±)</label><input type="number" value={range} onChange={(e) => setRange(e.target.value)} min="1" /></div>
                        <div className="input-group"><label>Density</label><input type="number" value={density} onChange={(e) => setDensity(e.target.value)} min="5" max="30" /></div>
                    </div>
                </div>
                <div style={{ position: 'relative', width: '100%', maxWidth: '500px' }}>
                    <canvas ref={canvasRef} width={500} height={500} style={{ width: '100%', maxWidth: '500px', borderRadius: '8px', marginTop: '10px' }} />
                    <div style={{ position: 'absolute', top: 10, right: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <button onClick={handleZoomIn} style={zoomBtnStyle} title="Zoom In">+</button>
                        <button onClick={handleZoomOut} style={zoomBtnStyle} title="Zoom Out">&minus;</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default VectorFieldVisualizer;
