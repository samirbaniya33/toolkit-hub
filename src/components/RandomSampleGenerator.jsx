import { useState, useCallback } from 'react';
import './EducationCalculator.css';

const RandomSampleGenerator = () => {
    const [mode, setMode] = useState('numbers');
    const [minNum, setMinNum] = useState(1);
    const [maxNum, setMaxNum] = useState(100);
    const [sampleSize, setSampleSize] = useState(10);
    const [allowDuplicates, setAllowDuplicates] = useState(false);
    const [customList, setCustomList] = useState('Apple, Orange, Banana, Mango, Grape, Cherry, Peach, Plum, Kiwi, Melon');
    const [output, setOutput] = useState([]);
    const [copied, setCopied] = useState(false);

    const generateNumbers = useCallback(() => {
        const results = [];
        const range = maxNum - minNum + 1;

        if (!allowDuplicates && sampleSize > range) {
            alert(`Cannot generate ${sampleSize} unique numbers in range ${minNum}-${maxNum}`);
            return;
        }

        if (allowDuplicates) {
            for (let i = 0; i < sampleSize; i++) {
                results.push(Math.floor(Math.random() * range) + minNum);
            }
        } else {
            const pool = Array.from({ length: range }, (_, i) => minNum + i);
            for (let i = 0; i < sampleSize; i++) {
                const idx = Math.floor(Math.random() * pool.length);
                results.push(pool.splice(idx, 1)[0]);
            }
        }
        setOutput(results);
    }, [minNum, maxNum, sampleSize, allowDuplicates]);

    const generateFromList = useCallback(() => {
        const items = customList.split(/[,\n]/).map(s => s.trim()).filter(Boolean);
        if (items.length === 0) return;

        if (!allowDuplicates && sampleSize > items.length) {
            alert(`Cannot select ${sampleSize} unique items from a list of ${items.length}`);
            return;
        }

        const results = [];
        if (allowDuplicates) {
            for (let i = 0; i < sampleSize; i++) {
                results.push(items[Math.floor(Math.random() * items.length)]);
            }
        } else {
            const pool = [...items];
            for (let i = 0; i < Math.min(sampleSize, pool.length); i++) {
                const idx = Math.floor(Math.random() * pool.length);
                results.push(pool.splice(idx, 1)[0]);
            }
        }
        setOutput(results);
    }, [customList, sampleSize, allowDuplicates]);

    const handleGenerate = () => {
        if (mode === 'numbers') generateNumbers();
        else generateFromList();
    };

    const handleCopy = () => {
        navigator.clipboard.writeText(output.join(', '));
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Random Sample Generator</h2>
                <p className="calculator-description">Generate random samples from numbers or custom lists</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="edu-row">
                        <button onClick={() => setMode('numbers')} className={mode === 'numbers' ? 'active' : ''}>Random Numbers</button>
                        <button onClick={() => setMode('list')} className={mode === 'list' ? 'active' : ''}>From List</button>
                    </div>

                    {mode === 'numbers' ? (
                        <div className="edu-row">
                            <div className="input-group">
                                <label className="input-label">Min</label>
                                <input className="calculator-input" type="number" value={minNum} onChange={(e) => setMinNum(parseInt(e.target.value) || 0)} />
                            </div>
                            <div className="input-group">
                                <label className="input-label">Max</label>
                                <input className="calculator-input" type="number" value={maxNum} onChange={(e) => setMaxNum(parseInt(e.target.value) || 0)} />
                            </div>
                        </div>
                    ) : (
                        <div className="input-group">
                            <label className="input-label">Items (comma or newline separated)</label>
                            <textarea className="calculator-input" rows={4} value={customList} onChange={(e) => setCustomList(e.target.value)} placeholder="Enter items separated by commas or newlines..." />
                        </div>
                    )}

                    <div className="edu-row" style={{ alignItems: 'center' }}>
                        <div className="input-group">
                            <label className="input-label">Sample Size</label>
                            <input className="calculator-input" type="number" min="1" max="1000" value={sampleSize} onChange={(e) => setSampleSize(parseInt(e.target.value) || 1)} />
                        </div>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                            <input type="checkbox" checked={allowDuplicates} onChange={(e) => setAllowDuplicates(e.target.checked)} />
                            Allow Duplicates
                        </label>
                        <button type="button" className="edu-action" onClick={handleGenerate}>Generate</button>
                    </div>
                </div>

                {output.length > 0 && (
                    <div className="calculator-results">
                        <div className="result-card primary">
                            <div className="result-label">
                                Random Sample ({output.length} items)
                                <button onClick={handleCopy} style={{ marginLeft: '10px', padding: '4px 12px', fontSize: '12px' }}>{copied ? 'Copied!' : 'Copy'}</button>
                            </div>
                            <div className="result-value" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                {output.map((item, i) => (
                                    <span key={i} style={{ padding: '4px 10px', background: '#e0e7ff', borderRadius: '6px', fontWeight: '500' }}>{item}</span>
                                ))}
                            </div>
                        </div>
                        <div className="result-card">
                            <div className="result-label">As Text</div>
                            <div className="result-value" style={{ fontFamily: 'monospace' }}>{output.join(', ')}</div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default RandomSampleGenerator;
