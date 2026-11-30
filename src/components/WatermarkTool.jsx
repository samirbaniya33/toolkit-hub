import { useState, useRef, useEffect } from 'react';
import './PhotoEditor.css';

const WatermarkTool = () => {
    const canvasRef = useRef(null);
    const fileInputRef = useRef(null);

    const [image, setImage] = useState(null);
    const [watermarkText, setWatermarkText] = useState('My Watermark');
    const [fontSize, setFontSize] = useState(48);
    const [opacity, setOpacity] = useState(0.5);
    const [color, setColor] = useState('#ffffff');
    const [position, setPosition] = useState('center'); // tl, tr, bl, br, center

    const [previewUrl, setPreviewUrl] = useState(null);

    const handleFileSelect = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (ev) => {
                const img = new Image();
                img.onload = () => {
                    setImage(img);
                };
                img.src = ev.target.result;
            };
            reader.readAsDataURL(file);
        }
    };

    const drawWatermark = () => {
        if (!image || !canvasRef.current) return;

        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');

        // Reset canvas to image size
        canvas.width = image.width;
        canvas.height = image.height;

        // Draw original image
        ctx.drawImage(image, 0, 0);

        // Prepare Watermark Style
        ctx.globalAlpha = opacity;
        ctx.fillStyle = color;
        ctx.font = `bold ${fontSize}px sans-serif`;
        ctx.textBaseline = 'middle';

        // Calculate Position
        const textMetrics = ctx.measureText(watermarkText);
        const textWidth = textMetrics.width;
        const textHeight = fontSize; // approx

        let x, y;
        const padding = 20;

        switch (position) {
            case 'tl':
                x = padding;
                y = padding + textHeight / 2;
                break;
            case 'tr':
                x = canvas.width - textWidth - padding;
                y = padding + textHeight / 2;
                break;
            case 'bl':
                x = padding;
                y = canvas.height - padding - textHeight / 2;
                break;
            case 'br':
                x = canvas.width - textWidth - padding;
                y = canvas.height - padding - textHeight / 2;
                break;
            case 'center':
            default:
                x = (canvas.width - textWidth) / 2;
                y = canvas.height / 2;
                break;
        }

        // Shadow for visibility
        ctx.shadowColor = 'rgba(0,0,0,0.5)';
        ctx.shadowBlur = 4;
        ctx.shadowOffsetX = 2;
        ctx.shadowOffsetY = 2;

        ctx.fillText(watermarkText, x, y);

        // Update preview URL for download
        // setPreviewUrl(canvas.toDataURL('image/png')); // Avoid constant updates on slider change
    };

    useEffect(() => {
        drawWatermark();
    }, [image, watermarkText, fontSize, opacity, color, position]);

    const downloadImage = () => {
        const canvas = canvasRef.current;
        if (canvas) {
            const link = document.createElement('a');
            link.download = `watermarked_image.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();
        }
    };

    return (
        <div className="photo-editor">
            <div className="editor-header">
                <h2> Watermark Tool</h2>
                <p>Add text overlays to protect your images.</p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '800px', margin: '0 auto' }}>
                <div style={{
                    display: 'inline-flex',
                    border: '1px solid #e5e7eb',
                    borderRadius: '10px',
                    overflow: 'hidden',
                    alignSelf: 'center'
                }}>
                    {[
                        { key: 'tl', label: 'Top Left' },
                        { key: 'tr', label: 'Top Right' },
                        { key: 'center', label: 'Center' },
                        { key: 'bl', label: 'Bottom Left' },
                        { key: 'br', label: 'Bottom Right' },
                    ].map(pos => (
                        <button
                            key={pos.key}
                            onClick={() => setPosition(pos.key)}
                            style={{
                                padding: '8px 14px',
                                border: 'none',
                                background: position === pos.key ? '#4b5563' : 'transparent',
                                color: position === pos.key ? '#fff' : '#6b7280',
                                cursor: 'pointer',
                                fontSize: '13px',
                                fontWeight: 600
                            }}
                        >{pos.label}</button>
                    ))}
                </div>

                <div className="canvas-container" style={{ background: '#f9fafb' }}>
                    {!image ? (
                        <div
                            className="upload-area"
                            onClick={() => fileInputRef.current?.click()}
                            style={{ border: 'none', background: 'transparent' }}
                        >
                            <div className="upload-icon"></div>
                            <p>Click to Upload Image</p>
                        </div>
                    ) : (
                        <canvas ref={canvasRef} style={{ maxWidth: '100%', maxHeight: '500px' }} />
                    )}
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileSelect}
                        style={{ display: 'none' }}
                    />
                </div>

                <div className="controls-panel">
                    <h3> Settings</h3>

                    <div className="control-group">
                        <label>Watermark Text</label>
                        <input
                            type="text"
                            value={watermarkText}
                            onChange={(e) => setWatermarkText(e.target.value)}
                            style={{ width: '100%', padding: '8px', background: '#f9fafb', border: '1px solid #e5e7eb', color: '#374151', borderRadius: '4px' }}
                        />
                    </div>

                    <div className="control-group">
                        <label>Font Size ({fontSize}px)</label>
                        <input
                            type="range"
                            min="10"
                            max="200"
                            value={fontSize}
                            onChange={(e) => setFontSize(Number(e.target.value))}
                        />
                    </div>

                    <div className="control-group">
                        <label>Opacity ({opacity})</label>
                        <input
                            type="range"
                            min="0"
                            max="1"
                            step="0.05"
                            value={opacity}
                            onChange={(e) => setOpacity(Number(e.target.value))}
                        />
                    </div>

                    <div className="control-group">
                        <label>Color</label>
                        <input
                            type="color"
                            value={color}
                            onChange={(e) => setColor(e.target.value)}
                            style={{ width: '100%', height: '40px', cursor: 'pointer' }}
                        />
                    </div>

                    <div className="action-buttons">
                        <button className="btn-secondary" onClick={() => fileInputRef.current?.click()}>
                             Open New Image
                        </button>
                        {image && (
                            <button
                                className="btn-download"
                                onClick={downloadImage}
                            >
                                Download Result
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default WatermarkTool;
