import { useEffect, useState } from 'react';
import './EducationCalculator.css';
import TextExpandModal from './TextExpandModal';

const computeDiff = (text1, text2) => {
    const lines1 = text1.split('\n');
    const lines2 = text2.split('\n');
    const result = [];
    const maxLen = Math.max(lines1.length, lines2.length);

    for (let i = 0; i < maxLen; i++) {
        const line1 = lines1[i];
        const line2 = lines2[i];

        if (line1 === undefined) {
            result.push({ type: 'added', content: line2 });
        } else if (line2 === undefined) {
            result.push({ type: 'removed', content: line1 });
        } else if (line1 === line2) {
            result.push({ type: 'unchanged', content: line1 });
        } else {
            result.push({ type: 'removed', content: line1 });
            result.push({ type: 'added', content: line2 });
        }
    }
    return result;
};

const DiffChecker = () => {
    const [text1, setText1] = useState('const name = "World";\nconsole.log(name);');
    const [text2, setText2] = useState('const name = "Universe";\nconsole.log(name);\n// Added');
    const [diff, setDiff] = useState([]);
    const [expandModal1, setExpandModal1] = useState(false);
    const [expandModal2, setExpandModal2] = useState(false);

    useEffect(() => {
        setDiff(computeDiff(text1, text2));
    }, [text1, text2]);

    const stats = {
        added: diff.filter(d => d.type === 'added').length,
        removed: diff.filter(d => d.type === 'removed').length,
        unchanged: diff.filter(d => d.type === 'unchanged').length,
    };

    const textareaStyle = {
        fontFamily: 'monospace',
        width: '100%',
        boxSizing: 'border-box',
        padding: '12px',
        fontSize: '14px',
        border: '2px solid #e0e6ed',
        borderRadius: '12px',
        outline: 'none',
        resize: 'vertical',
        transition: 'border-color 0.2s, box-shadow 0.2s'
    };

    const buttonStyle = {
        padding: '4px 10px',
        fontSize: '12px',
        borderRadius: '4px',
        border: '1px solid #4CAF50',
        background: '#f0fdf4',
        cursor: 'pointer',
        color: '#4CAF50',
        fontWeight: 500
    };

    const expandButtonStyle = {
        padding: '4px 8px',
        fontSize: '12px',
        borderRadius: '4px',
        border: '1px solid #6366f1',
        background: '#eef2ff',
        cursor: 'pointer',
        color: '#6366f1',
        display: 'flex',
        alignItems: 'center'
    };

    const handleFocus = (e) => {
        e.target.style.borderColor = '#4CAF50';
        e.target.style.boxShadow = '0 0 0 4px rgba(76, 175, 80, 0.1)';
    };

    const handleBlur = (e) => {
        e.target.style.borderColor = '#e0e6ed';
        e.target.style.boxShadow = 'none';
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Diff Checker</h2>
                <p className="calculator-description">Compare two texts</p>
            </div>
            <div className="calculator-body">
                <style>{`
                    @media (max-width: 768px) {
                        .diff-grid {
                            grid-template-columns: 1fr !important;
                            padding: 16px !important;
                            gap: 16px !important;
                        }
                        .diff-grid textarea {
                            min-height: 150px !important;
                        }
                        .diff-stats-grid {
                            grid-template-columns: 1fr !important;
                        }
                    }
                `}</style>
                <div className="diff-grid" style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '20px',
                    background: '#fff',
                    border: '1px solid #e5e7eb',
                    borderRadius: '14px',
                    padding: '24px'
                }}>
                    {/* Original Text Column */}
                    <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                            <label className="input-label" style={{ marginBottom: 0 }}>Original</label>
                            <div style={{ display: 'flex', gap: '6px' }}>
                                <button
                                    type="button"
                                    onClick={async () => {
                                        try {
                                            const text = await navigator.clipboard.readText();
                                            setText1(text);
                                        } catch (err) {
                                            console.error('Failed to read clipboard:', err);
                                        }
                                    }}
                                    style={buttonStyle}
                                >
                                    Paste
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setExpandModal1(true)}
                                    style={expandButtonStyle}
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
                        <textarea
                            rows={8}
                            value={text1}
                            onChange={(e) => setText1(e.target.value)}
                            onFocus={handleFocus}
                            onBlur={handleBlur}
                            style={textareaStyle}
                        />
                    </div>

                    {/* Modified Text Column */}
                    <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                            <label className="input-label" style={{ marginBottom: 0 }}>Modified</label>
                            <div style={{ display: 'flex', gap: '6px' }}>
                                <button
                                    type="button"
                                    onClick={async () => {
                                        try {
                                            const text = await navigator.clipboard.readText();
                                            setText2(text);
                                        } catch (err) {
                                            console.error('Failed to read clipboard:', err);
                                        }
                                    }}
                                    style={buttonStyle}
                                >
                                    Paste
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setExpandModal2(true)}
                                    style={expandButtonStyle}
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
                        <textarea
                            rows={8}
                            value={text2}
                            onChange={(e) => setText2(e.target.value)}
                            onFocus={handleFocus}
                            onBlur={handleBlur}
                            style={textareaStyle}
                        />
                    </div>
                </div>

                <div className="calculator-results">
                    <div className="diff-stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                        <div className="result-card" style={{ background: '#dcfce7' }}>
                            <div className="result-label">Added</div>
                            <div className="result-value">+{stats.added}</div>
                        </div>
                        <div className="result-card" style={{ background: '#fee2e2' }}>
                            <div className="result-label">Removed</div>
                            <div className="result-value">-{stats.removed}</div>
                        </div>
                        <div className="result-card">
                            <div className="result-label">Unchanged</div>
                            <div className="result-value">{stats.unchanged}</div>
                        </div>
                    </div>
                    <div className="result-card">
                        <div className="result-label">Diff Output</div>
                        <div style={{ fontFamily: 'monospace', fontSize: '0.9em' }}>
                            {diff.map((line, i) => (
                                <div
                                    key={i}
                                    style={{
                                        padding: '4px',
                                        background: line.type === 'added' ? '#dcfce7' : line.type === 'removed' ? '#fee2e2' : '#f9fafb',
                                        borderLeft: `3px solid ${line.type === 'added' ? '#22c55e' : line.type === 'removed' ? '#ef4444' : '#e5e7eb'}`
                                    }}
                                >
                                    <span style={{
                                        width: '20px',
                                        fontWeight: 'bold',
                                        color: line.type === 'added' ? '#22c55e' : line.type === 'removed' ? '#ef4444' : '#9ca3af'
                                    }}>
                                        {line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' '}
                                    </span>
                                    {line.content}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <TextExpandModal
                isOpen={expandModal1}
                onClose={() => setExpandModal1(false)}
                value={text1}
                onChange={setText1}
                title="Edit Original Text"
            />
            <TextExpandModal
                isOpen={expandModal2}
                onClose={() => setExpandModal2(false)}
                value={text2}
                onChange={setText2}
                title="Edit Modified Text"
            />
        </div>
    );
};

export default DiffChecker;
