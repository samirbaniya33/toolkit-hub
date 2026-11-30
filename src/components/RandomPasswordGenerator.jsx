import { useState, useCallback } from 'react';
import './EducationCalculator.css';

const CHAR_SETS = {
    lowercase: 'abcdefghijklmnopqrstuvwxyz',
    uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    numbers: '0123456789',
    symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?',
};

const generatePassword = (length, options) => {
    let charset = '';
    if (options.lowercase) charset += CHAR_SETS.lowercase;
    if (options.uppercase) charset += CHAR_SETS.uppercase;
    if (options.numbers) charset += CHAR_SETS.numbers;
    if (options.symbols) charset += CHAR_SETS.symbols;

    if (!charset) return '';

    const array = new Uint32Array(length);
    crypto.getRandomValues(array);

    let password = '';
    for (let i = 0; i < length; i++) {
        password += charset[array[i] % charset.length];
    }

    return password;
};

const calculateStrength = (password, options) => {
    let score = 0;
    const length = password.length;

    if (length >= 8) score += 1;
    if (length >= 12) score += 1;
    if (length >= 16) score += 1;
    if (options.lowercase && options.uppercase) score += 1;
    if (options.numbers) score += 1;
    if (options.symbols) score += 1;

    if (score <= 2) return { label: 'Weak', color: '#ef4444' };
    if (score <= 4) return { label: 'Medium', color: '#f59e0b' };
    return { label: 'Strong', color: '#22c55e' };
};

const RandomPasswordGenerator = () => {
    const [length, setLength] = useState(16);
    const [options, setOptions] = useState({
        lowercase: true,
        uppercase: true,
        numbers: true,
        symbols: true,
    });
    const [password, setPassword] = useState('');
    const [copied, setCopied] = useState(false);

    const handleGenerate = useCallback(() => {
        const newPassword = generatePassword(length, options);
        setPassword(newPassword);
        setCopied(false);
    }, [length, options]);

    const handleCopy = () => {
        navigator.clipboard.writeText(password);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleOptionChange = (key) => {
        setOptions((prev) => ({ ...prev, [key]: !prev[key] }));
    };

    const strength = password ? calculateStrength(password, options) : null;

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Random Password Generator</h2>
                <p className="calculator-description">Generate secure random passwords using crypto API</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="edu-row">
                        <div className="input-group">
                            <label className="input-label">Length: {length}</label>
                            <div className="input-wrapper">
                                <input
                                    className="calculator-input"
                                    type="range"
                                    min="4"
                                    max="64"
                                    value={length}
                                    onChange={(e) => setLength(parseInt(e.target.value))}
                                    style={{ width: '100%' }}
                                />
                            </div>
                        </div>
                    </div>
                    <div className="edu-row" style={{ flexWrap: 'wrap', gap: '10px' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '5px', cursor: 'pointer' }}>
                            <input
                                type="checkbox"
                                checked={options.lowercase}
                                onChange={() => handleOptionChange('lowercase')}
                            />
                            Lowercase (a-z)
                        </label>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '5px', cursor: 'pointer' }}>
                            <input
                                type="checkbox"
                                checked={options.uppercase}
                                onChange={() => handleOptionChange('uppercase')}
                            />
                            Uppercase (A-Z)
                        </label>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '5px', cursor: 'pointer' }}>
                            <input
                                type="checkbox"
                                checked={options.numbers}
                                onChange={() => handleOptionChange('numbers')}
                            />
                            Numbers (0-9)
                        </label>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '5px', cursor: 'pointer' }}>
                            <input
                                type="checkbox"
                                checked={options.symbols}
                                onChange={() => handleOptionChange('symbols')}
                            />
                            Symbols (!@#$...)
                        </label>
                    </div>
                    <div className="edu-row">
                        <button type="button" className="edu-action" onClick={handleGenerate}>
                            Generate Password
                        </button>
                    </div>
                </div>
                {password && (
                    <div className="calculator-results">
                        <div className="result-card primary">
                            <div className="result-label">
                                Generated Password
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
                                style={{ wordBreak: 'break-all', fontFamily: 'monospace', fontSize: '1.1em' }}
                            >
                                {password}
                            </div>
                        </div>
                        {strength && (
                            <div className="result-card">
                                <div className="result-label">Strength</div>
                                <div className="result-value" style={{ color: strength.color, fontWeight: 'bold' }}>
                                    {strength.label}
                                </div>
                            </div>
                        )}
                        <div className="result-card">
                            <div className="result-label">Length</div>
                            <div className="result-value">{password.length} characters</div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default RandomPasswordGenerator;
