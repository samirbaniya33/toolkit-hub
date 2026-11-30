import { useState, useCallback } from 'react';
import './EducationCalculator.css';

const TEMPLATES = {
    user: { id: 1, name: 'John Doe', email: 'john@example.com', age: 28, active: true },
    product: { id: 1, name: 'Widget', price: 29.99, stock: 100, category: 'Electronics' },
    post: { id: 1, title: 'My Post', body: 'Lorem ipsum...', author: 'user_1', created: '2024-01-15' },
    order: { id: 1, customer: 'John', items: [{ product: 'Widget', qty: 2 }], total: 59.98 },
};

const generateValue = (type) => {
    const r = () => Math.random();
    const randInt = (min, max) => Math.floor(r() * (max - min + 1)) + min;
    const randItem = (arr) => arr[Math.floor(r() * arr.length)];
    const names = ['John', 'Jane', 'Bob', 'Alice', 'Charlie', 'Diana'];
    const domains = ['example.com', 'test.org', 'demo.net'];

    switch (type) {
        case 'id': return randInt(1, 9999);
        case 'name': return randItem(names) + ' ' + randItem(['Smith', 'Johnson', 'Williams', 'Brown']);
        case 'email': return randItem(names).toLowerCase() + randInt(1, 99) + '@' + randItem(domains);
        case 'age': return randInt(18, 80);
        case 'boolean': return r() > 0.5;
        case 'price': return parseFloat((r() * 100).toFixed(2));
        case 'stock': return randInt(0, 500);
        case 'date': return new Date(Date.now() - randInt(0, 365) * 86400000).toISOString().split('T')[0];
        case 'text': return 'Lorem ipsum dolor sit amet...';
        default: return 'value';
    }
};

const MockJsonGenerator = () => {
    const [template, setTemplate] = useState('user');
    const [count, setCount] = useState(3);
    const [output, setOutput] = useState('');
    const [copied, setCopied] = useState(false);

    const handleGenerate = useCallback(() => {
        const base = TEMPLATES[template] || TEMPLATES.user;
        const items = [];

        for (let i = 0; i < count; i++) {
            const item = {};
            for (const [key, val] of Object.entries(base)) {
                if (key === 'id') item[key] = i + 1;
                else if (typeof val === 'number' && key.includes('price')) item[key] = generateValue('price');
                else if (typeof val === 'number' && key.includes('age')) item[key] = generateValue('age');
                else if (typeof val === 'number') item[key] = generateValue('stock');
                else if (typeof val === 'boolean') item[key] = generateValue('boolean');
                else if (key.includes('email')) item[key] = generateValue('email');
                else if (key.includes('name') || key.includes('author') || key.includes('customer')) item[key] = generateValue('name');
                else if (key.includes('date') || key.includes('created')) item[key] = generateValue('date');
                else if (Array.isArray(val)) item[key] = val;
                else item[key] = val;
            }
            items.push(item);
        }

        setOutput(JSON.stringify(count === 1 ? items[0] : items, null, 2));
    }, [template, count]);

    const handleCopy = () => {
        navigator.clipboard.writeText(output);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Mock JSON Generator</h2>
                <p className="calculator-description">Generate mock JSON data for testing</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="edu-row">
                        <div className="input-group">
                            <label className="input-label">Template</label>
                            <select className="calculator-input" value={template} onChange={(e) => setTemplate(e.target.value)}>
                                <option value="user">User</option>
                                <option value="product">Product</option>
                                <option value="post">Blog Post</option>
                                <option value="order">Order</option>
                            </select>
                        </div>
                        <div className="input-group">
                            <label className="input-label">Count: {count}</label>
                            <input className="calculator-input" type="range" min="1" max="20" value={count} onChange={(e) => setCount(parseInt(e.target.value))} />
                        </div>
                        <button type="button" className="edu-action" onClick={handleGenerate}>Generate</button>
                    </div>
                </div>
                {output && (
                    <div className="calculator-results">
                        <div className="result-card primary">
                            <div className="result-label">
                                Generated JSON
                                <button type="button" onClick={handleCopy} style={{ marginLeft: '10px', padding: '4px 12px', fontSize: '12px' }}>{copied ? 'Copied!' : 'Copy'}</button>
                            </div>
                            <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'monospace', fontSize: '0.85em', maxHeight: '400px', overflow: 'auto' }}>{output}</pre>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MockJsonGenerator;
