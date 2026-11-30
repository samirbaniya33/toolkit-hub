import { useEffect, useState } from 'react';
import './EducationCalculator.css';

const countSyllables = (word) => {
    word = word.toLowerCase().replace(/[^a-z]/g, '');
    if (word.length <= 3) return 1;
    word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '');
    word = word.replace(/^y/, '');
    const matches = word.match(/[aeiouy]{1,2}/g);
    return matches ? matches.length : 1;
};

const ReadabilityCalculator = () => {
    const [text, setText] = useState('The quick brown fox jumps over the lazy dog. This is a simple sentence. Reading should be easy and fun for everyone.');
    const [results, setResults] = useState(null);

    useEffect(() => {
        if (!text.trim()) { setResults(null); return; }

        const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
        const words = text.match(/\b[a-z]+\b/gi) || [];
        const syllables = words.reduce((sum, w) => sum + countSyllables(w), 0);
        const complexWords = words.filter(w => countSyllables(w) >= 3).length;
        const characters = text.replace(/\s/g, '').length;

        const sentenceCount = sentences.length || 1;
        const wordCount = words.length || 1;

        // Flesch Reading Ease
        const flesch = 206.835 - 1.015 * (wordCount / sentenceCount) - 84.6 * (syllables / wordCount);

        // Flesch-Kincaid Grade Level
        const fkGrade = 0.39 * (wordCount / sentenceCount) + 11.8 * (syllables / wordCount) - 15.59;

        // Gunning Fog Index
        const fog = 0.4 * ((wordCount / sentenceCount) + 100 * (complexWords / wordCount));

        // SMOG Index
        const smog = 1.043 * Math.sqrt(complexWords * (30 / sentenceCount)) + 3.1291;

        // Coleman-Liau Index
        const L = (characters / wordCount) * 100;
        const S = (sentenceCount / wordCount) * 100;
        const coleman = 0.0588 * L - 0.296 * S - 15.8;

        const getFleschLevel = (score) => {
            if (score >= 90) return { level: 'Very Easy', color: '#22c55e' };
            if (score >= 80) return { level: 'Easy', color: '#4ade80' };
            if (score >= 70) return { level: 'Fairly Easy', color: '#84cc16' };
            if (score >= 60) return { level: 'Standard', color: '#eab308' };
            if (score >= 50) return { level: 'Fairly Difficult', color: '#f97316' };
            if (score >= 30) return { level: 'Difficult', color: '#ef4444' };
            return { level: 'Very Difficult', color: '#dc2626' };
        };

        setResults({
            sentences: sentenceCount, words: wordCount, syllables, complexWords, characters,
            avgWordsPerSentence: (wordCount / sentenceCount).toFixed(1),
            avgSyllablesPerWord: (syllables / wordCount).toFixed(2),
            flesch: Math.max(0, Math.min(100, flesch)).toFixed(1),
            fleschInfo: getFleschLevel(flesch),
            fkGrade: Math.max(0, fkGrade).toFixed(1),
            fog: Math.max(0, fog).toFixed(1),
            smog: Math.max(0, smog).toFixed(1),
            coleman: Math.max(0, coleman).toFixed(1),
        });
    }, [text]);

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Readability Score Calculator</h2>
                <p className="calculator-description">Analyze text readability using multiple formulas</p>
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
                </div>
                {results && (
                    <div className="calculator-results">
                        <div className="result-card primary" style={{ background: results.fleschInfo.color + '20' }}>
                            <div className="result-label">Flesch Reading Ease</div>
                            <div className="result-value primary-value" style={{ color: results.fleschInfo.color }}>{results.flesch}</div>
                            <div style={{ fontSize: '14px', color: results.fleschInfo.color, fontWeight: 'bold' }}>{results.fleschInfo.level}</div>
                        </div>
                        <div className="result-card"><div className="result-label">Flesch-Kincaid Grade</div><div className="result-value">Grade {results.fkGrade}</div></div>
                        <div className="result-card"><div className="result-label">Gunning Fog Index</div><div className="result-value">{results.fog}</div></div>
                        <div className="result-card"><div className="result-label">SMOG Index</div><div className="result-value">{results.smog}</div></div>
                        <div className="result-card"><div className="result-label">Coleman-Liau Index</div><div className="result-value">{results.coleman}</div></div>
                        <div className="result-card"><div className="result-label">Statistics</div><div className="result-value" style={{ fontSize: '0.9em' }}>{results.sentences} sentences, {results.words} words, {results.syllables} syllables</div></div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ReadabilityCalculator;
