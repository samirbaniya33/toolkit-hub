import { useState, useEffect } from 'react';
import './EducationCalculator.css';

const SequenceGenerator = () => {
    const [mode, setMode] = useState('fibonacci'); // fibonacci, collatz, primes
    const [nVal, setNVal] = useState(10); // Number of terms / Max Value
    const [startVal, setStartVal] = useState(1); // For Collatz start
    const [result, setResult] = useState(null);

    const calculate = () => {
        let seq = [];

        if (mode === 'fibonacci') {
            // Generate N terms
            let n = parseInt(nVal);
            if (n > 1000) n = 1000; // Cap
            let a = 0, b = 1;
            seq.push(a);
            if (n > 1) seq.push(b);
            for (let i = 2; i < n; i++) {
                const c = a + b;
                if (c > 1e15) break; // Overflow protection
                seq.push(c);
                a = b;
                b = c;
            }
        } else if (mode === 'collatz') {
            // Generate sequence until 1
            let curr = parseInt(startVal);
            if (curr < 1) curr = 1;
            seq.push(curr);
            let steps = 0;
            while (curr !== 1 && steps < 1000) {
                if (curr % 2 === 0) curr = curr / 2;
                else curr = 3 * curr + 1;
                seq.push(curr);
                steps++;
            }
        } else if (mode === 'primes') {
            // Sieve up to N
            const max = parseInt(nVal);
            const limit = Math.min(max, 100000); // hard limit for UI
            const sieve = new Uint8Array(limit + 1).fill(1);
            sieve[0] = 0; sieve[1] = 0;
            for (let i = 2; i * i <= limit; i++) {
                if (sieve[i]) {
                    for (let j = i * i; j <= limit; j += i) sieve[j] = 0;
                }
            }
            for (let i = 0; i <= limit; i++) {
                if (sieve[i]) seq.push(i);
            }
        }

        setResult({ seq, count: seq.length });
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Sequence Generator</h2>
                <div className="mode-toggle">
                    <button className={mode === 'fibonacci' ? 'active' : ''} onClick={() => { setMode('fibonacci'); setResult(null); }}>Fibonacci</button>
                    <button className={mode === 'collatz' ? 'active' : ''} onClick={() => { setMode('collatz'); setResult(null); }}>Collatz</button>
                    <button className={mode === 'primes' ? 'active' : ''} onClick={() => { setMode('primes'); setResult(null); }}>Primes</button>
                </div>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    {mode === 'fibonacci' && (
                        <div className="input-group"><label>Number of Terms (N)</label><input type="number" value={nVal} onChange={e => setNVal(e.target.value)} /></div>
                    )}
                    {mode === 'collatz' && (
                        <div className="input-group"><label>Start Number</label><input type="number" value={startVal} onChange={e => setStartVal(e.target.value)} /></div>
                    )}
                    {mode === 'primes' && (
                        <div className="input-group"><label>Primes Up To (Max)</label><input type="number" value={nVal} onChange={e => setNVal(e.target.value)} /></div>
                    )}
                    <button onClick={calculate} className="edu-action">Generate</button>
                </div>

                {result && (
                    <div className="calculator-results">
                        <div className="result-card full-width">
                            <div className="result-label">Sequence (Size: {result.count})</div>
                            <div className="result-value" style={{ fontSize: '0.8em', maxHeight: '150px', overflowY: 'auto', wordBreak: 'break-word' }}>
                                {result.seq.join(', ')}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SequenceGenerator;
