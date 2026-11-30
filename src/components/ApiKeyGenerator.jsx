import { useState, useCallback } from 'react';
import './EducationCalculator.css';

const generateRandomBytes = (byteLength) => {
    const array = new Uint8Array(byteLength);
    crypto.getRandomValues(array);
    return array;
};

const toHex = (bytes) => Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('');

const toBase64 = (bytes) => {
    const binary = String.fromCharCode(...bytes);
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

const toAlphanumeric = (bytes) => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    return Array.from(bytes).map((b) => chars[b % chars.length]).join('');
};

const ApiKeyGenerator = () => {
    const [format, setFormat] = useState('hex');
    const [length, setLength] = useState(32);
    const [prefix, setPrefix] = useState('');
    const [apiKey, setApiKey] = useState('');
    const [copied, setCopied] = useState(false);

    const handleGenerate = useCallback(() => {
        const byteLength = format === 'hex' ? Math.ceil(length / 2) : Math.ceil((length * 3) / 4);
        const bytes = generateRandomBytes(byteLength);

        let key = '';
        switch (format) {
            case 'hex':
                key = toHex(bytes).slice(0, length);
                break;
            case 'base64':
                key = toBase64(bytes).slice(0, length);
                break;
            case 'alphanumeric':
                key = toAlphanumeric(generateRandomBytes(length));
                break;
            default:
                key = toHex(bytes).slice(0, length);
        }

        const finalKey = prefix ? `${prefix}_${key}` : key;
        setApiKey(finalKey);
        setCopied(false);
    }, [format, length, prefix]);

    const handleCopy = () => {
        navigator.clipboard.writeText(apiKey);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>API Key Generator</h2>
                <p className="calculator-description">Generate secure random API keys</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="edu-row">
                        <div className="input-group">
                            <label className="input-label">Format</label>
                            <div className="input-wrapper">
                                <select
                                    className="calculator-input"
                                    value={format}
                                    onChange={(e) => setFormat(e.target.value)}
                                >
                                    <option value="hex">Hexadecimal (0-9, a-f)</option>
                                    <option value="base64">Base64 URL-safe</option>
                                    <option value="alphanumeric">Alphanumeric (A-Z, a-z, 0-9)</option>
                                </select>
                            </div>
                        </div>
                        <div className="input-group">
                            <label className="input-label">Length: {length}</label>
                            <div className="input-wrapper">
                                <input
                                    className="calculator-input"
                                    type="range"
                                    min="16"
                                    max="128"
                                    value={length}
                                    onChange={(e) => setLength(parseInt(e.target.value))}
                                    style={{ width: '100%' }}
                                />
                            </div>
                        </div>
                    </div>
                    <div className="edu-row">
                        <div className="input-group">
                            <label className="input-label">Prefix (optional)</label>
                            <div className="input-wrapper">
                                <input
                                    className="calculator-input"
                                    type="text"
                                    placeholder="e.g., sk, pk, api"
                                    value={prefix}
                                    onChange={(e) => setPrefix(e.target.value.replace(/[^a-zA-Z0-9]/g, ''))}
                                />
                            </div>
                        </div>
                        <button type="button" className="edu-action" onClick={handleGenerate}>
                            Generate API Key
                        </button>
                    </div>
                </div>
                {apiKey && (
                    <div className="calculator-results">
                        <div className="result-card primary">
                            <div className="result-label">
                                Generated API Key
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
                                    {copied ? 'Copied!' : 'Copy'}
                                </button>
                            </div>
                            <div
                                className="result-value primary-value"
                                style={{ wordBreak: 'break-all', fontFamily: 'monospace', fontSize: '0.95em' }}
                            >
                                {apiKey}
                            </div>
                        </div>
                        <div className="result-card">
                            <div className="result-label">Total Length</div>
                            <div className="result-value">{apiKey.length} characters</div>
                        </div>
                        <div className="result-card">
                            <div className="result-label">Format</div>
                            <div className="result-value" style={{ textTransform: 'capitalize' }}>
                                {format}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ApiKeyGenerator;
