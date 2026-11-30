import { useState, useEffect, useRef } from 'react';
import './EducationCalculator.css';

const LinearTransformationVisualizer = () => {
    const canvasRef = useRef(null);
    const [matrix, setMatrix] = useState({ a: 1, b: 0, c: 0, d: 1 }); // Identity
    const [animation, setAnimation] = useState(0); // 0 to 1 interpolation

    useEffect(() => {
        let animId;
        const animate = () => {
            // Optional: Animate transition from Identity to Target matrix
            // For now, let's just draw static or driven by slider
        };
        draw();
    }, [matrix, animation]);

    const draw = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;
        const cx = width / 2;
        const cy = height / 2;
        const scale = 40; // Pixels per unit

        ctx.clearRect(0, 0, width, height);

        // Draw Background Grid (Original Space) - Ghostly
        ctx.strokeStyle = '#eee';
        ctx.lineWidth = 1;

        const drawLine = (x1, y1, x2, y2, color, width = 1) => {
            ctx.beginPath();
            ctx.strokeStyle = color;
            ctx.lineWidth = width;
            ctx.moveTo(cx + x1 * scale, cy - y1 * scale); // Cartesian coords
            ctx.lineTo(cx + x2 * scale, cy - y2 * scale);
            ctx.stroke();
        };

        const transform = (x, y) => {
            // Simple linear interpolation for animation
            // M_curr = I + t * (M - I)
            const ta = 1 + animation * (matrix.a - 1);
            const tb = 0 + animation * (matrix.b - 0);
            const tc = 0 + animation * (matrix.c - 0);
            const td = 1 + animation * (matrix.d - 1);

            return {
                x: ta * x + tb * y,
                y: tc * x + td * y
            };
        };

        // Draw Transformed Grid
        ctx.strokeStyle = '#e0f2fe'; // Light blue

        // Vertical lines
        for (let i = -10; i <= 10; i++) {
            // Line x = i. From y = -10 to 10
            const p1 = transform(i, -10);
            const p2 = transform(i, 10);
            drawLine(p1.x, p1.y, p2.x, p2.y, '#eff6ff');
            // Use lighter color for grid
        }
        // Horizontal lines
        for (let i = -10; i <= 10; i++) {
            const p1 = transform(-10, i);
            const p2 = transform(10, i);
            drawLine(p1.x, p1.y, p2.x, p2.y, '#eff6ff');
        }

        // Draw Axes (Transformed)
        const xAxisStart = transform(-10, 0);
        const xAxisEnd = transform(10, 0);
        drawLine(xAxisStart.x, xAxisStart.y, xAxisEnd.x, xAxisEnd.y, '#94a3b8', 2);

        const yAxisStart = transform(0, -10);
        const yAxisEnd = transform(0, 10);
        drawLine(yAxisStart.x, yAxisStart.y, yAxisEnd.x, yAxisEnd.y, '#94a3b8', 2);

        // Draw Basis Vectors i (1,0) and j (0,1)
        const origin = transform(0, 0);
        const iHat = transform(1, 0);
        const jHat = transform(0, 1);

        // Draw i-hat (Red)
        drawLine(origin.x, origin.y, iHat.x, iHat.y, '#ef4444', 3);
        // Draw j-hat (Green)
        drawLine(origin.x, origin.y, jHat.x, jHat.y, '#22c55e', 3);

        // Draw determinant area logic (parallelogram) could be cool but skip for now

        // Draw labels
        ctx.fillStyle = '#ef4444';
        ctx.fillText("i", cx + iHat.x * scale + 5, cy - iHat.y * scale);
        ctx.fillStyle = '#22c55e';
        ctx.fillText("j", cx + jHat.x * scale + 5, cy - jHat.y * scale);
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Linear Transformation Visualizer</h2>
                <p className="calculator-description">Visualize how a matrix transforms 2D space</p>
            </div>
            <div className="calculator-body">
                <canvas ref={canvasRef} width={600} height={400} style={{ width: '100%', border: '1px solid #eee', borderRadius: '8px' }} />
                <div className="calculator-inputs">
                    <div className="input-group">
                        <label>Transformation Matrix</label>
                        <div className="edu-row" style={{ justifyContent: 'center' }}>
                            <div className="edu-matrix two">
                                <input type="number" value={matrix.a} onChange={(e) => setMatrix({ ...matrix, a: parseFloat(e.target.value) || 0 })} className="calculator-input" />
                                <input type="number" value={matrix.b} onChange={(e) => setMatrix({ ...matrix, b: parseFloat(e.target.value) || 0 })} className="calculator-input" />
                                <input type="number" value={matrix.c} onChange={(e) => setMatrix({ ...matrix, c: parseFloat(e.target.value) || 0 })} className="calculator-input" />
                                <input type="number" value={matrix.d} onChange={(e) => setMatrix({ ...matrix, d: parseFloat(e.target.value) || 0 })} className="calculator-input" />
                            </div>
                        </div>
                    </div>
                    <div className="input-group">
                        <label>Animation ({Math.round(animation * 100)}%)</label>
                        <input type="range" min="0" max="1" step="0.01" value={animation} onChange={(e) => setAnimation(parseFloat(e.target.value))} style={{ width: '100%' }} />
                    </div>
                </div>
                <div className="result-meta">
                    Determinant: {(matrix.a * matrix.d - matrix.b * matrix.c).toFixed(2)} (Area Scaling Factor)
                </div>
            </div>
        </div>
    );
};

export default LinearTransformationVisualizer;
