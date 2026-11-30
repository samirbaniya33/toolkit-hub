import { useState, useRef, useEffect } from 'react';
import './EducationCalculator.css';

const ComplexPlanePlotter = () => {
    const canvasRef = useRef(null);
    const [points, setPoints] = useState([
        { re: 1, im: 1, label: 'z₁' },
        { re: -1, im: 2, label: 'z₂' }
    ]);
    const [range, setRange] = useState(5);
    const [operation, setOperation] = useState('none'); // none, add, multiply, conjugate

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

        // Clear
        ctx.fillStyle = '#1a1a2e';
        ctx.fillRect(0, 0, width, height);

        // Grid
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 0.5;
        for (let i = -r; i <= r; i++) {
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

        ctx.fillStyle = '#888';
        ctx.font = '12px monospace';
        ctx.fillText('Re', width - 25, cy - 5);
        ctx.fillText('Im', cx + 5, 15);

        // Plot points
        const colors = ['#00d4ff', '#ff6b6b', '#4ade80', '#f59e0b'];

        points.forEach((p, i) => {
            const px = toCanvasX(parseFloat(p.re));
            const py = toCanvasY(parseFloat(p.im));

            ctx.fillStyle = colors[i % colors.length];
            ctx.beginPath();
            ctx.arc(px, py, 6, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillText(`${p.label} = ${p.re} + ${p.im}i`, px + 10, py - 5);

            // Draw line from origin
            ctx.strokeStyle = colors[i % colors.length];
            ctx.setLineDash([3, 3]);
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(px, py);
            ctx.stroke();
            ctx.setLineDash([]);
        });

        // Operation result
        if (points.length >= 2 && operation !== 'none') {
            const z1 = { re: parseFloat(points[0].re), im: parseFloat(points[0].im) };
            const z2 = { re: parseFloat(points[1].re), im: parseFloat(points[1].im) };
            let result = { re: 0, im: 0, label: 'Result' };

            if (operation === 'add') {
                result.re = z1.re + z2.re;
                result.im = z1.im + z2.im;
                result.label = 'z₁ + z₂';
            } else if (operation === 'multiply') {
                result.re = z1.re * z2.re - z1.im * z2.im;
                result.im = z1.re * z2.im + z1.im * z2.re;
                result.label = 'z₁ × z₂';
            } else if (operation === 'conjugate') {
                result.re = z1.re;
                result.im = -z1.im;
                result.label = 'z₁*';
            }

            const px = toCanvasX(result.re);
            const py = toCanvasY(result.im);

            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(px, py, 8, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#000';
            ctx.beginPath();
            ctx.arc(px, py, 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fff';
            ctx.fillText(`${result.label} = ${result.re.toFixed(2)} + ${result.im.toFixed(2)}i`, px + 12, py - 5);
        }
    };

    useEffect(() => {
        draw();
    }, [points, range, operation]);

    const updatePoint = (idx, field, val) => {
        const newPoints = [...points];
        newPoints[idx][field] = val;
        setPoints(newPoints);
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Complex Plane Plotter</h2>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    {points.map((p, i) => (
                        <div key={i} className="edu-row">
                            <div className="input-group"><label>{p.label} Re</label><input type="number" value={p.re} onChange={(e) => updatePoint(i, 're', e.target.value)} /></div>
                            <div className="input-group"><label>{p.label} Im</label><input type="number" value={p.im} onChange={(e) => updatePoint(i, 'im', e.target.value)} /></div>
                        </div>
                    ))}
                    <div className="edu-row">
                        <div className="input-group"><label>Operation</label>
                            <select value={operation} onChange={(e) => setOperation(e.target.value)}>
                                <option value="none">None</option>
                                <option value="add">Add (z₁ + z₂)</option>
                                <option value="multiply">Multiply (z₁ × z₂)</option>
                                <option value="conjugate">Conjugate (z₁*)</option>
                            </select>
                        </div>
                        <div className="input-group"><label>Range</label><input type="number" value={range} onChange={(e) => setRange(e.target.value)} min="1" /></div>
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

export default ComplexPlanePlotter;
