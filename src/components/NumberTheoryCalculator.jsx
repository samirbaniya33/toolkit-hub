import { useState, useEffect } from 'react';
import './EducationCalculator.css';

const NumberTheoryCalculator = () => {
    const [mode, setMode] = useState('basic'); // basic, modular

    // Basic Inputs
    const [basicNum, setBasicNum] = useState(1); // for factorization
    const [gcdA, setGcdA] = useState(12);
    const [gcdB, setGcdB] = useState(15);

    // Modular Inputs
    const [modBase, setModBase] = useState(5);
    const [modExp, setModExp] = useState(3);
    const [modMod, setModMod] = useState(13);
    const [invNum, setInvNum] = useState(3);
    const [invMod, setInvMod] = useState(11);

    // CRT Inputs: List of (a, n) pairs
    const [crtPairs, setCrtPairs] = useState([{ a: 2, n: 3 }, { a: 3, n: 5 }, { a: 2, n: 7 }]);

    const [result, setResult] = useState(null);

    // Helper: GCD
    const gcd = (a, b) => b === 0 ? a : gcd(b, a % b);

    // Helper: Extended Euclidean
    const extendedGCD = (a, b) => {
        if (b === 0) return [a, 1, 0];
        const [d, x1, y1] = extendedGCD(b, a % b);
        const x = y1;
        const y = x1 - Math.floor(a / b) * y1;
        return [d, x, y];
    };

    const calculateBasic = () => {
        // GCD / LCM
        const g = gcd(parseInt(gcdA), parseInt(gcdB));
        const l = (parseInt(gcdA) * parseInt(gcdB)) / g;

        // Prime Factorization
        let n = parseInt(basicNum);
        const factors = [];
        let d = 2;
        let temp = n;
        while (d * d <= temp) {
            while (temp % d === 0) {
                factors.push(d);
                temp = Math.floor(temp / d);
            }
            d++;
        }
        if (temp > 1) factors.push(temp);

        // Divisibility
        const divisors = [];
        for (let i = 1; i * i <= n; i++) {
            if (n % i === 0) {
                divisors.push(i);
                if (i * i !== n) divisors.push(n / i);
            }
        }
        divisors.sort((a, b) => a - b);

        setResult({ gcd: g, lcm: l, factors, divisors });
    };

    const modularPow = (base, exponent, modulus) => {
        if (modulus === 1) return 0;
        let result = 1;
        base = base % modulus;
        while (exponent > 0) {
            if (exponent % 2 === 1) result = (result * base) % modulus;
            exponent = Math.floor(exponent / 2);
            base = (base * base) % modulus;
        }
        return result;
    };

    const modInverse = (a, m) => {
        const [g, x, y] = extendedGCD(a, m);
        if (g !== 1) return null; // No inverse
        return ((x % m) + m) % m;
    };

    const solveCRT = (pairs) => {
        // Product of all n
        const N = pairs.reduce((acc, p) => acc * p.n, 1);
        let sum = 0;

        for (let p of pairs) {
            const Ni = N / p.n;
            const xi = modInverse(Ni, p.n);
            if (xi === null) return null; // Error
            sum += p.a * Ni * xi;
        }
        return sum % N;
    };

    const calculateModular = () => {
        // Power
        const powRes = modularPow(parseInt(modBase), parseInt(modExp), parseInt(modMod));

        // Inverse
        const invRes = modInverse(parseInt(invNum), parseInt(invMod));

        // CRT
        const crtRes = solveCRT(crtPairs.map(p => ({ a: parseInt(p.a), n: parseInt(p.n) })));

        setResult({ powRes, invRes, crtRes });
    };

    const handleCrtChange = (idx, field, val) => {
        const newPairs = [...crtPairs];
        newPairs[idx][field] = parseInt(val) || 0;
        setCrtPairs(newPairs);
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Number Theory Tool</h2>
                <div className="mode-toggle">
                    <button className={mode === 'basic' ? 'active' : ''} onClick={() => { setMode('basic'); setResult(null); }}>Basic</button>
                    <button className={mode === 'modular' ? 'active' : ''} onClick={() => { setMode('modular'); setResult(null); }}>Modular</button>
                </div>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    {mode === 'basic' && (
                        <>
                            <div className="input-group">
                                <label>Factorization & Divisors (N)</label>
                                <input type="number" value={basicNum} onChange={e => setBasicNum(e.target.value)} />
                            </div>
                            <div className="edu-row">
                                <div className="input-group"><label>GCD A</label><input type="number" value={gcdA} onChange={e => setGcdA(e.target.value)} /></div>
                                <div className="input-group"><label>GCD B</label><input type="number" value={gcdB} onChange={e => setGcdB(e.target.value)} /></div>
                            </div>
                            <button onClick={calculateBasic} className="edu-action">Calculate Basic</button>
                        </>
                    )}
                    {mode === 'modular' && (
                        <>
                            <div className="edu-row">
                                <div className="input-group"><label>Base</label><input type="number" value={modBase} onChange={e => setModBase(e.target.value)} /></div>
                                <div className="input-group"><label>Exponent</label><input type="number" value={modExp} onChange={e => setModExp(e.target.value)} /></div>
                                <div className="input-group"><label>Modulus</label><input type="number" value={modMod} onChange={e => setModMod(e.target.value)} /></div>
                            </div>
                            <small>Calculates Base^Exp mod Mod</small>
                            <div className="edu-row" style={{ marginTop: '10px' }}>
                                <div className="input-group"><label>Num to Invert</label><input type="number" value={invNum} onChange={e => setInvNum(e.target.value)} /></div>
                                <div className="input-group"><label>Modulus</label><input type="number" value={invMod} onChange={e => setInvMod(e.target.value)} /></div>
                            </div>
                            <small>Calculates Modular Inverse</small>

                            <div style={{ marginTop: '15px' }}>
                                <label>Chinese Remainder Theorem (x ≡ a mod n)</label>
                                {crtPairs.map((p, i) => (
                                    <div key={i} className="edu-row" style={{ marginBottom: '5px' }}>
                                        <input type="number" placeholder={`a${i + 1}`} value={p.a} onChange={e => handleCrtChange(i, 'a', e.target.value)} className="short-input" />
                                        <input type="number" placeholder={`n${i + 1}`} value={p.n} onChange={e => handleCrtChange(i, 'n', e.target.value)} className="short-input" />
                                    </div>
                                ))}
                                <button onClick={() => setCrtPairs([...crtPairs, { a: 1, n: 1 }])} style={{ fontSize: '0.8em' }}>+ Add Pair</button>
                            </div>

                            <button onClick={calculateModular} className="edu-action" style={{ marginTop: '10px' }}>Calculate Modular</button>
                        </>
                    )}
                </div>

                {result && (
                    <div className="calculator-results">
                        {result.error ? (
                            <div className="result-card error">{result.error}</div>
                        ) : mode === 'basic' ? (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Prime Factors</div>
                                    <div className="result-value primary-value" style={{ fontSize: '0.9em' }}>{result.factors.join(' × ')}</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Divisors ({result.divisors.length})</div>
                                    <div className="result-value" style={{ fontSize: '0.8em', overflowX: 'auto' }}>{result.divisors.join(', ')}</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">GCD ({gcdA}, {gcdB})</div>
                                    <div className="result-value">{result.gcd}</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">LCM ({gcdA}, {gcdB})</div>
                                    <div className="result-value">{result.lcm}</div>
                                </div>
                            </div>
                        ) : (
                            <div className="edu-grid">
                                <div className="result-card primary">
                                    <div className="result-label">Modular Exponentiation</div>
                                    <div className="result-value primary-value">{result.powRes}</div>
                                    <div className="result-meta">{modBase}^{modExp} mod {modMod}</div>
                                </div>
                                <div className="result-card">
                                    <div className="result-label">Modular Inverse</div>
                                    <div className="result-value">{result.invRes !== null ? result.invRes : "None"}</div>
                                    <div className="result-meta">{invNum}^-1 mod {invMod}</div>
                                </div>
                                <div className="result-card full-width">
                                    <div className="result-label">CRT Solution</div>
                                    <div className="result-value">{result.crtRes !== null ? `x ≡ ${result.crtRes}` : "No Solution (Moduli not coprime?)"}</div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default NumberTheoryCalculator;
