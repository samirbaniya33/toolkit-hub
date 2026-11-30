import { useEffect, useState } from 'react';
import './EducationCalculator.css';

const KeywordDensityChecker = () => {
    const [text, setText] = useState('The quick brown fox jumps over the lazy dog. The dog was not amused by the fox. The fox ran away quickly.');
    const [minLength, setMinLength] = useState(3);
    const [keywords, setKeywords] = useState([]);
    const [stats, setStats] = useState({ words: 0, unique: 0 });

    useEffect(() => {
        if (!text.trim()) { setKeywords([]); setStats({ words: 0, unique: 0 }); return; }

        const words = text.toLowerCase().match(/\b[a-z]+\b/g) || [];
        const filtered = words.filter(w => w.length >= minLength);

        const freq = {};
        filtered.forEach(w => { freq[w] = (freq[w] || 0) + 1; });

        const sorted = Object.entries(freq)
            .map(([word, count]) => ({ word, count, density: ((count / filtered.length) * 100).toFixed(2) }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 20);

        setKeywords(sorted);
        setStats({ words: filtered.length, unique: Object.keys(freq).length });
    }, [text, minLength]);

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Keyword Density Checker</h2>
                <p className="calculator-description">Analyze keyword frequency and density in text</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="input-group">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                            <label className="input-label" style={{ marginBottom: 0 }}>Enter Text</label>
                            <button
                                type="button"
                                onClick={async () => {
                                    try {
                                        const t = await navigator.clipboard.readText();
                                        setText(t);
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
                        </div>
                        <textarea className="calculator-input" rows={6} value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste your text here..." />
                    </div>
                    <div className="input-group">
                        <label className="input-label">Minimum Word Length: {minLength}</label>
                        <input className="calculator-input" type="range" min="1" max="10" value={minLength} onChange={(e) => setMinLength(parseInt(e.target.value))} />
                    </div>
                </div>
                <div className="calculator-results">
                    <div className="result-card primary"><div className="result-label">Total Words</div><div className="result-value primary-value">{stats.words}</div></div>
                    <div className="result-card"><div className="result-label">Unique Words</div><div className="result-value">{stats.unique}</div></div>
                    <div className="result-card" style={{ gridColumn: '1 / -1' }}>
                        <div className="result-label">Top Keywords (Top 20)</div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '10px' }}>
                            {keywords.map((k, i) => (
                                <div key={i} style={{ padding: '6px 12px', background: i < 3 ? '#dbeafe' : '#f3f4f6', borderRadius: '6px', display: 'flex', gap: '8px', alignItems: 'center' }}>
                                    <span style={{ fontWeight: i < 3 ? 'bold' : 'normal' }}>{k.word}</span>
                                    <span style={{ fontSize: '12px', color: '#666' }}>×{k.count}</span>
                                    <span style={{ fontSize: '11px', color: '#3b82f6' }}>{k.density}%</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default KeywordDensityChecker;
