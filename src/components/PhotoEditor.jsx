import { useState, useRef, useCallback, useEffect } from 'react';
import './PhotoEditor.css';

// ─── Pixel Manipulation Helpers (pure JS, no API) ───

function applyBrightness(data, value) {
    for (let i = 0; i < data.length; i += 4) {
        data[i] = Math.min(255, Math.max(0, data[i] + value));
        data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + value));
        data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + value));
    }
}

function applyContrast(data, value) {
    const factor = (259 * (value + 255)) / (255 * (259 - value));
    for (let i = 0; i < data.length; i += 4) {
        data[i] = Math.min(255, Math.max(0, factor * (data[i] - 128) + 128));
        data[i + 1] = Math.min(255, Math.max(0, factor * (data[i + 1] - 128) + 128));
        data[i + 2] = Math.min(255, Math.max(0, factor * (data[i + 2] - 128) + 128));
    }
}

function applySaturation(data, value) {
    // value: -100 to 100 → factor 0 to 2
    const factor = 1 + value / 100;
    for (let i = 0; i < data.length; i += 4) {
        const gray = 0.2989 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
        data[i] = Math.min(255, Math.max(0, gray + factor * (data[i] - gray)));
        data[i + 1] = Math.min(255, Math.max(0, gray + factor * (data[i + 1] - gray)));
        data[i + 2] = Math.min(255, Math.max(0, gray + factor * (data[i + 2] - gray)));
    }
}

function applyExposure(data, value) {
    // value: -100 to 100 → multiplier
    const factor = Math.pow(2, value / 100);
    for (let i = 0; i < data.length; i += 4) {
        data[i] = Math.min(255, Math.max(0, data[i] * factor));
        data[i + 1] = Math.min(255, Math.max(0, data[i + 1] * factor));
        data[i + 2] = Math.min(255, Math.max(0, data[i + 2] * factor));
    }
}

function applyBlackAndWhite(data) {
    for (let i = 0; i < data.length; i += 4) {
        const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
        data[i] = data[i + 1] = data[i + 2] = gray;
    }
}

function applySepia(data) {
    for (let i = 0; i < data.length; i += 4) {
        const r = data[i], g = data[i + 1], b = data[i + 2];
        data[i] = Math.min(255, r * 0.393 + g * 0.769 + b * 0.189);
        data[i + 1] = Math.min(255, r * 0.349 + g * 0.686 + b * 0.168);
        data[i + 2] = Math.min(255, r * 0.272 + g * 0.534 + b * 0.131);
    }
}

function applyColorTemperature(data, value) {
    // value: -100 (cool/blue) to 100 (warm/orange)
    const rShift = value * 0.6;
    const bShift = -value * 0.6;
    for (let i = 0; i < data.length; i += 4) {
        data[i] = Math.min(255, Math.max(0, data[i] + rShift));
        data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + bShift));
    }
}

// Convolution for sharpen, blur, noise reduction
function applyConvolution(imageData, width, height, kernel, kernelSize) {
    const src = new Uint8ClampedArray(imageData);
    const half = Math.floor(kernelSize / 2);
    for (let y = half; y < height - half; y++) {
        for (let x = half; x < width - half; x++) {
            let r = 0, g = 0, b = 0;
            for (let ky = 0; ky < kernelSize; ky++) {
                for (let kx = 0; kx < kernelSize; kx++) {
                    const idx = ((y + ky - half) * width + (x + kx - half)) * 4;
                    const w = kernel[ky * kernelSize + kx];
                    r += src[idx] * w;
                    g += src[idx + 1] * w;
                    b += src[idx + 2] * w;
                }
            }
            const idx = (y * width + x) * 4;
            imageData[idx] = Math.min(255, Math.max(0, r));
            imageData[idx + 1] = Math.min(255, Math.max(0, g));
            imageData[idx + 2] = Math.min(255, Math.max(0, b));
        }
    }
}

function applySharpen(data, width, height, amount) {
    // amount: 0 to 100
    const a = amount / 50; // 0–2
    const kernel = [
        0, -a, 0,
        -a, 1 + 4 * a, -a,
        0, -a, 0
    ];
    applyConvolution(data, width, height, kernel, 3);
}

function applyBlur(data, width, height, radius) {
    // Simple box blur, multiple passes for stronger blur
    const passes = Math.max(1, Math.round(radius / 10));
    const kernel = new Array(9).fill(1 / 9);
    for (let p = 0; p < passes; p++) {
        applyConvolution(data, width, height, kernel, 3);
    }
}

function applyNoiseReduction(data, width, height) {
    // Median-like filter: 3x3 average (weighted center)
    const kernel = [
        1 / 16, 2 / 16, 1 / 16,
        2 / 16, 4 / 16, 2 / 16,
        1 / 16, 2 / 16, 1 / 16
    ];
    applyConvolution(data, width, height, kernel, 3);
}

// ─── Tool Definitions ───
const TOOLS = [
    { key: 'crop', icon: 'Crop', label: 'Crop' },
    { key: 'resize', icon: 'Resize', label: 'Resize' },
    { key: 'rotate', icon: 'Rotate', label: 'Rotate' },
    { key: 'brightness', icon: 'Bright', label: 'Bright' },
    { key: 'contrast', icon: 'Contrast', label: 'Contrast' },
    { key: 'saturation', icon: 'Saturate', label: 'Saturate' },
    { key: 'exposure', icon: 'Exposure', label: 'Exposure' },
    { key: 'sharpen', icon: 'Sharpen', label: 'Sharpen' },
    { key: 'blur', icon: 'Blur', label: 'Blur' },
    { key: 'noise', icon: 'Denoise', label: 'Denoise' },
    { key: 'bw', icon: 'B&W', label: 'B&W' },
    { key: 'sepia', icon: 'Sepia', label: 'Sepia' },
    { key: 'temperature', icon: 'Temp', label: 'Temp' },
];

const PhotoEditor = () => {
    const canvasRef = useRef(null);
    const fileInputRef = useRef(null);

    const [image, setImage] = useState(null);           // original loaded image element
    const [currentData, setCurrentData] = useState(null); // current canvas ImageData (after last apply)
    const [activeTool, setActiveTool] = useState('brightness');
    const [history, setHistory] = useState([]);
    const [historyIndex, setHistoryIndex] = useState(-1);
    const [imageInfo, setImageInfo] = useState(null);

    // Tool-specific state
    const [brightness, setBrightness] = useState(0);
    const [contrast, setContrast] = useState(0);
    const [saturation, setSaturation] = useState(0);
    const [exposure, setExposure] = useState(0);
    const [sharpness, setSharpness] = useState(0);
    const [blurAmount, setBlurAmount] = useState(0);
    const [temperature, setTemperature] = useState(0);

    // Crop state
    const [cropX, setCropX] = useState(0);
    const [cropY, setCropY] = useState(0);
    const [cropW, setCropW] = useState(100);
    const [cropH, setCropH] = useState(100);

    // Resize state
    const [resizeW, setResizeW] = useState(0);
    const [resizeH, setResizeH] = useState(0);
    const [maintainAspect, setMaintainAspect] = useState(true);
    const [aspectRatio, setAspectRatio] = useState(1);

    const pushHistory = useCallback((imgData) => {
        setHistory(prev => {
            const newHist = prev.slice(0, historyIndex + 1);
            newHist.push(imgData);
            if (newHist.length > 30) newHist.shift();
            return newHist;
        });
        setHistoryIndex(prev => Math.min(prev + 1, 29));
    }, [historyIndex]);

    const drawImageData = useCallback((imgData) => {
        const canvas = canvasRef.current;
        if (!canvas || !imgData) return;
        canvas.width = imgData.width;
        canvas.height = imgData.height;
        const ctx = canvas.getContext('2d');
        ctx.putImageData(imgData, 0, 0);
    }, []);

    // Load image from file
    const handleFileSelect = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
            const img = new Image();
            img.onload = () => {
                setImage(img);
                const canvas = canvasRef.current;
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0);
                const imgData = ctx.getImageData(0, 0, img.width, img.height);
                setCurrentData(imgData);
                setHistory([imgData]);
                setHistoryIndex(0);
                setImageInfo({ name: file.name, width: img.width, height: img.height, size: (file.size / 1024).toFixed(1) + ' KB' });
                setCropW(img.width);
                setCropH(img.height);
                setCropX(0);
                setCropY(0);
                setResizeW(img.width);
                setResizeH(img.height);
                setAspectRatio(img.width / img.height);
                resetAdjustments();
            };
            img.src = ev.target.result;
        };
        reader.readAsDataURL(file);
    };

    const resetAdjustments = () => {
        setBrightness(0);
        setContrast(0);
        setSaturation(0);
        setExposure(0);
        setSharpness(0);
        setBlurAmount(0);
        setTemperature(0);
    };

    // Live preview — applies current tool adjustment without committing
    const applyPreview = useCallback(() => {
        if (!currentData) return;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        const clone = new ImageData(new Uint8ClampedArray(currentData.data), currentData.width, currentData.height);
        const d = clone.data;
        const w = clone.width, h = clone.height;

        if (brightness !== 0) applyBrightness(d, brightness);
        if (contrast !== 0) applyContrast(d, contrast);
        if (saturation !== 0) applySaturation(d, saturation);
        if (exposure !== 0) applyExposure(d, exposure);
        if (sharpness > 0) applySharpen(d, w, h, sharpness);
        if (blurAmount > 0) applyBlur(d, w, h, blurAmount);
        if (temperature !== 0) applyColorTemperature(d, temperature);

        canvas.width = w;
        canvas.height = h;
        ctx.putImageData(clone, 0, 0);
    }, [currentData, brightness, contrast, saturation, exposure, sharpness, blurAmount, temperature]);

    useEffect(() => {
        applyPreview();
    }, [applyPreview]);

    // Apply adjustment permanently
    const commitAdjustments = () => {
        if (!currentData) return;
        const clone = new ImageData(new Uint8ClampedArray(currentData.data), currentData.width, currentData.height);
        const d = clone.data;
        const w = clone.width, h = clone.height;

        if (brightness !== 0) applyBrightness(d, brightness);
        if (contrast !== 0) applyContrast(d, contrast);
        if (saturation !== 0) applySaturation(d, saturation);
        if (exposure !== 0) applyExposure(d, exposure);
        if (sharpness > 0) applySharpen(d, w, h, sharpness);
        if (blurAmount > 0) applyBlur(d, w, h, blurAmount);
        if (temperature !== 0) applyColorTemperature(d, temperature);

        setCurrentData(clone);
        pushHistory(clone);
        drawImageData(clone);
        resetAdjustments();
    };

    // Black & White
    const applyBW = () => {
        if (!currentData) return;
        const clone = new ImageData(new Uint8ClampedArray(currentData.data), currentData.width, currentData.height);
        applyBlackAndWhite(clone.data);
        setCurrentData(clone);
        pushHistory(clone);
        drawImageData(clone);
    };

    // Sepia
    const applySepiaFilter = () => {
        if (!currentData) return;
        const clone = new ImageData(new Uint8ClampedArray(currentData.data), currentData.width, currentData.height);
        applySepia(clone.data);
        setCurrentData(clone);
        pushHistory(clone);
        drawImageData(clone);
    };

    // Noise Reduction
    const applyNoise = () => {
        if (!currentData) return;
        const clone = new ImageData(new Uint8ClampedArray(currentData.data), currentData.width, currentData.height);
        applyNoiseReduction(clone.data, clone.width, clone.height);
        setCurrentData(clone);
        pushHistory(clone);
        drawImageData(clone);
    };

    // Crop
    const applyCrop = () => {
        if (!currentData) return;
        const sx = Math.max(0, Math.round(cropX));
        const sy = Math.max(0, Math.round(cropY));
        const sw = Math.min(Math.round(cropW), currentData.width - sx);
        const sh = Math.min(Math.round(cropH), currentData.height - sy);
        if (sw <= 0 || sh <= 0) return;

        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = currentData.width;
        tempCanvas.height = currentData.height;
        const tempCtx = tempCanvas.getContext('2d');
        tempCtx.putImageData(currentData, 0, 0);

        const croppedData = tempCtx.getImageData(sx, sy, sw, sh);
        setCurrentData(croppedData);
        pushHistory(croppedData);
        const canvas = canvasRef.current;
        canvas.width = sw;
        canvas.height = sh;
        canvas.getContext('2d').putImageData(croppedData, 0, 0);
        setImageInfo(prev => ({ ...prev, width: sw, height: sh }));
        setCropX(0);
        setCropY(0);
        setCropW(sw);
        setCropH(sh);
        setResizeW(sw);
        setResizeH(sh);
        setAspectRatio(sw / sh);
    };

    // Resize
    const applyResize = () => {
        if (!currentData) return;
        const newW = Math.max(1, Math.round(resizeW));
        const newH = Math.max(1, Math.round(resizeH));

        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = currentData.width;
        tempCanvas.height = currentData.height;
        const tempCtx = tempCanvas.getContext('2d');
        tempCtx.putImageData(currentData, 0, 0);

        const outCanvas = document.createElement('canvas');
        outCanvas.width = newW;
        outCanvas.height = newH;
        const outCtx = outCanvas.getContext('2d');
        outCtx.drawImage(tempCanvas, 0, 0, newW, newH);

        const resizedData = outCtx.getImageData(0, 0, newW, newH);
        setCurrentData(resizedData);
        pushHistory(resizedData);
        const canvas = canvasRef.current;
        canvas.width = newW;
        canvas.height = newH;
        canvas.getContext('2d').putImageData(resizedData, 0, 0);
        setImageInfo(prev => ({ ...prev, width: newW, height: newH }));
        setCropW(newW);
        setCropH(newH);
        setAspectRatio(newW / newH);
    };

    // Rotate & Flip
    const applyTransform = (type) => {
        if (!currentData) return;
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = currentData.width;
        tempCanvas.height = currentData.height;
        const tempCtx = tempCanvas.getContext('2d');
        tempCtx.putImageData(currentData, 0, 0);

        const outCanvas = document.createElement('canvas');
        const outCtx = outCanvas.getContext('2d');
        const w = currentData.width, h = currentData.height;

        switch (type) {
            case 'cw':
                outCanvas.width = h; outCanvas.height = w;
                outCtx.translate(h, 0); outCtx.rotate(Math.PI / 2);
                break;
            case 'ccw':
                outCanvas.width = h; outCanvas.height = w;
                outCtx.translate(0, w); outCtx.rotate(-Math.PI / 2);
                break;
            case '180':
                outCanvas.width = w; outCanvas.height = h;
                outCtx.translate(w, h); outCtx.rotate(Math.PI);
                break;
            case 'flipH':
                outCanvas.width = w; outCanvas.height = h;
                outCtx.translate(w, 0); outCtx.scale(-1, 1);
                break;
            case 'flipV':
                outCanvas.width = w; outCanvas.height = h;
                outCtx.translate(0, h); outCtx.scale(1, -1);
                break;
            default: return;
        }
        outCtx.drawImage(tempCanvas, 0, 0);
        const newData = outCtx.getImageData(0, 0, outCanvas.width, outCanvas.height);
        setCurrentData(newData);
        pushHistory(newData);
        const canvas = canvasRef.current;
        canvas.width = outCanvas.width;
        canvas.height = outCanvas.height;
        canvas.getContext('2d').putImageData(newData, 0, 0);
        setImageInfo(prev => ({ ...prev, width: outCanvas.width, height: outCanvas.height }));
        setResizeW(outCanvas.width);
        setResizeH(outCanvas.height);
        setCropW(outCanvas.width);
        setCropH(outCanvas.height);
        setAspectRatio(outCanvas.width / outCanvas.height);
    };

    // Undo / Redo
    const undo = () => {
        if (historyIndex <= 0) return;
        const newIndex = historyIndex - 1;
        setHistoryIndex(newIndex);
        const imgData = history[newIndex];
        setCurrentData(imgData);
        drawImageData(imgData);
        setImageInfo(prev => prev ? { ...prev, width: imgData.width, height: imgData.height } : prev);
        resetAdjustments();
    };

    const redo = () => {
        if (historyIndex >= history.length - 1) return;
        const newIndex = historyIndex + 1;
        setHistoryIndex(newIndex);
        const imgData = history[newIndex];
        setCurrentData(imgData);
        drawImageData(imgData);
        setImageInfo(prev => prev ? { ...prev, width: imgData.width, height: imgData.height } : prev);
        resetAdjustments();
    };

    // Reset to original
    const resetToOriginal = () => {
        if (history.length === 0) return;
        const original = history[0];
        setCurrentData(original);
        drawImageData(original);
        setHistory([original]);
        setHistoryIndex(0);
        setImageInfo(prev => prev ? { ...prev, width: original.width, height: original.height } : prev);
        setResizeW(original.width);
        setResizeH(original.height);
        setCropX(0);
        setCropY(0);
        setCropW(original.width);
        setCropH(original.height);
        setAspectRatio(original.width / original.height);
        resetAdjustments();
    };

    // Download
    const downloadImage = (format = 'png') => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const link = document.createElement('a');
        link.download = `edited-image.${format}`;
        link.href = canvas.toDataURL(`image/${format}`, 0.95);
        link.click();
    };

    // New image
    const loadNewImage = () => {
        fileInputRef.current?.click();
    };

    // Handle resize aspect ratio
    const handleResizeW = (val) => {
        const w = parseInt(val) || 0;
        setResizeW(w);
        if (maintainAspect && aspectRatio) setResizeH(Math.round(w / aspectRatio));
    };
    const handleResizeH = (val) => {
        const h = parseInt(val) || 0;
        setResizeH(h);
        if (maintainAspect && aspectRatio) setResizeW(Math.round(h * aspectRatio));
    };

    // ─── Render Controls for Active Tool ───
    const renderControls = () => {
        switch (activeTool) {
            case 'crop':
                return (
                    <>
                        <h3> Crop Tool</h3>
                        <div className="crop-inputs">
                            <div className="input-group">
                                <label>X</label>
                                <input type="number" min={0} max={currentData?.width || 9999} value={cropX} onChange={(e) => setCropX(Number(e.target.value))} />
                            </div>
                            <div className="input-group">
                                <label>Y</label>
                                <input type="number" min={0} max={currentData?.height || 9999} value={cropY} onChange={(e) => setCropY(Number(e.target.value))} />
                            </div>
                            <div className="input-group">
                                <label>Width</label>
                                <input type="number" min={1} max={currentData?.width || 9999} value={cropW} onChange={(e) => setCropW(Number(e.target.value))} />
                            </div>
                            <div className="input-group">
                                <label>Height</label>
                                <input type="number" min={1} max={currentData?.height || 9999} value={cropH} onChange={(e) => setCropH(Number(e.target.value))} />
                            </div>
                        </div>
                        <div className="quick-filters">
                            <button onClick={() => { setCropX(0); setCropY(0); setCropW(currentData?.width || 100); setCropH(currentData?.height || 100); }}>Full</button>
                            <button onClick={() => { const s = Math.min(currentData?.width || 100, currentData?.height || 100); setCropX(0); setCropY(0); setCropW(s); setCropH(s); }}>Square</button>
                            <button onClick={() => { setCropX(0); setCropY(0); setCropW(currentData?.width || 100); setCropH(Math.round((currentData?.width || 100) * 9 / 16)); }}>16:9</button>
                            <button onClick={() => { setCropX(0); setCropY(0); setCropW(currentData?.width || 100); setCropH(Math.round((currentData?.width || 100) * 3 / 4)); }}>4:3</button>
                        </div>
                        <div className="action-buttons">
                            <button className="btn-apply" onClick={applyCrop}>Apply Crop</button>
                        </div>
                    </>
                );

            case 'resize':
                return (
                    <>
                        <h3> Resize Tool</h3>
                        <div className="control-group">
                            <label>Width (px)</label>
                            <input type="number" min={1} value={resizeW} onChange={(e) => handleResizeW(e.target.value)} />
                        </div>
                        <div className="control-group">
                            <label>Height (px)</label>
                            <input type="number" min={1} value={resizeH} onChange={(e) => handleResizeH(e.target.value)} />
                        </div>
                        <div className="control-group">
                            <label style={{ cursor: 'pointer' }}>
                                <input type="checkbox" checked={maintainAspect} onChange={(e) => setMaintainAspect(e.target.checked)} style={{ marginRight: 6 }} />
                                Maintain Aspect Ratio
                            </label>
                        </div>
                        <div className="quick-filters">
                            <button onClick={() => { handleResizeW(Math.round((currentData?.width || 100) * 0.25)); }}>25%</button>
                            <button onClick={() => { handleResizeW(Math.round((currentData?.width || 100) * 0.5)); }}>50%</button>
                            <button onClick={() => { handleResizeW(Math.round((currentData?.width || 100) * 0.75)); }}>75%</button>
                            <button onClick={() => { handleResizeW(currentData?.width || 100); }}>100%</button>
                            <button onClick={() => { handleResizeW(1920); }}>1920px</button>
                            <button onClick={() => { handleResizeW(1280); }}>1280px</button>
                            <button onClick={() => { handleResizeW(800); }}>800px</button>
                            <button onClick={() => { handleResizeW(640); }}>640px</button>
                        </div>
                        <div className="action-buttons">
                            <button className="btn-apply" onClick={applyResize}>Apply Resize</button>
                        </div>
                    </>
                );

            case 'rotate':
                return (
                    <>
                        <h3>Rotate / Flip</h3>
                        <div className="rotate-buttons">
                            <button onClick={() => applyTransform('ccw')}>↺ 90° Left</button>
                            <button onClick={() => applyTransform('cw')}>↻ 90° Right</button>
                            <button onClick={() => applyTransform('180')}> 180°</button>
                            <button onClick={() => applyTransform('flipH')}>⇔ Flip H</button>
                            <button onClick={() => applyTransform('flipV')}>⇕ Flip V</button>
                        </div>
                    </>
                );

            case 'brightness':
                return (
                    <>
                        <h3> Brightness</h3>
                        <div className="control-group">
                            <label>Brightness <span>{brightness}</span></label>
                            <input type="range" min={-100} max={100} value={brightness} onChange={(e) => setBrightness(Number(e.target.value))} />
                        </div>
                        <div className="action-buttons">
                            <button className="btn-apply" onClick={commitAdjustments}>Apply</button>
                            <button className="btn-reset" onClick={() => { setBrightness(0); }}>Reset</button>
                        </div>
                    </>
                );

            case 'contrast':
                return (
                    <>
                        <h3> Contrast</h3>
                        <div className="control-group">
                            <label>Contrast <span>{contrast}</span></label>
                            <input type="range" min={-100} max={100} value={contrast} onChange={(e) => setContrast(Number(e.target.value))} />
                        </div>
                        <div className="action-buttons">
                            <button className="btn-apply" onClick={commitAdjustments}>Apply</button>
                            <button className="btn-reset" onClick={() => { setContrast(0); }}>Reset</button>
                        </div>
                    </>
                );

            case 'saturation':
                return (
                    <>
                        <h3> Saturation</h3>
                        <div className="control-group">
                            <label>Saturation <span>{saturation}</span></label>
                            <input type="range" min={-100} max={100} value={saturation} onChange={(e) => setSaturation(Number(e.target.value))} />
                        </div>
                        <div className="action-buttons">
                            <button className="btn-apply" onClick={commitAdjustments}>Apply</button>
                            <button className="btn-reset" onClick={() => { setSaturation(0); }}>Reset</button>
                        </div>
                    </>
                );

            case 'exposure':
                return (
                    <>
                        <h3>Exposure</h3>
                        <div className="control-group">
                            <label>Exposure <span>{exposure}</span></label>
                            <input type="range" min={-100} max={100} value={exposure} onChange={(e) => setExposure(Number(e.target.value))} />
                        </div>
                        <div className="action-buttons">
                            <button className="btn-apply" onClick={commitAdjustments}>Apply</button>
                            <button className="btn-reset" onClick={() => { setExposure(0); }}>Reset</button>
                        </div>
                    </>
                );

            case 'sharpen':
                return (
                    <>
                        <h3> Sharpness</h3>
                        <div className="control-group">
                            <label>Amount <span>{sharpness}</span></label>
                            <input type="range" min={0} max={100} value={sharpness} onChange={(e) => setSharpness(Number(e.target.value))} />
                        </div>
                        <div className="action-buttons">
                            <button className="btn-apply" onClick={commitAdjustments}>Apply</button>
                            <button className="btn-reset" onClick={() => { setSharpness(0); }}>Reset</button>
                        </div>
                    </>
                );

            case 'blur':
                return (
                    <>
                        <h3> Blur</h3>
                        <div className="control-group">
                            <label>Radius <span>{blurAmount}</span></label>
                            <input type="range" min={0} max={100} value={blurAmount} onChange={(e) => setBlurAmount(Number(e.target.value))} />
                        </div>
                        <div className="action-buttons">
                            <button className="btn-apply" onClick={commitAdjustments}>Apply</button>
                            <button className="btn-reset" onClick={() => { setBlurAmount(0); }}>Reset</button>
                        </div>
                    </>
                );

            case 'noise':
                return (
                    <>
                        <h3> Noise Reduction</h3>
                        <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: 12 }}>
                            Applies a weighted Gaussian-like smoothing filter to reduce noise.
                            Click multiple times for stronger effect.
                        </p>
                        <div className="action-buttons">
                            <button className="btn-apply" onClick={applyNoise}>Apply Noise Reduction</button>
                        </div>
                    </>
                );

            case 'bw':
                return (
                    <>
                        <h3> Black & White</h3>
                        <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: 12 }}>
                            Converts image to grayscale using luminosity weighting (0.299R + 0.587G + 0.114B).
                        </p>
                        <div className="action-buttons">
                            <button className="btn-apply" onClick={applyBW}>Convert to B&W</button>
                        </div>
                    </>
                );

            case 'sepia':
                return (
                    <>
                        <h3> Sepia Filter</h3>
                        <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: 12 }}>
                            Applies a warm, vintage sepia tone to your image.
                        </p>
                        <div className="action-buttons">
                            <button className="btn-apply" onClick={applySepiaFilter}>Apply Sepia</button>
                        </div>
                    </>
                );

            case 'temperature':
                return (
                    <>
                        <h3> Color Temperature</h3>
                        <div className="control-group">
                            <label>Temperature <span>{temperature > 0 ? `+${temperature} warm` : temperature < 0 ? `${temperature} cool` : '0'}</span></label>
                            <input type="range" min={-100} max={100} value={temperature} onChange={(e) => setTemperature(Number(e.target.value))} />
                        </div>
                        <div className="action-buttons">
                            <button className="btn-apply" onClick={commitAdjustments}>Apply</button>
                            <button className="btn-reset" onClick={() => { setTemperature(0); }}>Reset</button>
                        </div>
                    </>
                );

            default:
                return null;
        }
    };

    return (
        <div className="photo-editor">
            <div className="editor-header">
                <h2> Photo Editor</h2>
                <p>Crop, resize, rotate, and apply filters — 100% in your browser, no uploads</p>
            </div>

            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                style={{ display: 'none' }}
            />

            {!currentData ? (
                <div className="upload-area" onClick={() => fileInputRef.current?.click()}>
                    <div className="upload-icon"></div>
                    <h3>Upload an Image</h3>
                    <p>Click or drop a PNG, JPEG, WebP, GIF, or BMP file</p>
                </div>
            ) : (
                <>
                    {/* Top Action Bar */}
                    <div className="top-actions">
                        <div className="left-actions">
                            <button className="btn-secondary" onClick={loadNewImage}> New Image</button>
                            <button className="btn-secondary" onClick={undo} disabled={historyIndex <= 0}> Undo</button>
                            <button className="btn-secondary" onClick={redo} disabled={historyIndex >= history.length - 1}> Redo</button>
                            <button className="btn-secondary" onClick={resetToOriginal}>Reset</button>
                        </div>
                        <div className="right-actions">
                            <button className="btn-download" onClick={() => downloadImage('png')}>PNG</button>
                            <button className="btn-download" onClick={() => downloadImage('jpeg')}>JPEG</button>
                            <button className="btn-download" onClick={() => downloadImage('webp')}>WebP</button>
                        </div>
                    </div>

                    {/* Image Info */}
                    {imageInfo && (
                        <div className="image-info">
                            <span><strong>{imageInfo.name}</strong></span>
                            <span> {imageInfo.width} × {imageInfo.height}</span>
                            <span> {imageInfo.size}</span>
                            <span> Step {historyIndex + 1} / {history.length}</span>
                        </div>
                    )}

                    {/* Workspace */}
                    <div className="editor-workspace">
                        {/* Toolbar */}
                        <div className="toolbar">
                            {TOOLS.map((tool) => (
                                <button
                                    key={tool.key}
                                    className={activeTool === tool.key ? 'active' : ''}
                                    onClick={() => setActiveTool(tool.key)}
                                    title={tool.label}
                                >
                                    <span className="tool-icon">{tool.icon}</span>
                                    <span className="tool-label">{tool.label}</span>
                                </button>
                            ))}
                        </div>

                        {/* Canvas */}
                        <div className="canvas-container">
                            <canvas ref={canvasRef} />
                        </div>

                        {/* Controls Panel */}
                        <div className="controls-panel">
                            {renderControls()}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default PhotoEditor;
