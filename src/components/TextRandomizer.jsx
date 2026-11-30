import { useState, useCallback } from 'react';
import './EducationCalculator.css';

const TextRandomizer = () => {
    const [input, setInput] = useState('Apple\nBanana\nCherry\nDate\nElderberry\nFig\nGrape');
    const [mode, setMode] = useState('lines');
    const [output, setOutput] = useState('');
    const [copied, setCopied] = useState(false);

    const shuffle = (arr) => {
        const result = [...arr];
        for (let i = result.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [result[i], result[j]] = [result[j], result[i]];
        }
        return result;
    };

    const handleRandomize = useCallback(() => {
        if (!input.trim()) { setOutput(''); return; }

        if (mode === 'lines') {
            const lines = input.split('\n').filter(l => l.trim());
            setOutput(shuffle(lines).join('\n'));
        } else if (mode === 'words') {
            const words = input.split(/\s+/).filter(w => w);
            setOutput(shuffle(words).join(' '));
        } else if (mode === 'characters') {
            const chars = input.split('');
            setOutput(shuffle(chars).join(''));
        } else if (mode === 'sentences') {
            const sentences = input.split(/(?<=[.!?])\s+/).filter(s => s.trim());
            setOutput(shuffle(sentences).join(' '));
        }
    }, [input, mode]);

    const handleCopy = () => { navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 1500); };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Text Randomizer</h2>
                <p className="calculator-description">Shuffle lines, words, sentences, or characters</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="edu-row">
                        <button onClick={() => setMode('lines')} className={mode === 'lines' ? 'active' : ''}>Lines</button>
                        <button onClick={() => setMode('words')} className={mode === 'words' ? 'active' : ''}>Words</button>
                        <button onClick={() => setMode('sentences')} className={mode === 'sentences' ? 'active' : ''}>Sentences</button>
                        <button onClick={() => setMode('characters')} className={mode === 'characters' ? 'active' : ''}>Characters</button>
                    </div>
                    <div className="input-group">
                        <label className="input-label">Input Text</label>
                        <textarea className="calculator-input" rows={6} value={input} onChange={(e) => setInput(e.target.value)} placeholder={mode === 'lines' ? 'Enter items on separate lines...' : 'Enter text to randomize...'} />
                    </div>
                    <button type="button" className="edu-action" onClick={handleRandomize}> Randomize</button>
                </div>
                {output && (
                    <div className="calculator-results">
                        <div className="result-card primary">
                            <div className="result-label">Randomized Output <button onClick={handleCopy} style={{ marginLeft: '10px', padding: '4px 12px', fontSize: '12px' }}>{copied ? 'Copied!' : 'Copy'}</button></div>
                            <pre className="result-value" style={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit', maxHeight: '300px', overflow: 'auto' }}>{output}</pre>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TextRandomizer;
