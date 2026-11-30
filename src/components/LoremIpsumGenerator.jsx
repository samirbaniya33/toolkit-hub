import { useState, useCallback } from 'react';
import './EducationCalculator.css';

const LOREM_WORDS = ['lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit', 'sed', 'do', 'eiusmod', 'tempor', 'incididunt', 'ut', 'labore', 'et', 'dolore', 'magna', 'aliqua', 'enim', 'ad', 'minim', 'veniam', 'quis', 'nostrud', 'exercitation', 'ullamco', 'laboris', 'nisi', 'aliquip', 'ex', 'ea', 'commodo', 'consequat', 'duis', 'aute', 'irure', 'in', 'reprehenderit', 'voluptate', 'velit', 'esse', 'cillum', 'fugiat', 'nulla', 'pariatur', 'excepteur', 'sint', 'occaecat', 'cupidatat', 'non', 'proident', 'sunt', 'culpa', 'qui', 'officia', 'deserunt', 'mollit', 'anim', 'id', 'est', 'laborum'];

const LoremIpsumGenerator = () => {
    const [type, setType] = useState('paragraphs');
    const [count, setCount] = useState(3);
    const [startWithLorem, setStartWithLorem] = useState(true);
    const [output, setOutput] = useState('');
    const [copied, setCopied] = useState(false);

    const generateSentence = useCallback((isFirst) => {
        const length = Math.floor(Math.random() * 10) + 5;
        let words = [];
        for (let i = 0; i < length; i++) {
            words.push(LOREM_WORDS[Math.floor(Math.random() * LOREM_WORDS.length)]);
        }
        if (isFirst && startWithLorem) {
            words = ['Lorem', 'ipsum', 'dolor', 'sit', 'amet', ...words.slice(5)];
        }
        words[0] = words[0].charAt(0).toUpperCase() + words[0].slice(1);
        return words.join(' ') + '.';
    }, [startWithLorem]);

    const generateParagraph = useCallback((isFirst) => {
        const sentences = Math.floor(Math.random() * 4) + 4;
        return Array.from({ length: sentences }, (_, i) => generateSentence(isFirst && i === 0)).join(' ');
    }, [generateSentence]);

    const handleGenerate = useCallback(() => {
        let result = '';
        if (type === 'paragraphs') {
            result = Array.from({ length: count }, (_, i) => generateParagraph(i === 0)).join('\n\n');
        } else if (type === 'sentences') {
            result = Array.from({ length: count }, (_, i) => generateSentence(i === 0)).join(' ');
        } else {
            const words = [];
            if (startWithLorem) words.push('Lorem', 'ipsum');
            while (words.length < count) {
                words.push(LOREM_WORDS[Math.floor(Math.random() * LOREM_WORDS.length)]);
            }
            result = words.slice(0, count).join(' ');
        }
        setOutput(result);
    }, [type, count, startWithLorem, generateParagraph, generateSentence]);

    const handleCopy = () => { navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 1500); };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Lorem Ipsum Generator</h2>
                <p className="calculator-description">Generate placeholder text</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="edu-row">
                        <button onClick={() => setType('paragraphs')} className={type === 'paragraphs' ? 'active' : ''}>Paragraphs</button>
                        <button onClick={() => setType('sentences')} className={type === 'sentences' ? 'active' : ''}>Sentences</button>
                        <button onClick={() => setType('words')} className={type === 'words' ? 'active' : ''}>Words</button>
                    </div>
                    <div className="edu-row" style={{ alignItems: 'center' }}>
                        <div className="input-group">
                            <label className="input-label">Count: {count}</label>
                            <input className="calculator-input" type="range" min="1" max={type === 'words' ? 500 : 20} value={count} onChange={(e) => setCount(parseInt(e.target.value))} />
                        </div>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                            <input type="checkbox" checked={startWithLorem} onChange={(e) => setStartWithLorem(e.target.checked)} />
                            Start with "Lorem ipsum"
                        </label>
                        <button type="button" className="edu-action" onClick={handleGenerate}>Generate</button>
                    </div>
                </div>
                {output && (
                    <div className="calculator-results">
                        <div className="result-card primary">
                            <div className="result-label">Generated Text <button onClick={handleCopy} style={{ marginLeft: '10px', padding: '4px 12px', fontSize: '12px' }}>{copied ? 'Copied!' : 'Copy'}</button></div>
                            <div className="result-value" style={{ whiteSpace: 'pre-wrap', maxHeight: '300px', overflow: 'auto' }}>{output}</div>
                        </div>
                        <div className="result-card"><div className="result-label">Word Count</div><div className="result-value">{output.split(/\s+/).length}</div></div>
                        <div className="result-card"><div className="result-label">Character Count</div><div className="result-value">{output.length}</div></div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default LoremIpsumGenerator;
