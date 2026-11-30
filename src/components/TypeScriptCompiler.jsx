import { useState, useEffect } from 'react';
import './EducationCalculator.css';
import TextExpandModal from './TextExpandModal';

const SAMPLE_CODE = `// Welcome to TypeScript Compiler!
// Write TypeScript and see it compile & run

interface Person {
    name: string;
    age: number;
}

function greet(person: Person): string {
    return \`Hello, \${person.name}! You are \${person.age} years old.\`;
}

const user: Person = {
    name: "Alice",
    age: 25
};

console.log(greet(user));

// Generics example
function identity<T>(arg: T): T {
    return arg;
}

console.log("Number:", identity<number>(42));
console.log("String:", identity<string>("TypeScript"));

// Array with types
const numbers: number[] = [1, 2, 3, 4, 5];
const sum: number = numbers.reduce((a, b) => a + b, 0);
console.log("Sum:", sum);

// Enum example
enum Color {
    Red = "RED",
    Green = "GREEN",
    Blue = "BLUE"
}

console.log("Color:", Color.Green);
`;

const TypeScriptCompiler = () => {
    const [code, setCode] = useState(SAMPLE_CODE);
    const [output, setOutput] = useState('');
    const [jsOutput, setJsOutput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [expandModal, setExpandModal] = useState(false);
    const [outputExpandModal, setOutputExpandModal] = useState(false);
    const [jsExpandModal, setJsExpandModal] = useState(false);
    const [tsLoaded, setTsLoaded] = useState(false);
    const [showCompiledJS, setShowCompiledJS] = useState(false);
    const [target, setTarget] = useState('ES2020');
    const [ts, setTs] = useState(null);

    // Load TypeScript from bundled npm package
    useEffect(() => {
        import('typescript').then(mod => {
            setTs(mod.default || mod);
            setTsLoaded(true);
        }).catch(() => {
            setOutput('Error: Failed to load TypeScript compiler.');
        });
    }, []);

    const runCode = async () => {
        if (!tsLoaded || !ts) {
            setOutput('Error: TypeScript compiler not loaded yet. Please wait...');
            return;
        }

        setIsLoading(true);
        setOutput('Compiling TypeScript...\n');

        try {
            // Compile TypeScript to JavaScript
            const result = ts.transpileModule(code, {
                compilerOptions: {
                    target: ts.ScriptTarget[target],
                    module: ts.ModuleKind.None,
                    strict: true,
                    esModuleInterop: true,
                    skipLibCheck: true,
                    forceConsistentCasingInFileNames: true
                },
                reportDiagnostics: true
            });

            // Check for diagnostics (errors/warnings)
            if (result.diagnostics && result.diagnostics.length > 0) {
                const errors = result.diagnostics.map(d => {
                    const message = ts.flattenDiagnosticMessageText(d.messageText, '\n');
                    if (d.file && d.start !== undefined) {
                        const { line, character } = d.file.getLineAndCharacterOfPosition(d.start);
                        return `Line ${line + 1}, Col ${character + 1}: ${message}`;
                    }
                    return message;
                }).join('\n');

                setOutput(`TypeScript Errors:\n${errors}`);
                setJsOutput('');
                setIsLoading(false);
                return;
            }

            const jsCode = result.outputText;
            setJsOutput(jsCode);

            // Now run the compiled JavaScript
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
                const asyncWrapper = `(async () => { ${jsCode} })()`;
                const evalResult = await eval(asyncWrapper);

                let outputText = logs.join('\n');
                if (evalResult !== undefined) {
                    outputText += (outputText ? '\n' : '') + '=> ' + formatValue(evalResult);
                }
                if (!outputText.trim()) {
                    outputText = '(No output)';
                }
                setOutput(outputText);
            } catch (error) {
                setOutput(logs.join('\n') + (logs.length ? '\n\n' : '') + `Runtime Error:\n${error.message}`);
            } finally {
                console.log = originalConsole.log;
                console.error = originalConsole.error;
                console.warn = originalConsole.warn;
                console.info = originalConsole.info;
            }
        } catch (error) {
            setOutput(`Compilation Error:\n${error.message}`);
            setJsOutput('');
        } finally {
            setIsLoading(false);
        }
    };

    const clearOutput = () => {
        setOutput('');
        setJsOutput('');
    };

    const loadExample = (type) => {
        const examples = {
            interfaces: `// Interfaces in TypeScript
interface User {
    id: number;
    name: string;
    email: string;
    isActive: boolean;
}

interface Admin extends User {
    role: string;
    permissions: string[];
}

const admin: Admin = {
    id: 1,
    name: "John Doe",
    email: "john@example.com",
    isActive: true,
    role: "superadmin",
    permissions: ["read", "write", "delete"]
};

console.log("Admin:", admin.name);
console.log("Role:", admin.role);
console.log("Permissions:", admin.permissions.join(", "));`,

            generics: `// Generics in TypeScript
function swap<T, U>(tuple: [T, U]): [U, T] {
    return [tuple[1], tuple[0]];
}

console.log("Swap [1, 'hello']:", swap([1, "hello"]));

// Generic class
class Stack<T> {
    private items: T[] = [];

    push(item: T): void {
        this.items.push(item);
    }

    pop(): T | undefined {
        return this.items.pop();
    }

    peek(): T | undefined {
        return this.items[this.items.length - 1];
    }
}

const numberStack = new Stack<number>();
numberStack.push(1);
numberStack.push(2);
numberStack.push(3);

console.log("Peek:", numberStack.peek());
console.log("Pop:", numberStack.pop());
console.log("Peek after pop:", numberStack.peek());`,

            classes: `// Classes in TypeScript
class Animal {
    protected name: string;

    constructor(name: string) {
        this.name = name;
    }

    speak(): void {
        console.log(\`\${this.name} makes a sound.\`);
    }
}

class Dog extends Animal {
    private breed: string;

    constructor(name: string, breed: string) {
        super(name);
        this.breed = breed;
    }

    speak(): void {
        console.log(\`\${this.name} barks! (Breed: \${this.breed})\`);
    }

    fetch(): void {
        console.log(\`\${this.name} fetches the ball!\`);
    }
}

const dog = new Dog("Buddy", "Golden Retriever");
dog.speak();
dog.fetch();`,

            types: `// Advanced Types
type StringOrNumber = string | number;
type Point = { x: number; y: number };

// Type guards
function processValue(value: StringOrNumber): void {
    if (typeof value === "string") {
        console.log("String length:", value.length);
    } else {
        console.log("Number doubled:", value * 2);
    }
}

processValue("Hello TypeScript");
processValue(42);

// Literal types
type Direction = "north" | "south" | "east" | "west";

function move(direction: Direction): void {
    console.log(\`Moving \${direction}\`);
}

move("north");
move("east");

// Tuple types
type Coordinate = [number, number, string?];
const point: Coordinate = [10, 20, "home"];
console.log(\`Point: (\${point[0]}, \${point[1]}) - \${point[2] || "unnamed"}\`);`,

            async: `// Async/Await in TypeScript
interface Todo {
    id: number;
    title: string;
    completed: boolean;
}

// Simulated async function
async function fetchTodo(id: number): Promise<Todo> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 100));

    return {
        id,
        title: \`Todo item #\${id}\`,
        completed: id % 2 === 0
    };
}

async function main(): Promise<void> {
    console.log("Fetching todos...");

    const todos: Todo[] = await Promise.all([
        fetchTodo(1),
        fetchTodo(2),
        fetchTodo(3)
    ]);

    todos.forEach(todo => {
        console.log(\`[\${todo.completed ? "x" : " "}] \${todo.title}\`);
    });
}

main();`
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
                <h2>TypeScript Compiler</h2>
                <p className="calculator-description">Write, compile, and run TypeScript in your browser</p>
            </div>
            <div className="calculator-body">
                {/* Code Editor */}
                <div style={{
                    background: '#1e293b',
                    borderRadius: '14px',
                    overflow: 'hidden',
                    marginBottom: '16px'
                }}>
                    <div className="ts-editor-header" style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '12px 16px',
                        background: '#334155',
                        borderBottom: '1px solid #475569'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                                <rect width="24" height="24" rx="4" fill="#3178c6"/>
                                <text x="5" y="17" fontSize="11" fontWeight="bold" fill="#fff">TS</text>
                            </svg>
                            <span style={{ color: '#e2e8f0', fontWeight: 600, fontSize: '14px' }}>main.ts</span>
                            {!tsLoaded && (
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
                                value={target}
                                onChange={(e) => setTarget(e.target.value)}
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
                                <option value="ES5">ES5</option>
                                <option value="ES2015">ES2015</option>
                                <option value="ES2020">ES2020</option>
                                <option value="ESNext">ESNext</option>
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
                        className="ts-code-textarea"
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
                <div className="ts-action-buttons" style={{ display: 'flex', gap: '12px', marginBottom: '16px', flexWrap: 'wrap' }}>
                    <button
                        onClick={runCode}
                        disabled={isLoading || !tsLoaded}
                        style={{
                            ...buttonStyle,
                            background: isLoading || !tsLoaded ? '#9ca3af' : 'linear-gradient(135deg, #3178c6 0%, #235a9e 100%)',
                            color: '#fff',
                            flex: 1,
                            justifyContent: 'center',
                            minWidth: '150px'
                        }}
                    >
                        {isLoading ? (
                            <>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ animation: 'spin 1s linear infinite' }}>
                                    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                                </svg>
                                Compiling...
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
                        onClick={() => setShowCompiledJS(!showCompiledJS)}
                        style={{
                            ...buttonStyle,
                            background: showCompiledJS ? '#3178c6' : '#f1f5f9',
                            color: showCompiledJS ? '#fff' : '#475569',
                            border: '1px solid #e2e8f0'
                        }}
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
                            <polyline points="14 2 14 8 20 8"/>
                        </svg>
                        {showCompiledJS ? 'Hide' : 'Show'} JS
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

                {/* Compiled JavaScript (toggleable) */}
                {showCompiledJS && jsOutput && (
                    <div style={{
                        background: '#0f172a',
                        borderRadius: '14px',
                        overflow: 'hidden',
                        marginBottom: '16px'
                    }}>
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '12px 16px',
                            background: '#1e293b',
                            borderBottom: '1px solid #334155'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                                    <rect width="24" height="24" rx="4" fill="#f7df1e"/>
                                    <text x="6" y="17" fontSize="12" fontWeight="bold" fill="#000">JS</text>
                                </svg>
                                <span style={{ color: '#94a3b8', fontWeight: 600, fontSize: '14px' }}>Compiled JavaScript</span>
                            </div>
                            <div style={{ display: 'flex', gap: '8px' }}>
                                <button
                                    onClick={() => setJsExpandModal(true)}
                                    style={{
                                        padding: '4px 8px',
                                        fontSize: '12px',
                                        borderRadius: '4px',
                                        border: '1px solid #475569',
                                        background: 'transparent',
                                        cursor: 'pointer',
                                        color: '#94a3b8',
                                        display: 'flex',
                                        alignItems: 'center'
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
                                    onClick={() => navigator.clipboard.writeText(jsOutput)}
                                    style={{
                                        padding: '4px 8px',
                                        fontSize: '12px',
                                        borderRadius: '4px',
                                        border: '1px solid #475569',
                                        background: 'transparent',
                                        cursor: 'pointer',
                                        color: '#94a3b8'
                                    }}
                                >
                                    Copy
                                </button>
                            </div>
                        </div>
                        <pre style={{
                            margin: 0,
                            padding: '16px',
                            color: '#f7df1e',
                            fontFamily: "'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace",
                            fontSize: '13px',
                            lineHeight: '1.6',
                            maxHeight: '200px',
                            overflow: 'auto',
                            whiteSpace: 'pre-wrap'
                        }}>
                            {jsOutput}
                        </pre>
                    </div>
                )}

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
                    <strong>TypeScript 5.3</strong> - Compiles to JavaScript and runs in your browser.
                    Supports interfaces, generics, enums, classes, async/await, and all TypeScript features.
                </div>
            </div>

            {/* Quick Examples */}
            <div className="quick-examples">
                <p className="examples-title">Examples:</p>
                <div className="examples-grid">
                    <button className="example-button" onClick={() => loadExample('interfaces')}>
                        Interfaces
                    </button>
                    <button className="example-button" onClick={() => loadExample('generics')}>
                        Generics
                    </button>
                    <button className="example-button" onClick={() => loadExample('classes')}>
                        Classes
                    </button>
                    <button className="example-button" onClick={() => loadExample('types')}>
                        Advanced Types
                    </button>
                    <button className="example-button" onClick={() => loadExample('async')}>
                        Async/Await
                    </button>
                </div>
            </div>

            <TextExpandModal
                isOpen={expandModal}
                onClose={() => setExpandModal(false)}
                value={code}
                onChange={setCode}
                title="Edit TypeScript Code"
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

            <TextExpandModal
                isOpen={jsExpandModal}
                onClose={() => setJsExpandModal(false)}
                value={jsOutput}
                onChange={() => {}}
                title="Compiled JavaScript"
                mode="code"
                readOnly={true}
            />

            <style>{`
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
                @media (max-width: 768px) {
                    .ts-editor-header {
                        flex-direction: column !important;
                        gap: 10px !important;
                        align-items: stretch !important;
                    }
                    .ts-editor-header > div:last-child {
                        justify-content: flex-end !important;
                    }
                    .ts-code-textarea {
                        min-height: 200px !important;
                        font-size: 13px !important;
                    }
                    .ts-action-buttons {
                        flex-direction: column !important;
                    }
                    .ts-action-buttons button {
                        width: 100% !important;
                        justify-content: center !important;
                    }
                }
            `}</style>
        </div>
    );
};

export default TypeScriptCompiler;
