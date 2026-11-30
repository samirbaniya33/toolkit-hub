import { useState, useEffect } from 'react';
import './EducationCalculator.css';

const LogicGateSimulator = () => {
    const [gate, setGate] = useState('AND');
    const [inputA, setInputA] = useState(0);
    const [inputB, setInputB] = useState(0);
    const [output, setOutput] = useState(0);

    useEffect(() => {
        const a = Boolean(inputA);
        const b = Boolean(inputB);

        let result = false;
        switch (gate) {
            case 'AND': result = a && b; break;
            case 'OR': result = a || b; break;
            case 'NOT': result = !a; break;
            case 'XOR': result = a !== b; break;
            case 'NAND': result = !(a && b); break;
            case 'NOR': result = !(a || b); break;
            case 'XNOR': result = a === b; break;
        }

        setOutput(result ? 1 : 0);
    }, [gate, inputA, inputB]);

    const gates = ['AND', 'OR', 'NOT', 'XOR', 'NAND', 'NOR', 'XNOR'];

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Logic Gate Simulator</h2>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="input-group">
                        <label>Gate Type</label>
                        <div className="mode-toggle">
                            {gates.map(g => (
                                <button key={g} className={gate === g ? 'active' : ''} onClick={() => setGate(g)}>{g}</button>
                            ))}
                        </div>
                    </div>
                    <div className="edu-row" style={{ marginTop: '15px' }}>
                        <div className="input-group">
                            <label>Input A</label>
                            <div className="mode-toggle">
                                <button className={inputA === 0 ? 'active' : ''} onClick={() => setInputA(0)}>0</button>
                                <button className={inputA === 1 ? 'active' : ''} onClick={() => setInputA(1)}>1</button>
                            </div>
                        </div>
                        {gate !== 'NOT' && (
                            <div className="input-group">
                                <label>Input B</label>
                                <div className="mode-toggle">
                                    <button className={inputB === 0 ? 'active' : ''} onClick={() => setInputB(0)}>0</button>
                                    <button className={inputB === 1 ? 'active' : ''} onClick={() => setInputB(1)}>1</button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <div className="calculator-results">
                    <div className="result-card primary" style={{ textAlign: 'center' }}>
                        <div className="result-label">{gate} Gate Output</div>
                        <div className="result-value big-number" style={{ fontSize: '3em', color: output ? '#22c55e' : '#ef4444' }}>
                            {output}
                        </div>
                        <div className="result-meta" style={{ marginTop: '10px', fontFamily: 'monospace' }}>
                            {gate === 'NOT' ? `NOT ${inputA} = ${output}` : `${inputA} ${gate} ${inputB} = ${output}`}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LogicGateSimulator;
