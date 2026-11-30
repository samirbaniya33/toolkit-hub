import { useMemo } from 'react';

const BENCHMARKS = [
  { key: 'nifty', label: 'Nifty 50', rate: 14.5, color: '#2563eb' },
  { key: 'sp500', label: 'S&P 500', rate: 11.5, color: '#7c3aed' },
  { key: 'gold', label: 'Gold', rate: 11, color: '#d97706' },
  { key: 'fd', label: 'FD', rate: 6.5, color: '#6b7280' },
  { key: 'inflation', label: 'Inflation', rate: 6.2, color: '#ef4444', dashed: true },
];

/**
 * BenchmarkComparisonChart
 *
 * Props:
 * - investmentAmount: total invested (number)
 * - finalValue: maturity/final value (number)
 * - years: investment duration in years (number)
 * - monthlyInvestment: (optional) for SIP-type, monthly amount
 * - mode: 'lumpsum' | 'sip' (default: 'lumpsum')
 * - label: (optional) label for user's line (default: 'Your Investment')
 */
const BenchmarkComparisonChart = ({
  investmentAmount,
  finalValue,
  years,
  monthlyInvestment = 0,
  mode = 'lumpsum',
  label = 'Your Investment'
}) => {
  const data = useMemo(() => {
    if (!years || years <= 0 || !investmentAmount) return null;

    const yearCount = Math.ceil(years);
    const points = []; // Each: { year, user, nifty, sp500, gold, fd, inflation, invested }

    for (let y = 0; y <= yearCount; y++) {
      const point = { year: y };

      // User's investment - interpolate linearly between 0 and finalValue
      if (y === 0) {
        point.user = mode === 'sip' ? 0 : investmentAmount;
        point.invested = mode === 'sip' ? 0 : investmentAmount;
      } else if (y === yearCount) {
        point.user = finalValue;
        point.invested = investmentAmount;
      } else {
        // Interpolate user value
        const fraction = y / yearCount;
        if (mode === 'sip' && monthlyInvestment > 0) {
          // SIP: calculate actual value at year y
          const months = y * 12;
          const userRate = finalValue > investmentAmount
            ? Math.pow(finalValue / investmentAmount, 1 / years) - 1
            : 0.1;
          const monthlyRate = userRate / 12;
          if (monthlyRate > 0) {
            point.user = monthlyInvestment * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate);
          } else {
            point.user = monthlyInvestment * months;
          }
          point.invested = monthlyInvestment * months;
        } else {
          // Lumpsum: compound from invested amount
          const userCAGR = Math.pow(finalValue / investmentAmount, 1 / years) - 1;
          point.user = investmentAmount * Math.pow(1 + userCAGR, y);
          point.invested = investmentAmount;
        }
      }

      // Benchmarks
      BENCHMARKS.forEach(b => {
        if (mode === 'sip' && monthlyInvestment > 0) {
          const months = y * 12;
          const monthlyRate = b.rate / 100 / 12;
          if (months === 0) {
            point[b.key] = 0;
          } else {
            point[b.key] = monthlyInvestment * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate);
          }
        } else {
          point[b.key] = investmentAmount * Math.pow(1 + b.rate / 100, y);
        }
      });

      points.push(point);
    }

    return points;
  }, [investmentAmount, finalValue, years, monthlyInvestment, mode]);

  if (!data || data.length < 2) return null;

  // Chart dimensions
  const width = 600;
  const height = 300;
  const padLeft = 70;
  const padRight = 20;
  const padTop = 20;
  const padBottom = 40;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  // Find max value across all lines
  const allValues = data.flatMap(p =>
    [p.user, ...BENCHMARKS.map(b => p[b.key])].filter(v => isFinite(v))
  );
  const maxVal = Math.max(...allValues) * 1.05;
  const minVal = 0;

  const xScale = (year) => padLeft + (year / (data.length - 1)) * chartW;
  const yScale = (val) => padTop + chartH - ((val - minVal) / (maxVal - minVal)) * chartH;

  const makePath = (key) => {
    return data.map((p, i) => {
      const x = xScale(i);
      const y = yScale(p[key]);
      return `${i === 0 ? 'M' : 'L'}${x},${y}`;
    }).join(' ');
  };

  // Y-axis labels
  const yTicks = 5;
  const yLabels = [];
  for (let i = 0; i <= yTicks; i++) {
    const val = minVal + (maxVal - minVal) * (i / yTicks);
    yLabels.push(val);
  }

  const formatValue = (val) => {
    if (val >= 10000000) return (val / 10000000).toFixed(1) + 'Cr';
    if (val >= 100000) return (val / 100000).toFixed(1) + 'L';
    if (val >= 1000) return (val / 1000).toFixed(1) + 'K';
    return val.toFixed(0);
  };

  return (
    <div style={{
      background: '#fff',
      border: '1px solid #e5e7eb',
      borderRadius: '12px',
      padding: '20px',
      marginTop: '16px'
    }}>
      <h3 style={{
        fontSize: '16px',
        fontWeight: 600,
        color: '#1f2937',
        marginBottom: '16px'
      }}>
        Benchmark Comparison
      </h3>

      <div style={{ overflowX: 'auto' }}>
        <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', maxWidth: '600px', height: 'auto' }}>
          {/* Grid lines */}
          {yLabels.map((val, i) => (
            <g key={i}>
              <line
                x1={padLeft} y1={yScale(val)}
                x2={width - padRight} y2={yScale(val)}
                stroke="#f3f4f6" strokeWidth="1"
              />
              <text
                x={padLeft - 8} y={yScale(val) + 4}
                textAnchor="end"
                fontSize="10" fill="#9ca3af"
              >
                {formatValue(val)}
              </text>
            </g>
          ))}

          {/* X-axis labels */}
          {data.map((p, i) => {
            if (data.length <= 10 || i % Math.ceil(data.length / 8) === 0 || i === data.length - 1) {
              return (
                <text
                  key={i}
                  x={xScale(i)} y={height - 8}
                  textAnchor="middle"
                  fontSize="10" fill="#9ca3af"
                >
                  Yr {p.year}
                </text>
              );
            }
            return null;
          })}

          {/* Benchmark lines */}
          {BENCHMARKS.map(b => (
            <path
              key={b.key}
              d={makePath(b.key)}
              fill="none"
              stroke={b.color}
              strokeWidth="1.5"
              strokeDasharray={b.dashed ? '6,3' : 'none'}
              opacity="0.7"
            />
          ))}

          {/* User's investment line — thick, on top */}
          <path
            d={makePath('user')}
            fill="none"
            stroke="#111827"
            strokeWidth="3"
          />
        </svg>
      </div>

      {/* Legend */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '12px',
        marginTop: '14px',
        justifyContent: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <div style={{ width: '20px', height: '3px', background: '#111827', borderRadius: '2px' }} />
          <span style={{ fontSize: '12px', fontWeight: 600, color: '#111827' }}>{label}</span>
        </div>
        {BENCHMARKS.map(b => (
          <div key={b.key} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <div style={{
              width: '20px',
              height: '3px',
              background: b.color,
              borderRadius: '2px',
              opacity: 0.7,
              ...(b.dashed ? { backgroundImage: `repeating-linear-gradient(90deg, ${b.color} 0px, ${b.color} 4px, transparent 4px, transparent 7px)`, background: 'none' } : {})
            }} />
            <span style={{ fontSize: '12px', color: '#6b7280' }}>{b.label} ({b.rate}%)</span>
          </div>
        ))}
      </div>

      <p style={{ fontSize: '11px', color: '#9ca3af', textAlign: 'center', marginTop: '10px' }}>
        Based on historical average returns. Past performance does not guarantee future results.
      </p>
    </div>
  );
};

export default BenchmarkComparisonChart;
