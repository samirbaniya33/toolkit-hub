import { useState, useMemo } from 'react';
import './EducationCalculator.css';

/*
 * Geometry2DCalculator
 * --------------------
 * Computes area and perimeter of common 2D shapes, shows the formula used,
 * and draws a labeled SVG diagram of each shape.
 */

const fmt = (n, d = 4) => {
  if (!Number.isFinite(n)) return '—';
  if (Math.abs(n) < 1e-10) return '0';
  return Number(n.toFixed(d)).toString();
};

const numOrNull = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

const SHAPES = [
  { key: 'square', label: 'Square' },
  { key: 'rectangle', label: 'Rectangle' },
  { key: 'triangle', label: 'Triangle' },
  { key: 'circle', label: 'Circle' },
  { key: 'trapezoid', label: 'Trapezoid' },
  { key: 'parallelogram', label: 'Parallelogram' },
  { key: 'rhombus', label: 'Rhombus' },
  { key: 'polygon', label: 'Regular Polygon' },
  { key: 'ellipse', label: 'Ellipse' },
  { key: 'sector', label: 'Circle Sector' },
];

const Geometry2DCalculator = () => {
  const [shape, setShape] = useState('square');

  // Shared inputs (not every shape uses every one)
  const [side, setSide] = useState('5');
  const [width, setWidth] = useState('6');
  const [height, setHeight] = useState('4');
  const [base, setBase] = useState('6');
  const [triMode, setTriMode] = useState('bh'); // 'bh' or 'sss'
  const [triA, setTriA] = useState('3');
  const [triB, setTriB] = useState('4');
  const [triC, setTriC] = useState('5');
  const [radius, setRadius] = useState('10');
  const [trapA, setTrapA] = useState('6');
  const [trapB, setTrapB] = useState('10');
  const [trapH, setTrapH] = useState('4');
  const [paraBase, setParaBase] = useState('6');
  const [paraHeight, setParaHeight] = useState('4');
  const [paraSlant, setParaSlant] = useState('5');
  const [diag1, setDiag1] = useState('8');
  const [diag2, setDiag2] = useState('6');
  const [nSides, setNSides] = useState('6');
  const [polySide, setPolySide] = useState('6');
  const [ellA, setEllA] = useState('8');
  const [ellB, setEllB] = useState('5');
  const [secR, setSecR] = useState('10');
  const [secAngle, setSecAngle] = useState('90');

  const result = useMemo(() => {
    switch (shape) {
      case 'square': {
        const s = numOrNull(side);
        if (s == null || s <= 0) return { error: 'Enter a positive side length' };
        return {
          area: s * s,
          perimeter: 4 * s,
          formulas: ['Area = s²', 'Perimeter = 4s'],
        };
      }
      case 'rectangle': {
        const w = numOrNull(width);
        const h = numOrNull(height);
        if (w == null || h == null || w <= 0 || h <= 0) return { error: 'Enter positive width and height' };
        return {
          area: w * h,
          perimeter: 2 * (w + h),
          formulas: ['Area = w · h', 'Perimeter = 2(w + h)'],
        };
      }
      case 'triangle': {
        if (triMode === 'bh') {
          const b = numOrNull(base);
          const h = numOrNull(height);
          if (b == null || h == null || b <= 0 || h <= 0) return { error: 'Enter positive base and height' };
          return {
            area: 0.5 * b * h,
            perimeter: null,
            formulas: ['Area = ½ · base · height'],
            note: 'Perimeter requires all three side lengths.',
          };
        } else {
          const a = numOrNull(triA);
          const b = numOrNull(triB);
          const c = numOrNull(triC);
          if (a == null || b == null || c == null || a <= 0 || b <= 0 || c <= 0) return { error: 'Enter positive side lengths' };
          if (a + b <= c || a + c <= b || b + c <= a) return { error: 'Triangle inequality violated' };
          const s = (a + b + c) / 2;
          const area = Math.sqrt(s * (s - a) * (s - b) * (s - c));
          return {
            area,
            perimeter: a + b + c,
            formulas: [
              's = (a + b + c) / 2',
              'Area = √[s(s-a)(s-b)(s-c)]   (Heron\'s formula)',
              'Perimeter = a + b + c',
            ],
          };
        }
      }
      case 'circle': {
        const r = numOrNull(radius);
        if (r == null || r <= 0) return { error: 'Enter a positive radius' };
        return {
          area: Math.PI * r * r,
          perimeter: 2 * Math.PI * r,
          formulas: ['Area = π · r²', 'Circumference = 2π · r'],
        };
      }
      case 'trapezoid': {
        const a = numOrNull(trapA);
        const b = numOrNull(trapB);
        const h = numOrNull(trapH);
        if (a == null || b == null || h == null || a <= 0 || b <= 0 || h <= 0) return { error: 'Enter positive values' };
        return {
          area: 0.5 * (a + b) * h,
          perimeter: null,
          formulas: ['Area = ½ · (a + b) · h'],
          note: 'Perimeter requires the two non-parallel (leg) side lengths.',
        };
      }
      case 'parallelogram': {
        const b = numOrNull(paraBase);
        const h = numOrNull(paraHeight);
        const s = numOrNull(paraSlant);
        if (b == null || h == null || s == null || b <= 0 || h <= 0 || s <= 0) return { error: 'Enter positive values' };
        return {
          area: b * h,
          perimeter: 2 * (b + s),
          formulas: ['Area = base · height', 'Perimeter = 2(base + slant side)'],
        };
      }
      case 'rhombus': {
        const p = numOrNull(diag1);
        const q = numOrNull(diag2);
        if (p == null || q == null || p <= 0 || q <= 0) return { error: 'Enter positive diagonals' };
        const side = 0.5 * Math.sqrt(p * p + q * q);
        return {
          area: 0.5 * p * q,
          perimeter: 4 * side,
          formulas: [
            'Area = ½ · d₁ · d₂',
            'Side = ½ · √(d₁² + d₂²)',
            'Perimeter = 4 · side',
          ],
        };
      }
      case 'polygon': {
        const n = parseInt(nSides, 10);
        const s = numOrNull(polySide);
        if (!Number.isFinite(n) || n < 3) return { error: 'n must be at least 3' };
        if (s == null || s <= 0) return { error: 'Enter a positive side length' };
        const apothem = s / (2 * Math.tan(Math.PI / n));
        const perimeter = n * s;
        const area = 0.5 * perimeter * apothem;
        return {
          area,
          perimeter,
          formulas: [
            'Apothem a = s / (2 · tan(π/n))',
            'Perimeter = n · s',
            'Area = ½ · perimeter · apothem',
          ],
          extra: [{ label: 'Apothem', value: apothem }],
        };
      }
      case 'ellipse': {
        const a = numOrNull(ellA);
        const b = numOrNull(ellB);
        if (a == null || b == null || a <= 0 || b <= 0) return { error: 'Enter positive semi-axes' };
        const area = Math.PI * a * b;
        // Ramanujan's approximation for the perimeter of an ellipse
        const h = Math.pow(a - b, 2) / Math.pow(a + b, 2);
        const perimeter = Math.PI * (a + b) * (1 + (3 * h) / (10 + Math.sqrt(4 - 3 * h)));
        return {
          area,
          perimeter,
          formulas: [
            'Area = π · a · b',
            'Perimeter ≈ π(a + b)(1 + 3h / (10 + √(4 − 3h))), h = ((a−b)/(a+b))²',
          ],
          note: 'Perimeter uses Ramanujan\'s second approximation.',
        };
      }
      case 'sector': {
        const r = numOrNull(secR);
        const angleDeg = numOrNull(secAngle);
        if (r == null || r <= 0 || angleDeg == null || angleDeg <= 0) return { error: 'Enter positive radius and angle' };
        const rad = (angleDeg * Math.PI) / 180;
        const area = 0.5 * r * r * rad;
        const arc = r * rad;
        const perimeter = arc + 2 * r;
        return {
          area,
          perimeter,
          formulas: [
            'θ (rad) = angle × π / 180',
            'Arc length = r · θ',
            'Area = ½ · r² · θ',
            'Perimeter = arc + 2r',
          ],
          extra: [{ label: 'Arc length', value: arc }],
        };
      }
      default:
        return { error: 'Unknown shape' };
    }
  }, [
    shape, side, width, height, triMode, base, triA, triB, triC, radius,
    trapA, trapB, trapH, paraBase, paraHeight, paraSlant, diag1, diag2,
    nSides, polySide, ellA, ellB, secR, secAngle,
  ]);

  // --- SVG diagrams per shape ---

  const renderDiagram = () => {
    const vbW = 360;
    const vbH = 260;
    const stroke = '#4b5563';
    const fill = '#f0f9ff';
    const label = '#111827';

    switch (shape) {
      case 'square': {
        const s = numOrNull(side) || 1;
        const px = 160;
        const cx = (vbW - px) / 2;
        const cy = (vbH - px) / 2;
        return (
          <svg viewBox={`0 0 ${vbW} ${vbH}`} style={{ width: '100%', maxWidth: '420px' }}>
            <rect x={cx} y={cy} width={px} height={px} fill={fill} stroke={stroke} strokeWidth="2" />
            <text x={cx + px / 2} y={cy + px + 24} textAnchor="middle" fontSize="14" fontWeight="600" fill={label}>s = {fmt(s, 3)}</text>
            <text x={cx - 12} y={cy + px / 2 + 5} textAnchor="end" fontSize="14" fontWeight="600" fill={label}>s</text>
          </svg>
        );
      }
      case 'rectangle': {
        const w = numOrNull(width) || 1;
        const h = numOrNull(height) || 1;
        const maxDim = Math.max(w, h);
        const scale = 180 / maxDim;
        const pw = w * scale;
        const ph = h * scale;
        const cx = (vbW - pw) / 2;
        const cy = (vbH - ph) / 2;
        return (
          <svg viewBox={`0 0 ${vbW} ${vbH}`} style={{ width: '100%', maxWidth: '420px' }}>
            <rect x={cx} y={cy} width={pw} height={ph} fill={fill} stroke={stroke} strokeWidth="2" />
            <text x={cx + pw / 2} y={cy + ph + 24} textAnchor="middle" fontSize="14" fontWeight="600" fill={label}>w = {fmt(w, 3)}</text>
            <text x={cx - 12} y={cy + ph / 2 + 5} textAnchor="end" fontSize="14" fontWeight="600" fill={label}>h = {fmt(h, 3)}</text>
          </svg>
        );
      }
      case 'triangle': {
        if (triMode === 'bh') {
          const b = numOrNull(base) || 1;
          const h = numOrNull(height) || 1;
          const maxDim = Math.max(b, h);
          const scale = 180 / maxDim;
          const pw = b * scale;
          const ph = h * scale;
          const cx = (vbW - pw) / 2;
          const cy = (vbH - ph) / 2 + ph;
          const apexX = cx + pw / 2;
          const apexY = cy - ph;
          return (
            <svg viewBox={`0 0 ${vbW} ${vbH}`} style={{ width: '100%', maxWidth: '420px' }}>
              <polygon points={`${cx},${cy} ${cx + pw},${cy} ${apexX},${apexY}`} fill={fill} stroke={stroke} strokeWidth="2" />
              <line x1={apexX} y1={apexY} x2={apexX} y2={cy} stroke="#9ca3af" strokeWidth="1.5" strokeDasharray="4,3" />
              <text x={cx + pw / 2} y={cy + 22} textAnchor="middle" fontSize="14" fontWeight="600" fill={label}>base = {fmt(b, 3)}</text>
              <text x={apexX + 8} y={(apexY + cy) / 2} fontSize="14" fontWeight="600" fill={label}>h = {fmt(h, 3)}</text>
            </svg>
          );
        } else {
          const a = numOrNull(triA) || 1;
          const b = numOrNull(triB) || 1;
          const c = numOrNull(triC) || 1;
          // Place side c along bottom, compute apex using law of cosines
          // Triangle with vertices A (left), B (right), C (apex).
          // |AB| = c, |AC| = b, |BC| = a
          const cosA = (b * b + c * c - a * a) / (2 * b * c);
          const ang = Math.acos(Math.max(-1, Math.min(1, cosA)));
          const apexRawX = b * Math.cos(ang);
          const apexRawY = b * Math.sin(ang);
          const width = Math.max(c, apexRawX, Math.abs(apexRawX - c));
          const height = apexRawY;
          const scale = Math.min(200 / width, 160 / height);
          const pw = c * scale;
          const cx = (vbW - pw) / 2;
          const cy = vbH - 60;
          const apexX = cx + apexRawX * scale;
          const apexY = cy - apexRawY * scale;
          return (
            <svg viewBox={`0 0 ${vbW} ${vbH}`} style={{ width: '100%', maxWidth: '420px' }}>
              <polygon points={`${cx},${cy} ${cx + pw},${cy} ${apexX},${apexY}`} fill={fill} stroke={stroke} strokeWidth="2" />
              <text x={cx + pw / 2} y={cy + 22} textAnchor="middle" fontSize="13" fontWeight="600" fill={label}>c = {fmt(c, 2)}</text>
              <text x={(cx + apexX) / 2 - 18} y={(cy + apexY) / 2} fontSize="13" fontWeight="600" fill={label}>b = {fmt(b, 2)}</text>
              <text x={(cx + pw + apexX) / 2 + 8} y={(cy + apexY) / 2} fontSize="13" fontWeight="600" fill={label}>a = {fmt(a, 2)}</text>
            </svg>
          );
        }
      }
      case 'circle': {
        const r = numOrNull(radius) || 1;
        const pr = 90;
        const cx = vbW / 2;
        const cy = vbH / 2;
        return (
          <svg viewBox={`0 0 ${vbW} ${vbH}`} style={{ width: '100%', maxWidth: '420px' }}>
            <circle cx={cx} cy={cy} r={pr} fill={fill} stroke={stroke} strokeWidth="2" />
            <line x1={cx} y1={cy} x2={cx + pr} y2={cy} stroke="#ef4444" strokeWidth="2" />
            <circle cx={cx} cy={cy} r="3" fill="#ef4444" />
            <text x={cx + pr / 2} y={cy - 8} textAnchor="middle" fontSize="14" fontWeight="600" fill={label}>r = {fmt(r, 3)}</text>
          </svg>
        );
      }
      case 'trapezoid': {
        const a = numOrNull(trapA) || 1;
        const b = numOrNull(trapB) || 1;
        const h = numOrNull(trapH) || 1;
        const maxDim = Math.max(a, b, h);
        const scale = 160 / maxDim;
        const pa = a * scale;
        const pb = b * scale;
        const ph = h * scale;
        const cx = vbW / 2;
        const cy = (vbH - ph) / 2 + ph;
        const topY = cy - ph;
        const topLeftX = cx - pa / 2;
        const topRightX = cx + pa / 2;
        const botLeftX = cx - pb / 2;
        const botRightX = cx + pb / 2;
        return (
          <svg viewBox={`0 0 ${vbW} ${vbH}`} style={{ width: '100%', maxWidth: '420px' }}>
            <polygon points={`${topLeftX},${topY} ${topRightX},${topY} ${botRightX},${cy} ${botLeftX},${cy}`} fill={fill} stroke={stroke} strokeWidth="2" />
            <line x1={cx} y1={topY} x2={cx} y2={cy} stroke="#9ca3af" strokeWidth="1.5" strokeDasharray="4,3" />
            <text x={cx} y={topY - 8} textAnchor="middle" fontSize="13" fontWeight="600" fill={label}>a = {fmt(a, 2)}</text>
            <text x={cx} y={cy + 20} textAnchor="middle" fontSize="13" fontWeight="600" fill={label}>b = {fmt(b, 2)}</text>
            <text x={cx + 8} y={(cy + topY) / 2} fontSize="13" fontWeight="600" fill={label}>h = {fmt(h, 2)}</text>
          </svg>
        );
      }
      case 'parallelogram': {
        const b = numOrNull(paraBase) || 1;
        const h = numOrNull(paraHeight) || 1;
        const maxDim = Math.max(b, h);
        const scale = 150 / maxDim;
        const pb = b * scale;
        const ph = h * scale;
        const skew = 40;
        const cx = (vbW - pb - skew) / 2;
        const cy = (vbH - ph) / 2 + ph;
        return (
          <svg viewBox={`0 0 ${vbW} ${vbH}`} style={{ width: '100%', maxWidth: '420px' }}>
            <polygon points={`${cx},${cy} ${cx + pb},${cy} ${cx + pb + skew},${cy - ph} ${cx + skew},${cy - ph}`} fill={fill} stroke={stroke} strokeWidth="2" />
            <line x1={cx + skew} y1={cy - ph} x2={cx + skew} y2={cy} stroke="#9ca3af" strokeWidth="1.5" strokeDasharray="4,3" />
            <text x={cx + pb / 2} y={cy + 22} textAnchor="middle" fontSize="13" fontWeight="600" fill={label}>base = {fmt(b, 2)}</text>
            <text x={cx + skew - 8} y={cy - ph / 2} textAnchor="end" fontSize="13" fontWeight="600" fill={label}>h = {fmt(h, 2)}</text>
          </svg>
        );
      }
      case 'rhombus': {
        const p = numOrNull(diag1) || 1;
        const q = numOrNull(diag2) || 1;
        const maxDim = Math.max(p, q);
        const scale = 160 / maxDim;
        const pp = p * scale;
        const qq = q * scale;
        const cx = vbW / 2;
        const cy = vbH / 2;
        return (
          <svg viewBox={`0 0 ${vbW} ${vbH}`} style={{ width: '100%', maxWidth: '420px' }}>
            <polygon points={`${cx},${cy - qq / 2} ${cx + pp / 2},${cy} ${cx},${cy + qq / 2} ${cx - pp / 2},${cy}`} fill={fill} stroke={stroke} strokeWidth="2" />
            <line x1={cx - pp / 2} y1={cy} x2={cx + pp / 2} y2={cy} stroke="#9ca3af" strokeWidth="1.5" strokeDasharray="4,3" />
            <line x1={cx} y1={cy - qq / 2} x2={cx} y2={cy + qq / 2} stroke="#9ca3af" strokeWidth="1.5" strokeDasharray="4,3" />
            <text x={cx + pp / 2 + 8} y={cy + 5} fontSize="13" fontWeight="600" fill={label}>d₁ = {fmt(p, 2)}</text>
            <text x={cx + 8} y={cy - qq / 2 - 4} fontSize="13" fontWeight="600" fill={label}>d₂ = {fmt(q, 2)}</text>
          </svg>
        );
      }
      case 'polygon': {
        const n = Math.max(3, parseInt(nSides, 10) || 3);
        const s = numOrNull(polySide) || 1;
        const R = s / (2 * Math.sin(Math.PI / n));
        const scale = 100 / R;
        const pr = R * scale;
        const cx = vbW / 2;
        const cy = vbH / 2;
        const points = [];
        for (let i = 0; i < n; i++) {
          const ang = -Math.PI / 2 + (2 * Math.PI * i) / n;
          points.push(`${cx + pr * Math.cos(ang)},${cy + pr * Math.sin(ang)}`);
        }
        return (
          <svg viewBox={`0 0 ${vbW} ${vbH}`} style={{ width: '100%', maxWidth: '420px' }}>
            <polygon points={points.join(' ')} fill={fill} stroke={stroke} strokeWidth="2" />
            <text x={cx} y={cy + pr + 22} textAnchor="middle" fontSize="13" fontWeight="600" fill={label}>n = {n}, side s = {fmt(s, 2)}</text>
          </svg>
        );
      }
      case 'ellipse': {
        const a = numOrNull(ellA) || 1;
        const b = numOrNull(ellB) || 1;
        const maxDim = Math.max(a, b);
        const scale = 120 / maxDim;
        const pa = a * scale;
        const pb = b * scale;
        const cx = vbW / 2;
        const cy = vbH / 2;
        return (
          <svg viewBox={`0 0 ${vbW} ${vbH}`} style={{ width: '100%', maxWidth: '420px' }}>
            <ellipse cx={cx} cy={cy} rx={pa} ry={pb} fill={fill} stroke={stroke} strokeWidth="2" />
            <line x1={cx} y1={cy} x2={cx + pa} y2={cy} stroke="#ef4444" strokeWidth="2" />
            <line x1={cx} y1={cy} x2={cx} y2={cy - pb} stroke="#3b82f6" strokeWidth="2" />
            <text x={cx + pa / 2} y={cy - 6} textAnchor="middle" fontSize="13" fontWeight="600" fill={label}>a = {fmt(a, 2)}</text>
            <text x={cx + 8} y={cy - pb / 2} fontSize="13" fontWeight="600" fill={label}>b = {fmt(b, 2)}</text>
          </svg>
        );
      }
      case 'sector': {
        const r = numOrNull(secR) || 1;
        const angleDeg = numOrNull(secAngle) || 1;
        const pr = 100;
        const cx = vbW / 2;
        const cy = vbH / 2 + 20;
        const rad = (Math.min(angleDeg, 359.9) * Math.PI) / 180;
        const x2 = cx + pr * Math.cos(-rad / 2 - Math.PI / 2);
        const y2 = cy + pr * Math.sin(-rad / 2 - Math.PI / 2);
        const x3 = cx + pr * Math.cos(rad / 2 - Math.PI / 2);
        const y3 = cy + pr * Math.sin(rad / 2 - Math.PI / 2);
        const largeArc = angleDeg > 180 ? 1 : 0;
        return (
          <svg viewBox={`0 0 ${vbW} ${vbH}`} style={{ width: '100%', maxWidth: '420px' }}>
            <path d={`M ${cx} ${cy} L ${x2} ${y2} A ${pr} ${pr} 0 ${largeArc} 1 ${x3} ${y3} Z`} fill={fill} stroke={stroke} strokeWidth="2" />
            <text x={cx} y={cy + 20} textAnchor="middle" fontSize="13" fontWeight="600" fill={label}>θ = {fmt(angleDeg, 2)}°</text>
            <text x={cx + 10} y={cy - 30} fontSize="13" fontWeight="600" fill={label}>r = {fmt(r, 2)}</text>
          </svg>
        );
      }
      default:
        return null;
    }
  };

  // Input fields per shape
  const renderInputs = () => {
    const inputStyle = { };
    switch (shape) {
      case 'square':
        return (
          <div className="input-group">
            <label className="input-label">Side length (s)</label>
            <div className="input-wrapper">
              <input className="calculator-input" type="number" value={side} onChange={(e) => setSide(e.target.value)} placeholder="5" />
            </div>
          </div>
        );
      case 'rectangle':
        return (
          <>
            <div className="input-group">
              <label className="input-label">Width (w)</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={width} onChange={(e) => setWidth(e.target.value)} placeholder="6" />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Height (h)</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={height} onChange={(e) => setHeight(e.target.value)} placeholder="4" />
              </div>
            </div>
          </>
        );
      case 'triangle':
        return (
          <>
            <div style={{
              display: 'inline-flex',
              border: '1px solid #e5e7eb',
              borderRadius: '10px',
              overflow: 'hidden',
              gridColumn: '1 / -1',
              alignSelf: 'flex-start',
            }}>
              <button onClick={() => setTriMode('bh')} style={{
                padding: '10px 16px', border: 'none',
                background: triMode === 'bh' ? '#4b5563' : 'transparent',
                color: triMode === 'bh' ? '#fff' : '#6b7280',
                cursor: 'pointer', fontWeight: 600, fontSize: '13px'
              }}>Base & Height</button>
              <button onClick={() => setTriMode('sss')} style={{
                padding: '10px 16px', border: 'none',
                background: triMode === 'sss' ? '#4b5563' : 'transparent',
                color: triMode === 'sss' ? '#fff' : '#6b7280',
                cursor: 'pointer', fontWeight: 600, fontSize: '13px'
              }}>Three Sides (Heron)</button>
            </div>
            {triMode === 'bh' ? (
              <>
                <div className="input-group">
                  <label className="input-label">Base</label>
                  <div className="input-wrapper">
                    <input className="calculator-input" type="number" value={base} onChange={(e) => setBase(e.target.value)} placeholder="6" />
                  </div>
                </div>
                <div className="input-group">
                  <label className="input-label">Height</label>
                  <div className="input-wrapper">
                    <input className="calculator-input" type="number" value={height} onChange={(e) => setHeight(e.target.value)} placeholder="4" />
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="input-group">
                  <label className="input-label">Side a</label>
                  <div className="input-wrapper">
                    <input className="calculator-input" type="number" value={triA} onChange={(e) => setTriA(e.target.value)} placeholder="3" />
                  </div>
                </div>
                <div className="input-group">
                  <label className="input-label">Side b</label>
                  <div className="input-wrapper">
                    <input className="calculator-input" type="number" value={triB} onChange={(e) => setTriB(e.target.value)} placeholder="4" />
                  </div>
                </div>
                <div className="input-group">
                  <label className="input-label">Side c</label>
                  <div className="input-wrapper">
                    <input className="calculator-input" type="number" value={triC} onChange={(e) => setTriC(e.target.value)} placeholder="5" />
                  </div>
                </div>
              </>
            )}
          </>
        );
      case 'circle':
        return (
          <div className="input-group">
            <label className="input-label">Radius (r)</label>
            <div className="input-wrapper">
              <input className="calculator-input" type="number" value={radius} onChange={(e) => setRadius(e.target.value)} placeholder="10" />
            </div>
          </div>
        );
      case 'trapezoid':
        return (
          <>
            <div className="input-group">
              <label className="input-label">Parallel side a</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={trapA} onChange={(e) => setTrapA(e.target.value)} placeholder="6" />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Parallel side b</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={trapB} onChange={(e) => setTrapB(e.target.value)} placeholder="10" />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Height (h)</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={trapH} onChange={(e) => setTrapH(e.target.value)} placeholder="4" />
              </div>
            </div>
          </>
        );
      case 'parallelogram':
        return (
          <>
            <div className="input-group">
              <label className="input-label">Base</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={paraBase} onChange={(e) => setParaBase(e.target.value)} placeholder="6" />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Height</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={paraHeight} onChange={(e) => setParaHeight(e.target.value)} placeholder="4" />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Slant side</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={paraSlant} onChange={(e) => setParaSlant(e.target.value)} placeholder="5" />
              </div>
            </div>
          </>
        );
      case 'rhombus':
        return (
          <>
            <div className="input-group">
              <label className="input-label">Diagonal d₁</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={diag1} onChange={(e) => setDiag1(e.target.value)} placeholder="8" />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Diagonal d₂</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={diag2} onChange={(e) => setDiag2(e.target.value)} placeholder="6" />
              </div>
            </div>
          </>
        );
      case 'polygon':
        return (
          <>
            <div className="input-group">
              <label className="input-label">Number of sides (n)</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" min="3" value={nSides} onChange={(e) => setNSides(e.target.value)} placeholder="6" />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Side length (s)</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={polySide} onChange={(e) => setPolySide(e.target.value)} placeholder="6" />
              </div>
            </div>
          </>
        );
      case 'ellipse':
        return (
          <>
            <div className="input-group">
              <label className="input-label">Semi-major axis (a)</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={ellA} onChange={(e) => setEllA(e.target.value)} placeholder="8" />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Semi-minor axis (b)</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={ellB} onChange={(e) => setEllB(e.target.value)} placeholder="5" />
              </div>
            </div>
          </>
        );
      case 'sector':
        return (
          <>
            <div className="input-group">
              <label className="input-label">Radius (r)</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={secR} onChange={(e) => setSecR(e.target.value)} placeholder="10" />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Angle (degrees)</label>
              <div className="input-wrapper">
                <input className="calculator-input" type="number" value={secAngle} onChange={(e) => setSecAngle(e.target.value)} placeholder="90" />
                <span className="input-suffix">°</span>
              </div>
            </div>
          </>
        );
      default:
        return null;
    }
  };

  // Example presets
  const loadExample = (cfg) => {
    setShape(cfg.shape);
    if (cfg.side != null) setSide(String(cfg.side));
    if (cfg.width != null) setWidth(String(cfg.width));
    if (cfg.height != null) setHeight(String(cfg.height));
    if (cfg.radius != null) setRadius(String(cfg.radius));
    if (cfg.triMode) setTriMode(cfg.triMode);
    if (cfg.triA != null) setTriA(String(cfg.triA));
    if (cfg.triB != null) setTriB(String(cfg.triB));
    if (cfg.triC != null) setTriC(String(cfg.triC));
    if (cfg.nSides != null) setNSides(String(cfg.nSides));
    if (cfg.polySide != null) setPolySide(String(cfg.polySide));
  };

  return (
    <div className="edu-calculator">
      <div className="calculator-header">
        <h2>2D Geometry Calculator</h2>
        <p className="calculator-description">
          Compute area and perimeter of common 2D shapes with formulas and diagrams
        </p>
      </div>

      <div className="calculator-body">
        <div className="calculator-inputs">
          {/* Shape selector grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))',
            gap: '8px',
            gridColumn: '1 / -1',
          }}>
            {SHAPES.map((s) => (
              <button
                key={s.key}
                onClick={() => setShape(s.key)}
                style={{
                  padding: '10px 12px',
                  border: '1px solid #e5e7eb',
                  borderRadius: '10px',
                  background: shape === s.key ? '#4b5563' : '#f9fafb',
                  color: shape === s.key ? '#fff' : '#374151',
                  cursor: 'pointer',
                  fontSize: '13px',
                  fontWeight: 600,
                }}
              >
                {s.label}
              </button>
            ))}
          </div>

          {renderInputs()}
        </div>

        <div className="calculator-results">
          {result.error ? (
            <div style={{
              background: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#ef4444',
              padding: '16px',
              borderRadius: '12px',
              fontWeight: 600,
            }}>
              {result.error}
            </div>
          ) : (
            <>
              {/* Diagram */}
              <div style={{
                background: '#fff',
                border: '1px solid #e5e7eb',
                borderRadius: '12px',
                padding: '20px',
                textAlign: 'center',
              }}>
                {renderDiagram()}
              </div>

              {/* Stats */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                gap: '12px',
                marginTop: '16px',
              }}>
                <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '16px', textAlign: 'center' }}>
                  <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>Area</div>
                  <div style={{ fontSize: '24px', fontWeight: 700, color: '#111827', marginTop: '4px' }}>{fmt(result.area)}</div>
                </div>
                <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '16px', textAlign: 'center' }}>
                  <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>
                    {shape === 'circle' ? 'Circumference' : 'Perimeter'}
                  </div>
                  <div style={{ fontSize: '24px', fontWeight: 700, color: '#111827', marginTop: '4px' }}>
                    {result.perimeter == null ? '—' : fmt(result.perimeter)}
                  </div>
                </div>
                {result.extra && result.extra.map((e, i) => (
                  <div key={i} style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '16px', textAlign: 'center' }}>
                    <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>{e.label}</div>
                    <div style={{ fontSize: '24px', fontWeight: 700, color: '#111827', marginTop: '4px' }}>{fmt(e.value)}</div>
                  </div>
                ))}
              </div>

              {/* Formulas */}
              <div style={{
                background: '#f9fafb',
                border: '1px solid #e5e7eb',
                borderRadius: '12px',
                padding: '16px',
                marginTop: '16px',
              }}>
                <div style={{ fontSize: '13px', color: '#6b7280', fontWeight: 700, textTransform: 'uppercase', marginBottom: '8px' }}>
                  Formulas used
                </div>
                <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '14px', lineHeight: '1.8', color: '#374151', fontFamily: 'monospace' }}>
                  {result.formulas.map((f, i) => <li key={i}>{f}</li>)}
                </ul>
                {result.note && (
                  <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '8px', fontStyle: 'italic' }}>{result.note}</div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <div className="quick-examples">
        <p className="examples-title">Quick examples:</p>
        <div className="examples-grid">
          <button className="example-button" onClick={() => loadExample({ shape: 'square', side: 5 })}>Square 5×5</button>
          <button className="example-button" onClick={() => loadExample({ shape: 'circle', radius: 10 })}>Circle r=10</button>
          <button className="example-button" onClick={() => loadExample({ shape: 'triangle', triMode: 'sss', triA: 3, triB: 4, triC: 5 })}>Triangle 3-4-5</button>
          <button className="example-button" onClick={() => loadExample({ shape: 'polygon', nSides: 6, polySide: 6 })}>Hexagon side 6</button>
          <button className="example-button" onClick={() => loadExample({ shape: 'rectangle', width: 8, height: 3 })}>Rectangle 8×3</button>
          <button className="example-button" onClick={() => loadExample({ shape: 'ellipse' })}>Ellipse a=8, b=5</button>
        </div>
      </div>
    </div>
  );
};

export default Geometry2DCalculator;
