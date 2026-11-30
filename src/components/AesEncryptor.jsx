import { useState } from 'react';
import './EducationCalculator.css';

const AesEncryptor = () => {
    const [activeTab, setActiveTab] = useState('encrypt');
    const [inputText, setInputText] = useState('');
    const [password, setPassword] = useState('');
    const [output, setOutput] = useState('');
    const [error, setError] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const arrayBufferToBase64 = (buffer) => {
        let binary = '';
        const bytes = new Uint8Array(buffer);
        const len = bytes.byteLength;
        for (let i = 0; i < len; i++) {
            binary += String.fromCharCode(bytes[i]);
        }
        return window.btoa(binary);
    };

    const base64ToArrayBuffer = (base64) => {
        const binary_string = window.atob(base64);
        const len = binary_string.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
            bytes[i] = binary_string.charCodeAt(i);
        }
        return bytes.buffer;
    };

    const deriveKey = async (password, salt) => {
        const enc = new TextEncoder();
        const keyMaterial = await window.crypto.subtle.importKey(
            "raw",
            enc.encode(password),
            { name: "PBKDF2" },
            false,
            ["deriveKey"]
        );

        return window.crypto.subtle.deriveKey(
            {
                name: "PBKDF2",
                salt: salt,
                iterations: 100000,
                hash: "SHA-256"
            },
            keyMaterial,
            { name: "AES-GCM", length: 256 },
            false,
            ["encrypt", "decrypt"]
        );
    };

    const handleEncrypt = async () => {
        if (!inputText || !password) {
            setError('Please enter both text and password');
            return;
        }
        setError('');
        setIsProcessing(true);

        try {
            const salt = window.crypto.getRandomValues(new Uint8Array(16));
            const iv = window.crypto.getRandomValues(new Uint8Array(12));
            const key = await deriveKey(password, salt);
            const enc = new TextEncoder();

            const encryptedContent = await window.crypto.subtle.encrypt(
                { name: "AES-GCM", iv: iv },
                key,
                enc.encode(inputText)
            );

            const resultObj = {
                s: arrayBufferToBase64(salt),
                iv: arrayBufferToBase64(iv),
                d: arrayBufferToBase64(encryptedContent)
            };

            setOutput(JSON.stringify(resultObj));
        } catch (err) {
            console.error(err);
            setError('Encryption failed: ' + err.message);
        } finally {
            setIsProcessing(false);
        }
    };

    const handleDecrypt = async () => {
        if (!inputText || !password) {
            setError('Please enter both encrypted data and password');
            return;
        }
        setError('');
        setIsProcessing(true);

        try {
            let dataObj;
            try {
                dataObj = JSON.parse(inputText);
            } catch (e) {
                throw new Error("Invalid encrypted format. Must be the JSON output from this tool.");
            }

            if (!dataObj.s || !dataObj.iv || !dataObj.d) {
                throw new Error("Invalid encrypted data structure.");
            }

            const salt = new Uint8Array(base64ToArrayBuffer(dataObj.s));
            const iv = new Uint8Array(base64ToArrayBuffer(dataObj.iv));
            const encryptedData = base64ToArrayBuffer(dataObj.d);

            const key = await deriveKey(password, salt);

            const decryptedContent = await window.crypto.subtle.decrypt(
                { name: "AES-GCM", iv: iv },
                key,
                encryptedData
            );

            const dec = new TextDecoder();
            setOutput(dec.decode(decryptedContent));
        } catch (err) {
            console.error(err);
            if (err.name === 'OperationError') {
                setError('Decryption failed. Wrong password?');
            } else {
                setError('Decryption failed: ' + err.message);
            }
        } finally {
            setIsProcessing(false);
        }
    };

    const handleCopy = () => {
        navigator.clipboard.writeText(output);
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>AES Encryptor</h2>
                <p className="calculator-description">Military-grade AES-256-GCM encryption in your browser</p>
            </div>

            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="edu-row">
                        <button
                            type="button"
                            className={activeTab === 'encrypt' ? 'active' : ''}
                            onClick={() => { setActiveTab('encrypt'); setInputText(''); setOutput(''); setError(''); }}
                        >
                            Encrypt
                        </button>
                        <button
                            type="button"
                            className={activeTab === 'decrypt' ? 'active' : ''}
                            onClick={() => { setActiveTab('decrypt'); setInputText(''); setOutput(''); setError(''); }}
                        >
                            Decrypt
                        </button>
                    </div>

                    <div className="input-group" style={{ gridColumn: '1 / -1' }}>
                        <label className="input-label">
                            {activeTab === 'encrypt' ? 'Text to Encrypt' : 'Encrypted Data (JSON)'}
                        </label>
                        <div className="input-wrapper" style={{ padding: 0 }}>
                            <textarea
                                className="calculator-input"
                                value={inputText}
                                onChange={(e) => setInputText(e.target.value)}
                                placeholder={activeTab === 'encrypt' ? "Enter your message here..." : 'Paste the encrypted JSON here...'}
                                rows={4}
                                style={{ resize: 'vertical', minHeight: '100px' }}
                            />
                        </div>
                    </div>

                    <div className="input-group" style={{ gridColumn: '1 / -1' }}>
                        <label className="input-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            Password
                            <span
                                onClick={() => setShowPassword(!showPassword)}
                                style={{ cursor: 'pointer', fontSize: '12px', color: '#4CAF50', fontWeight: 500 }}
                            >
                                {showPassword ? 'Hide' : 'Show'}
                            </span>
                        </label>
                        <div className="input-wrapper">
                            <input
                                type={showPassword ? "text" : "password"}
                                className="calculator-input"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter a strong password"
                            />
                        </div>
                    </div>

                    {error && (
                        <div style={{
                            gridColumn: '1 / -1',
                            padding: '12px 16px',
                            background: '#fef2f2',
                            border: '1px solid #fecaca',
                            color: '#dc2626',
                            borderRadius: '10px',
                            fontSize: '14px'
                        }}>
                            {error}
                        </div>
                    )}

                    <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'center' }}>
                        <button
                            className="edu-action"
                            onClick={activeTab === 'encrypt' ? handleEncrypt : handleDecrypt}
                            disabled={isProcessing}
                            style={{ opacity: isProcessing ? 0.7 : 1 }}
                        >
                            {isProcessing ? 'Processing...' : (activeTab === 'encrypt' ? 'Encrypt Message' : 'Decrypt Message')}
                        </button>
                    </div>
                </div>

                {output && (
                    <div className="calculator-results">
                        <div className="result-card primary" style={{ textAlign: 'left' }}>
                            <div className="result-label">Result</div>
                            <div style={{
                                marginTop: '12px',
                                padding: '12px',
                                background: '#f9fafb',
                                borderRadius: '8px',
                                wordBreak: 'break-all',
                                fontSize: '14px',
                                color: '#1f2937',
                                maxHeight: '150px',
                                overflow: 'auto'
                            }}>
                                {output}
                            </div>
                            <button
                                onClick={handleCopy}
                                style={{
                                    marginTop: '12px',
                                    padding: '8px 16px',
                                    background: '#4CAF50',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    fontSize: '14px',
                                    fontWeight: 600
                                }}
                            >
                                Copy Result
                            </button>
                        </div>
                    </div>
                )}

                <div style={{
                    marginTop: '20px',
                    padding: '16px',
                    background: '#f9fafb',
                    borderRadius: '10px',
                    fontSize: '13px',
                    color: '#6b7280'
                }}>
                    <p style={{ margin: '0 0 8px 0', fontWeight: 600, color: '#374151' }}>Technical Details:</p>
                    <ul style={{ paddingLeft: '20px', margin: 0, lineHeight: 1.6 }}>
                        <li><strong>Algorithm:</strong> AES-GCM (256-bit key)</li>
                        <li><strong>Key Derivation:</strong> PBKDF2 (SHA-256, 100,000 iterations)</li>
                        <li><strong>Salt/IV:</strong> Crypto-secure random values</li>
                        <li><strong>Security:</strong> All operations happen locally</li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default AesEncryptor;
