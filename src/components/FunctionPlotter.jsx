import { useState, useRef, useEffect } from 'react';
import './EducationCalculator.css';

const FunctionPlotter = () => {
    const canvasRef = useRef(null);
    const [funcStr, setFuncStr] = useState('sin(x)');
    const [xMin, setXMin] = useState(-10);
    const [xMax, setXMax] = useState(10);
    const [yMin, setYMin] = useState(-2);
    const [yMax, setYMax] = useState(2);

    const zoomBtnStyle = {
        width: 36, height: 36, borderRadius: 8, border: 'none',
        background: 'rgba(255,255,255,0.9)', fontSize: 20, fontWeight: 700,
        cursor: 'pointer', color: '#374151',
        boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
        display: 'flex', alignItems: 'center', justifyContent: 'center'
    };

    const handleZoomIn = () => {
        const cX = (parseFloat(xMin) + parseFloat(xMax)) / 2;
        const cY = (parseFloat(yMin) + parseFloat(yMax)) / 2;
        const hX = (parseFloat(xMax) - parseFloat(xMin)) / 2 * 0.7;
        const hY = (parseFloat(yMax) - parseFloat(yMin)) / 2 * 0.7;
        setXMin(cX - hX); setXMax(cX + hX);
        setYMin(cY - hY); setYMax(cY + hY);
    };

    const handleZoomOut = () => {
        const cX = (parseFloat(xMin) + parseFloat(xMax)) / 2;
        const cY = (parseFloat(yMin) + parseFloat(yMax)) / 2;
        const hX = (parseFloat(xMax) - parseFloat(xMin)) / 2 * 1.4;
        const hY = (parseFloat(yMax) - parseFloat(yMin)) / 2 * 1.4;
        setXMin(cX - hX); setXMax(cX + hX);
        setYMin(cY - hY); setYMax(cY + hY);
    };

    const handleAutoFit = () => {
        const f = parseFunc(funcStr);
        if (!f) return;
        const xMinV = parseFloat(xMin);
        const xMaxV = parseFloat(xMax);
        let minY = Infinity, maxY = -Infinity;
        const steps = 500;
        for (let i = 0; i <= steps; i++) {
            const x = xMinV + (xMaxV - xMinV) * i / steps;
            try {
                const y = f(x);
                if (isFinite(y)) { minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
            } catch (e) {}
        }
        if (isFinite(minY) && isFinite(maxY)) {
            const pad = Math.max((maxY - minY) * 0.1, 0.5);
            setYMin(minY - pad); setYMax(maxY + pad);
        }
    };

    const parseFunc = (str) => {
        try {
            let jsStr = str.replace(/\^/g, '**');
            const mathFuncs = ['sin', 'cos', 'tan', 'exp', 'log', 'sqrt', 'abs', 'PI', 'E'];
            mathFuncs.forEach(fn => {
                jsStr = jsStr.replace(new RegExp(`\\b${fn}\\b`, 'g'), `Math.${fn}`);
            });
            return new Function('x', `return ${jsStr};`);
        } catch (e) { return null; }
    };

    const draw = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;

        const xMinV = parseFloat(xMin);
        const xMaxV = parseFloat(xMax);
        const yMinV = parseFloat(yMin);
        const yMaxV = parseFloat(yMax);

        const scaleX = width / (xMaxV - xMinV);
        const scaleY = height / (yMaxV - yMinV);

        const toCanvasX = x => (x - xMinV) * scaleX;
        const toCanvasY = y => height - (y - yMinV) * scaleY;

        // Clear
        ctx.fillStyle = '#1a1a2e';
        ctx.fillRect(0, 0, width, height);

        // Grid
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 0.5;
        for (let x = Math.ceil(xMinV); x <= xMaxV; x++) {
            ctx.beginPath();
            ctx.moveTo(toCanvasX(x), 0);
            ctx.lineTo(toCanvasX(x), height);
            ctx.stroke();
        }
        for (let y = Math.ceil(yMinV); y <= yMaxV; y++) {
            ctx.beginPath();
            ctx.moveTo(0, toCanvasY(y));
            ctx.lineTo(width, toCanvasY(y));
            ctx.stroke();
        }

        // Axes
        ctx.strokeStyle = '#666';
        ctx.lineWidth = 1;
        // X-axis
        if (yMinV <= 0 && yMaxV >= 0) {
            ctx.beginPath();
            ctx.moveTo(0, toCanvasY(0));
            ctx.lineTo(width, toCanvasY(0));
            ctx.stroke();
        }
        // Y-axis
        if (xMinV <= 0 && xMaxV >= 0) {
            ctx.beginPath();
            ctx.moveTo(toCanvasX(0), 0);
            ctx.lineTo(toCanvasX(0), height);
            ctx.stroke();
        }

        // Plot function
        const f = parseFunc(funcStr);
        if (!f) return;

        ctx.strokeStyle = '#00d4ff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        let started = false;

        for (let px = 0; px < width; px++) {
            const x = xMinV + (px / width) * (xMaxV - xMinV);
            try {
                const y = f(x);
                if (isFinite(y) && y >= yMinV - 10 && y <= yMaxV + 10) {
                    const py = toCanvasY(y);
                    if (!started) {
                        ctx.moveTo(px, py);
                        started = true;
                    } else {
                        ctx.lineTo(px, py);
                    }
                } else {
                    started = false;
                }
            } catch (e) {
                started = false;
            }
        }
        ctx.stroke();

        // Labels
        ctx.fillStyle = '#fff';
        ctx.font = '12px monospace';
        ctx.fillText(`x: [${xMinV}, ${xMaxV}]`, 10, 20);
        ctx.fillText(`y: [${yMinV.toFixed(1)}, ${yMaxV.toFixed(1)}]`, 10, 35);
    };

    useEffect(() => {
        draw();
    }, [funcStr, xMin, xMax, yMin, yMax]);

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Function Plotter (2D)</h2>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="input-group">
                        <label>f(x) =</label>
                        <input value={funcStr} onChange={(e) => setFuncStr(e.target.value)} className="calculator-input" />
                    </div>
                    <div className="edu-row">
                        <div className="input-group"><label>X Min</label><input type="number" value={xMin} onChange={(e) => setXMin(e.target.value)} /></div>
                        <div className="input-group"><label>X Max</label><input type="number" value={xMax} onChange={(e) => setXMax(e.target.value)} /></div>
                        <div className="input-group"><label>Y Min</label><input type="number" value={yMin} onChange={(e) => setYMin(e.target.value)} /></div>
                        <div className="input-group"><label>Y Max</label><input type="number" value={yMax} onChange={(e) => setYMax(e.target.value)} /></div>
                    </div>
                </div>
                <div style={{ position: 'relative', width: '100%' }}>
                    <canvas ref={canvasRef} width={600} height={400} style={{ width: '100%', borderRadius: '8px', marginTop: '10px' }} />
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

export default FunctionPlotter;
