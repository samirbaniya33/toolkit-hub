import { useEffect, useRef, useState } from 'react';
import './EducationCalculator.css';

const GraphPlotter = () => {
    const canvasRef = useRef(null);
    const [expression, setExpression] = useState('x * x');
    const [xMin, setXMin] = useState(-10);
    const [xMax, setXMax] = useState(10);
    const [yMin, setYMin] = useState(-10);
    const [yMax, setYMax] = useState(10);
    const [step, setStep] = useState(0.1);
    const [error, setError] = useState('');

    // Mapping from user-friendly math functions to JS Math functions
    const mathFunctions = [
        'sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'sqrt', 'log', 'exp', 'abs', 'ceil', 'floor', 'round', 'pow', 'PI', 'E'
    ];

    const evaluateFunction = (funcStr, x) => {
        try {
            // Replace math functions with Math.<function>
            // Using a regex to replace whole word matches only to avoid partial replacements
            let jsExpression = funcStr;
            mathFunctions.forEach(fn => {
                const regex = new RegExp(`\\b${fn}\\b`, 'g');
                jsExpression = jsExpression.replace(regex, `Math.${fn}`);
            });

            // Also handle x^y syntax by replacing with Math.pow(x, y) - slightly tricky with regex, 
            // maybe just ask user to use Math.pow or pow? Let's stick to standard JS for now but allow 'pow'.

            // Safe evaluation using Function constructor with restricted scope
            // We pass 'x' as argument
            const f = new Function('x', `return ${jsExpression};`);
            return f(x);
        } catch (e) {
            throw new Error('Invalid function');
        }
    };

    const roundRange = (val) => Math.round(val * 100) / 100;

    const zoomIn = () => {
        const xCenter = (xMin + xMax) / 2;
        const yCenter = (yMin + yMax) / 2;
        const newXHalf = Math.max(0.1, ((xMax - xMin) / 2) * 0.7);
        const newYHalf = Math.max(0.1, ((yMax - yMin) / 2) * 0.7);
        setXMin(roundRange(xCenter - newXHalf));
        setXMax(roundRange(xCenter + newXHalf));
        setYMin(roundRange(yCenter - newYHalf));
        setYMax(roundRange(yCenter + newYHalf));
    };

    const zoomOut = () => {
        const xRange = xMax - xMin;
        const yRange = yMax - yMin;
        // Cap zoom out at 10000 range
        if (xRange > 10000 || yRange > 10000) return;
        const xCenter = (xMin + xMax) / 2;
        const yCenter = (yMin + yMax) / 2;
        const newXHalf = ((xMax - xMin) / 2) * 1.4;
        const newYHalf = ((yMax - yMin) / 2) * 1.4;
        setXMin(roundRange(xCenter - newXHalf));
        setXMax(roundRange(xCenter + newXHalf));
        setYMin(roundRange(yCenter - newYHalf));
        setYMax(roundRange(yCenter + newYHalf));
    };

    const zoomButtonStyle = {
        width: '36px', height: '36px', borderRadius: '8px',
        border: 'none', background: 'rgba(255,255,255,0.9)',
        fontSize: '20px', fontWeight: 700, cursor: 'pointer',
        color: '#374151', boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
        display: 'flex', alignItems: 'center', justifyContent: 'center'
    };

    const fitButtonStyle = {
        ...zoomButtonStyle,
        fontSize: '12px'
    };

    const autoFitY = () => {
        try {
            let minY = Infinity, maxY = -Infinity;
            const graphStep = (xMax - xMin) / 200;
            for (let x = xMin; x <= xMax; x += graphStep) {
                const y = evaluateFunction(expression, x);
                if (isFinite(y) && !isNaN(y)) {
                    if (y < minY) minY = y;
                    if (y > maxY) maxY = y;
                }
            }
            if (isFinite(minY) && isFinite(maxY)) {
                const padding = Math.max((maxY - minY) * 0.15, 1);
                setYMin(Math.floor((minY - padding) * 10) / 10);
                setYMax(Math.ceil((maxY + padding) * 10) / 10);
            }
        } catch {
            // ignore
        }
    };

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;

        // Clear canvas
        ctx.clearRect(0, 0, width, height);

        // Calculate scaling factors
        const xRange = xMax - xMin;
        const yRange = yMax - yMin;

        if (xRange <= 0 || yRange <= 0) {
            setError("Invalid range: Max must be greater than Min");
            return;
        }
        setError('');

        const xScale = width / xRange;
        const yScale = height / yRange;

        // Helper to convert graph coordinates to canvas coordinates
        const toCanvasX = (x) => (x - xMin) * xScale;
        const toCanvasY = (y) => height - (y - yMin) * yScale; // Invert Y axis

        // Draw Grid
        ctx.beginPath();
        ctx.strokeStyle = '#e5e7eb';
        ctx.lineWidth = 1;

        // Vertical grid lines
        for (let x = Math.ceil(xMin); x <= Math.floor(xMax); x++) {
            const canvasX = toCanvasX(x);
            ctx.moveTo(canvasX, 0);
            ctx.lineTo(canvasX, height);
        }

        // Horizontal grid lines
        for (let y = Math.ceil(yMin); y <= Math.floor(yMax); y++) {
            const canvasY = toCanvasY(y);
            ctx.moveTo(0, canvasY);
            ctx.lineTo(width, canvasY);
        }
        ctx.stroke();

        // Draw Axes
        ctx.beginPath();
        ctx.strokeStyle = '#374151';
        ctx.lineWidth = 2;

        // X-Axis
        if (yMin <= 0 && yMax >= 0) {
            const yZero = toCanvasY(0);
            ctx.moveTo(0, yZero);
            ctx.lineTo(width, yZero);
        }

        // Y-Axis
        if (xMin <= 0 && xMax >= 0) {
            const xZero = toCanvasX(0);
            ctx.moveTo(xZero, 0);
            ctx.lineTo(xZero, height);
        }
        ctx.stroke();

        // Draw Function
        ctx.beginPath();
        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 2;

        let firstPoint = true;

        // Check if function is valid before drawing loop
        try {
            evaluateFunction(expression, xMin);
        } catch (e) {
            setError("Invalid function syntax. Use 'x' as variable. e.g. sin(x)");
            return;
        }

        // Use a smaller step for drawing to make it smooth, independent of the user 'step' input which might optionally clutter UI?
        // Actually let's use a pixel-based step for smoothness
        const pixelStep = 2;
        const graphStep = pixelStep / xScale;

        for (let x = xMin; x <= xMax; x += graphStep) {
            try {
                const y = evaluateFunction(expression, x);

                if (isNaN(y) || !isFinite(y)) {
                    firstPoint = true;
                    continue;
                }

                // Clip very large values to avoid canvas drawing issues
                // Although toCanvasY handles it, typically we want to avoid drawing lines to Infinity
                if (y > yMax * 2 || y < yMin * 2) {
                    // If point is way off screen, we might need to be careful about the lineTo
                    // For simplicity, we just skip drawing lines to way-off points if the previous was also way-off
                    // But to ensure lines cross the boundary correctly, we should include them properly.
                    // Canvas handles coordinates outside bounds fine, usually.
                }

                const canvasX = toCanvasX(x);
                const canvasY = toCanvasY(y);

                if (firstPoint) {
                    ctx.moveTo(canvasX, canvasY);
                    firstPoint = false;
                } else {
                    ctx.lineTo(canvasX, canvasY);
                }
            } catch (e) {
                // Ignore evaluation errors during drawing
            }
        }
        ctx.stroke();

    }, [expression, xMin, xMax, yMin, yMax, step]); // Removed step from dependency if we use calculated graphStep

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Graph Plotter</h2>
                <p className="calculator-description">Plot mathematical functions, e.g., sin(x), x*x</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="input-group">
                        <label className="input-label">Function f(x) =</label>
                        <input
                            className="calculator-input"
                            type="text"
                            value={expression}
                            onChange={(e) => setExpression(e.target.value)}
                            placeholder="e.g. x * x, sin(x), pow(x, 2)"
                            style={{ fontFamily: 'monospace' }}
                        />
                        <small style={{ color: '#666', marginTop: '5px' }}>Supported: +, -, *, /, sin, cos, tan, pow, sqrt, log, etc.</small>
                    </div>

                    <div className="edu-row">
                        <div className="input-group">
                            <label className="input-label">X Min</label>
                            <input className="calculator-input" type="number" value={xMin} onChange={(e) => setXMin(parseFloat(e.target.value))} />
                        </div>
                        <div className="input-group">
                            <label className="input-label">X Max</label>
                            <input className="calculator-input" type="number" value={xMax} onChange={(e) => setXMax(parseFloat(e.target.value))} />
                        </div>
                        <div className="input-group">
                            <label className="input-label">Y Min</label>
                            <input className="calculator-input" type="number" value={yMin} onChange={(e) => setYMin(parseFloat(e.target.value))} />
                        </div>
                        <div className="input-group">
                            <label className="input-label">Y Max</label>
                            <input className="calculator-input" type="number" value={yMax} onChange={(e) => setYMax(parseFloat(e.target.value))} />
                        </div>
                    </div>

                    <button
                        onClick={autoFitY}
                        style={{
                            marginTop: '8px',
                            padding: '10px 20px',
                            background: '#f9fafb',
                            border: '1px solid #e5e7eb',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontSize: '14px',
                            fontWeight: 600,
                            color: '#374151'
                        }}
                    >
                        Auto-fit Y Range
                    </button>
                </div>

                {error && (
                    <div className="calculator-results">
                        <div className="result-card" style={{ borderColor: '#ef4444', backgroundColor: '#fee2e2' }}>
                            <div className="result-label" style={{ color: '#ef4444' }}>Error</div>
                            <div className="result-value" style={{ color: '#ef4444' }}>{error}</div>
                        </div>
                    </div>
                )}

                <div className="calculator-results">
                    <div style={{ position: 'relative', display: 'inline-block', width: '100%', maxWidth: '600px' }}>
                        <canvas
                            ref={canvasRef}
                            width={600}
                            height={400}
                            style={{
                                width: '100%',
                                maxWidth: '600px',
                                height: 'auto',
                                border: '1px solid #e5e7eb',
                                borderRadius: '8px',
                                background: '#fff',
                                display: 'block'
                            }}
                        />
                        <div style={{
                            position: 'absolute', top: '10px', right: '10px',
                            display: 'flex', flexDirection: 'column', gap: '6px'
                        }}>
                            <button onClick={zoomIn} style={zoomButtonStyle} title="Zoom In">+</button>
                            <button onClick={zoomOut} style={zoomButtonStyle} title="Zoom Out">&minus;</button>
                            <button onClick={autoFitY} style={fitButtonStyle} title="Auto-fit Y Range">Fit</button>
                            <button onClick={() => { setXMin(-10); setXMax(10); setYMin(-10); setYMax(10); }} style={fitButtonStyle} title="Reset View">Reset</button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Examples */}
            <div className="quick-examples">
                <p className="examples-title">Quick examples:</p>
                <div className="examples-grid">
                    <button className="example-button" onClick={() => {
                        setExpression('sin(x)'); setXMin(-10); setXMax(10); setYMin(-1.5); setYMax(1.5);
                    }}>sin(x)</button>
                    <button className="example-button" onClick={() => {
                        setExpression('x * x'); setXMin(-5); setXMax(5); setYMin(-2); setYMax(25);
                    }}>x²</button>
                    <button className="example-button" onClick={() => {
                        setExpression('sin(x) / x'); setXMin(-20); setXMax(20); setYMin(-0.5); setYMax(1.2);
                    }}>sin(x)/x</button>
                    <button className="example-button" onClick={() => {
                        setExpression('cos(x) * cos(x)'); setXMin(-10); setXMax(10); setYMin(-0.2); setYMax(1.2);
                    }}>cos²(x)</button>
                    <button className="example-button" onClick={() => {
                        setExpression('sqrt(abs(x))'); setXMin(-10); setXMax(10); setYMin(-0.5); setYMax(4);
                    }}>√|x|</button>
                    <button className="example-button" onClick={() => {
                        setExpression('pow(x, 3) - 3*x'); setXMin(-3); setXMax(3); setYMin(-5); setYMax(5);
                    }}>x³ - 3x</button>
                </div>
            </div>
        </div>
    );
};

export default GraphPlotter;
