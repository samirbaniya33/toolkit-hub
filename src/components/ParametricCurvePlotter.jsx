import { useState, useRef, useEffect } from 'react';
import './EducationCalculator.css';

const ParametricCurvePlotter = () => {
    const canvasRef = useRef(null);
    const [xFunc, setXFunc] = useState('cos(t)');
    const [yFunc, setYFunc] = useState('sin(t)');
    const [tMin, setTMin] = useState(0);
    const [tMax, setTMax] = useState(6.28);
    const [viewRange, setViewRange] = useState(2);

    const parseFunc = (str) => {
        try {
            let jsStr = str.replace(/\^/g, '**');
            const mathFuncs = ['sin', 'cos', 'tan', 'exp', 'log', 'sqrt', 'abs', 'PI', 'E'];
            mathFuncs.forEach(fn => {
                jsStr = jsStr.replace(new RegExp(`\\b${fn}\\b`, 'g'), `Math.${fn}`);
            });
            return new Function('t', `return ${jsStr};`);
        } catch (e) { return null; }
    };

    const draw = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;

        const range = parseFloat(viewRange);
        const cx = width / 2;
        const cy = height / 2;
        const scale = Math.min(width, height) / (2 * range);

        const toCanvasX = x => cx + x * scale;
        const toCanvasY = y => cy - y * scale;

        // Clear
        ctx.fillStyle = '#1a1a2e';
        ctx.fillRect(0, 0, width, height);

        // Grid
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 0.5;
        for (let i = -range; i <= range; i++) {
            ctx.beginPath();
            ctx.moveTo(toCanvasX(i), 0);
            ctx.lineTo(toCanvasX(i), height);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(0, toCanvasY(i));
            ctx.lineTo(width, toCanvasY(i));
            ctx.stroke();
        }

        // Axes
        ctx.strokeStyle = '#666';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, cy);
        ctx.lineTo(width, cy);
        ctx.moveTo(cx, 0);
        ctx.lineTo(cx, height);
        ctx.stroke();

        // Plot curve
        const fX = parseFunc(xFunc);
        const fY = parseFunc(yFunc);
        if (!fX || !fY) return;

        const tMinV = parseFloat(tMin);
        const tMaxV = parseFloat(tMax);
        const steps = 500;
        const dt = (tMaxV - tMinV) / steps;

        ctx.strokeStyle = '#ff6b6b';
        ctx.lineWidth = 2;
        ctx.beginPath();

        for (let i = 0; i <= steps; i++) {
            const t = tMinV + i * dt;
            try {
                const x = fX(t);
                const y = fY(t);
                if (isFinite(x) && isFinite(y)) {
                    if (i === 0) ctx.moveTo(toCanvasX(x), toCanvasY(y));
                    else ctx.lineTo(toCanvasX(x), toCanvasY(y));
                }
            } catch (e) { }
        }
        ctx.stroke();

        // Labels
        ctx.fillStyle = '#fff';
        ctx.font = '12px monospace';
        ctx.fillText(`t ∈ [${tMinV}, ${tMaxV}]`, 10, 20);
    };

    const autoFit = () => {
        const fX = parseFunc(xFunc);
        const fY = parseFunc(yFunc);
        if (!fX || !fY) return;
        const tMinV = parseFloat(tMin);
        const tMaxV = parseFloat(tMax);
        let maxVal = 0;
        const steps = 300;
        const dt = (tMaxV - tMinV) / steps;
        for (let i = 0; i <= steps; i++) {
            const t = tMinV + i * dt;
            try {
                const x = Math.abs(fX(t));
                const y = Math.abs(fY(t));
                if (isFinite(x) && x > maxVal) maxVal = x;
                if (isFinite(y) && y > maxVal) maxVal = y;
            } catch {}
        }
        if (maxVal > 0) {
            setViewRange(Math.ceil(maxVal * 1.3 * 10) / 10);
        }
    };

    const zoomIn = () => {
        const v = parseFloat(viewRange);
        if (v > 0.2) setViewRange(Math.round((v * 0.7) * 10) / 10);
    };

    const zoomOut = () => {
        const v = parseFloat(viewRange);
        setViewRange(Math.round((v * 1.4) * 10) / 10);
    };

    useEffect(() => {
        draw();
    }, [xFunc, yFunc, tMin, tMax, viewRange]);

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Parametric Curve Plotter</h2>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="edu-row">
                        <div className="input-group"><label>x(t) =</label><input value={xFunc} onChange={(e) => setXFunc(e.target.value)} /></div>
                        <div className="input-group"><label>y(t) =</label><input value={yFunc} onChange={(e) => setYFunc(e.target.value)} /></div>
                    </div>
                    <div className="edu-row">
                        <div className="input-group"><label>t Min</label><input type="number" value={tMin} onChange={(e) => setTMin(e.target.value)} step="0.1" /></div>
                        <div className="input-group"><label>t Max</label><input type="number" value={tMax} onChange={(e) => setTMax(e.target.value)} step="0.1" /></div>
                    </div>
                </div>

                {/* Graph with zoom controls */}
                <div style={{ position: 'relative', width: '100%', maxWidth: '500px' }}>
                    <canvas ref={canvasRef} width={500} height={500} style={{ width: '100%', borderRadius: '8px' }} />
                    <div style={{
                        position: 'absolute',
                        top: '10px',
                        right: '10px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '6px'
                    }}>
                        <button onClick={zoomIn} style={{
                            width: '36px', height: '36px', borderRadius: '8px',
                            border: 'none', background: 'rgba(255,255,255,0.9)',
                            fontSize: '20px', fontWeight: 700, cursor: 'pointer',
                            color: '#374151', boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                        }}>+</button>
                        <button onClick={zoomOut} style={{
                            width: '36px', height: '36px', borderRadius: '8px',
                            border: 'none', background: 'rgba(255,255,255,0.9)',
                            fontSize: '20px', fontWeight: 700, cursor: 'pointer',
                            color: '#374151', boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                        }}>−</button>
                        <button onClick={autoFit} style={{
                            width: '36px', height: '36px', borderRadius: '8px',
                            border: 'none', background: 'rgba(255,255,255,0.9)',
                            fontSize: '12px', fontWeight: 700, cursor: 'pointer',
                            color: '#374151', boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                        }}>Fit</button>
                    </div>
                </div>
            </div>

            <div className="quick-examples">
                <p className="examples-title">Quick examples:</p>
                <div className="examples-grid">
                    <button className="example-button" onClick={() => { setXFunc('cos(t)'); setYFunc('sin(t)'); setTMin(0); setTMax(6.28); setViewRange(1.5); }}>Circle</button>
                    <button className="example-button" onClick={() => { setXFunc('2*cos(t) - cos(2*t)'); setYFunc('2*sin(t) - sin(2*t)'); setTMin(0); setTMax(6.28); setViewRange(4); }}>Cardioid</button>
                    <button className="example-button" onClick={() => { setXFunc('sin(3*t)*cos(t)'); setYFunc('sin(3*t)*sin(t)'); setTMin(0); setTMax(3.14); setViewRange(1.5); }}>Rose</button>
                    <button className="example-button" onClick={() => { setXFunc('t*cos(t)/10'); setYFunc('t*sin(t)/10'); setTMin(0); setTMax(30); setViewRange(4); }}>Spiral</button>
                    <button className="example-button" onClick={() => { setXFunc('3*cos(t)'); setYFunc('2*sin(t)'); setTMin(0); setTMax(6.28); setViewRange(4); }}>Ellipse</button>
                    <button className="example-button" onClick={() => { setXFunc('sin(5*t)*cos(t)'); setYFunc('sin(5*t)*sin(t)'); setTMin(0); setTMax(6.28); setViewRange(1.5); }}>Star</button>
                </div>
            </div>
        </div>
    );
};

export default ParametricCurvePlotter;
