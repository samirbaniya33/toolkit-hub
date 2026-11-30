import { useEffect, useState } from 'react';
import './EducationCalculator.css';

const BaseConverter = () => {
    const [decimal, setDecimal] = useState('255');
    const [binary, setBinary] = useState('');
    const [octal, setOctal] = useState('');
    const [hex, setHex] = useState('');
    const [error, setError] = useState('');
    const [lastEdited, setLastEdited] = useState('decimal');

    useEffect(() => {
        setError('');
        try {
            let value;
            switch (lastEdited) {
                case 'decimal':
                    value = parseInt(decimal, 10);
                    break;
                case 'binary':
                    value = parseInt(binary, 2);
                    break;
                case 'octal':
                    value = parseInt(octal, 8);
                    break;
                case 'hex':
                    value = parseInt(hex, 16);
                    break;
                default:
                    value = 0;
            }

            if (isNaN(value) || value < 0) {
                setError('Invalid number');
                return;
            }

            if (lastEdited !== 'decimal') setDecimal(value.toString(10));
            if (lastEdited !== 'binary') setBinary(value.toString(2));
            if (lastEdited !== 'octal') setOctal(value.toString(8));
            if (lastEdited !== 'hex') setHex(value.toString(16).toUpperCase());
        } catch (e) {
            setError('Conversion error');
        }
    }, [decimal, binary, octal, hex, lastEdited]);

    const handleChange = (base, value) => {
        setLastEdited(base);
        switch (base) {
            case 'decimal': setDecimal(value); break;
            case 'binary': setBinary(value); break;
            case 'octal': setOctal(value); break;
            case 'hex': setHex(value); break;
        }
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Base Converter</h2>
                <p className="calculator-description">Convert between Binary, Octal, Decimal, and Hexadecimal</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="edu-row">
                        <div className="input-group" style={{ position: 'relative' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                <label className="input-label" style={{ marginBottom: 0 }}>Decimal (Base 10)</label>
                                <button onClick={() => navigator.clipboard.writeText(decimal)} style={{ padding: '4px', borderRadius: '4px', border: '1px solid #ddd', background: '#f9fafb', cursor: 'pointer', color: '#666', display: 'flex', alignItems: 'center' }} title="Copy"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg></button>
                            </div>
                            <input className="calculator-input" type="text" value={decimal} onChange={(e) => handleChange('decimal', e.target.value)} style={{ fontFamily: 'monospace' }} />
                        </div>
                        <div className="input-group" style={{ position: 'relative' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                <label className="input-label" style={{ marginBottom: 0 }}>Binary (Base 2)</label>
                                <button onClick={() => navigator.clipboard.writeText(binary)} style={{ padding: '4px', borderRadius: '4px', border: '1px solid #ddd', background: '#f9fafb', cursor: 'pointer', color: '#666', display: 'flex', alignItems: 'center' }} title="Copy"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg></button>
                            </div>
                            <input className="calculator-input" type="text" value={binary} onChange={(e) => handleChange('binary', e.target.value)} style={{ fontFamily: 'monospace' }} />
                        </div>
                    </div>
                    <div className="edu-row">
                        <div className="input-group" style={{ position: 'relative' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                <label className="input-label" style={{ marginBottom: 0 }}>Octal (Base 8)</label>
                                <button onClick={() => navigator.clipboard.writeText(octal)} style={{ padding: '4px', borderRadius: '4px', border: '1px solid #ddd', background: '#f9fafb', cursor: 'pointer', color: '#666', display: 'flex', alignItems: 'center' }} title="Copy"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg></button>
                            </div>
                            <input className="calculator-input" type="text" value={octal} onChange={(e) => handleChange('octal', e.target.value)} style={{ fontFamily: 'monospace' }} />
                        </div>
                        <div className="input-group" style={{ position: 'relative' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                <label className="input-label" style={{ marginBottom: 0 }}>Hexadecimal (Base 16)</label>
                                <button onClick={() => navigator.clipboard.writeText(hex)} style={{ padding: '4px', borderRadius: '4px', border: '1px solid #ddd', background: '#f9fafb', cursor: 'pointer', color: '#666', display: 'flex', alignItems: 'center' }} title="Copy"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg></button>
                            </div>
                            <input className="calculator-input" type="text" value={hex} onChange={(e) => handleChange('hex', e.target.value)} style={{ fontFamily: 'monospace' }} />
                        </div>
                    </div>
                </div>
                {error && (
                    <div className="calculator-results">
                        <div className="result-card"><div className="result-label">Error</div><div className="result-value">{error}</div></div>
                    </div>
                )}
                <div className="calculator-results">
                    <div className="result-card"><div className="result-label">Bit Length</div><div className="result-value">{binary.length || 0} bits</div></div>
                </div>
            </div>
        </div>
    );
};

export default BaseConverter;
