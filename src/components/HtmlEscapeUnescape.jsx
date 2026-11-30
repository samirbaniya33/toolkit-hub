import { useEffect, useState } from 'react';
import './EducationCalculator.css';
import TextExpandModal from './TextExpandModal';

const htmlEscape = (str) => {
    const escapeMap = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
        '/': '&#x2F;',
        '`': '&#x60;',
        '=': '&#x3D;',
    };
    return str.replace(/[&<>"'`=/]/g, (char) => escapeMap[char]);
};

const htmlUnescape = (str) => {
    const unescapeMap = {
        '&amp;': '&',
        '&lt;': '<',
        '&gt;': '>',
        '&quot;': '"',
        '&#39;': "'",
        '&#x27;': "'",
        '&#x2F;': '/',
        '&#x60;': '`',
        '&#x3D;': '=',
        '&nbsp;': ' ',
        '&copy;': '',
        '&reg;': '',
        '&trade;': '',
        '&euro;': '€',
        '&pound;': '£',
        '&yen;': '¥',
        '&cent;': '¢',
        '&deg;': '°',
        '&plusmn;': '±',
        '&times;': '×',
        '&divide;': '÷',
        '&hellip;': '…',
        '&mdash;': '—',
        '&ndash;': '–',
        '&laquo;': '«',
        '&raquo;': '»',
    };

    // First replace named entities
    let result = str;
    for (const [entity, char] of Object.entries(unescapeMap)) {
        result = result.replace(new RegExp(entity, 'g'), char);
    }

    // Then replace numeric entities (decimal and hex)
    result = result.replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(dec));
    result = result.replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));

    return result;
};

const HtmlEscapeUnescape = () => {
    const [mode, setMode] = useState('escape');
    const [input, setInput] = useState('');
    const [output, setOutput] = useState('');
    const [copied, setCopied] = useState(false);
    const [expandModal, setExpandModal] = useState(false);

    useEffect(() => {
        if (!input) {
            setOutput('');
            return;
        }

        if (mode === 'escape') {
            setOutput(htmlEscape(input));
        } else {
            setOutput(htmlUnescape(input));
        }
    }, [input, mode]);

    const handleCopy = () => {
        navigator.clipboard.writeText(output);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleSwap = () => {
        setInput(output);
        setMode(mode === 'escape' ? 'unescape' : 'escape');
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>HTML Escape / Unescape</h2>
                <p className="calculator-description">Convert special characters to/from HTML entities</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="edu-row">
                        <button
                            type="button"
                            onClick={() => setMode('escape')}
                            className={mode === 'escape' ? 'active' : ''}
                        >
                            Escape
                        </button>
                        <button
                            type="button"
                            onClick={() => setMode('unescape')}
                            className={mode === 'unescape' ? 'active' : ''}
                        >
                            Unescape
                        </button>
                    </div>
                    <div className="input-group">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                            <label className="input-label" style={{ marginBottom: 0 }}>
                                {mode === 'escape' ? 'Plain Text (to escape)' : 'HTML Entities (to unescape)'}
                            </label>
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
                                rows={8}
                                placeholder={
                                    mode === 'escape'
                                        ? 'Enter text with special characters like <div>, "quotes", & ampersands...'
                                        : 'Enter HTML entities like &lt;div&gt;, &quot;quotes&quot;, &amp; ampersands...'
                                }
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                            />
                        </div>
                    </div>
                </div>
                {output && (
                    <div className="calculator-results">
                        <div className="result-card primary">
                            <div className="result-label">
                                {mode === 'escape' ? 'Escaped HTML' : 'Unescaped Text'}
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
                                <button
                                    type="button"
                                    onClick={handleSwap}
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
                                    Swap 
                                </button>
                            </div>
                            <pre
                                className="result-value"
                                style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', fontFamily: 'monospace' }}
                            >
                                {output}
                            </pre>
                        </div>
                        <div className="result-card">
                            <div className="result-label">Input Length</div>
                            <div className="result-value">{input.length} characters</div>
                        </div>
                        <div className="result-card">
                            <div className="result-label">Output Length</div>
                            <div className="result-value">{output.length} characters</div>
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

export default HtmlEscapeUnescape;
