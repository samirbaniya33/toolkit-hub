import { useEffect, useState } from 'react';
import './EducationCalculator.css';
import TextExpandModal from './TextExpandModal';

const UrlEncoderDecoder = () => {
    const [mode, setMode] = useState('encode');
    const [encodeType, setEncodeType] = useState('component');
    const [input, setInput] = useState('');
    const [output, setOutput] = useState('');
    const [error, setError] = useState('');
    const [expandModal, setExpandModal] = useState(false);

    useEffect(() => {
        setError('');
        if (!input) {
            setOutput('');
            return;
        }

        try {
            if (mode === 'encode') {
                if (encodeType === 'component') {
                    setOutput(encodeURIComponent(input));
                } else {
                    setOutput(encodeURI(input));
                }
            } else {
                if (encodeType === 'component') {
                    setOutput(decodeURIComponent(input));
                } else {
                    setOutput(decodeURI(input));
                }
            }
        } catch (err) {
            setError('Invalid input for selected mode.');
            setOutput('');
        }
    }, [input, mode, encodeType]);

    const handleCopy = () => {
        navigator.clipboard.writeText(output);
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>URL Encoder / Decoder</h2>
                <p className="calculator-description">Encode or decode URL strings</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="edu-row">
                        <button
                            type="button"
                            onClick={() => setMode('encode')}
                            className={mode === 'encode' ? 'active' : ''}
                        >
                            Encode
                        </button>
                        <button
                            type="button"
                            onClick={() => setMode('decode')}
                            className={mode === 'decode' ? 'active' : ''}
                        >
                            Decode
                        </button>
                        <div className="input-group">
                            <label className="input-label">Type</label>
                            <div className="input-wrapper">
                                <select
                                    className="calculator-input"
                                    value={encodeType}
                                    onChange={(e) => setEncodeType(e.target.value)}
                                >
                                    <option value="component">URI Component</option>
                                    <option value="full">Full URI</option>
                                </select>
                            </div>
                        </div>
                    </div>
                    <div className="input-group">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                            <label className="input-label" style={{ marginBottom: 0 }}>Input</label>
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
                        <div className="input-wrapper">
                            <textarea
                                className="calculator-input"
                                rows={6}
                                placeholder={mode === 'encode' ? 'Enter text to encode...' : 'Enter encoded URL to decode...'}
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                            />
                        </div>
                    </div>
                </div>
                {error && (
                    <div className="calculator-results">
                        <div className="result-card">
                            <div className="result-label">Error</div>
                            <div className="result-value">{error}</div>
                        </div>
                    </div>
                )}
                {!error && output && (
                    <div className="calculator-results">
                        <div className="result-card primary">
                            <div className="result-label">
                                Output
                                <button
                                    type="button"
                                    onClick={handleCopy}
                                    style={{
                                        marginLeft: '10px',
                                        padding: '4px 12px',
                                        fontSize: '12px',
                                        cursor: 'pointer',
                                        borderRadius: '4px',
                                        border: '1px solid currentColor',
                                        background: 'transparent',
                                        color: 'inherit',
                                    }}
                                >
                                    Copy
                                </button>
                            </div>
                            <div className="result-value" style={{ wordBreak: 'break-all' }}>
                                {output}
                            </div>
                        </div>
                    </div>
                )}
            </div>
            <TextExpandModal
                isOpen={expandModal}
                onClose={() => setExpandModal(false)}
                value={input}
                onChange={setInput}
                title="Edit Input"
            />
        </div>
    );
};

export default UrlEncoderDecoder;
