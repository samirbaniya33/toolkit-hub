import { useState, useEffect } from 'react';
import './UnitConverter.css'; // Reusing styles
import { useSettings } from '../contexts/SettingsContext';

const PriceUnitComparator = () => {
    const { currencySymbol } = useSettings();
    const [item1Price, setItem1Price] = useState('');
    const [item1Qty, setItem1Qty] = useState('');
    const [item1Unit, setItem1Unit] = useState('g');

    const [item2Price, setItem2Price] = useState('');
    const [item2Qty, setItem2Qty] = useState('');
    const [item2Unit, setItem2Unit] = useState('g');

    const [result, setResult] = useState(null);

    const units = {
        g: 1,
        kg: 1000,
        ml: 1,
        L: 1000,
        pcs: 1,
        oz: 28.3495,
        lb: 453.592
    };

    useEffect(() => {
        calculate();
    }, [item1Price, item1Qty, item1Unit, item2Price, item2Qty, item2Unit]);

    const calculate = () => {
        const p1 = parseFloat(item1Price);
        const q1 = parseFloat(item1Qty);
        const p2 = parseFloat(item2Price);
        const q2 = parseFloat(item2Qty);

        if (!p1 || !q1 || !p2 || !q2) {
            setResult(null);
            return;
        }

        // Normalize to base unit (g/ml/pcs)
        const normalizedQ1 = q1 * units[item1Unit];
        const normalizedQ2 = q2 * units[item2Unit];

        // Calculate price per base unit
        const ppu1 = p1 / normalizedQ1;
        const ppu2 = p2 / normalizedQ2;

        let cheaperItem = '';
        let savings = 0;
        let percent = 0;

        if (ppu1 < ppu2) {
            cheaperItem = 'Item 1';
            percent = ((ppu2 - ppu1) / ppu2) * 100;
            // How much cheaper?
            // If we bought equivalent of Q2 at P1 rate:
            // cost = normalizedQ2 * ppu1
            // savings = p2 - cost
            savings = (normalizedQ2 * ppu2) - (normalizedQ2 * ppu1); // p2 - (normalizedQ2 * ppu1)
        } else {
            cheaperItem = 'Item 2';
            percent = ((ppu1 - ppu2) / ppu1) * 100;
            savings = (normalizedQ1 * ppu1) - (normalizedQ1 * ppu2);
        }

        setResult({
            ppu1,
            ppu2,
            cheaperItem,
            percent,
            savings
        });
    };

    const renderItem = (label, price, setPrice, qty, setQty, unit, setUnit, ppu, isWinner) => (
        <div style={{
            background: isWinner ? '#f0fdf4' : '#f9fafb',
            border: isWinner ? '2px solid #4CAF50' : '1px solid #e5e7eb',
            borderRadius: '12px',
            padding: '20px'
        }}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: 600, color: '#1f2937' }}>{label}</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div>
                    <label style={{ fontSize: '12px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '6px', display: 'block' }}>Price (₹)</label>
                    <input
                        type="number"
                        placeholder="e.g. 120"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        style={{
                            width: '100%',
                            padding: '12px 14px',
                            border: '1px solid #e5e7eb',
                            borderRadius: '8px',
                            fontSize: '16px',
                            fontWeight: 600,
                            color: '#111827',
                            boxSizing: 'border-box'
                        }}
                    />
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <div style={{ flex: 2 }}>
                        <label style={{ fontSize: '12px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '6px', display: 'block' }}>Quantity</label>
                        <input
                            type="number"
                            placeholder="e.g. 500"
                            value={qty}
                            onChange={(e) => setQty(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '12px 14px',
                                border: '1px solid #e5e7eb',
                                borderRadius: '8px',
                                fontSize: '16px',
                                fontWeight: 600,
                                color: '#111827',
                                boxSizing: 'border-box'
                            }}
                        />
                    </div>
                    <div style={{ flex: 1 }}>
                        <label style={{ fontSize: '12px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '6px', display: 'block' }}>Unit</label>
                        <select
                            value={unit}
                            onChange={(e) => setUnit(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '12px 8px',
                                border: '1px solid #e5e7eb',
                                borderRadius: '8px',
                                fontSize: '14px',
                                fontWeight: 600,
                                color: '#111827',
                                background: '#fff',
                                cursor: 'pointer'
                            }}
                        >
                            {Object.keys(units).map(u => <option key={u} value={u}>{u}</option>)}
                        </select>
                    </div>
                </div>
                {ppu !== null && (
                    <div style={{ marginTop: '4px', fontSize: '14px', color: '#374151' }}>
                        Price per unit: <strong>{currencySymbol}{ppu.toFixed(4)} / base unit</strong>
                    </div>
                )}
            </div>
        </div>
    );

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Price Per Unit Comparator</h2>
                <p className="calculator-description">Find the best deal by comparing prices across different sizes and units.</p>
            </div>

            <div className="calculator-body">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {renderItem('Item 1', item1Price, setItem1Price, item1Qty, setItem1Qty, item1Unit, setItem1Unit, result?.ppu1 ?? null, result?.cheaperItem === 'Item 1')}
                    {renderItem('Item 2', item2Price, setItem2Price, item2Qty, setItem2Qty, item2Unit, setItem2Unit, result?.ppu2 ?? null, result?.cheaperItem === 'Item 2')}
                </div>

                {/* Result */}
                {result ? (
                    <div style={{
                        textAlign: 'center',
                        padding: '20px',
                        background: '#f9fafb',
                        border: '1px solid #e5e7eb',
                        borderRadius: '12px',
                        marginTop: '16px'
                    }}>
                        <div style={{ fontSize: '20px', fontWeight: 700, color: '#111827', marginBottom: '8px' }}>
                            {result.cheaperItem} is the better deal
                        </div>
                        <div style={{ fontSize: '15px', color: '#6b7280' }}>
                            You save <strong>{result.percent.toFixed(1)}%</strong> compared to the other item
                        </div>
                    </div>
                ) : (
                    <div style={{ textAlign: 'center', padding: '20px', color: '#9ca3af', fontSize: '14px' }}>
                        Enter price and quantity for both items to compare.
                    </div>
                )}
            </div>
        </div>
    );
};

export default PriceUnitComparator;
