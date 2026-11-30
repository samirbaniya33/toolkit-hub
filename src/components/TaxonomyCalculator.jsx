import { useState } from 'react';
import './EducationCalculator.css';

const TaxonomyCalculator = () => {
    const [mode, setMode] = useState('ranks'); // ranks, kingdoms, common

    const kingdoms = [
        { name: 'Monera', cell: 'Prokaryotic', body: 'Unicellular', nutrition: 'Auto/Heterotrophic', example: 'Bacteria' },
        { name: 'Protista', cell: 'Eukaryotic', body: 'Unicellular', nutrition: 'Auto/Heterotrophic', example: 'Amoeba' },
        { name: 'Fungi', cell: 'Eukaryotic', body: 'Multicellular', nutrition: 'Heterotrophic', example: 'Mushroom' },
        { name: 'Plantae', cell: 'Eukaryotic', body: 'Multicellular', nutrition: 'Autotrophic', example: 'Ferns, Trees' },
        { name: 'Animalia', cell: 'Eukaryotic', body: 'Multicellular', nutrition: 'Heterotrophic', example: 'Insests, Mammals' }
    ];

    const organisms = [
        { name: 'Human', k: 'Animalia', p: 'Chordata', c: 'Mammalia', o: 'Primates', f: 'Hominidae', g: 'Homo', s: 'sapiens' },
        { name: 'Fruit Fly', k: 'Animalia', p: 'Arthropoda', c: 'Insecta', o: 'Diptera', f: 'Drosophilidae', g: 'Drosophila', s: 'melanogaster' },
        { name: 'Mango', k: 'Plantae', p: 'Angiosperms', c: 'Dicotyledonae', o: 'Sapindales', f: 'Anacardiaceae', g: 'Mangifera', s: 'indica' },
        { name: 'E. coli', k: 'Monera', p: 'Proteobacteria', c: 'Gammaproteobacteria', o: 'Enterobacterales', f: 'Enterobacteriaceae', g: 'Escherichia', s: 'coli' }
    ];

    const [selectedOrg, setSelectedOrg] = useState(organisms[0]);

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2> Taxonomy & Classif.</h2>
            </div>

            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="edu-row" style={{ justifyContent: 'center', marginBottom: '16px' }}>
                        <button className={`edu-action ${mode === 'ranks' ? '' : 'secondary'}`} onClick={() => setMode('ranks')} style={mode === 'ranks' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Ranks</button>
                        <button className={`edu-action ${mode === 'kingdoms' ? '' : 'secondary'}`} onClick={() => setMode('kingdoms')} style={mode === 'kingdoms' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Kingdoms</button>
                        <button className={`edu-action ${mode === 'common' ? '' : 'secondary'}`} onClick={() => setMode('common')} style={mode === 'common' ? {} : { background: 'transparent', color: '#666', border: '1px solid #ccc' }}>Models</button>
                    </div>

                    {mode === 'common' && (
                        <div className="input-group">
                            <label className="input-label">Select Organism</label>
                            <div className="input-wrapper">
                                <select className="calculator-input" value={selectedOrg.name} onChange={(e) => {
                                    const org = organisms.find(o => o.name === e.target.value);
                                    if (org) setSelectedOrg(org);
                                }}>
                                    {organisms.map(o => <option key={o.name} value={o.name}>{o.name}</option>)}
                                </select>
                            </div>
                        </div>
                    )}
                </div>

                {mode === 'ranks' && (
                    <div className="edu-grid" style={{ textAlign: 'center', gap: '10px' }}>
                        {['Domain', 'Kingdom', 'Phylum', 'Class', 'Order', 'Family', 'Genus', 'Species'].map((r, i) => (
                            <div key={i} style={{
                                background: `rgba(33, 150, 243, ${1 - i * 0.1})`,
                                color: i < 5 ? 'white' : 'black',
                                padding: '10px',
                                borderRadius: '4px',
                                fontWeight: 'bold'
                            }}>
                                {r}
                            </div>
                        ))}
                        <p style={{ fontSize: '0.9em', color: '#666', gridColumn: '1 / -1' }}>Hierarchy from General (Top) to Specific (Bottom)</p>
                    </div>
                )}

                {mode === 'kingdoms' && (
                    <div className="edu-grid">
                        {kingdoms.map((k, i) => (
                            <div key={i} className="result-card" style={{ textAlign: 'left' }}>
                                <div className="result-label" style={{ fontSize: '1.1em', color: '#4caf50' }}>{k.name}</div>
                                <div style={{ fontSize: '0.9em', marginTop: '5px' }}><strong>Cell:</strong> {k.cell}</div>
                                <div style={{ fontSize: '0.9em' }}><strong>Body:</strong> {k.body}</div>
                                <div style={{ fontSize: '0.9em' }}><strong>Nutrition:</strong> {k.nutrition}</div>
                                <div style={{ fontSize: '0.8em', color: '#666', marginTop: '5px' }}>Ex: {k.example}</div>
                            </div>
                        ))}
                    </div>
                )}

                {mode === 'common' && selectedOrg && (
                    <div className="calculator-results">
                        <div className="result-card primary" style={{ width: '100%' }}>
                            <div className="result-label" style={{ fontSize: '1.2em', marginBottom: '10px' }}>{selectedOrg.name}</div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '5px 15px', textAlign: 'left' }}>
                                <strong>Kingdom:</strong> <span>{selectedOrg.k}</span>
                                <strong>Phylum:</strong> <span>{selectedOrg.p}</span>
                                <strong>Class:</strong> <span>{selectedOrg.c}</span>
                                <strong>Order:</strong> <span>{selectedOrg.o}</span>
                                <strong>Family:</strong> <span>{selectedOrg.f}</span>
                                <strong>Genus:</strong> <span style={{ fontStyle: 'italic' }}>{selectedOrg.g}</span>
                                <strong>Species:</strong> <span style={{ fontStyle: 'italic' }}>{selectedOrg.s}</span>
                            </div>
                            <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px solid rgba(255,255,255,0.3)' }}>
                                Binomial Name: <em style={{ fontWeight: 'bold' }}>{selectedOrg.g} {selectedOrg.s}</em>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TaxonomyCalculator;
