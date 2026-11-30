import { useState, useCallback } from 'react';
import './EducationCalculator.css';

const FIRST_NAMES = ['John', 'Jane', 'Robert', 'Emily', 'Michael', 'Sarah', 'David', 'Emma', 'James', 'Olivia', 'William', 'Sophia', 'Alexander', 'Isabella', 'Daniel', 'Mia', 'Matthew', 'Charlotte', 'Andrew', 'Amelia'];
const LAST_NAMES = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Martinez', 'Wilson', 'Anderson', 'Taylor', 'Thomas', 'Moore', 'Jackson', 'Martin', 'Lee', 'Thompson', 'White', 'Harris'];
const STREETS = ['Main St', 'Oak Ave', 'Maple Dr', 'Cedar Ln', 'Pine Rd', 'Elm Blvd', 'Park Way', 'Lake View', 'River Rd', 'Hill St', 'Valley Dr', 'Forest Ave'];
const CITIES = ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'San Diego', 'Dallas', 'Seattle', 'Denver', 'Boston', 'Atlanta', 'Miami', 'Portland', 'Austin'];
const COMPANIES = ['Acme Corp', 'Globex', 'Initech', 'Umbrella Inc', 'Stark Industries', 'Wayne Enterprises', 'Cyberdyne', 'Oscorp', 'LexCorp', 'Aperture Science'];
const DOMAINS = ['gmail.com', 'yahoo.com', 'outlook.com', 'example.com', 'test.org', 'company.io', 'mail.net'];
const PRODUCTS = ['Wireless Headphones', 'Smart Watch', 'Laptop Stand', 'USB-C Hub', 'Mechanical Keyboard', 'Gaming Mouse', 'Monitor Light', 'Webcam HD', 'Bluetooth Speaker', 'Phone Case', 'Power Bank', 'Tablet Cover'];
const CATEGORIES = ['Electronics', 'Clothing', 'Home & Garden', 'Sports', 'Books', 'Toys', 'Health', 'Automotive', 'Food', 'Beauty'];
const JOB_TITLES = ['Software Engineer', 'Product Manager', 'Data Analyst', 'UX Designer', 'DevOps Engineer', 'Marketing Manager', 'Sales Representative', 'HR Specialist', 'Account Manager', 'Project Manager'];
const DEPARTMENTS = ['Engineering', 'Marketing', 'Sales', 'HR', 'Finance', 'Operations', 'Legal', 'Customer Support'];
const COLORS = ['Red', 'Blue', 'Green', 'Black', 'White', 'Gray', 'Navy', 'Purple', 'Orange', 'Pink'];
const LOREM_WORDS = ['lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit', 'sed', 'do', 'eiusmod', 'tempor', 'incididunt', 'ut', 'labore', 'et', 'dolore', 'magna', 'aliqua'];

const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const randItem = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randPhone = () => `+1-${randInt(200, 999)}-${randInt(100, 999)}-${randInt(1000, 9999)}`;
const randZip = () => String(randInt(10000, 99999));
const randUUID = () => 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16); });
const randDate = (startYear = 2020, endYear = 2025) => { const d = new Date(randInt(startYear, endYear), randInt(0, 11), randInt(1, 28)); return d.toISOString().split('T')[0]; };
const randIP = () => `${randInt(1, 255)}.${randInt(0, 255)}.${randInt(0, 255)}.${randInt(1, 254)}`;
const randMAC = () => Array.from({ length: 6 }, () => randInt(0, 255).toString(16).padStart(2, '0')).join(':');
const randLorem = (words = 10) => Array.from({ length: words }, () => randItem(LOREM_WORDS)).join(' ');
const randHex = (len = 8) => Array.from({ length: len }, () => randInt(0, 15).toString(16)).join('');

const FakeDataGenerator = () => {
    const [dataType, setDataType] = useState('person');
    const [count, setCount] = useState(5);
    const [output, setOutput] = useState([]);
    const [copied, setCopied] = useState(false);

    const generatePerson = () => {
        const first = randItem(FIRST_NAMES);
        const last = randItem(LAST_NAMES);
        return {
            name: `${first} ${last}`,
            email: `${first.toLowerCase()}.${last.toLowerCase()}${randInt(1, 99)}@${randItem(DOMAINS)}`,
            phone: randPhone(),
            age: randInt(18, 75),
            address: `${randInt(1, 9999)} ${randItem(STREETS)}, ${randItem(CITIES)}`,
            zipCode: randZip(),
        };
    };

    const generateCompany = () => ({
        name: randItem(COMPANIES) + (Math.random() > 0.5 ? ' LLC' : ' Inc'),
        industry: randItem(['Technology', 'Finance', 'Healthcare', 'Retail', 'Manufacturing']),
        employees: randInt(10, 10000),
        revenue: `$${randInt(1, 999)}M`,
        founded: randInt(1950, 2020),
        website: `https://www.${randItem(COMPANIES).toLowerCase().replace(/\s/g, '')}.com`,
    });

    const generateAddress = () => ({
        street: `${randInt(1, 9999)} ${randItem(STREETS)}`,
        city: randItem(CITIES),
        state: randItem(['CA', 'NY', 'TX', 'FL', 'WA', 'IL', 'PA', 'AZ']),
        zipCode: randZip(),
        country: 'USA',
    });

    const generateCreditCard = () => ({
        number: `4${String(randInt(100000000000000, 999999999999999))}`.slice(0, 16).replace(/(.{4})/g, '$1 ').trim(),
        expiry: `${String(randInt(1, 12)).padStart(2, '0')}/${randInt(25, 30)}`,
        cvv: String(randInt(100, 999)),
        holder: `${randItem(FIRST_NAMES)} ${randItem(LAST_NAMES)}`,
        type: randItem(['Visa', 'Mastercard', 'Amex']),
    });

    const generateProduct = () => ({
        id: randUUID(),
        name: randItem(PRODUCTS),
        price: parseFloat((Math.random() * 500 + 9.99).toFixed(2)),
        category: randItem(CATEGORIES),
        sku: `SKU-${randHex(6).toUpperCase()}`,
        color: randItem(COLORS),
        inStock: Math.random() > 0.2,
        rating: parseFloat((Math.random() * 2 + 3).toFixed(1)),
        reviews: randInt(0, 500),
    });

    const generateUser = () => {
        const first = randItem(FIRST_NAMES);
        const last = randItem(LAST_NAMES);
        return {
            id: randUUID(),
            username: `${first.toLowerCase()}${last.toLowerCase()}${randInt(1, 999)}`,
            email: `${first.toLowerCase()}.${last.toLowerCase()}@${randItem(DOMAINS)}`,
            password: randHex(16),
            avatar: `https://i.pravatar.cc/150?u=${randInt(1, 1000)}`,
            role: randItem(['admin', 'user', 'moderator', 'guest']),
            verified: Math.random() > 0.3,
            createdAt: randDate(2020, 2024),
        };
    };

    const generateJob = () => ({
        id: randUUID(),
        title: randItem(JOB_TITLES),
        department: randItem(DEPARTMENTS),
        company: randItem(COMPANIES),
        location: randItem(CITIES),
        salary: `$${randInt(50, 200)}k`,
        type: randItem(['Full-time', 'Part-time', 'Contract', 'Remote']),
        experience: `${randInt(1, 10)}+ years`,
        postedDate: randDate(2024, 2025),
    });

    const generateTransaction = () => ({
        id: `TXN-${randHex(12).toUpperCase()}`,
        amount: parseFloat((Math.random() * 1000 + 1).toFixed(2)),
        currency: randItem(['USD', 'EUR', 'GBP', 'JPY', 'CAD']),
        status: randItem(['completed', 'pending', 'failed', 'refunded']),
        type: randItem(['purchase', 'refund', 'transfer', 'withdrawal']),
        merchant: randItem(COMPANIES),
        date: randDate(2024, 2025),
        cardLast4: String(randInt(1000, 9999)),
    });

    const generateEvent = () => ({
        id: randUUID(),
        title: `${randItem(['Annual', 'Weekly', 'Monthly', 'Special'])} ${randItem(['Meeting', 'Conference', 'Workshop', 'Webinar', 'Summit'])}`,
        date: randDate(2025, 2026),
        time: `${String(randInt(8, 18)).padStart(2, '0')}:${randItem(['00', '15', '30', '45'])}`,
        location: randItem(CITIES),
        organizer: `${randItem(FIRST_NAMES)} ${randItem(LAST_NAMES)}`,
        attendees: randInt(10, 500),
        category: randItem(['Business', 'Tech', 'Social', 'Education', 'Entertainment']),
    });

    const generateNetwork = () => ({
        ipv4: randIP(),
        ipv6: `2001:0db8:${randHex(4)}:${randHex(4)}::${randHex(4)}`,
        mac: randMAC(),
        subnet: `${randInt(1, 255)}.${randInt(0, 255)}.${randInt(0, 255)}.0/24`,
        gateway: `${randInt(1, 255)}.${randInt(0, 255)}.${randInt(0, 255)}.1`,
        dns: randItem(['8.8.8.8', '1.1.1.1', '9.9.9.9', '208.67.222.222']),
        hostname: `${randItem(['server', 'host', 'node', 'vm'])}-${randHex(4)}`,
    });

    const generateText = () => ({
        sentence: randLorem(randInt(8, 15)).charAt(0).toUpperCase() + randLorem(randInt(8, 15)).slice(1) + '.',
        paragraph: Array.from({ length: randInt(3, 5) }, () => randLorem(randInt(10, 20))).join('. ') + '.',
        words: randLorem(randInt(5, 10)),
        slug: randLorem(randInt(3, 5)).replace(/\s/g, '-'),
    });

    const generateVehicle = () => ({
        vin: randHex(17).toUpperCase(),
        make: randItem(['Toyota', 'Honda', 'Ford', 'BMW', 'Tesla', 'Mercedes', 'Audi', 'Chevrolet']),
        model: randItem(['Sedan', 'SUV', 'Truck', 'Coupe', 'Hatchback', 'Convertible']),
        year: randInt(2015, 2025),
        color: randItem(COLORS),
        mileage: randInt(0, 150000),
        price: randInt(15000, 80000),
        fuelType: randItem(['Gasoline', 'Diesel', 'Electric', 'Hybrid']),
    });

    const handleGenerate = useCallback(() => {
        const generators = {
            person: generatePerson,
            company: generateCompany,
            address: generateAddress,
            creditCard: generateCreditCard,
            product: generateProduct,
            user: generateUser,
            job: generateJob,
            transaction: generateTransaction,
            event: generateEvent,
            network: generateNetwork,
            text: generateText,
            vehicle: generateVehicle,
        };
        const gen = generators[dataType] || generatePerson;
        setOutput(Array.from({ length: count }, gen));
    }, [dataType, count]);

    const handleCopy = () => {
        navigator.clipboard.writeText(JSON.stringify(output, null, 2));
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="edu-calculator">
            <div className="calculator-header">
                <h2>Fake Data Generator</h2>
                <p className="calculator-description">Generate realistic fake data for testing</p>
            </div>
            <div className="calculator-body">
                <div className="calculator-inputs">
                    <div className="edu-row">
                        <div className="input-group">
                            <label className="input-label">Data Type</label>
                            <select className="calculator-input" value={dataType} onChange={(e) => setDataType(e.target.value)}>
                                <option value="person">Person</option>
                                <option value="user">User Account</option>
                                <option value="company">Company</option>
                                <option value="address">Address</option>
                                <option value="creditCard">Credit Card</option>
                                <option value="product">Product</option>
                                <option value="transaction">Transaction</option>
                                <option value="job">Job Listing</option>
                                <option value="event">Event</option>
                                <option value="vehicle">Vehicle</option>
                                <option value="network">Network/IP</option>
                                <option value="text">Lorem Text</option>
                            </select>
                        </div>
                        <div className="input-group">
                            <label className="input-label">Count: {count}</label>
                            <input className="calculator-input" type="range" min="1" max="20" value={count} onChange={(e) => setCount(parseInt(e.target.value))} />
                        </div>
                        <button type="button" className="edu-action" onClick={handleGenerate}>Generate</button>
                    </div>
                </div>
                {output.length > 0 && (
                    <div className="calculator-results">
                        <div className="result-card primary">
                            <div className="result-label">
                                Generated Data ({output.length} items)
                                <button type="button" onClick={handleCopy} style={{ marginLeft: '10px', padding: '4px 12px', fontSize: '12px' }}>{copied ? 'Copied!' : 'Copy JSON'}</button>
                            </div>
                            <div style={{ maxHeight: '400px', overflow: 'auto' }}>
                                {output.map((item, i) => (
                                    <div key={i} style={{ padding: '10px', margin: '5px 0', background: '#f9fafb', borderRadius: '6px', fontFamily: 'monospace', fontSize: '0.85em' }}>
                                        {Object.entries(item).map(([k, v]) => (
                                            <div key={k}><strong>{k}:</strong> {String(v)}</div>
                                        ))}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default FakeDataGenerator;
