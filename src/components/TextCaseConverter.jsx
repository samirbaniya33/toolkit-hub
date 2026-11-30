import { useMemo, useState } from 'react';
import './EducationCalculator.css';
import TextExpandModal from './TextExpandModal';

const toTitleCase = (str) => {
    return str.replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase());
};

const toSentenceCase = (str) => {
    return str.toLowerCase().replace(/(^\s*\w|[.!?]\s+\w)/g, (c) => c.toUpperCase());
};

const toAlternatingCase = (str) => {
    return str
        .split('')
        .map((char, i) => (i % 2 === 0 ? char.toLowerCase() : char.toUpperCase()))
        .join('');
};

const toInverseCase = (str) => {
    return str
        .split('')
        .map((char) => {
            if (char === char.toUpperCase()) return char.toLowerCase();
            return char.toUpperCase();
        })
        .join('');
};

const toSlugCase = (str) => {
    return str
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');
};

const toCamelCase = (str) => {
    return str
        .toLowerCase()
        .replace(/[^a-zA-Z0-9]+(.)/g, (_, chr) => chr.toUpperCase());
};

const toPascalCase = (str) => {
    const camel = toCamelCase(str);
    return camel.charAt(0).toUpperCase() + camel.slice(1);
};

const toSnakeCase = (str) => {
    return str
        .toLowerCase()
        .trim()
        .replace(/[^\w\s]/g, '')
        .replace(/\s+/g, '_');
};

const toConstantCase = (str) => {
    return toSnakeCase(str).toUpperCase();
};

const TextCaseConverter = () => {
    const [text, setText] = useState('');
    const [selectedCase, setSelectedCase] = useState('lowercase');
    const [expandModal, setExpandModal] = useState(false);

    const convertedText = useMemo(() => {
        if (!text) return '';

        switch (selectedCase) {
            case 'lowercase':
                return text.toLowerCase();
            case 'uppercase':
                return text.toUpperCase();
            case 'titlecase':
                return toTitleCase(text);
            case 'sentencecase':
                return toSentenceCase(text);
            case 'alternating':
                return toAlternatingCase(text);
            case 'inverse':
                return toInverseCase(text);
            case 'slug':
                return toSlugCase(text);
            case 'camelcase':
                return toCamelCase(text);
            case 'pascalcase':
                return toPascalCase(text);
            case 'snakecase':
                return toSnakeCase(text);
            case 'constantcase':
                return toConstantCase(text);
            default:
                return text;
        }
    }, [text, selectedCase]);

    const handleCopy = () => {
        navigator.clipboard.writeText(convertedText);
    };

    const caseOptions = [
        { value: 'lowercase', label: 'lowercase', example: 'hello world' },
        { value: 'uppercase', label: 'UPPERCASE', example: 'HELLO WORLD' },
        { value: 'titlecase', label: 'Title Case', example: 'Hello World' },
        { value: 'sentencecase', label: 'Sentence case', example: 'Hello world. This is text.' },
        { value: 'alternating', label: 'aLtErNaTiNg CaSe', example: 'hElLo WoRlD' },
        { value: 'inverse', label: 'InVeRsE cAsE', example: 'Swaps case of each letter' },
        { value: 'slug', label: 'slug-case', example: 'hello-world' },
        { value: 'camelcase', label: 'camelCase', example: 'helloWorld' },
        { value: 'pascalcase', label: 'PascalCase', example: 'HelloWorld' },
        { value: 'snakecase', label: 'snake_case', example: 'hello_world' },
        { value: 'constantcase', label: 'CONSTANT_CASE', example: 'HELLO_WORLD' },
    ];

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Text Case Converter</h2>
                <p className="calculator-description">Convert text between different cases</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="input-group">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                            <label className="input-label" style={{ marginBottom: 0 }}>Enter your text</label>
                            <div style={{ display: 'flex', gap: '6px' }}>
                                <button
                                    type="button"
                                    onClick={async () => {
                                        try {
                                            const text = await navigator.clipboard.readText();
                                            setText(text);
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
                                placeholder="Type or paste your text here..."
                                value={text}
                                onChange={(e) => setText(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="input-group">
                        <label className="input-label">Select Case Type</label>
                        <div className="input-wrapper">
                            <select
                                className="calculator-input"
                                value={selectedCase}
                                onChange={(e) => setSelectedCase(e.target.value)}
                            >
                                {caseOptions.map((opt) => (
                                    <option key={opt.value} value={opt.value}>
                                        {opt.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>
                {convertedText && (
                    <div className="calculator-results">
                        <div className="result-card primary">
                            <div className="result-label">
                                Converted Text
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
                            <div className="result-value" style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                                {convertedText}
                            </div>
                        </div>
                    </div>
                )}
            </div>
            <TextExpandModal
                isOpen={expandModal}
                onClose={() => setExpandModal(false)}
                value={text}
                onChange={setText}
                title="Edit Text"
            />
        </div>
    );
};

export default TextCaseConverter;
