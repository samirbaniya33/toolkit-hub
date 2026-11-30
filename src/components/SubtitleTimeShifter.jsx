import { useState, useRef } from 'react';
import './EducationCalculator.css';

const SubtitleTimeShifter = () => {
    const [content, setContent] = useState('');
    const [shiftMs, setShiftMs] = useState(0);
    const [fileName, setFileName] = useState('subtitles.srt');
    const fileInputRef = useRef(null);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFileName(file.name);
            const reader = new FileReader();
            reader.onload = (ev) => setContent(ev.target.result);
            reader.readAsText(file);
        }
    };

    const parseTime = (timeStr) => {
        const parts = timeStr.trim().split(/[:,\.]/);
        if (parts.length < 3) return null;
        const hours = parseInt(parts[0], 10);
        const minutes = parseInt(parts[1], 10);
        const seconds = parseInt(parts[2], 10);
        const ms = parseInt(parts[3] || '0', 10);
        return (hours * 3600000) + (minutes * 60000) + (seconds * 1000) + ms;
    };

    const formatTime = (ms, format = 'srt') => {
        const separator = format === 'vtt' ? '.' : ',';
        const absMs = Math.abs(ms);
        const h = Math.floor(absMs / 3600000);
        const m = Math.floor((absMs % 3600000) / 60000);
        const s = Math.floor((absMs % 60000) / 1000);
        const mil = absMs % 1000;
        return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}${separator}${mil.toString().padStart(3, '0')}`;
    };

    const processContent = () => {
        if (!content) return '';
        const timeRegex = /(\d{2}:\d{2}:\d{2}[,\.]\d{3})\s-->\s(\d{2}:\d{2}:\d{2}[,\.]\d{3})/g;
        return content.replace(timeRegex, (match, start, end) => {
            const startTime = parseTime(start);
            const endTime = parseTime(end);
            if (startTime === null || endTime === null) return match;
            const isVtt = start.includes('.');
            const format = isVtt ? 'vtt' : 'srt';
            const newStart = Math.max(0, startTime + shiftMs);
            const newEnd = Math.max(0, endTime + shiftMs);
            return `${formatTime(newStart, format)} --> ${formatTime(newEnd, format)}`;
        });
    };

    const handleDownload = () => {
        const processed = processContent();
        const blob = new Blob([processed], { type: 'text/plain' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `shifted_${fileName}`;
        link.click();
    };

    const processedPreview = processContent();

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Subtitle Time Shifter</h2>
                <p className="calculator-description">Fix out-of-sync subtitles by shifting timestamps forward or backward.</p>
            </div>

            <div className="calculator-body">
                {/* Upload */}
                <div
                    onClick={() => fileInputRef.current?.click()}
                    style={{
                        border: '2px dashed #d1d5db',
                        borderRadius: '12px',
                        padding: '40px 20px',
                        textAlign: 'center',
                        cursor: 'pointer',
                        background: content ? '#f0fdf4' : '#f9fafb',
                        transition: 'all 0.2s'
                    }}
                >
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: '8px' }}>
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="17 8 12 3 7 8" />
                        <line x1="12" y1="3" x2="12" y2="15" />
                    </svg>
                    <div style={{ fontSize: '16px', fontWeight: 600, color: '#374151' }}>
                        {content ? fileName : 'Load Subtitle File'}
                    </div>
                    <div style={{ fontSize: '13px', color: '#9ca3af', marginTop: '4px' }}>
                        {content ? `${content.split('\n').length} lines loaded` : 'Supports .srt, .vtt'}
                    </div>
                </div>
                <input
                    ref={fileInputRef}
                    type="file"
                    accept=".srt,.vtt,text/plain"
                    onChange={handleFileChange}
                    style={{ display: 'none' }}
                />

                {/* Time Shift Controls */}
                <div className="calculator-inputs">
                    <div className="input-group" style={{ gridColumn: '1 / -1' }}>
                        <label className="input-label">Time Shift (milliseconds)</label>
                        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                            <button
                                onClick={() => setShiftMs(prev => prev - 500)}
                                style={{
                                    padding: '10px 16px',
                                    border: '1px solid #e5e7eb',
                                    borderRadius: '8px',
                                    background: '#f9fafb',
                                    cursor: 'pointer',
                                    fontSize: '14px',
                                    fontWeight: 600,
                                    color: '#374151',
                                    whiteSpace: 'nowrap'
                                }}
                            >
                                -0.5s
                            </button>
                            <input
                                type="number"
                                className="calculator-input"
                                value={shiftMs}
                                onChange={(e) => setShiftMs(Number(e.target.value))}
                                style={{ flex: 1, textAlign: 'center', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                            />
                            <button
                                onClick={() => setShiftMs(prev => prev + 500)}
                                style={{
                                    padding: '10px 16px',
                                    border: '1px solid #e5e7eb',
                                    borderRadius: '8px',
                                    background: '#f9fafb',
                                    cursor: 'pointer',
                                    fontSize: '14px',
                                    fontWeight: 600,
                                    color: '#374151',
                                    whiteSpace: 'nowrap'
                                }}
                            >
                                +0.5s
                            </button>
                        </div>
                        <p style={{ fontSize: '12px', color: '#9ca3af', marginTop: '6px' }}>
                            Positive = delay (later). Negative = advance (earlier).
                        </p>
                    </div>
                </div>

                {/* Preview - only show when file loaded */}
                {content && (
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: '12px'
                    }}>
                        <div>
                            <div style={{ fontSize: '12px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', marginBottom: '6px' }}>Original</div>
                            <textarea
                                value={content}
                                readOnly
                                style={{
                                    width: '100%',
                                    height: '200px',
                                    padding: '12px',
                                    background: '#f9fafb',
                                    border: '1px solid #e5e7eb',
                                    borderRadius: '10px',
                                    color: '#374151',
                                    resize: 'vertical',
                                    fontFamily: 'monospace',
                                    fontSize: '13px',
                                    boxSizing: 'border-box'
                                }}
                            />
                        </div>
                        <div>
                            <div style={{ fontSize: '12px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', marginBottom: '6px' }}>
                                Shifted ({shiftMs > 0 ? '+' : ''}{shiftMs}ms)
                            </div>
                            <textarea
                                value={processedPreview}
                                readOnly
                                style={{
                                    width: '100%',
                                    height: '200px',
                                    padding: '12px',
                                    background: '#f9fafb',
                                    border: '1px solid #e5e7eb',
                                    borderRadius: '10px',
                                    color: '#374151',
                                    resize: 'vertical',
                                    fontFamily: 'monospace',
                                    fontSize: '13px',
                                    boxSizing: 'border-box'
                                }}
                            />
                        </div>
                    </div>
                )}

                {/* Download - only show when file loaded */}
                {content && (
                    <button
                        onClick={handleDownload}
                        style={{
                            padding: '12px 24px',
                            background: '#4b5563',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '10px',
                            fontSize: '15px',
                            fontWeight: 600,
                            cursor: 'pointer',
                            width: '100%'
                        }}
                    >
                        Download Shifted File
                    </button>
                )}
            </div>
        </div>
    );
};

export default SubtitleTimeShifter;
