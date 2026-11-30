import { useState, useRef, useEffect } from 'react';
import './EducationCalculator.css';

const BioinformaticsCalculator = () => {
    const [mode, setMode] = useState('sequence'); // sequence, alignment, phylogeny, restriction, aa-stats

    // Sequence Analysis & ORF
    const [fastaInput, setFastaInput] = useState('>seq1\nATGGCCATTGTAATGGGCCGCTGAAAGGGTGCCCGATAG\n>seq2\nATGGCCATTGTAATCGGCCGCTGAAAGGGTGCCCGATAG');
    const [parsedSeqs, setParsedSeqs] = useState([]);
    const [orfResults, setOrfResults] = useState([]);

    // Alignment
    const [seqA, setSeqA] = useState('GATTACA');
    const [seqB, setSeqB] = useState('GCATGCU');
    const [alignType, setAlignType] = useState('global'); // global (NW), local (SW)
    const [alignResult, setAlignResult] = useState(null);

    // Phylogeny (Tree)
    const [phyloInput, setPhyloInput] = useState('A: ATGCG\nB: ATGCC\nC: ATGGA\nD: ATGGG');
    const [treeResult, setTreeResult] = useState(null);

    // Restriction & AA Stats
    const [restResult, setRestResult] = useState(null);
    const [aaResult, setAaResult] = useState(null);
    const [revComp, setRevComp] = useState('');

    const canvasRef = useRef(null);

    // Helper: Parse FASTA
    const parseFasta = (text) => {
        const lines = text.split('\n');
        const seqs = [];
        let currentHeader = '';
        let currentSeq = '';

        lines.forEach(line => {
            line = line.trim();
            if (line.startsWith('>')) {
                if (currentHeader) seqs.push({ header: currentHeader, seq: currentSeq, len: currentSeq.length });
                currentHeader = line.slice(1);
                currentSeq = '';
            } else {
                currentSeq += line.toUpperCase();
            }
        });
        if (currentHeader) seqs.push({ header: currentHeader, seq: currentSeq, len: currentSeq.length });
        return seqs.length > 0 ? seqs : [{ header: 'Input', seq: text.replace(/\s/g, '').toUpperCase(), len: text.replace(/\s/g, '').length }];
    };

    const calculate = () => {
        if (mode === 'sequence') {
            const seqs = parseFasta(fastaInput);
            setParsedSeqs(seqs);

            // ORF Finder (Basic: ATG to Stop)
            const results = [];
            seqs.forEach(s => {
                const seq = s.seq;
                const len = seq.length;
                const stops = ['TAA', 'TAG', 'TGA'];
                const orfs = [];

                // Scan 3 frames (Forward only for basic)
                for (let frame = 0; frame < 3; frame++) {
                    for (let i = frame; i < len - 2; i += 3) {
                        const codon = seq.substr(i, 3);
                        if (codon === 'ATG') {
                            // Find stop
                            for (let j = i + 3; j < len - 2; j += 3) {
                                const stop = seq.substr(j, 3);
                                if (stops.includes(stop)) {
                                    orfs.push({ start: i + 1, end: j + 3, len: (j + 3) - i, frame: frame + 1, pep: '' });
                                    i = j; // efficiency skip? often overlap allowed, but let's skip for simple finder
                                    break;
                                }
                            }
                        }
                    }
                }
                results.push({ header: s.header, orfs });
            });
            setOrfResults(results);

        } else if (mode === 'alignment') {
            // Basic Needleman-Wunsch (Global)
            const s1 = seqA.toUpperCase();
            const s2 = seqB.toUpperCase();
            const n = s1.length;
            const m = s2.length;

            const match = 1;
            const mismatch = -1;
            const gap = -2;

            // Init Matrix
            const dp = Array(n + 1).fill().map(() => Array(m + 1).fill(0));

            for (let i = 0; i <= n; i++) dp[i][0] = i * gap;
            for (let j = 0; j <= m; j++) dp[0][j] = j * gap;

            // Fill
            for (let i = 1; i <= n; i++) {
                for (let j = 1; j <= m; j++) {
                    const scoreDiag = dp[i - 1][j - 1] + (s1[i - 1] === s2[j - 1] ? match : mismatch);
                    const scoreUp = dp[i - 1][j] + gap;
                    const scoreLeft = dp[i][j - 1] + gap;
                    dp[i][j] = Math.max(scoreDiag, scoreUp, scoreLeft);
                }
            }

            // Traceback
            let align1 = '';
            let align2 = '';
            let i = n; let j = m;

            while (i > 0 || j > 0) {
                if (i > 0 && j > 0 && dp[i][j] === dp[i - 1][j - 1] + (s1[i - 1] === s2[j - 1] ? match : mismatch)) {
                    align1 = s1[i - 1] + align1;
                    align2 = s2[j - 1] + align2;
                    i--; j--;
                } else if (i > 0 && dp[i][j] === dp[i - 1][j] + gap) {
                    align1 = s1[i - 1] + align1;
                    align2 = '-' + align2;
                    i--;
                } else {
                    align1 = '-' + align1;
                    align2 = s2[j - 1] + align2;
                    j--;
                }
            }

            setAlignResult({ score: dp[n][m], align1, align2 });

        } else if (mode === 'phylogeny') {
            // Simple Parsing input: "Label: Seq"
            const lines = phyloInput.split('\n');
            const data = [];
            lines.forEach(l => {
                const parts = l.split(':');
                if (parts.length >= 2) {
                    data.push({ id: parts[0].trim(), seq: parts[1].trim().toUpperCase() });
                }
            });

            if (data.length < 2) return;

            // Compute Dist Matrix (Hamming distance / Length)
            const dist = [];
            for (let i = 0; i < data.length; i++) {
                dist[i] = [];
                for (let j = 0; j < data.length; j++) {
                    if (i === j) { dist[i][j] = 0; continue; }
                    let diff = 0;
                    const len = Math.min(data[i].seq.length, data[j].seq.length);
                    for (let k = 0; k < len; k++) {
                        if (data[i].seq[k] !== data[j].seq[k]) diff++;
                    }
                    dist[i][j] = diff / len;
                }
            }

            // Very Basic Clustering (UPGMA-like step visualization)
            // Just return distance matrix for now, tree drawing is hard in canvas without library
            setTreeResult({ data, dist });

        } else if (mode === 'restriction') {
            const seqs = parseFasta(fastaInput);

            // Enzymes
            const enzymes = [
                { name: 'EcoRI', site: 'GAATTC' },
                { name: 'BamHI', site: 'GGATCC' },
                { name: 'HindIII', site: 'AAGCTT' },
                { name: 'NotI', site: 'GCGGCCGC' },
                { name: 'XbaI', site: 'TCTAGA' }
            ];

            const results = seqs.map(s => {
                const seq = s.seq;
                const cuts = [];
                enzymes.forEach(enz => {
                    let pos = seq.indexOf(enz.site);
                    while (pos !== -1) {
                        cuts.push({ enzyme: enz.name, pos: pos + 1 }); // 1-based
                        pos = seq.indexOf(enz.site, pos + 1);
                    }
                });
                // Calculate RevComp
                const map = { A: 'T', T: 'A', C: 'G', G: 'C', N: 'N' };
                const rc = seq.split('').reverse().map(b => map[b] || b).join('');

                return { header: s.header, cuts, rc };
            });

            setRestResult(results);

        } else if (mode === 'aa-stats') {
            const seqs = parseFasta(fastaInput);
            // Genetic Code (Standard)
            const codonTable = {
                'ATA': 'I', 'ATC': 'I', 'ATT': 'I', 'ATG': 'M',
                'ACA': 'T', 'ACC': 'T', 'ACG': 'T', 'ACT': 'T',
                'AAC': 'N', 'AAT': 'N', 'AAA': 'K', 'AAG': 'K',
                'AGC': 'S', 'AGT': 'S', 'AGA': 'R', 'AGG': 'R',
                'CTA': 'L', 'CTC': 'L', 'CTG': 'L', 'CTT': 'L',
                'CCA': 'P', 'CCC': 'P', 'CCG': 'P', 'CCT': 'P',
                'CAC': 'H', 'CAT': 'H', 'CAA': 'Q', 'CAG': 'Q',
                'CGA': 'R', 'CGC': 'R', 'CGG': 'R', 'CGT': 'R',
                'GTA': 'V', 'GTC': 'V', 'GTG': 'V', 'GTT': 'V',
                'GCA': 'A', 'GCC': 'A', 'GCG': 'A', 'GCT': 'A',
                'GAC': 'D', 'GAT': 'D', 'GAA': 'E', 'GAG': 'E',
                'GGA': 'G', 'GGC': 'G', 'GGG': 'G', 'GGT': 'G',
                'TCA': 'S', 'TCC': 'S', 'TCG': 'S', 'TCT': 'S',
                'TTC': 'F', 'TTT': 'F', 'TTA': 'L', 'TTG': 'L',
                'TAC': 'Y', 'TAT': 'Y', 'TAA': '*', 'TAG': '*',
                'TGC': 'C', 'TGT': 'C', 'TGA': '*', 'TGG': 'W',
            };

            const results = seqs.map(s => {
                const seq = s.seq;
                const counts = {};
                const codons = {};
                let validCodons = 0;
                // Frame 1 only for stats usually
                for (let i = 0; i < seq.length - 2; i += 3) {
                    const c = seq.substr(i, 3);
                    const aa = codonTable[c] || 'X';
                    counts[aa] = (counts[aa] || 0) + 1;
                    codons[c] = (codons[c] || 0) + 1;
                    validCodons++;
                }
                return { header: s.header, counts, codons, total: validCodons };
            });
            setAaResult(results);
        }
    };

    // Draw Tree (Mock / Dendrogram Layout)
    useEffect(() => {
        if (mode === 'phylogeny' && treeResult && canvasRef.current) {
            const ctx = canvasRef.current.getContext('2d');
            const w = canvasRef.current.width;
            const h = canvasRef.current.height;
            ctx.clearRect(0, 0, w, h);

            // Simple Dendrogram Visualization logic is complex.
            // Let's visualize the distance matrix as a Heatmap instead, it's widely used in Bioinformatics.
            const N = treeResult.data.length;
            const boxW = Math.min(50, (w - 50) / N);

            const maxDist = Math.max(...treeResult.dist.flat());

            treeResult.dist.forEach((row, i) => {
                // Labels Y
                ctx.fillStyle = '#000';
                ctx.fillText(treeResult.data[i].id, 10, 50 + i * boxW + boxW / 2);

                row.forEach((d, j) => {
                    // Labels X
                    if (i === 0) ctx.fillText(treeResult.data[j].id, 50 + j * boxW + boxW / 3, 30);

                    // Box
                    const val = 1 - (d / (maxDist || 1)); // 1 = identical (white/hot), 0 = diff (dark)
                    // Heatmap: Blue (identical) to Red (diff)?
                    // Dist 0 = Blue, Dist Max = Red
                    // Actually: 0 dist (Identical) = Dark Blue, Max dist = Light/White?
                    // Standard: Dark = High Correlation (low dist).
                    const intensity = Math.floor((1 - (d / (maxDist || 0.1))) * 255);
                    ctx.fillStyle = `rgb(${255 - intensity}, ${intensity}, ${255})`; // PurpleScale?
                    // Let's do simple Grayscale: Black = 0 dist, White = max dist
                    const g = Math.floor((d / (maxDist || 1)) * 255);
                    ctx.fillStyle = `rgb(${g}, ${g}, ${g})`;

                    ctx.fillRect(50 + j * boxW, 50 + i * boxW, boxW, boxW);

                    // Value
                    ctx.fillStyle = g > 128 ? '#000' : '#fff';
                    ctx.font = '10px Arial';
                    if (boxW > 20) ctx.fillText(d.toFixed(2), 50 + j * boxW + 5, 50 + i * boxW + boxW / 2 + 3);
                });
            });
            ctx.fillStyle = '#000';
            ctx.fillText("Distance Matrix (Hamming)", w / 2 - 50, h - 10);
        }
    }, [mode, treeResult]);

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2> Bioinformatics (Lite)</h2>
                <div className="mode-toggle">
                    <button className={mode === 'sequence' ? 'active' : ''} onClick={() => { setMode('sequence'); setResult(null); }}>Seq Analysis</button>
                    <button className={mode === 'alignment' ? 'active' : ''} onClick={() => { setMode('alignment'); setResult(null); }}>Alignment</button>
                    <button className={mode === 'phylogeny' ? 'active' : ''} onClick={() => { setMode('phylogeny'); setResult(null); }}>Phylogeny</button>
                </div>
            </div>

            <div className="calculator-body">
                {(mode === 'sequence' || mode === 'restriction' || mode === 'aa-stats') && (
                    <div className="input-group full-width">
                        <label>Input FASTA or Raw Sequence</label>
                        <textarea value={fastaInput} onChange={(e) => setFastaInput(e.target.value)} rows={5} style={{ fontFamily: 'monospace', fontSize: '0.9em' }} />
                    </div>
                )}

                {mode === 'sequence' && (
                    <>
                        <button onClick={calculate} className="edu-action">Analyze & Find ORFs</button>

                        {parsedSeqs.length > 0 && orfResults.length > 0 && (
                            <div className="calculator-results">
                                {parsedSeqs.map((s, idx) => (
                                    <div key={idx} className="result-card" style={{ width: '100%', marginBottom: '10px' }}>
                                        <div className="result-label" style={{ borderBottom: '1px solid #eee' }}>{s.header}</div>
                                        <div className="edu-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                                            <div><strong>Length:</strong> {s.len} bp</div>
                                            <div><strong>GC%:</strong> {((s.seq.split('').filter(b => 'GC'.includes(b)).length / s.len) * 100).toFixed(1)}%</div>
                                        </div>
                                        <div style={{ marginTop: '5px', fontSize: '0.9em' }}>
                                            <strong>ORFs Found:</strong> {orfResults[idx].orfs.length > 0 ? orfResults[idx].orfs.length : 'None'}
                                            {orfResults[idx].orfs.slice(0, 5).map((o, i) => (
                                                <div key={i} style={{ paddingLeft: '10px', color: '#2196f3' }}>
                                                    Frame {o.frame}: {o.start}-{o.end} ({o.len}bp)
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </>
                )}

                {mode === 'restriction' && (
                    <>
                        <button onClick={calculate} className="edu-action">Find Sites & RevComp</button>
                        {restResult && (
                            <div className="calculator-results">
                                {restResult.map((r, i) => (
                                    <div key={i} className="result-card" style={{ width: '100%', marginBottom: '10px' }}>
                                        <div className="result-label">{r.header}</div>
                                        <div style={{ fontSize: '0.9em', marginBottom: '5px' }}><strong>Sites Found:</strong> {r.cuts.length}</div>
                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginBottom: '10px' }}>
                                            {r.cuts.map((c, j) => (
                                                <span key={j} style={{ background: '#e3f2fd', padding: '2px 6px', borderRadius: '4px', fontSize: '0.85em', color: '#1565c0' }}>
                                                    {c.enzyme} @ {c.pos}
                                                </span>
                                            ))}
                                            {r.cuts.length === 0 && <span style={{ color: '#999' }}>No common sites found</span>}
                                        </div>
                                        <div className="result-label" style={{ fontSize: '0.9em' }}>Reverse Complement (First 100bp)</div>
                                        <div style={{ fontFamily: 'monospace', fontSize: '0.85em', wordBreak: 'break-all', color: '#666' }}>
                                            {r.rc.slice(0, 100)}{r.rc.length > 100 ? '...' : ''}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </>
                )}

                {mode === 'aa-stats' && (
                    <>
                        <button onClick={calculate} className="edu-action">Calculate Frequency</button>
                        {aaResult && (
                            <div className="calculator-results">
                                {aaResult.map((r, i) => (
                                    <div key={i} className="result-card" style={{ width: '100%', marginBottom: '10px' }}>
                                        <div className="result-label">{r.header}</div>
                                        <div className="edu-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(60px, 1fr))', gap: '5px' }}>
                                            {Object.entries(r.counts).map(([aa, count]) => (
                                                <div key={aa} style={{ background: '#f5f5f5', padding: '5px', borderRadius: '4px', textAlign: 'center' }}>
                                                    <div style={{ fontWeight: 'bold', color: aa === '*' ? '#e91e63' : '#333' }}>{aa}</div>
                                                    <div style={{ fontSize: '0.8em' }}>{((count / r.total) * 100).toFixed(1)}%</div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </>
                )}

                {mode === 'alignment' && (
                    <>
                        <div className="input-group full-width"><label>Sequence A</label><input type="text" value={seqA} onChange={(e) => setSeqA(e.target.value)} style={{ fontFamily: 'monospace' }} /></div>
                        <div className="input-group full-width"><label>Sequence B</label><input type="text" value={seqB} onChange={(e) => setSeqB(e.target.value)} style={{ fontFamily: 'monospace' }} /></div>

                        <button onClick={calculate} className="edu-action">Align (Global)</button>

                        {alignResult && (
                            <div className="calculator-results">
                                <div className="result-card" style={{ width: '100%' }}>
                                    <div className="result-label">Alignment Score: {alignResult.score}</div>
                                    <div style={{ fontFamily: 'monospace', fontSize: '1.1em', letterSpacing: '2px', marginTop: '10px', overflowX: 'auto' }}>
                                        <div>{alignResult.align1}</div>
                                        <div style={{ color: '#ccc' }}>{alignResult.align1.split('').map((c, i) => c === alignResult.align2[i] ? '|' : ' ').join('')}</div>
                                        <div>{alignResult.align2}</div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </>
                )}

                {mode === 'phylogeny' && (
                    <>
                        <div className="input-group full-width">
                            <label>Sequences (Format: "ID: SEQUENCE")</label>
                            <textarea value={phyloInput} onChange={(e) => setPhyloInput(e.target.value)} rows={5} style={{ fontFamily: 'monospace' }} />
                        </div>
                        <button onClick={calculate} className="edu-action">Calculate Matrix</button>

                        {treeResult && (
                            <div className="plot-container" style={{ marginTop: '15px' }}>
                                <canvas ref={canvasRef} width={400} height={300} style={{ border: '1px solid #ccc', background: '#fff' }} />
                            </div>
                        )}
                    </>
                )}
            </div>
        </div >
    );
};

export default BioinformaticsCalculator;
