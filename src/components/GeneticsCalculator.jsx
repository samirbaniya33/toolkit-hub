import { useState, useEffect } from 'react';
import './EducationCalculator.css';

const GeneticsCalculator = () => {
    const [mode, setMode] = useState('sequence'); // sequence, punnett, hardy

    // --- Sequence Analysis (Central Dogma) ---
    const [dnaInput, setDnaInput] = useState('ATGCGTAGCTAG');
    const [rnaOutput, setRnaOutput] = useState('');
    const [proteinOutput, setProteinOutput] = useState('');
    const [complementOutput, setComplementOutput] = useState('');
    const [gcContent, setGcContent] = useState(0);
    const [readingFrame, setReadingFrame] = useState(0); // 0, 1, 2

    // Mutation Simulator
    const [mutationMode, setMutationMode] = useState(false);
    const [mutatedDna, setMutatedDna] = useState('');

    // --- Punnett Square ---
    const [parent1, setParent1] = useState('Aa');
    const [parent2, setParent2] = useState('Aa');
    const [punnettSize, setPunnettSize] = useState(2); // 2 (mono) or 4 (di)

    // --- Hardy-Weinberg ---
    const [hwInputType, setHwInputType] = useState('p'); // p, q, dom, rec, het
    const [hwValue, setHwValue] = useState(0.5);

    const [result, setResult] = useState(null);

    // Codon Table
    const codonTable = {
        'UUU': 'F', 'UUC': 'F', 'UUA': 'L', 'UUG': 'L',
        'CUU': 'L', 'CUC': 'L', 'CUA': 'L', 'CUG': 'L',
        'AUU': 'I', 'AUC': 'I', 'AUA': 'I', 'AUG': 'M',
        'GUU': 'V', 'GUC': 'V', 'GUA': 'V', 'GUG': 'V',
        'UCU': 'S', 'UCC': 'S', 'UCA': 'S', 'UCG': 'S',
        'CCU': 'P', 'CCC': 'P', 'CCA': 'P', 'CCG': 'P',
        'ACU': 'T', 'ACC': 'T', 'ACA': 'T', 'ACG': 'T',
        'GCU': 'A', 'GCC': 'A', 'GCA': 'A', 'GCG': 'A',
        'UAU': 'Y', 'UAC': 'Y', 'UAA': '*', 'UAG': '*',
        'CAU': 'H', 'CAC': 'H', 'CAA': 'Q', 'CAG': 'Q',
        'AAU': 'N', 'AAC': 'N', 'AAA': 'K', 'AAG': 'K',
        'GAU': 'D', 'GAC': 'D', 'GAA': 'E', 'GAG': 'E',
        'UGU': 'C', 'UGC': 'C', 'UGA': '*', 'UGG': 'W',
        'CGU': 'R', 'CGC': 'R', 'CGA': 'R', 'CGG': 'R',
        'AGU': 'S', 'AGC': 'S', 'AGA': 'R', 'AGG': 'R',
        'GGU': 'G', 'GGC': 'G', 'GGA': 'G', 'GGG': 'G'
    };

    const aminoAcidNames = {
        'F': 'Phe', 'L': 'Leu', 'I': 'Ile', 'M': 'Met', 'V': 'Val',
        'S': 'Ser', 'P': 'Pro', 'T': 'Thr', 'A': 'Ala', 'Y': 'Tyr',
        '*': 'STOP', 'H': 'His', 'Q': 'Gln', 'N': 'Asn', 'K': 'Lys',
        'D': 'Asp', 'E': 'Glu', 'C': 'Cys', 'W': 'Trp', 'R': 'Arg', 'G': 'Gly'
    };

    // Auto-calculate sequence on input change
    useEffect(() => {
        if (mode === 'sequence') {
            processSequence(dnaInput);
        }
    }, [dnaInput, mode, readingFrame]);

    const processSequence = (input) => {
        // Clean input
        const cleanDNA = input.toUpperCase().replace(/[^ATCG]/g, '');

        // 1. GC Content
        let gcCount = 0;
        for (let char of cleanDNA) {
            if (char === 'G' || char === 'C') gcCount++;
        }
        const gc = cleanDNA.length > 0 ? (gcCount / cleanDNA.length) * 100 : 0;
        setGcContent(gc);

        // 2. Complement (Coding -> Template -> Complement pair)
        // Usually "Complement" means the other strand: A->T, T->A, C->G, G->C
        let comp = '';
        for (let char of cleanDNA) {
            if (char === 'A') comp += 'T';
            else if (char === 'T') comp += 'A';
            else if (char === 'C') comp += 'G';
            else if (char === 'G') comp += 'C';
        }
        setComplementOutput(comp);

        // 3. Transcription (Coding DNA -> mRNA)
        // Coding strand (5'-3') is same as mRNA (U instead of T)
        const mrna = cleanDNA.replace(/T/g, 'U');
        setRnaOutput(mrna);

        // 4. Translation
        let protein = '';
        const frameSequence = mrna.slice(readingFrame);
        for (let i = 0; i < frameSequence.length - 2; i += 3) {
            const codon = frameSequence.substr(i, 3);
            const aa = codonTable[codon] || '?';
            protein += aa;
        }
        setProteinOutput(protein);
    };

    const calculatePunnett = () => {
        // Parse gametes
        // Supports Aa or AaBb
        const getGametes = (genotype) => {
            const gametes = [];
            if (genotype.length === 2) {
                // Monohybrid
                gametes.push(genotype[0]);
                gametes.push(genotype[1]);
            } else if (genotype.length === 4) {
                // Dihybrid: AaBb -> AB, Ab, aB, ab
                const g1 = [genotype[0], genotype[1]]; // A, a
                const g2 = [genotype[2], genotype[3]]; // B, b
                for (let a of g1) {
                    for (let b of g2) {
                        gametes.push(a + b);
                    }
                }
            }
            return gametes;
        };

        const p1Gametes = getGametes(parent1);
        const p2Gametes = getGametes(parent2);

        const grid = [];
        const genotypeCounts = {};
        const phenotypeCounts = {}; // Simple dominance logic for now

        for (let g1 of p1Gametes) {
            const row = [];
            for (let g2 of p2Gametes) {
                // Combine and sort e.g. aB + Ab -> AaBb
                let combination = g1 + g2;
                // Sort letters to be standard e.g. AaBb
                // This is tricky for general case, assumes standard input order
                // Simple mono sort
                if (combination.length === 2) {
                    combination = combination.split('').sort().join(''); // Aa
                    // Uppercase first if diff
                    if (combination[0] > combination[1] && combination[0] === combination[0].toLowerCase()) {
                        // actually ascii A < a, so sort puts A first anyway usually? 
                        // 'a' is 97, 'A' is 65. Sort puts 'A' first. Correct.
                    }
                    // Actually logic: A < a is false (65 < 97 is true). Yes A comes before a.
                } else {
                    // Dihybrid AaBb
                    // Input A a B b
                    // Gamete AB
                    // Combo ABAB -> AABB. Need to group by trait.
                    // Assume trait 1 is char 0, trait 2 is char 1 of gamete
                    const t1 = [g1[0], g2[0]].sort().join('');
                    const t2 = [g1[1], g2[1]].sort().join('');
                    combination = t1 + t2;
                }

                row.push(combination);

                // Count Genotypes
                genotypeCounts[combination] = (genotypeCounts[combination] || 0) + 1;
            }
            grid.push(row);
        }

        const total = p1Gametes.length * p2Gametes.length;
        const genotypeFreqs = Object.entries(genotypeCounts).map(([geno, count]) => {
            return { genotype: geno, count, percent: (count / total) * 100 };
        });

        setResult({
            mode: 'punnett',
            p1Gametes,
            p2Gametes,
            grid,
            genotypeFreqs
        });
    };

    const calculateHardy = () => {
        let p = 0, q = 0;
        const val = parseFloat(hwValue);

        if (hwInputType === 'p') {
            p = val;
            q = 1 - p;
        } else if (hwInputType === 'q') {
            q = val;
            p = 1 - q;
        } else if (hwInputType === 'dom') {
            // p^2 + 2pq = val -> q^2 = 1 - val
            const q2 = 1 - val;
            q = Math.sqrt(q2);
            p = 1 - q;
        } else if (hwInputType === 'rec') {
            // q^2 = val
            q = Math.sqrt(val);
            p = 1 - q;
        } else if (hwInputType === 'het') {
            // 2pq = val. Harder to solve uniquely without assumption p>q or p=q.
            // p(1-p) = val/2 -> p - p^2 = val/2 -> p^2 - p + val/2 = 0
            // Quadratic formula for p
        }

        const P2 = p * p;     // AA
        const Q2 = q * q;     // aa
        const PQ2 = 2 * p * q;// Aa

        setResult({
            mode: 'hardy',
            p, q,
            AA: P2,
            aa: Q2,
            Aa: PQ2,
            valid: (p >= 0 && p <= 1)
        });
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2> Genetics Calculator</h2>
                <div className="mode-toggle">
                    <button className={mode === 'sequence' ? 'active' : ''} onClick={() => { setMode('sequence'); setResult(null); }}>DNA & Protein</button>
                    <button className={mode === 'punnett' ? 'active' : ''} onClick={() => { setMode('punnett'); setResult(null); }}>Punnett Square</button>
                    <button className={mode === 'hardy' ? 'active' : ''} onClick={() => { setMode('hardy'); setResult(null); }}>Hardy-Weinberg</button>
                </div>
            </div>

            <div className="calculator-body">
                {mode === 'sequence' && (
                    <div className="sequence-tools">
                        <div className="input-group full-width">
                            <label>DNA Sequence (Coding Strand 5'→3')</label>
                            <textarea
                                value={dnaInput}
                                onChange={(e) => setDnaInput(e.target.value)}
                                rows="3"
                                style={{ width: '100%', fontFamily: 'monospace', padding: '8px' }}
                                placeholder="e.g. ATGCGTAGCTAG"
                            />
                        </div>

                        <div className="edu-row">
                            <div className="input-group">
                                <label>Reading Frame</label>
                                <select value={readingFrame} onChange={(e) => setReadingFrame(Number(e.target.value))}>
                                    <option value={0}>+1</option>
                                    <option value={1}>+2</option>
                                    <option value={2}>+3</option>
                                </select>
                            </div>
                            <div className="result-value" style={{ fontSize: '16px', marginTop: '24px' }}>GC Content: {gcContent.toFixed(1)}%</div>
                        </div>

                        <div className="results-container">
                            <div className="result-section">
                                <strong>Complement DNA (3'→5'):</strong>
                                <div className="seq-output">{complementOutput}</div>
                            </div>
                            <div className="result-section">
                                <strong>mRNA Transcript (5'→3'):</strong>
                                <div className="seq-output">{rnaOutput}</div>
                            </div>
                            <div className="result-section">
                                <strong>Protein Translation:</strong>
                                <div className="seq-output" style={{ color: '#d946ef', fontWeight: 'bold' }}>{proteinOutput}</div>
                                <div style={{ fontSize: '0.8em', color: '#666', marginTop: '5px' }}>
                                    {proteinOutput.split('').map((aa, i) => (
                                        <span key={i} title={aminoAcidNames[aa]}>{aa} </span>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div style={{ marginTop: '15px', padding: '10px', background: '#f5f5f5', borderRadius: '5px' }}>
                            <strong>Start/Stop Codons:</strong>
                            <div style={{ fontSize: '0.9em', marginTop: '5px' }}>
                                <span style={{ color: 'green' }}>START: AUG (Met)</span> |
                                <span style={{ color: 'red', marginLeft: '10px' }}>STOP: UAA, UAG, UGA</span>
                            </div>
                        </div>

                        <div className="mutation-section" style={{ marginTop: '20px', borderTop: '1px solid #ddd', paddingTop: '15px' }}>
                            <h4> Mutation Simulator</h4>
                            <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                                <button onClick={() => {
                                    const types = ['SNP', 'INS', 'DEL'];
                                    const type = types[Math.floor(Math.random() * types.length)];
                                    const idx = Math.floor(Math.random() * dnaInput.length);
                                    const bases = ['A', 'T', 'C', 'G'];
                                    let newSeq = dnaInput.split('');
                                    let desc = '';

                                    if (type === 'SNP') {
                                        const newBase = bases[Math.floor(Math.random() * 4)];
                                        newSeq[idx] = newBase;
                                        desc = `Point Mutation at ${idx + 1}: ${dnaInput[idx]} -> ${newBase}`;
                                    } else if (type === 'INS') {
                                        const newBase = bases[Math.floor(Math.random() * 4)];
                                        newSeq.splice(idx, 0, newBase);
                                        desc = `Insertion at ${idx + 1}: +${newBase}`;
                                    } else if (type === 'DEL') {
                                        newSeq.splice(idx, 1);
                                        desc = `Deletion at ${idx + 1}: -${dnaInput[idx]}`;
                                    }

                                    const finalSeq = newSeq.join('');
                                    setMutatedDna(finalSeq);
                                    setMutationMode(desc);

                                    // Process mutated to see protein change
                                    // (Would need separate state or just show diff here)
                                }} className="edu-action secondary">Simulate Random Mutation</button>
                                <button onClick={() => { setMutationMode(false); setMutatedDna(''); }} style={{ background: '#ccc' }}>Reset</button>
                            </div>

                            {mutationMode && (
                                <div className="mutation-results" style={{ background: '#fff0f0', padding: '10px', borderRadius: '4px' }}>
                                    <strong>{mutationMode}</strong>
                                    <div style={{ fontSize: '0.9em', marginTop: '5px' }}>
                                        <div>Original: <span style={{ fontFamily: 'monospace' }}>{dnaInput}</span></div>
                                        <div>Mutated: <span style={{ fontFamily: 'monospace', color: 'red' }}>{mutatedDna}</span></div>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="codon-table-link" style={{ marginTop: '15px' }}>
                            <details>
                                <summary style={{ cursor: 'pointer', color: '#2563eb' }}>Show Codon Table Reference</summary>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))', gap: '5px', marginTop: '10px', fontSize: '0.8em' }}>
                                    {Object.entries(codonTable).map(([codon, aa]) => (
                                        <div key={codon} style={{ border: '1px solid #eee', padding: '2px', textAlign: 'center' }}>
                                            <strong>{codon}</strong>: {aa}
                                        </div>
                                    ))}
                                </div>
                            </details>
                        </div>
                    </div>
                )}

                {mode === 'punnett' && (
                    <div className="punnett-tools">
                        <div className="edu-row">
                            <div className="input-group">
                                <label>Parent 1 Genotype</label>
                                <input type="text" value={parent1} onChange={(e) => setParent1(e.target.value)} placeholder="e.g. Aa" />
                            </div>
                            <div className="input-group">
                                <label>Parent 2 Genotype</label>
                                <input type="text" value={parent2} onChange={(e) => setParent2(e.target.value)} placeholder="e.g. Aa" />
                            </div>
                        </div>
                        <button onClick={calculatePunnett} className="edu-action">Generate Punnett Square</button>

                        {result && result.mode === 'punnett' && (
                            <div className="punnett-result">
                                <table className="punnett-grid">
                                    <thead>
                                        <tr>
                                            <th></th>
                                            {result.p2Gametes.map((g, i) => <th key={i}>{g}</th>)}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {result.grid.map((row, i) => (
                                            <tr key={i}>
                                                <th>{result.p1Gametes[i]}</th>
                                                {row.map((geno, j) => <td key={j}>{geno}</td>)}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>

                                <div className="genotype-stats" style={{ marginTop: '20px' }}>
                                    <h4>Genotype Frequencies</h4>
                                    <ul>
                                        {result.genotypeFreqs.map((gf, i) => (
                                            <li key={i}>{gf.genotype}: {gf.percent.toFixed(1)}% ({gf.count}/{Math.pow(result.p1Gametes.length, 2)})</li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {mode === 'hardy' && (
                    <div className="hardy-tools">
                        <p style={{ fontSize: '0.85em', color: '#666' }}>p² + 2pq + q² = 1, p + q = 1</p>
                        <div className="edu-row">
                            <div className="input-group">
                                <label>Input Type</label>
                                <select value={hwInputType} onChange={(e) => setHwInputType(e.target.value)}>
                                    <option value="p">Dominant Allele Freq (p)</option>
                                    <option value="q">Recessive Allele Freq (q)</option>
                                    <option value="rec">Recessive Phenotype % (q²)</option>
                                    <option value="dom">Dominant Phenotype % (p²+2pq)</option>
                                </select>
                            </div>
                            <div className="input-group">
                                <label>Value (0-1)</label>
                                <input type="number" value={hwValue} onChange={(e) => setHwValue(e.target.value)} step="0.01" max="1" min="0" />
                            </div>
                        </div>
                        <button onClick={calculateHardy} className="edu-action">Calculate Equilibrium</button>

                        {result && result.mode === 'hardy' && result.valid && (
                            <div className="calculator-results">
                                <div className="edu-grid">
                                    <div className="result-card primary">
                                        <div className="result-label">Dom. Allele (p)</div>
                                        <div className="result-value primary-value">{result.p.toFixed(4)}</div>
                                    </div>
                                    <div className="result-card primary">
                                        <div className="result-label">Rec. Allele (q)</div>
                                        <div className="result-value primary-value">{result.q.toFixed(4)}</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Hom. Dom (AA - p²)</div>
                                        <div className="result-value">{(result.AA * 100).toFixed(2)}%</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Heterozygote (Aa - 2pq)</div>
                                        <div className="result-value">{(result.Aa * 100).toFixed(2)}%</div>
                                    </div>
                                    <div className="result-card">
                                        <div className="result-label">Hom. Rec (aa - q²)</div>
                                        <div className="result-value">{(result.aa * 100).toFixed(2)}%</div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            <style jsx>{`
                .seq-output {
                    font-family: monospace;
                    word-break: break-all;
                    background: #fff;
                    padding: 8px;
                    border: 1px solid #ddd;
                    border-radius: 4px;
                    margin-top: 4px;
                }
                .punnett-grid {
                    border-collapse: collapse;
                    margin: 0 auto;
                    margin-top: 15px;
                }
                .punnett-grid td, .punnett-grid th {
                    border: 1px solid #ccc;
                    padding: 10px 15px;
                    text-align: center;
                    font-size: 1.1em;
                }
                .punnett-grid th {
                    background: #f0f0f0;
                    font-weight: bold;
                }
            `}</style>
        </div>
    );
};

export default GeneticsCalculator;
