import { useEffect, useState } from 'react';
import './EducationCalculator.css';
import TextExpandModal from './TextExpandModal';

const ChecksumCalculator = () => {
    const [input, setInput] = useState('Hello, World!');
    const [checksums, setChecksums] = useState({});
    const [expandModal, setExpandModal] = useState(false);

    useEffect(() => {
        if (!input) { setChecksums({}); return; }

        const calculateChecksums = async () => {
            const encoder = new TextEncoder();
            const data = encoder.encode(input);

            // Simple checksums
            let sum8 = 0, sum16 = 0, xor8 = 0;
            for (const byte of data) {
                sum8 = (sum8 + byte) & 0xFF;
                sum16 = (sum16 + byte) & 0xFFFF;
                xor8 ^= byte;
            }

            // CRC-like (simple)
            let crc = 0xFFFF;
            for (const byte of data) {
                crc ^= byte;
                for (let i = 0; i < 8; i++) {
                    crc = (crc & 1) ? (crc >> 1) ^ 0xA001 : crc >> 1;
                }
            }

            // SHA hashes
            const hashBuffer = async (algo) => {
                const hash = await crypto.subtle.digest(algo, data);
                return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('');
            };

            setChecksums({
                sum8: sum8.toString(16).toUpperCase().padStart(2, '0'),
                sum16: sum16.toString(16).toUpperCase().padStart(4, '0'),
                xor8: xor8.toString(16).toUpperCase().padStart(2, '0'),
                crc16: crc.toString(16).toUpperCase().padStart(4, '0'),
                md5: 'Use SHA instead (Web Crypto)',
                sha1: await hashBuffer('SHA-1'),
                sha256: await hashBuffer('SHA-256'),
                length: data.length,
            });
        };

        calculateChecksums();
    }, [input]);

    const handleCopy = (val) => navigator.clipboard.writeText(val);

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Checksum Calculator</h2>
                <p className="calculator-description">Calculate various checksums and hashes</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="input-group">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                            <label className="input-label" style={{ marginBottom: 0 }}>Input Text</label>
                            <div style={{ display: 'flex', gap: '6px' }}>
                                <button
                                    type="button"
                                    onClick={async () => {
                                        try {
                                            const text = await navigator.clipboard.readText();
                                            setInput(text);
                                        } catch (err) {
                                            console.error('Failed to read clipboard:', err);
                                        }
                                    }}
                                    style={{
                                        padding: '4px 10px',
                                        fontSize: '12px',
                                        borderRadius: '4px',
                                        border: '1px solid #4CAF50',
                                        background: '#f0fdf4',
                                        cursor: 'pointer',
                                        color: '#4CAF50',
                                        fontWeight: 500
                                    }}
                                >
                                    Paste
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setExpandModal(true)}
                                    style={{
                                        padding: '4px 8px',
                                        fontSize: '12px',
                                        borderRadius: '4px',
                                        border: '1px solid #6366f1',
                                        background: '#eef2ff',
                                        cursor: 'pointer',
                                        color: '#6366f1',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '4px'
                                    }}
                                    title="Expand"
                                >
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <polyline points="15 3 21 3 21 9"></polyline>
                                        <polyline points="9 21 3 21 3 15"></polyline>
                                        <line x1="21" y1="3" x2="14" y2="10"></line>
                                        <line x1="3" y1="21" x2="10" y2="14"></line>
                                    </svg>
                                </button>
                            </div>
                        </div>
                        <textarea className="calculator-input" rows={4} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Enter text to calculate checksums..." />
                    </div>
                </div>
                {Object.keys(checksums).length > 0 && (
                    <div className="calculator-results">
                        <div className="result-card"><div className="result-label">Byte Length</div><div className="result-value">{checksums.length} bytes</div></div>
                        <div className="result-card" style={{ position: 'relative' }}>
                            <button onClick={() => handleCopy(`0x${checksums.sum8}`)} style={{ position: 'absolute', top: '8px', right: '8px', padding: '4px', borderRadius: '4px', border: '1px solid #ddd', background: '#f9fafb', cursor: 'pointer', color: '#666', display: 'flex', alignItems: 'center' }} title="Copy"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg></button>
                            <div className="result-label">Sum-8 (8-bit)</div><div className="result-value" style={{ fontFamily: 'monospace' }}>0x{checksums.sum8}</div>
                        </div>
                        <div className="result-card" style={{ position: 'relative' }}>
                            <button onClick={() => handleCopy(`0x${checksums.sum16}`)} style={{ position: 'absolute', top: '8px', right: '8px', padding: '4px', borderRadius: '4px', border: '1px solid #ddd', background: '#f9fafb', cursor: 'pointer', color: '#666', display: 'flex', alignItems: 'center' }} title="Copy"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg></button>
                            <div className="result-label">Sum-16 (16-bit)</div><div className="result-value" style={{ fontFamily: 'monospace' }}>0x{checksums.sum16}</div>
                        </div>
                        <div className="result-card" style={{ position: 'relative' }}>
                            <button onClick={() => handleCopy(`0x${checksums.xor8}`)} style={{ position: 'absolute', top: '8px', right: '8px', padding: '4px', borderRadius: '4px', border: '1px solid #ddd', background: '#f9fafb', cursor: 'pointer', color: '#666', display: 'flex', alignItems: 'center' }} title="Copy"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg></button>
                            <div className="result-label">XOR-8</div><div className="result-value" style={{ fontFamily: 'monospace' }}>0x{checksums.xor8}</div>
                        </div>
                        <div className="result-card" style={{ position: 'relative' }}>
                            <button onClick={() => handleCopy(`0x${checksums.crc16}`)} style={{ position: 'absolute', top: '8px', right: '8px', padding: '4px', borderRadius: '4px', border: '1px solid #ddd', background: '#f9fafb', cursor: 'pointer', color: '#666', display: 'flex', alignItems: 'center' }} title="Copy"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg></button>
                            <div className="result-label">CRC-16</div><div className="result-value" style={{ fontFamily: 'monospace' }}>0x{checksums.crc16}</div>
                        </div>
                        <div className="result-card primary" style={{ position: 'relative' }}>
                            <button onClick={() => handleCopy(checksums.sha1)} style={{ position: 'absolute', top: '8px', right: '8px', padding: '4px', borderRadius: '4px', border: '1px solid #ddd', background: '#f9fafb', cursor: 'pointer', color: '#666', display: 'flex', alignItems: 'center' }} title="Copy"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg></button>
                            <div className="result-label">SHA-1</div><div className="result-value" style={{ fontFamily: 'monospace', fontSize: '0.8em', wordBreak: 'break-all' }}>{checksums.sha1}</div>
                        </div>
                        <div className="result-card primary" style={{ position: 'relative' }}>
                            <button onClick={() => handleCopy(checksums.sha256)} style={{ position: 'absolute', top: '8px', right: '8px', padding: '4px', borderRadius: '4px', border: '1px solid #ddd', background: '#f9fafb', cursor: 'pointer', color: '#666', display: 'flex', alignItems: 'center' }} title="Copy"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg></button>
                            <div className="result-label">SHA-256</div><div className="result-value" style={{ fontFamily: 'monospace', fontSize: '0.75em', wordBreak: 'break-all' }}>{checksums.sha256}</div>
                        </div>
                    </div>
                )}
            </div>
            <TextExpandModal
                isOpen={expandModal}
                onClose={() => setExpandModal(false)}
                value={input}
                onChange={setInput}
                title="Edit Input Text"
            />
        </div>
    );
};

export default ChecksumCalculator;
