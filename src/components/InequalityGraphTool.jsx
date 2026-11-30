import { useState, useRef, useEffect } from 'react';
import './EducationCalculator.css';

const InequalityGraphTool = () => {
    const canvasRef = useRef(null);
    const [ineq1, setIneq1] = useState('y < x + 1');
    const [ineq2, setIneq2] = useState('y > -x');
    const [range, setRange] = useState(5);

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

    const handleAutoFit = () => {
        const i1 = parseInequality(ineq1);
        const i2 = parseInequality(ineq2);
        const r = parseFloat(range);
        let minY = Infinity, maxY = -Infinity;
        const steps = 200;
        for (let i = 0; i <= steps; i++) {
            const x = -r + (2 * r * i) / steps;
            try {
                if (i1) { const v = i1.f(x); if (isFinite(v)) { minY = Math.min(minY, v); maxY = Math.max(maxY, v); } }
                if (i2) { const v = i2.f(x); if (isFinite(v)) { minY = Math.min(minY, v); maxY = Math.max(maxY, v); } }
            } catch (e) {}
        }
        if (isFinite(minY) && isFinite(maxY)) {
            const pad = Math.max((maxY - minY) * 0.1, 0.5);
            const newRange = Math.max(Math.abs(minY - pad), Math.abs(maxY + pad), parseFloat(range));
            setRange(newRange);
        }
    };

    const parseInequality = (str) => {
        // Parse "y < f(x)" or "y > f(x)" or "y <= f(x)" etc.
        try {
            const match = str.match(/y\s*([<>=]+)\s*(.+)/i);
            if (!match) return null;

            const op = match[1].trim();
            let expr = match[2].trim().replace(/\^/g, '**');
            const mathFuncs = ['sin', 'cos', 'tan', 'exp', 'log', 'sqrt', 'abs'];
            mathFuncs.forEach(fn => {
                expr = expr.replace(new RegExp(`\\b${fn}\\b`, 'g'), `Math.${fn}`);
            });

            const f = new Function('x', `return ${expr};`);
            return { op, f };
        } catch (e) { return null; }
    };

    const checkInequality = (y, fVal, op) => {
        if (op === '<') return y < fVal;
        if (op === '>') return y > fVal;
        if (op === '<=' || op === '≤') return y <= fVal;
        if (op === '>=' || op === '≥') return y >= fVal;
        return false;
    };

    const draw = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;

        const r = parseFloat(range);
        const cx = width / 2;
        const cy = height / 2;
        const scale = Math.min(width, height) / (2 * r);

        const toCanvasX = x => cx + x * scale;
        const toCanvasY = y => cy - y * scale;
        const toMathX = px => (px - cx) / scale;
        const toMathY = py => (cy - py) / scale;

        // Clear
        ctx.fillStyle = '#1a1a2e';
        ctx.fillRect(0, 0, width, height);

        // Parse inequalities
        const i1 = parseInequality(ineq1);
        const i2 = parseInequality(ineq2);

        // Shade regions
        const imageData = ctx.getImageData(0, 0, width, height);
        const data = imageData.data;

        for (let py = 0; py < height; py++) {
            for (let px = 0; px < width; px++) {
                const x = toMathX(px);
                const y = toMathY(py);

                let sat1 = true, sat2 = true;

                if (i1) {
                    try {
                        const f1 = i1.f(x);
                        sat1 = checkInequality(y, f1, i1.op);
                    } catch (e) { sat1 = false; }
                }

                if (i2) {
                    try {
                        const f2 = i2.f(x);
                        sat2 = checkInequality(y, f2, i2.op);
                    } catch (e) { sat2 = false; }
                }

                const idx = (py * width + px) * 4;

                if (sat1 && sat2) {
                    data[idx] = 60;     // R
                    data[idx + 1] = 180;  // G
                    data[idx + 2] = 120;  // B
                    data[idx + 3] = 150;  // A
                } else if (sat1) {
                    data[idx] = 100;
                    data[idx + 1] = 100;
                    data[idx + 2] = 200;
                    data[idx + 3] = 80;
                } else if (sat2) {
                    data[idx] = 200;
                    data[idx + 1] = 100;
                    data[idx + 2] = 100;
                    data[idx + 3] = 80;
                }
            }
        }

        ctx.putImageData(imageData, 0, 0);

        // Axes
        ctx.strokeStyle = '#666';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, cy);
        ctx.lineTo(width, cy);
        ctx.moveTo(cx, 0);
        ctx.lineTo(cx, height);
        ctx.stroke();

        // Draw boundary lines
        if (i1) {
            ctx.strokeStyle = '#4f8fef';
            ctx.lineWidth = 2;
            ctx.setLineDash(i1.op.includes('=') ? [] : [5, 5]);
            ctx.beginPath();
            for (let px = 0; px < width; px++) {
                const x = toMathX(px);
                try {
                    const y = i1.f(x);
                    if (px === 0) ctx.moveTo(px, toCanvasY(y));
                    else ctx.lineTo(px, toCanvasY(y));
                } catch (e) { }
            }
            ctx.stroke();
        }

        if (i2) {
            ctx.strokeStyle = '#ef4f4f';
            ctx.lineWidth = 2;
            ctx.setLineDash(i2.op.includes('=') ? [] : [5, 5]);
            ctx.beginPath();
            for (let px = 0; px < width; px++) {
                const x = toMathX(px);
                try {
                    const y = i2.f(x);
                    if (px === 0) ctx.moveTo(px, toCanvasY(y));
                    else ctx.lineTo(px, toCanvasY(y));
                } catch (e) { }
            }
            ctx.stroke();
        }

        ctx.setLineDash([]);

        // Legend
        ctx.fillStyle = '#fff';
        ctx.font = '11px monospace';
        ctx.fillStyle = '#4f8fef';
        ctx.fillText(`1: ${ineq1}`, 10, 20);
        ctx.fillStyle = '#ef4f4f';
        ctx.fillText(`2: ${ineq2}`, 10, 35);
        ctx.fillStyle = '#3cb47a';
        ctx.fillText('Both satisfied', 10, 50);
    };

    useEffect(() => {
        draw();
    }, [ineq1, ineq2, range]);

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Inequality Graph Tool</h2>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="input-group">
                        <label>Inequality 1 (e.g., y &lt; x + 1)</label>
                        <input value={ineq1} onChange={(e) => setIneq1(e.target.value)} className="calculator-input" />
                    </div>
                    <div className="input-group">
                        <label>Inequality 2</label>
                        <input value={ineq2} onChange={(e) => setIneq2(e.target.value)} className="calculator-input" />
                    </div>
                    <div className="input-group">
                        <label>View Range (±)</label>
                        <input type="number" value={range} onChange={(e) => setRange(e.target.value)} min="1" />
                    </div>
                </div>
                <div style={{ position: 'relative', width: '100%', maxWidth: '500px' }}>
                    <canvas ref={canvasRef} width={500} height={500} style={{ width: '100%', maxWidth: '500px', borderRadius: '8px', marginTop: '10px' }} />
                    <div style={{ position: 'absolute', top: 10, right: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <button onClick={handleZoomIn} style={zoomBtnStyle} title="Zoom In">+</button>
                        <button onClick={handleZoomOut} style={zoomBtnStyle} title="Zoom Out">&minus;</button>
                        <button onClick={handleAutoFit} style={{ ...zoomBtnStyle, fontSize: 12 }} title="Auto Fit">Fit</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default InequalityGraphTool;
