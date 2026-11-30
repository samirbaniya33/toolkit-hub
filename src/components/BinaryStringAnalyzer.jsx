import { useEffect, useState } from 'react';
import './EducationCalculator.css';

const BinaryStringAnalyzer = () => {
    const [input, setInput] = useState('01001000 01100101 01101100 01101100 01101111');
    const [inputType, setInputType] = useState('binary');
    const [result, setResult] = useState(null);

    useEffect(() => {
        if (!input.trim()) { setResult(null); return; }

        try {
            let bytes = [];

            if (inputType === 'binary') {
                const clean = input.replace(/[^01]/g, '');
                if (clean.length % 8 !== 0) { setResult({ error: 'Binary must be in 8-bit groups' }); return; }
                for (let i = 0; i < clean.length; i += 8) {
                    bytes.push(parseInt(clean.substring(i, i + 8), 2));
                }
            } else if (inputType === 'hex') {
                const clean = input.replace(/[^0-9a-fA-F]/g, '');
                if (clean.length % 2 !== 0) { setResult({ error: 'Hex must be in pairs' }); return; }
                for (let i = 0; i < clean.length; i += 2) {
                    bytes.push(parseInt(clean.substring(i, i + 2), 16));
                }
            } else {
                bytes = input.split('').map(c => c.charCodeAt(0));
            }

            const text = bytes.map(b => b >= 32 && b < 127 ? String.fromCharCode(b) : '.').join('');
            const ascii = bytes.map(b => String.fromCharCode(b)).join('');
            const binary = bytes.map(b => b.toString(2).padStart(8, '0')).join(' ');
            const hex = bytes.map(b => b.toString(16).toUpperCase().padStart(2, '0')).join(' ');
            const decimal = bytes.join(' ');

            let ones = 0, zeros = 0;
            binary.replace(/[01]/g, c => { c === '1' ? ones++ : zeros++; });

            setResult({
                bytes,
                text,
                ascii,
                binary,
                hex,
                decimal,
                byteCount: bytes.length,
                bitCount: bytes.length * 8,
                ones,
                zeros,
                printable: text,
            });
        } catch (e) {
            setResult({ error: 'Invalid input' });
        }
    }, [input, inputType]);

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Binary String Analyzer</h2>
                <p className="calculator-description">Analyze and convert binary/hex/text data</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="edu-row">
                        <button onClick={() => setInputType('binary')} className={inputType === 'binary' ? 'active' : ''}>Binary</button>
                        <button onClick={() => setInputType('hex')} className={inputType === 'hex' ? 'active' : ''}>Hex</button>
                        <button onClick={() => setInputType('text')} className={inputType === 'text' ? 'active' : ''}>Text</button>
                    </div>
                    <div className="input-group">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                            <label className="input-label" style={{ marginBottom: 0 }}>Input ({inputType})</label>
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
                        </div>
                        <textarea className="calculator-input" rows={4} value={input} onChange={(e) => setInput(e.target.value)} style={{ fontFamily: 'monospace' }} placeholder={inputType === 'binary' ? '01001000 01100101...' : inputType === 'hex' ? '48 65 6C 6C 6F' : 'Hello'} />
                    </div>
                </div>
                {result?.error && <div className="calculator-results"><div className="result-card"><div className="result-label">Error</div><div className="result-value">{result.error}</div></div></div>}
                {result && !result.error && (
                    <div className="calculator-results">
                        <div className="result-card primary" style={{ position: 'relative' }}>
                            <button onClick={() => navigator.clipboard.writeText(result.ascii)} style={{ position: 'absolute', top: '8px', right: '8px', padding: '4px', borderRadius: '4px', border: '1px solid #ddd', background: '#f9fafb', cursor: 'pointer', color: '#666', display: 'flex', alignItems: 'center' }} title="Copy"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg></button>
                            <div className="result-label">Decoded Text</div><div className="result-value primary-value">{result.ascii}</div>
                        </div>
                        <div className="result-card" style={{ position: 'relative' }}>
                            <button onClick={() => navigator.clipboard.writeText(result.printable)} style={{ position: 'absolute', top: '8px', right: '8px', padding: '4px', borderRadius: '4px', border: '1px solid #ddd', background: '#f9fafb', cursor: 'pointer', color: '#666', display: 'flex', alignItems: 'center' }} title="Copy"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg></button>
                            <div className="result-label">Printable</div><div className="result-value" style={{ fontFamily: 'monospace' }}>{result.printable}</div>
                        </div>
                        <div className="result-card" style={{ position: 'relative' }}>
                            <button onClick={() => navigator.clipboard.writeText(result.binary)} style={{ position: 'absolute', top: '8px', right: '8px', padding: '4px', borderRadius: '4px', border: '1px solid #ddd', background: '#f9fafb', cursor: 'pointer', color: '#666', display: 'flex', alignItems: 'center' }} title="Copy"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg></button>
                            <div className="result-label">Binary</div><div className="result-value" style={{ fontFamily: 'monospace', fontSize: '0.85em', wordBreak: 'break-all' }}>{result.binary}</div>
                        </div>
                        <div className="result-card" style={{ position: 'relative' }}>
                            <button onClick={() => navigator.clipboard.writeText(result.hex)} style={{ position: 'absolute', top: '8px', right: '8px', padding: '4px', borderRadius: '4px', border: '1px solid #ddd', background: '#f9fafb', cursor: 'pointer', color: '#666', display: 'flex', alignItems: 'center' }} title="Copy"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg></button>
                            <div className="result-label">Hexadecimal</div><div className="result-value" style={{ fontFamily: 'monospace' }}>{result.hex}</div>
                        </div>
                        <div className="result-card" style={{ position: 'relative' }}>
                            <button onClick={() => navigator.clipboard.writeText(result.decimal)} style={{ position: 'absolute', top: '8px', right: '8px', padding: '4px', borderRadius: '4px', border: '1px solid #ddd', background: '#f9fafb', cursor: 'pointer', color: '#666', display: 'flex', alignItems: 'center' }} title="Copy"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg></button>
                            <div className="result-label">Decimal</div><div className="result-value" style={{ fontFamily: 'monospace' }}>{result.decimal}</div>
                        </div>
                        <div className="result-card"><div className="result-label">Statistics</div><div className="result-value">{result.byteCount} bytes, {result.bitCount} bits ({result.ones} ones, {result.zeros} zeros)</div></div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default BinaryStringAnalyzer;
