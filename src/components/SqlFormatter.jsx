import { useEffect, useState } from 'react';
import './EducationCalculator.css';
import TextExpandModal from './TextExpandModal';

const SQL_KEYWORDS = ['SELECT', 'FROM', 'WHERE', 'AND', 'OR', 'ORDER BY', 'GROUP BY', 'HAVING', 'JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'INNER JOIN', 'OUTER JOIN', 'ON', 'AS', 'INSERT INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE', 'CREATE TABLE', 'ALTER TABLE', 'DROP TABLE', 'LIMIT', 'OFFSET', 'UNION', 'DISTINCT', 'COUNT', 'SUM', 'AVG', 'MAX', 'MIN', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END', 'IS NULL', 'IS NOT NULL', 'IN', 'NOT IN', 'BETWEEN', 'LIKE', 'ASC', 'DESC'];

const formatSql = (sql) => {
    if (!sql.trim()) return '';

    let formatted = sql.trim();

    // Normalize whitespace
    formatted = formatted.replace(/\s+/g, ' ');

    // Add newlines before major keywords
    const majorKeywords = ['SELECT', 'FROM', 'WHERE', 'AND', 'OR', 'ORDER BY', 'GROUP BY', 'HAVING', 'JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'INNER JOIN', 'LIMIT', 'UNION', 'INSERT INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE'];

    majorKeywords.forEach(keyword => {
        const regex = new RegExp(`\\s+(${keyword})\\s+`, 'gi');
        formatted = formatted.replace(regex, `\n${keyword.toUpperCase()} `);
    });

    // Uppercase all keywords
    SQL_KEYWORDS.forEach(keyword => {
        const regex = new RegExp(`\\b(${keyword})\\b`, 'gi');
        formatted = formatted.replace(regex, keyword.toUpperCase());
    });

    // Indent after SELECT
    formatted = formatted.replace(/SELECT\s+/gi, 'SELECT\n  ');
    formatted = formatted.replace(/,\s*/g, ',\n  ');
    formatted = formatted.replace(/\nFROM/gi, '\nFROM');

    // Clean up multiple newlines
    formatted = formatted.replace(/\n\s*\n/g, '\n');

    return formatted.trim();
};

const SqlFormatter = () => {
    const [input, setInput] = useState(`select id, name, email, created_at from users where status = 'active' and age > 18 order by created_at desc limit 10`);
    const [output, setOutput] = useState('');
    const [copied, setCopied] = useState(false);
    const [expandModal, setExpandModal] = useState(false);

    useEffect(() => {
        setOutput(formatSql(input));
    }, [input]);

    const handleCopy = () => { navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 1500); };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>SQL Formatter</h2>
                <p className="calculator-description">Format and beautify SQL queries</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="input-group">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                            <label className="input-label" style={{ marginBottom: 0 }}>Input SQL</label>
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
                        <textarea className="calculator-input" rows={8} placeholder="Paste your SQL query here..." value={input} onChange={(e) => setInput(e.target.value)} style={{ fontFamily: 'monospace' }} />
                    </div>
                </div>
                <div className="calculator-results">
                    <div className="result-card primary">
                        <div className="result-label">Formatted SQL <button onClick={handleCopy} style={{ marginLeft: '10px', padding: '4px 12px', fontSize: '12px' }}>{copied ? 'Copied!' : 'Copy'}</button></div>
                        <pre className="result-value" style={{ fontFamily: 'monospace', fontSize: '0.9em', whiteSpace: 'pre-wrap', background: '#1e293b', color: '#e2e8f0', padding: '15px', borderRadius: '8px', overflow: 'auto' }}>{output}</pre>
                    </div>
                </div>
            </div>
            <TextExpandModal
                isOpen={expandModal}
                onClose={() => setExpandModal(false)}
                value={input}
                onChange={setInput}
                title="Edit SQL Input"
            />
        </div>
    );
};

export default SqlFormatter;
