import { useEffect, useState } from 'react';
import { marked } from 'marked';
import './EducationCalculator.css';
import TextExpandModal from './TextExpandModal';

const MarkdownPreviewer = () => {
    const [markdown, setMarkdown] = useState(`# Markdown Previewer

## Features
- **Bold text** and *italic text*
- [Links](https://example.com)
- \`inline code\`

### Code Block
\`\`\`javascript
const greeting = "Hello World!";
console.log(greeting);
\`\`\`

> Blockquote example

1. First item
2. Second item
3. Third item

---

| Name | Age |
|------|-----|
| John | 25  |
| Jane | 30  |
`);
    const [html, setHtml] = useState('');
    const [expandModal, setExpandModal] = useState(false);

    useEffect(() => {
        try {
            const rendered = marked(markdown, { breaks: true, gfm: true });
            setHtml(rendered);
        } catch (e) {
            setHtml('<p>Error rendering markdown</p>');
        }
    }, [markdown]);

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Markdown Previewer</h2>
                <p className="calculator-description">Preview Markdown as rendered HTML</p>
            </div>
            <div className="calculator-body">
                <style>{`
                    @media (max-width: 768px) {
                        .markdown-grid {
                            grid-template-columns: 1fr !important;
                        }
                        .markdown-grid textarea {
                            min-height: 200px !important;
                        }
                        .markdown-preview {
                            min-height: 250px !important;
                        }
                    }
                `}</style>
                <div className="markdown-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                    <div className="input-group">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                            <label className="input-label" style={{ marginBottom: 0 }}>Markdown</label>
                            <div style={{ display: 'flex', gap: '6px' }}>
                                <button
                                    type="button"
                                    onClick={async () => {
                                        try {
                                            const text = await navigator.clipboard.readText();
                                            setMarkdown(text);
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
                        <textarea className="calculator-input" rows={20} value={markdown} onChange={(e) => setMarkdown(e.target.value)} style={{ fontFamily: 'monospace', fontSize: '0.9em' }} />
                    </div>
                    <div className="input-group">
                        <label className="input-label">Preview</label>
                        <div className="markdown-preview" style={{ padding: '15px', border: '1px solid #e5e7eb', borderRadius: '8px', minHeight: '400px', background: '#fff', overflow: 'auto' }} dangerouslySetInnerHTML={{ __html: html }} />
                    </div>
                </div>
            </div>
            <TextExpandModal
                isOpen={expandModal}
                onClose={() => setExpandModal(false)}
                value={markdown}
                onChange={setMarkdown}
                title="Edit Markdown"
            />
        </div>
    );
};

export default MarkdownPreviewer;
