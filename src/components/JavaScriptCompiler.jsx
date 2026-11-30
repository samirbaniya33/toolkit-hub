import { useState } from 'react';
import './EducationCalculator.css';
import TextExpandModal from './TextExpandModal';

const SAMPLE_CODE = `// Welcome to JavaScript Compiler!
// Try running some JavaScript code

function greet(name) {
    return \`Hello, \${name}!\`;
}

console.log(greet("World"));

// Math operations
const numbers = [1, 2, 3, 4, 5];
console.log("Sum:", numbers.reduce((a, b) => a + b, 0));
console.log("Average:", numbers.reduce((a, b) => a + b, 0) / numbers.length);

// Array methods
const squares = numbers.map(x => x ** 2);
console.log("Squares:", squares);

// Object example
const person = { name: "John", age: 30 };
console.log("Person:", JSON.stringify(person));
`;

const JavaScriptCompiler = () => {
    const [code, setCode] = useState(SAMPLE_CODE);
    const [output, setOutput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [expandModal, setExpandModal] = useState(false);
    const [outputExpandModal, setOutputExpandModal] = useState(false);

    const runCode = async () => {
        setIsLoading(true);
        setOutput('Running...\n');

        // Capture console output
        const logs = [];
        const originalConsole = {
            log: console.log,
            error: console.error,
            warn: console.warn,
            info: console.info,
        };

        const formatValue = (val) => {
            if (val === undefined) return 'undefined';
            if (val === null) return 'null';
            if (typeof val === 'object') {
                try {
                    return JSON.stringify(val, null, 2);
                } catch {
                    return String(val);
                }
            }
            return String(val);
        };

        console.log = (...args) => {
            logs.push(args.map(formatValue).join(' '));
        };
        console.error = (...args) => {
            logs.push('[ERROR] ' + args.map(formatValue).join(' '));
        };
        console.warn = (...args) => {
            logs.push('[WARN] ' + args.map(formatValue).join(' '));
        };
        console.info = (...args) => {
            logs.push('[INFO] ' + args.map(formatValue).join(' '));
        };

        try {
            // Use async function wrapper to support await
            const asyncWrapper = `(async () => { ${code} })()`;
            const result = await eval(asyncWrapper);

            let outputText = logs.join('\n');
            if (result !== undefined) {
                outputText += (outputText ? '\n' : '') + '=> ' + formatValue(result);
            }
            if (!outputText.trim()) {
                outputText = '(No output)';
            }
            setOutput(outputText);
        } catch (error) {
            setOutput(logs.join('\n') + (logs.length ? '\n\n' : '') + `Error:\n${error.message}`);
        } finally {
            // Restore original console
            console.log = originalConsole.log;
            console.error = originalConsole.error;
            console.warn = originalConsole.warn;
            console.info = originalConsole.info;
            setIsLoading(false);
        }
    };

    const clearOutput = () => {
        setOutput('');
    };

    const buttonStyle = {
        padding: '10px 20px',
        fontSize: '14px',
        borderRadius: '8px',
        border: 'none',
        cursor: 'pointer',
        fontWeight: 600,
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        transition: 'all 0.2s'
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>JavaScript Compiler</h2>
                <p className="calculator-description">Run JavaScript code directly in your browser</p>
            </div>
            <div className="calculator-body">
                {/* Code Editor */}
                <div style={{
                    background: '#1e293b',
                    borderRadius: '14px',
                    overflow: 'hidden',
                    marginBottom: '16px'
                }}>
                    <div className="js-editor-header" style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '12px 16px',
                        background: '#334155',
                        borderBottom: '1px solid #475569'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                                <rect width="24" height="24" rx="4" fill="#f7df1e"/>
                                <text x="6" y="18" fontSize="14" fontWeight="bold" fill="#000">JS</text>
                            </svg>
                            <span style={{ color: '#e2e8f0', fontWeight: 600, fontSize: '14px' }}>main.js</span>
                        </div>
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                            <button
                                onClick={async () => {
                                    try {
                                        const text = await navigator.clipboard.readText();
                                        setCode(text);
                                    } catch (err) {
                                        console.error('Failed to paste:', err);
                                    }
                                }}
                                style={{
                                    padding: '6px 12px',
                                    fontSize: '12px',
                                    borderRadius: '6px',
                                    border: '1px solid #4CAF50',
                                    background: 'transparent',
                                    cursor: 'pointer',
                                    color: '#4CAF50',
                                    fontWeight: 500
                                }}
                            >
                                Paste
                            </button>
                            <button
                                onClick={() => setExpandModal(true)}
                                style={{
                                    padding: '6px 10px',
                                    fontSize: '12px',
                                    borderRadius: '6px',
                                    border: '1px solid #6366f1',
                                    background: 'transparent',
                                    cursor: 'pointer',
                                    color: '#6366f1',
                                    display: 'flex',
                                    alignItems: 'center'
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
                            <button
                                onClick={() => setCode(SAMPLE_CODE)}
                                style={{
                                    padding: '6px 12px',
                                    fontSize: '12px',
                                    borderRadius: '6px',
                                    border: '1px solid #64748b',
                                    background: 'transparent',
                                    cursor: 'pointer',
                                    color: '#94a3b8',
                                    fontWeight: 500
                                }}
                            >
                                Reset
                            </button>
                        </div>
                    </div>
                    <textarea
                        className="js-code-textarea"
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        spellCheck={false}
                        style={{
                            width: '100%',
                            minHeight: '300px',
                            padding: '16px',
                            background: '#1e293b',
                            color: '#e2e8f0',
                            border: 'none',
                            outline: 'none',
                            fontFamily: "'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace",
                            fontSize: '14px',
                            lineHeight: '1.6',
                            resize: 'vertical',
                            boxSizing: 'border-box'
                        }}
                    />
                </div>

                {/* Action Buttons */}
                <div className="js-action-buttons" style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
                    <button
                        onClick={runCode}
                        disabled={isLoading}
                        style={{
                            ...buttonStyle,
                            background: isLoading ? '#9ca3af' : 'linear-gradient(135deg, #f7df1e 0%, #f0c800 100%)',
                            color: '#000',
                            flex: 1,
                            justifyContent: 'center'
                        }}
                    >
                        {isLoading ? (
                            <>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ animation: 'spin 1s linear infinite' }}>
                                    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                                </svg>
                                Running...
                            </>
                        ) : (
                            <>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                                    <polygon points="5 3 19 12 5 21 5 3" />
                                </svg>
                                Run Code
                            </>
                        )}
                    </button>
                    <button
                        onClick={clearOutput}
                        style={{
                            ...buttonStyle,
                            background: '#f1f5f9',
                            color: '#475569',
                            border: '1px solid #e2e8f0'
                        }}
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                        </svg>
                        Clear
                    </button>
                </div>

                {/* Output */}
                <div style={{
                    background: '#0f172a',
                    borderRadius: '14px',
                    overflow: 'hidden'
                }}>
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '12px 16px',
                        background: '#1e293b',
                        borderBottom: '1px solid #334155'
                    }}>
                        <span style={{ color: '#94a3b8', fontWeight: 600, fontSize: '14px' }}>Console Output</span>
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <button
                                onClick={() => setOutputExpandModal(true)}
                                style={{
                                    padding: '4px 8px',
                                    fontSize: '12px',
                                    borderRadius: '4px',
                                    border: '1px solid #475569',
                                    background: 'transparent',
                                    cursor: 'pointer',
                                    color: '#94a3b8',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '4px'
                                }}
                                title="Expand"
                            >
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <polyline points="15 3 21 3 21 9"></polyline>
                                    <polyline points="9 21 3 21 3 15"></polyline>
                                    <line x1="21" y1="3" x2="14" y2="10"></line>
                                    <line x1="3" y1="21" x2="10" y2="14"></line>
                                </svg>
                            </button>
                            <button
                                onClick={() => navigator.clipboard.writeText(output)}
                                style={{
                                    padding: '4px 8px',
                                    fontSize: '12px',
                                    borderRadius: '4px',
                                    border: '1px solid #475569',
                                    background: 'transparent',
                                    cursor: 'pointer',
                                    color: '#94a3b8',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '4px'
                                }}
                            >
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <rect x="9" y="9" width="13" height="13" rx="2"/>
                                    <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>
                                </svg>
                                Copy
                            </button>
                        </div>
                    </div>
                    <pre style={{
                        margin: 0,
                        padding: '16px',
                        color: '#f7df1e',
                        fontFamily: "'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace",
                        fontSize: '14px',
                        lineHeight: '1.6',
                        minHeight: '120px',
                        maxHeight: '300px',
                        overflow: 'auto',
                        whiteSpace: 'pre-wrap',
                        wordBreak: 'break-word'
                    }}>
                        {output || 'Output will appear here...'}
                    </pre>
                </div>

                {/* Info */}
                <div style={{
                    marginTop: '16px',
                    padding: '12px 16px',
                    background: '#f8fafc',
                    borderRadius: '10px',
                    fontSize: '13px',
                    color: '#64748b'
                }}>
                    <strong>Native JavaScript</strong> - Code runs directly in your browser.
                    Supports ES6+, async/await, and all modern features. No server required.
                </div>
            </div>

            <TextExpandModal
                isOpen={expandModal}
                onClose={() => setExpandModal(false)}
                value={code}
                onChange={setCode}
                title="Edit JavaScript Code"
                mode="code"
            />

            <TextExpandModal
                isOpen={outputExpandModal}
                onClose={() => setOutputExpandModal(false)}
                value={output}
                onChange={() => {}}
                title="Console Output"
                mode="code"
                readOnly={true}
            />

            <style>{`
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
                @media (max-width: 768px) {
                    .js-editor-header {
                        flex-direction: column !important;
                        gap: 10px !important;
                        align-items: stretch !important;
                    }
                    .js-editor-header > div:last-child {
                        justify-content: flex-end !important;
                    }
                    .js-code-textarea {
                        min-height: 200px !important;
                        font-size: 13px !important;
                    }
                    .js-action-buttons {
                        flex-direction: column !important;
                    }
                    .js-action-buttons button {
                        width: 100% !important;
                        justify-content: center !important;
                    }
                    .js-output pre {
                        font-size: 12px !important;
                        min-height: 100px !important;
                    }
                    .js-info {
                        font-size: 12px !important;
                    }
                }
            `}</style>
        </div>
    );
};

export default JavaScriptCompiler;
