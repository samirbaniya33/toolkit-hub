import { useState, useMemo } from 'react';
import './EducationCalculator.css';

const HtmlTableGenerator = () => {
    const [rows, setRows] = useState(3);
    const [cols, setCols] = useState(4);
    const [hasHeader, setHasHeader] = useState(true);
    const [bordered, setBordered] = useState(true);
    const [copied, setCopied] = useState(false);

    const htmlCode = useMemo(() => {
        let html = '<table' + (bordered ? ' border="1" style="border-collapse: collapse;"' : '') + '>\n';
        for (let r = 0; r < rows; r++) {
            html += '  <tr>\n';
            for (let c = 0; c < cols; c++) {
                const tag = hasHeader && r === 0 ? 'th' : 'td';
                const content = hasHeader && r === 0 ? `Header ${c + 1}` : `Row ${r}${hasHeader ? '' : ' + 1'} Cell ${c + 1}`;
                html += `    <${tag}>${content}</${tag}>\n`;
            }
            html += '  </tr>\n';
        }
        html += '</table>';
        return html;
    }, [rows, cols, hasHeader, bordered]);

    const handleCopy = () => { navigator.clipboard.writeText(htmlCode); setCopied(true); setTimeout(() => setCopied(false), 1500); };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>HTML Table Generator</h2>
                <p className="calculator-description">Generate HTML table code</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="edu-row">
                        <div className="input-group"><label className="input-label">Rows: {rows}</label><input className="calculator-input" type="range" min="1" max="20" value={rows} onChange={(e) => setRows(parseInt(e.target.value))} /></div>
                        <div className="input-group"><label className="input-label">Columns: {cols}</label><input className="calculator-input" type="range" min="1" max="10" value={cols} onChange={(e) => setCols(parseInt(e.target.value))} /></div>
                    </div>
                    <div className="edu-row" style={{ gap: '20px' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><input type="checkbox" checked={hasHeader} onChange={(e) => setHasHeader(e.target.checked)} /> Include Header Row</label>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><input type="checkbox" checked={bordered} onChange={(e) => setBordered(e.target.checked)} /> Bordered</label>
                    </div>
                </div>
                <div className="calculator-results">
                    <div className="result-card"><div className="result-label">Preview</div><div className="result-value" dangerouslySetInnerHTML={{ __html: htmlCode }} style={{ overflow: 'auto' }} /></div>
                    <div className="result-card primary"><div className="result-label">HTML Code <button onClick={handleCopy} style={{ marginLeft: '10px', padding: '4px 12px', fontSize: '12px' }}>{copied ? 'Copied!' : 'Copy'}</button></div><pre className="result-value" style={{ fontFamily: 'monospace', fontSize: '0.85em', whiteSpace: 'pre-wrap', maxHeight: '300px', overflow: 'auto' }}>{htmlCode}</pre></div>
                </div>
            </div>
        </div>
    );
};

export default HtmlTableGenerator;
