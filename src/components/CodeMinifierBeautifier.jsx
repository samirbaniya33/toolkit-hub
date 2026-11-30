import { useEffect, useState } from 'react';
import './EducationCalculator.css';
import TextExpandModal from './TextExpandModal';

const beautifySimple = (text) => {
  let indent = 0;
  const lines = text
    .replace(/\{/g, '{\n')
    .replace(/\}/g, '\n}\n')
    .replace(/;/g, ';\n')
    .replace(/\n+/g, '\n')
    .split('\n');

  const formatted = lines
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      if (line.startsWith('}')) {
        indent = Math.max(0, indent - 1);
      }
      const result = `${'  '.repeat(indent)}${line}`;
      if (line.endsWith('{')) {
        indent += 1;
      }
      return result;
    });

  return formatted.join('\n');
};

const minifySimple = (text) => text.replace(/\s+/g, ' ').replace(/\s*([{};,:])\s*/g, '$1').trim();

const CodeMinifierBeautifier = () => {
  const [mode, setMode] = useState('beautify');
  const [language, setLanguage] = useState('json');
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [expandModal, setExpandModal] = useState(false);

  useEffect(() => {
    setError('');
    if (!input) {
      setOutput('');
      return;
    }

    try {
      if (language === 'json') {
        const parsed = JSON.parse(input);
        setOutput(mode === 'minify' ? JSON.stringify(parsed) : JSON.stringify(parsed, null, 2));
        return;
      }

      if (mode === 'minify') {
        setOutput(minifySimple(input));
      } else {
        setOutput(beautifySimple(input));
      }
    } catch (err) {
      setError('Unable to process input.');
      setOutput('');
    }
  }, [mode, language, input]);

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>Code Minifier / Beautifier</h2>
        <p className="calculator-description">Simple formatting for common code types</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="edu-row">
            <button type="button" onClick={() => setMode('beautify')} className={mode === 'beautify' ? 'active' : ''}>
              Beautify
            </button>
            <button type="button" onClick={() => setMode('minify')} className={mode === 'minify' ? 'active' : ''}>
              Minify
            </button>
            <div className="input-group">
              <label className="input-label">Language</label>
              <div className="input-wrapper">
                <select className="calculator-input" value={language} onChange={(e) => setLanguage(e.target.value)}>
                  <option value="json">JSON</option>
                  <option value="javascript">JavaScript</option>
                  <option value="html">HTML</option>
                  <option value="css">CSS</option>
                </select>
              </div>
            </div>
          </div>
          <div className="input-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <label className="input-label" style={{ marginBottom: 0 }}>Input</label>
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
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />
            </div>
          </div>
        </div>
        {error && (
          <div className="calculator-results">
            <div className="result-card">
              <div className="result-label">Error</div>
              <div className="result-value">{error}</div>
            </div>
          </div>
        )}
        {!error && output && (
          <div className="calculator-results">
            <div className="result-card">
              <div className="result-label">Output</div>
              <pre className="result-value" style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{output}</pre>
            </div>
          </div>
        )}
      </div>
      <TextExpandModal
        isOpen={expandModal}
        onClose={() => setExpandModal(false)}
        value={input}
        onChange={setInput}
        title="Edit Code Input"
      />
    </div>
  );
};

export default CodeMinifierBeautifier;
