import './FinanceMiniChart.css';

const FinanceMiniChart = ({ title, items, valueFormatter }) => {
  if (!items || items.length === 0) return null;

  const maxValue = Math.max(...items.map((item) => Number(item.value) || 0), 1);

  return (
    <div className="finance-mini-chart">
      {title && <h3 className="finance-mini-chart-title">{title}</h3>}
      <div className="finance-mini-chart-track">
        {items.map((item, index) => {
          const numericValue = Number(item.value) || 0;
          const height = Math.max((numericValue / maxValue) * 100, numericValue > 0 ? 4 : 0);
          const displayValue = item.displayValue || (valueFormatter ? valueFormatter(numericValue) : numericValue.toFixed(2));

          return (
            <div className="finance-mini-chart-col" key={`${item.label}-${index}`}>
              <div className="finance-mini-chart-bar-wrap">
                <div
                  className="finance-mini-chart-bar"
                  style={{
                    height: `${height}%`,
                    background: item.color || 'linear-gradient(180deg, #2f80ed 0%, #1c5cb8 100%)',
                  }}
                  title={`${item.label}: ${displayValue}`}
                />
              </div>
              <div className="finance-mini-chart-label">{item.label}</div>
              <div className="finance-mini-chart-value">{displayValue}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default FinanceMiniChart;
