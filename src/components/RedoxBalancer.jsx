import { useState } from 'react';
import './EducationCalculator.css';

const RedoxBalancer = () => {
    const [medium, setMedium] = useState('acidic'); // acidic or basic
    const [oxidationIdx, setOxidationIdx] = useState(0);
    const [reductionIdx, setReductionIdx] = useState(1);
    const [result, setResult] = useState(null);

    // Common half-reactions database
    // Format: { species, halfReaction, balanced, electrons, isReduction }
    const halfReactions = {
        reductions: [
            { id: 'cu2', species: 'Cu²⁺ → Cu', balanced: 'Cu²⁺ + 2e⁻ → Cu', electrons: 2 },
            { id: 'ag', species: 'Ag⁺ → Ag', balanced: 'Ag⁺ + e⁻ → Ag', electrons: 1 },
            { id: 'fe3', species: 'Fe³⁺ → Fe²⁺', balanced: 'Fe³⁺ + e⁻ → Fe²⁺', electrons: 1 },
            { id: 'mno4_acid', species: 'MnO₄⁻ → Mn²⁺ (acidic)', balanced: 'MnO₄⁻ + 8H⁺ + 5e⁻ → Mn²⁺ + 4H₂O', electrons: 5 },
            { id: 'cr2o7', species: 'Cr₂O₇²⁻ → Cr³⁺ (acidic)', balanced: 'Cr₂O₇²⁻ + 14H⁺ + 6e⁻ → 2Cr³⁺ + 7H₂O', electrons: 6 },
            { id: 'cl2', species: 'Cl₂ → Cl⁻', balanced: 'Cl₂ + 2e⁻ → 2Cl⁻', electrons: 2 },
            { id: 'o2_acid', species: 'O₂ → H₂O (acidic)', balanced: 'O₂ + 4H⁺ + 4e⁻ → 2H₂O', electrons: 4 },
            { id: 'h2o2', species: 'H₂O₂ → H₂O (acidic)', balanced: 'H₂O₂ + 2H⁺ + 2e⁻ → 2H₂O', electrons: 2 },
            { id: 'no3', species: 'NO₃⁻ → NO (acidic)', balanced: 'NO₃⁻ + 4H⁺ + 3e⁻ → NO + 2H₂O', electrons: 3 },
            { id: 'sn4', species: 'Sn⁴⁺ → Sn²⁺', balanced: 'Sn⁴⁺ + 2e⁻ → Sn²⁺', electrons: 2 },
            { id: 'pb2', species: 'Pb²⁺ → Pb', balanced: 'Pb²⁺ + 2e⁻ → Pb', electrons: 2 },
            { id: 'ni2', species: 'Ni²⁺ → Ni', balanced: 'Ni²⁺ + 2e⁻ → Ni', electrons: 2 },
        ],
        oxidations: [
            { id: 'zn', species: 'Zn → Zn²⁺', balanced: 'Zn → Zn²⁺ + 2e⁻', electrons: 2 },
            { id: 'fe2', species: 'Fe²⁺ → Fe³⁺', balanced: 'Fe²⁺ → Fe³⁺ + e⁻', electrons: 1 },
            { id: 'fe', species: 'Fe → Fe²⁺', balanced: 'Fe → Fe²⁺ + 2e⁻', electrons: 2 },
            { id: 'al', species: 'Al → Al³⁺', balanced: 'Al → Al³⁺ + 3e⁻', electrons: 3 },
            { id: 'mg', species: 'Mg → Mg²⁺', balanced: 'Mg → Mg²⁺ + 2e⁻', electrons: 2 },
            { id: 'na', species: 'Na → Na⁺', balanced: 'Na → Na⁺ + e⁻', electrons: 1 },
            { id: 'h2', species: 'H₂ → H⁺', balanced: 'H₂ → 2H⁺ + 2e⁻', electrons: 2 },
            { id: 'cl_ox', species: 'Cl⁻ → Cl₂', balanced: '2Cl⁻ → Cl₂ + 2e⁻', electrons: 2 },
            { id: 'i_ox', species: 'I⁻ → I₂', balanced: '2I⁻ → I₂ + 2e⁻', electrons: 2 },
            { id: 'sn2', species: 'Sn²⁺ → Sn⁴⁺', balanced: 'Sn²⁺ → Sn⁴⁺ + 2e⁻', electrons: 2 },
            { id: 'c2o4', species: 'C₂O₄²⁻ → CO₂', balanced: 'C₂O₄²⁻ → 2CO₂ + 2e⁻', electrons: 2 },
            { id: 'so3', species: 'SO₃²⁻ → SO₄²⁻ (acidic)', balanced: 'SO₃²⁻ + H₂O → SO₄²⁻ + 2H⁺ + 2e⁻', electrons: 2 },
        ]
    };

    const gcd = (a, b) => b === 0 ? a : gcd(b, a % b);
    const lcm = (a, b) => (a * b) / gcd(a, b);

    const balance = () => {
        const oxidation = halfReactions.oxidations[oxidationIdx];
        const reduction = halfReactions.reductions[reductionIdx];

        // Find LCM of electrons to balance
        const electronLCM = lcm(oxidation.electrons, reduction.electrons);
        const oxMult = electronLCM / oxidation.electrons;
        const redMult = electronLCM / reduction.electrons;

        // Format multiplied half-reactions
        const formatMultiplied = (reaction, mult) => {
            if (mult === 1) return reaction;
            return `${mult} × [${reaction}]`;
        };

        setResult({
            oxidation: {
                ...oxidation,
                multiplier: oxMult,
                multiplied: formatMultiplied(oxidation.balanced, oxMult)
            },
            reduction: {
                ...reduction,
                multiplier: redMult,
                multiplied: formatMultiplied(reduction.balanced, redMult)
            },
            electronLCM,
            steps: [
                `1. Identify half-reactions`,
                `2. Balance each half-reaction for mass and charge`,
                `3. Oxidation: ${oxidation.balanced} (${oxidation.electrons}e⁻)`,
                `4. Reduction: ${reduction.balanced} (${reduction.electrons}e⁻)`,
                `5. Find LCM of electrons: LCM(${oxidation.electrons}, ${reduction.electrons}) = ${electronLCM}`,
                `6. Multiply oxidation by ${oxMult}`,
                `7. Multiply reduction by ${redMult}`,
                `8. Add half-reactions and cancel electrons`
            ]
        });
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Redox Reaction Balancer</h2>
                <p className="calculator-description">Balance redox reactions using half-reaction method</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="edu-row">
                        <div className="input-group">
                            <label className="input-label">Medium</label>
                            <div className="input-wrapper">
                                <select className="calculator-input" value={medium} onChange={(e) => setMedium(e.target.value)}>
                                    <option value="acidic">Acidic Solution</option>
                                    <option value="basic">Basic Solution</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="input-group">
                        <label className="input-label">Oxidation Half-Reaction (loses electrons)</label>
                        <div className="input-wrapper">
                            <select className="calculator-input" value={oxidationIdx} onChange={(e) => setOxidationIdx(parseInt(e.target.value))}>
                                {halfReactions.oxidations.map((hr, i) => (
                                    <option key={hr.id} value={i}>{hr.species}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="input-group">
                        <label className="input-label">Reduction Half-Reaction (gains electrons)</label>
                        <div className="input-wrapper">
                            <select className="calculator-input" value={reductionIdx} onChange={(e) => setReductionIdx(parseInt(e.target.value))}>
                                {halfReactions.reductions.map((hr, i) => (
                                    <option key={hr.id} value={i}>{hr.species}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <button onClick={balance} className="edu-action" style={{ marginTop: '10px' }}>Balance Reaction</button>
                </div>

                {result && (
                    <div className="calculator-results">
                        <div className="edu-grid">
                            <div className="result-card full-width" style={{ background: '#fef3c7' }}>
                                <div className="result-label">Oxidation (loses {result.oxidation.electrons}e⁻)</div>
                                <div className="result-value" style={{ fontFamily: 'serif', fontSize: '1.1em' }}>
                                    {result.oxidation.balanced}
                                </div>
                                {result.oxidation.multiplier > 1 && (
                                    <div className="result-meta">× {result.oxidation.multiplier}</div>
                                )}
                            </div>

                            <div className="result-card full-width" style={{ background: '#dbeafe' }}>
                                <div className="result-label">Reduction (gains {result.reduction.electrons}e⁻)</div>
                                <div className="result-value" style={{ fontFamily: 'serif', fontSize: '1.1em' }}>
                                    {result.reduction.balanced}
                                </div>
                                {result.reduction.multiplier > 1 && (
                                    <div className="result-meta">× {result.reduction.multiplier}</div>
                                )}
                            </div>

                            <div className="result-card primary full-width">
                                <div className="result-label">Electrons Transferred</div>
                                <div className="result-value primary-value">{result.electronLCM} e⁻</div>
                            </div>

                            <div className="result-card full-width">
                                <div className="result-label">Balancing Steps</div>
                                <ol style={{ margin: '10px 0', paddingLeft: '20px', fontSize: '0.85em', lineHeight: '1.8' }}>
                                    {result.steps.map((step, i) => (
                                        <li key={i}>{step.replace(/^\d+\.\s*/, '')}</li>
                                    ))}
                                </ol>
                            </div>
                        </div>
                    </div>
                )}

                <div style={{ marginTop: '20px', padding: '15px', background: '#f5f5f5', borderRadius: '8px', fontSize: '0.85em' }}>
                    <h4 style={{ margin: '0 0 10px 0' }}>Half-Reaction Balancing Rules (Acidic)</h4>
                    <ol style={{ margin: 0, paddingLeft: '20px', lineHeight: '1.6' }}>
                        <li>Balance atoms other than O and H</li>
                        <li>Balance O by adding H₂O</li>
                        <li>Balance H by adding H⁺</li>
                        <li>Balance charge by adding e⁻</li>
                    </ol>
                    <p style={{ marginTop: '10px', color: '#666' }}>
                        <strong>For basic solution:</strong> After balancing in acidic, add OH⁻ to both sides equal to H⁺,
                        then combine H⁺ + OH⁻ → H₂O
                    </p>
                </div>
            </div>
        </div>
    );
};

export default RedoxBalancer;
