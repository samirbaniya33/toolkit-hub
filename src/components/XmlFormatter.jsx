import { useEffect, useState } from 'react';
import './EducationCalculator.css';
import TextExpandModal from './TextExpandModal';

const formatXml = (xml, indentSize) => {
  const reg = /(>)(<)(\/?)/g;
  let formatted = '';
  let pad = 0;

  xml = xml.replace(reg, '$1\n$2$3');
  xml.split('\n').forEach((node) => {
    let indent = 0;
    if (node.match(/^<\//)) {
      if (pad !== 0) {
        pad -= 1;
      }
    } else if (node.match(/^<[^!?].*[^/]>/)) {
      indent = 1;
    }

    formatted += `${' '.repeat(pad * indentSize)}${node}\n`;
    pad += indent;
  });

  return formatted.trim();
};

const XmlFormatter = () => {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [indent, setIndent] = useState('2');
  const [expandModal, setExpandModal] = useState(false);

  useEffect(() => {
    setError('');
    if (!input) {
      setOutput('');
      return;
    }

    try {
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(input, 'application/xml');
      const parseError = xmlDoc.getElementsByTagName('parsererror');
      if (parseError.length) {
        setError('Invalid XML input.');
        setOutput('');
        return;
      }
      const serializer = new XMLSerializer();
      const serialized = serializer.serializeToString(xmlDoc);
      const space = Math.max(0, parseInt(indent, 10) || 2);
      setOutput(formatXml(serialized, space));
    } catch (err) {
      setError('Invalid XML input.');
      setOutput('');
    }
  }, [input, indent]);

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>XML Formatter</h2>
        <p className="calculator-description">Validate and format XML</p>
      </div>
      <div className="calculator-body">
        <div className="calculator-inputs">
          <div className="edu-row">
            <div className="input-group">
              <label className="input-label">Indentation</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={indent} onChange={(e) => setIndent(e.target.value)} />
              </div>
            </div>
          </div>
          <div className="input-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <label className="input-label" style={{ marginBottom: 0 }}>Input XML</label>
              <div style={{ display: 'flex', gap: '8px' }}>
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
                <button
                  type="button"
                  onClick={() => setInput('<?xml version="1.0" encoding="UTF-8"?>\n<catalog>\n  <book id="bk101">\n    <author>Gambardella, Matthew</author>\n    <title>XML Developer\'s Guide</title>\n    <genre>Computer</genre>\n    <price>44.95</price>\n    <publish_date>2000-10-01</publish_date>\n    <description>An in-depth look at creating applications with XML.</description>\n  </book>\n  <book id="bk102">\n    <author>Ralls, Kim</author>\n    <title>Midnight Rain</title>\n    <genre>Fantasy</genre>\n    <price>5.95</price>\n    <publish_date>2000-12-16</publish_date>\n    <description>A former architect battles corporate zombies, an evil sorceress, and her own childhood to become queen of the world.</description>\n  </book>\n</catalog>')}
                style={{
                  padding: '4px 10px',
                  fontSize: '12px',
                  borderRadius: '4px',
                  border: '1px solid #e0e0e0',
                  background: '#f8f9fa',
                  cursor: 'pointer',
                  color: '#666',
                  transition: 'background 0.2s'
                }}
                onMouseOver={(e) => e.target.style.background = '#eef2f6'}
                onMouseOut={(e) => e.target.style.background = '#f8f9fa'}
              >
                Load Sample XML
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
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <div className="result-label" style={{ marginBottom: 0 }}>Formatted XML</div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(output);
                    const btn = document.getElementById('xml-copy-btn');
                    if (btn) {
                      btn.textContent = 'Copied!';
                      setTimeout(() => btn.textContent = 'Copy', 2000);
                    }
                  }}
                  id="xml-copy-btn"
                  style={{
                    padding: '4px 10px',
                    fontSize: '12px',
                    borderRadius: '4px',
                    border: '1px solid #e0e0e0',
                    background: '#fff',
                    cursor: 'pointer',
                    color: '#666',
                    transition: 'all 0.2s',
                    fontWeight: 500
                  }}
                  onMouseOver={(e) => {
                    e.target.style.background = '#f0f0f0';
                    e.target.style.color = '#333';
                  }}
                  onMouseOut={(e) => {
                    e.target.style.background = '#fff';
                    e.target.style.color = '#666';
                  }}
                >
                  Copy
                </button>
              </div>
              <pre className="result-value" style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', textAlign: 'left', fontFamily: 'monospace', fontSize: '14px', fontWeight: '400', lineHeight: '1.5', overflowX: 'auto', background: '#f8f9fa', padding: '12px', borderRadius: '8px', border: '1px solid #e0e6ed', margin: 0 }}>{output}</pre>
            </div>
          </div>
        )}
      </div>
      <TextExpandModal
        isOpen={expandModal}
        onClose={() => setExpandModal(false)}
        value={input}
        onChange={setInput}
        title="Edit XML Input"
      />
    </div>
  );
};

export default XmlFormatter;
