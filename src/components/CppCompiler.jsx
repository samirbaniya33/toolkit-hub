import { useState, useEffect } from 'react';
import './EducationCalculator.css';
import TextExpandModal from './TextExpandModal';

const SAMPLE_CODE = `// Welcome to C++ Compiler!
// This runs in your browser using JSCPP

#include <iostream>
using namespace std;

int main() {
    // Basic output
    cout << "Hello, World!" << endl;

    // Variables
    int a = 10, b = 20;
    cout << "Sum: " << a + b << endl;

    // Arrays
    int arr[] = {1, 2, 3, 4, 5};
    cout << "Array: ";
    for(int i = 0; i < 5; i++) {
        cout << arr[i] << " ";
    }
    cout << endl;

    // Functions are supported too!
    return 0;
}
`;

const CppCompiler = () => {
    const [code, setCode] = useState(SAMPLE_CODE);
    const [output, setOutput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [expandModal, setExpandModal] = useState(false);
    const [outputExpandModal, setOutputExpandModal] = useState(false);
    const [language, setLanguage] = useState('cpp'); // 'c' or 'cpp'
    const [jscppLoaded, setJscppLoaded] = useState(false);
    const [JSCPP, setJSCPP] = useState(null);

    // Load JSCPP from bundled npm package
    useEffect(() => {
        import('JSCPP').then(mod => {
            setJSCPP(mod.default || mod);
            setJscppLoaded(true);
        }).catch(() => {
            setOutput('Error: Failed to load C++ compiler.');
        });
    }, []);

    const runCode = async () => {
        if (!jscppLoaded || !JSCPP) {
            setOutput('Error: C++ compiler not loaded yet. Please wait...');
            return;
        }

        setIsLoading(true);
        setOutput('Compiling and running...\n');

        try {
            // Capture output
            let outputText = '';

            const config = {
                stdio: {
                    write: (str) => {
                        outputText += str;
                    }
                },
                unsigned_overflow: 'warn'
            };

            // Add input handling if needed
            const inputMatch = code.match(/cin\s*>>/);
            if (inputMatch) {
                // For now, provide empty/default input
                config.stdio.read = () => {
                    return '';
                };
            }

            const exitCode = JSCPP.run(code, '', config);

            if (outputText.trim() === '') {
                outputText = '(No output)';
            }

            outputText += `\n\n--- Program exited with code ${exitCode} ---`;
            setOutput(outputText);
        } catch (error) {
            let errorMsg = error.message || String(error);

            // Make error messages more readable
            if (errorMsg.includes('line')) {
                setOutput(`Compilation Error:\n${errorMsg}`);
            } else {
                setOutput(`Error:\n${errorMsg}`);
            }
        } finally {
            setIsLoading(false);
        }
    };

    const clearOutput = () => {
        setOutput('');
    };

    const loadExample = (type) => {
        const examples = {
            hello: `#include <iostream>
using namespace std;

int main() {
    cout << "Hello, World!" << endl;
    return 0;
}`,
            fibonacci: `#include <iostream>
using namespace std;

int fibonacci(int n) {
    if (n <= 1) return n;
    return fibonacci(n - 1) + fibonacci(n - 2);
}

int main() {
    cout << "Fibonacci Sequence:" << endl;
    for (int i = 0; i < 10; i++) {
        cout << fibonacci(i) << " ";
    }
    cout << endl;
    return 0;
}`,
            sorting: `#include <iostream>
using namespace std;

void bubbleSort(int arr[], int n) {
    for (int i = 0; i < n - 1; i++) {
        for (int j = 0; j < n - i - 1; j++) {
            if (arr[j] > arr[j + 1]) {
                int temp = arr[j];
                arr[j] = arr[j + 1];
                arr[j + 1] = temp;
            }
        }
    }
}

int main() {
    int arr[] = {64, 34, 25, 12, 22, 11, 90};
    int n = 7;

    cout << "Original array: ";
    for (int i = 0; i < n; i++) cout << arr[i] << " ";
    cout << endl;

    bubbleSort(arr, n);

    cout << "Sorted array: ";
    for (int i = 0; i < n; i++) cout << arr[i] << " ";
    cout << endl;

    return 0;
}`,
            pointers: `#include <iostream>
using namespace std;

int main() {
    int x = 10;
    int* ptr = &x;

    cout << "Value of x: " << x << endl;
    cout << "Address of x: " << ptr << endl;
    cout << "Value via pointer: " << *ptr << endl;

    *ptr = 20;
    cout << "New value of x: " << x << endl;

    // Array and pointers
    int arr[] = {1, 2, 3, 4, 5};
    int* arrPtr = arr;

    cout << "Array via pointer: ";
    for (int i = 0; i < 5; i++) {
        cout << *(arrPtr + i) << " ";
    }
    cout << endl;

    return 0;
}`,
            classes: `#include <iostream>
using namespace std;

class Rectangle {
private:
    int width, height;

public:
    Rectangle(int w, int h) {
        width = w;
        height = h;
    }

    int area() {
        return width * height;
    }

    int perimeter() {
        return 2 * (width + height);
    }
};

int main() {
    Rectangle rect(5, 3);

    cout << "Rectangle 5x3:" << endl;
    cout << "Area: " << rect.area() << endl;
    cout << "Perimeter: " << rect.perimeter() << endl;

    return 0;
}`
        };
        setCode(examples[type] || SAMPLE_CODE);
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
                <h2>C/C++ Compiler</h2>
                <p className="calculator-description">Run C/C++ code directly in your browser</p>
            </div>
            <div className="calculator-body">
                {/* Code Editor */}
                <div style={{
                    background: '#1e293b',
                    borderRadius: '14px',
                    overflow: 'hidden',
                    marginBottom: '16px'
                }}>
                    <div className="cpp-editor-header" style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '12px 16px',
                        background: '#334155',
                        borderBottom: '1px solid #475569'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                                <rect width="24" height="24" rx="4" fill="#00599C"/>
                                <text x="4" y="17" fontSize="11" fontWeight="bold" fill="#fff">C++</text>
                            </svg>
                            <span style={{ color: '#e2e8f0', fontWeight: 600, fontSize: '14px' }}>main.cpp</span>
                            {!jscppLoaded && (
                                <span style={{
                                    color: '#fbbf24',
                                    fontSize: '12px',
                                    marginLeft: '10px'
                                }}>
                                    Loading compiler...
                                </span>
                            )}
                        </div>
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                            <select
                                value={language}
                                onChange={(e) => setLanguage(e.target.value)}
                                style={{
                                    padding: '6px 10px',
                                    fontSize: '12px',
                                    borderRadius: '6px',
                                    border: '1px solid #475569',
                                    background: '#1e293b',
                                    color: '#e2e8f0',
                                    cursor: 'pointer'
                                }}
                            >
                                <option value="cpp">C++</option>
                                <option value="c">C</option>
                            </select>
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
                        className="cpp-code-textarea"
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
                <div className="cpp-action-buttons" style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
                    <button
                        onClick={runCode}
                        disabled={isLoading || !jscppLoaded}
                        style={{
                            ...buttonStyle,
                            background: isLoading || !jscppLoaded ? '#9ca3af' : 'linear-gradient(135deg, #00599C 0%, #004482 100%)',
                            color: '#fff',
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
                        color: '#22d3ee',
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
                    <strong>Browser-based C++</strong> - Powered by JSCPP. Supports basic C++ features including
                    classes, pointers, arrays, and standard I/O. Some advanced features may not be available.
                </div>
            </div>

            {/* Quick Examples */}
            <div className="quick-examples">
                <p className="examples-title">Examples:</p>
                <div className="examples-grid">
                    <button className="example-button" onClick={() => loadExample('hello')}>
                        Hello World
                    </button>
                    <button className="example-button" onClick={() => loadExample('fibonacci')}>
                        Fibonacci
                    </button>
                    <button className="example-button" onClick={() => loadExample('sorting')}>
                        Bubble Sort
                    </button>
                    <button className="example-button" onClick={() => loadExample('pointers')}>
                        Pointers
                    </button>
                    <button className="example-button" onClick={() => loadExample('classes')}>
                        Classes
                    </button>
                </div>
            </div>

            <TextExpandModal
                isOpen={expandModal}
                onClose={() => setExpandModal(false)}
                value={code}
                onChange={setCode}
                title="Edit C++ Code"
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
                    .cpp-editor-header {
                        flex-direction: column !important;
                        gap: 10px !important;
                        align-items: stretch !important;
                    }
                    .cpp-editor-header > div:last-child {
                        justify-content: flex-end !important;
                    }
                    .cpp-code-textarea {
                        min-height: 200px !important;
                        font-size: 13px !important;
                    }
                    .cpp-action-buttons {
                        flex-direction: column !important;
                    }
                    .cpp-action-buttons button {
                        width: 100% !important;
                        justify-content: center !important;
                    }
                }
            `}</style>
        </div>
    );
};

export default CppCompiler;
