import { useEffect, useState } from 'react';
import './EducationCalculator.css';

const toHex = (buffer) =>
    Array.from(new Uint8Array(buffer))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');

const HmacGenerator = () => {
    const [algorithm, setAlgorithm] = useState('SHA-256');
    const [message, setMessage] = useState('');
    const [secretKey, setSecretKey] = useState('');
    const [output, setOutput] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        setError('');
        if (!message || !secretKey) {
            setOutput('');
            return;
        }

        const generateHmac = async () => {
            try {
                const encoder = new TextEncoder();
                const keyData = encoder.encode(secretKey);
                const messageData = encoder.encode(message);

                const cryptoKey = await crypto.subtle.importKey(
                    'raw',
                    keyData,
                    { name: 'HMAC', hash: algorithm },
                    false,
                    ['sign']
                );

                const signature = await crypto.subtle.sign('HMAC', cryptoKey, messageData);
                setOutput(toHex(signature));
            } catch (err) {
                setError('HMAC generation failed.');
                setOutput('');
            }
        };

        generateHmac();
    }, [message, secretKey, algorithm]);

    const handleCopy = () => {
        navigator.clipboard.writeText(output);
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>HMAC Generator</h2>
                <p className="calculator-description">Generate HMAC signatures using Web Crypto API</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="edu-row">
                        <div className="input-group">
                            <label className="input-label">Algorithm</label>
                            <div className="input-wrapper">
                                <select
                                    className="calculator-input"
                                    value={algorithm}
                                    onChange={(e) => setAlgorithm(e.target.value)}
                                >
                                    <option value="SHA-1">HMAC-SHA1</option>
                                    <option value="SHA-256">HMAC-SHA256</option>
                                    <option value="SHA-384">HMAC-SHA384</option>
                                    <option value="SHA-512">HMAC-SHA512</option>
                                </select>
                            </div>
                        </div>
                    </div>
                    <div className="input-group">
                        <label className="input-label">Secret Key</label>
                        <div className="input-wrapper">
                            <input
                                className="calculator-input"
                                type="text"
                                placeholder="Enter your secret key..."
                                value={secretKey}
                                onChange={(e) => setSecretKey(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="input-group">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                            <label className="input-label" style={{ marginBottom: 0 }}>Message</label>
                            <button
                                type="button"
                                onClick={async () => {
                                    try {
                                        const text = await navigator.clipboard.readText();
                                        setMessage(text);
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
                        <div className="input-wrapper">
                            <textarea
                                className="calculator-input"
                                rows={6}
                                placeholder="Enter message to sign..."
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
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
                                HMAC Signature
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
                            <div className="result-value" style={{ wordBreak: 'break-all', fontFamily: 'monospace' }}>
                                {output}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default HmacGenerator;
