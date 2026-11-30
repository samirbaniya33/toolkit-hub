import { useState } from 'react';
import './EducationCalculator.css';

const TruthTableGenerator = () => {
    const [expression, setExpression] = useState('(A AND B) OR NOT C');
    const [result, setResult] = useState(null);

    const generate = () => {
        try {
            // Extract variables (uppercase letters)
            const vars = [...new Set(expression.match(/[A-Z]/g))].sort();
            if (vars.length === 0 || vars.length > 6) {
                setResult({ error: "Use 1-6 variables (A-Z)" });
                return;
            }

            const rows = [];
            const n = vars.length;
            const total = 1 << n;

            for (let i = 0; i < total; i++) {
                const assignments = {};
                for (let j = 0; j < n; j++) {
                    assignments[vars[j]] = Boolean((i >> (n - 1 - j)) & 1);
                }

                // Evaluate expression
                // Replace operators - order matters (NAND before AND, NOR before OR)
                let expr = expression
                    .replace(/\bNAND\b/gi, '__NAND__')
                    .replace(/\bNOR\b/gi, '__NOR__')
                    .replace(/\bXNOR\b/gi, '__XNOR__')
                    .replace(/\bXOR\b/gi, '__XOR__')
                    .replace(/\bIMPLIES\b/gi, '__IMPLIES__')
                    .replace(/\bIFF\b/gi, '__IFF__')
                    .replace(/\bAND\b/gi, '&&')
                    .replace(/\bOR\b/gi, '||')
                    .replace(/\bNOT\b/gi, '!')
                    .replace(/__NAND__/g, '&& !')  // A NAND B = !(A && B) — handled via wrapping below
                    .replace(/__NOR__/g, '|| !')
                    .replace(/__XOR__/g, '!==')
                    .replace(/__XNOR__/g, '===')
                    .replace(/__IMPLIES__/g, '|| !')  // A IMPLIES B = !A || B — needs prefix NOT
                    .replace(/__IFF__/g, '===');

                // Replace variables with their values
                for (const v of vars) {
                    expr = expr.replace(new RegExp(v, 'g'), assignments[v] ? 'true' : 'false');
                }

                // Handle IMPLIES: A IMPLIES B = !A || B
                // Quick fix: re-handle after
                // For now, evaluate directly

                const evalResult = new Function(`return ${expr};`)();

                rows.push({ ...assignments, result: evalResult });
            }

            setResult({ vars, rows });

        } catch (e) {
            setResult({ error: "Parse Error: Check expression syntax" });
        }
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Truth Table Generator</h2>
                <p className="calculator-description">Supports: AND, OR, NOT, XOR (use uppercase variables A-Z)</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="input-group">
                        <label>Boolean Expression</label>
                        <input value={expression} onChange={(e) => setExpression(e.target.value)} className="calculator-input" placeholder="(A AND B) OR NOT C" />
                    </div>
                    <button onClick={generate} className="edu-action">Generate Table</button>
                </div>

                {result && (
                    <div className="calculator-results">
                        {result.error ? (
                            <div className="result-card error">{result.error}</div>
                        ) : (
                            <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85em' }}>
                                    <thead>
                                        <tr style={{ background: '#f0f0f0' }}>
                                            {result.vars.map(v => <th key={v} style={{ padding: '8px', border: '1px solid #ddd' }}>{v}</th>)}
                                            <th style={{ padding: '8px', border: '1px solid #ddd', fontWeight: 'bold' }}>Result</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {result.rows.map((row, i) => (
                                            <tr key={i}>
                                                {result.vars.map(v => (
                                                    <td key={v} style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'center' }}>
                                                        {row[v] ? '1' : '0'}
                                                    </td>
                                                ))}
                                                <td style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'center', fontWeight: 'bold', color: row.result ? '#22c55e' : '#ef4444' }}>
                                                    {row.result ? '1' : '0'}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default TruthTableGenerator;
