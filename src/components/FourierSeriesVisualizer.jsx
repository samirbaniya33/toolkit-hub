import { useState, useEffect, useRef } from 'react';
import './EducationCalculator.css';

const FourierSeriesVisualizer = () => {
    const canvasRef = useRef(null);
    const [waveType, setWaveType] = useState('square'); // square, sawtooth, triangle
    const [terms, setTerms] = useState(5);
    const [animation, setAnimation] = useState(true);
    const [time, setTime] = useState(0);

    useEffect(() => {
        let animId;
        const animate = () => {
            if (animation) {
                setTime(t => t + 0.05);
            }
            draw();
            animId = requestAnimationFrame(animate);
        };
        animId = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(animId);
    }, [waveType, terms, time, animation]);

    const draw = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;
        const cx = 50; // Start x
        const cy = height / 2;
        const scaleX = 50;
        const scaleY = 80;

        ctx.clearRect(0, 0, width, height);

        // Draw Axis
        ctx.strokeStyle = '#ccc';
        ctx.beginPath();
        ctx.moveTo(0, cy);
        ctx.lineTo(width, cy);
        ctx.stroke();

        // Draw Function Sum
        ctx.strokeStyle = '#3b82f6'; // Blue
        ctx.lineWidth = 2;
        ctx.beginPath();

        for (let x = 0; x < width; x++) {
            // Map x pixel to angle
            const angle = (x - cx + time * 10) / scaleX;
            let y = 0;

            for (let n = 1; n <= terms; n++) {
                if (waveType === 'square') {
                    // sum_{k=1,3,5...} (sin(kx)/k) * 4/PI
                    const k = 2 * n - 1;
                    y += (Math.sin(k * angle) / k);
                } else if (waveType === 'sawtooth') {
                    // sum_{k=1...} (-1)^k+1 (sin(kx)/k) * 2/PI
                    const k = n;
                    y += (Math.pow(-1, k + 1) * Math.sin(k * angle) / k);
                } else if (waveType === 'triangle') {
                    // sum_{k=0...} (-1)^k (sin((2k+1)x)/(2k+1)^2) * 8/PI^2
                    // n is count. k = n-1
                    const k = n - 1;
                    const c = 2 * k + 1;
                    y += (Math.pow(-1, k) * Math.sin(c * angle) / (c * c));
                }
            }

            // Normalize amplitude
            if (waveType === 'square') y *= (4 / Math.PI);
            else if (waveType === 'sawtooth') y *= (2 / Math.PI);
            else if (waveType === 'triangle') y *= (8 / (Math.PI * Math.PI));

            const py = cy - y * scaleY;
            if (x === 0) ctx.moveTo(x, py);
            else ctx.lineTo(x, py);
        }
        ctx.stroke();

        // Draw terms breakdown (Circles) at the start x
        // Just visualize the first term circle for cool effect?
        // Or just the resulting wave is fine.

        ctx.fillStyle = '#666';
        ctx.fillText(`Terms: ${terms}`, 10, 20);
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Fourier Series Visualizer</h2>
                <div className="mode-toggle">
                    <button className={waveType === 'square' ? 'active' : ''} onClick={() => setWaveType('square')}>Square</button>
                    <button className={waveType === 'sawtooth' ? 'active' : ''} onClick={() => setWaveType('sawtooth')}>Sawtooth</button>
                    <button className={waveType === 'triangle' ? 'active' : ''} onClick={() => setWaveType('triangle')}>Triangle</button>
                </div>
            </div>
            <div className="calculator-body">
                <canvas ref={canvasRef} width={600} height={300} style={{ width: '100%', border: '1px solid #eee', borderRadius: '8px' }} />
                <div className="calculator-inputs">
                    <div className="input-group">
                        <label>Number of Terms (N)</label>
                        <input type="range" min="1" max="50" value={terms} onChange={(e) => setTerms(parseInt(e.target.value))} style={{ width: '100%' }} />
                        <div style={{ textAlign: 'center' }}>{terms}</div>
                    </div>
                    <div className="input-group">
                        <label>Animation</label>
                        <button onClick={() => setAnimation(!animation)}>{animation ? "Pause" : "Play"}</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FourierSeriesVisualizer;
