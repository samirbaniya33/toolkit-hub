import { useState, useRef, useEffect } from 'react';
import './EducationCalculator.css';
import TextExpandModal from './TextExpandModal';

const SAMPLE_CODE = `# Welcome to Python Compiler!
# Try running some Python code

def greet(name):
    return f"Hello, {name}!"

print(greet("World"))

# Math operations
numbers = [1, 2, 3, 4, 5]
print(f"Sum: {sum(numbers)}")
print(f"Average: {sum(numbers) / len(numbers)}")

# List comprehension
squares = [x**2 for x in range(1, 6)]
print(f"Squares: {squares}")
`;

const PythonCompiler = () => {
    const [code, setCode] = useState(SAMPLE_CODE);
    const [output, setOutput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isReady, setIsReady] = useState(false);
    const [loadingStatus, setLoadingStatus] = useState('Click "Initialize Python" to start');
    const [expandModal, setExpandModal] = useState(false);
    const [outputExpandModal, setOutputExpandModal] = useState(false);
    const pyodideRef = useRef(null);

    const initializePyodide = async () => {
        if (pyodideRef.current) {
            setIsReady(true);
            return;
        }

        setIsLoading(true);
        setLoadingStatus('Loading Python runtime (~10MB)...');

        try {
            // Dynamically import pyodide
            const { loadPyodide } = await import('pyodide');

            setLoadingStatus('Initializing Python interpreter...');

            pyodideRef.current = await loadPyodide({
                indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.29.3/full/'
            });

            setLoadingStatus('Python is ready!');
            setIsReady(true);
            setOutput('Python interpreter initialized successfully!\nClick "Run Code" to execute your code.\n');
        } catch (error) {
            setLoadingStatus('Failed to load Python');
            setOutput(`Error loading Python: ${error.message}\n\nMake sure you have an internet connection for the first load.`);
        } finally {
            setIsLoading(false);
        }
    };

    const runCode = async () => {
        if (!pyodideRef.current) {
            setOutput('Please initialize Python first!');
            return;
        }

        setIsLoading(true);
        setOutput('Running...\n');

        try {
            // Redirect stdout and stderr
            pyodideRef.current.runPython(`
import sys
from io import StringIO
sys.stdout = StringIO()
sys.stderr = StringIO()
            `);

            // Run the user's code
            await pyodideRef.current.runPythonAsync(code);

            // Get the output
            const stdout = pyodideRef.current.runPython('sys.stdout.getvalue()');
            const stderr = pyodideRef.current.runPython('sys.stderr.getvalue()');

            let result = '';
            if (stdout) result += stdout;
            if (stderr) result += '\n' + stderr;
            if (!result.trim()) result = '(No output)';

            setOutput(result);
        } catch (error) {
            setOutput(`Error:\n${error.message}`);
        } finally {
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
                <h2>Python Compiler</h2>
                <p className="calculator-description">Run Python code directly in your browser (no server required)</p>
            </div>
            <div className="calculator-body">
                {/* Status Bar */}
                <div className="python-status-bar" style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '12px 16px',
                    background: isReady ? '#dcfce7' : '#fef3c7',
                    borderRadius: '10px',
                    marginBottom: '16px'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{
                            width: '10px',
                            height: '10px',
                            borderRadius: '50%',
                            background: isReady ? '#22c55e' : isLoading ? '#f59e0b' : '#9ca3af',
                            animation: isLoading ? 'pulse 1s infinite' : 'none'
                        }} />
                        <span style={{ fontSize: '14px', fontWeight: 500, color: '#374151' }}>
                            {loadingStatus}
                        </span>
                    </div>
                    {!isReady && (
                        <button
                            onClick={initializePyodide}
                            disabled={isLoading}
                            style={{
                                ...buttonStyle,
                                background: isLoading ? '#9ca3af' : 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                                color: 'white'
                            }}
                        >
                            {isLoading ? (
                                <>
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ animation: 'spin 1s linear infinite' }}>
                                        <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                                    </svg>
                                    Loading...
                                </>
                            ) : (
                                <>
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83" />
                                    </svg>
                                    Initialize Python
                                </>
                            )}
                        </button>
                    )}
                </div>

                {/* Code Editor */}
                <div style={{
                    background: '#1e293b',
                    borderRadius: '14px',
                    overflow: 'hidden',
                    marginBottom: '16px'
                }}>
                    <div className="python-editor-header" style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '12px 16px',
                        background: '#334155',
                        borderBottom: '1px solid #475569'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" fill="#3776ab"/>
                                <path d="M12 2c2.5 0 4.5 4.48 4.5 10s-2 10-4.5 10" fill="#ffd43b"/>
                            </svg>
                            <span style={{ color: '#e2e8f0', fontWeight: 600, fontSize: '14px' }}>main.py</span>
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
                        className="python-code-textarea"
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
                <div className="python-action-buttons" style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
                    <button
                        onClick={runCode}
                        disabled={!isReady || isLoading}
                        style={{
                            ...buttonStyle,
                            background: !isReady || isLoading ? '#9ca3af' : 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
                            color: 'white',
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
                        <span style={{ color: '#94a3b8', fontWeight: 600, fontSize: '14px' }}>Output</span>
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
                        color: '#22c55e',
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
                    <strong>Powered by Pyodide</strong> - Python runs entirely in your browser using WebAssembly.
                    First load requires internet (~10MB), then works offline.
                </div>
            </div>

            <TextExpandModal
                isOpen={expandModal}
                onClose={() => setExpandModal(false)}
                value={code}
                onChange={setCode}
                title="Edit Python Code"
                mode="code"
            />

            <TextExpandModal
                isOpen={outputExpandModal}
                onClose={() => setOutputExpandModal(false)}
                value={output}
                onChange={() => {}}
                title="Python Output"
                mode="code"
                readOnly={true}
            />

            <style>{`
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
                @keyframes pulse {
                    0%, 100% { opacity: 1; }
                    50% { opacity: 0.5; }
                }
                @media (max-width: 768px) {
                    .python-status-bar {
                        flex-direction: column !important;
                        gap: 12px !important;
                        align-items: stretch !important;
                    }
                    .python-status-bar button {
                        width: 100% !important;
                        justify-content: center !important;
                    }
                    .python-editor-header {
                        flex-direction: column !important;
                        gap: 10px !important;
                        align-items: stretch !important;
                    }
                    .python-editor-header > div:last-child {
                        justify-content: flex-end !important;
                    }
                    .python-code-textarea {
                        min-height: 200px !important;
                        font-size: 13px !important;
                    }
                    .python-action-buttons {
                        flex-direction: column !important;
                    }
                    .python-action-buttons button {
                        width: 100% !important;
                        justify-content: center !important;
                    }
                    .python-output pre {
                        font-size: 12px !important;
                        min-height: 100px !important;
                    }
                    .python-info {
                        font-size: 12px !important;
                    }
                }
            `}</style>
        </div>
    );
};

export default PythonCompiler;
