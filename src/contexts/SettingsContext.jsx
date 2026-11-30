import { createContext, useContext, useState, useEffect } from 'react';

const CURRENCIES = {
  INR: { symbol: '₹', code: 'INR', name: 'Indian Rupee', locale: 'en-IN' },
  USD: { symbol: '$', code: 'USD', name: 'US Dollar', locale: 'en-US' },
  EUR: { symbol: '€', code: 'EUR', name: 'Euro', locale: 'de-DE' },
  GBP: { symbol: '£', code: 'GBP', name: 'British Pound', locale: 'en-GB' },
  JPY: { symbol: '¥', code: 'JPY', name: 'Japanese Yen', locale: 'ja-JP' },
  CNY: { symbol: '¥', code: 'CNY', name: 'Chinese Yuan', locale: 'zh-CN' },
  AUD: { symbol: 'A$', code: 'AUD', name: 'Australian Dollar', locale: 'en-AU' },
  CAD: { symbol: 'C$', code: 'CAD', name: 'Canadian Dollar', locale: 'en-CA' },
  AED: { symbol: 'د.إ', code: 'AED', name: 'UAE Dirham', locale: 'ar-AE' },
  SGD: { symbol: 'S$', code: 'SGD', name: 'Singapore Dollar', locale: 'en-SG' },
};

const UNIT_SYSTEMS = {
  metric: { label: 'Metric', temp: '°C', weight: 'kg', distance: 'km', volume: 'L', speed: 'km/h' },
  imperial: { label: 'Imperial', temp: '°F', weight: 'lb', distance: 'mi', volume: 'gal', speed: 'mph' },
};

// Auto-detect currency from browser locale
const detectCurrency = () => {
  try {
    const lang = navigator.language || navigator.userLanguage || 'en-US';
    const region = lang.split('-')[1]?.toUpperCase() || '';
    const langPrefix = lang.split('-')[0]?.toLowerCase() || '';

    const regionMap = {
      IN: 'INR', US: 'USD', GB: 'GBP', AU: 'AUD', CA: 'CAD',
      JP: 'JPY', CN: 'CNY', AE: 'AED', SG: 'SGD',
      DE: 'EUR', FR: 'EUR', IT: 'EUR', ES: 'EUR', NL: 'EUR', PT: 'EUR',
      AT: 'EUR', BE: 'EUR', FI: 'EUR', IE: 'EUR', GR: 'EUR',
    };

    if (regionMap[region]) return regionMap[region];
    if (['ja'].includes(langPrefix)) return 'JPY';
    if (['zh'].includes(langPrefix)) return 'CNY';
    if (['hi', 'ta', 'te', 'kn', 'ml', 'mr', 'gu', 'bn', 'pa'].includes(langPrefix)) return 'INR';
    return 'USD';
  } catch {
    return 'USD';
  }
};

// Auto-detect unit system
const detectUnitSystem = () => {
  try {
    const lang = navigator.language || 'en-US';
    const region = lang.split('-')[1]?.toUpperCase() || '';
    // US, Liberia, Myanmar use imperial
    return ['US', 'LR', 'MM'].includes(region) ? 'imperial' : 'metric';
  } catch {
    return 'metric';
  }
};

const SettingsContext = createContext();

export const SettingsProvider = ({ children }) => {
  const [currency, setCurrencyState] = useState(() => {
    const saved = localStorage.getItem('toolkit_currency');
    return saved && CURRENCIES[saved] ? saved : detectCurrency();
  });

  const [unitSystem, setUnitSystemState] = useState(() => {
    const saved = localStorage.getItem('toolkit_units');
    return saved && UNIT_SYSTEMS[saved] ? saved : detectUnitSystem();
  });

  const setCurrency = (code) => {
    if (CURRENCIES[code]) {
      setCurrencyState(code);
      localStorage.setItem('toolkit_currency', code);
    }
  };

  const setUnitSystem = (system) => {
    if (UNIT_SYSTEMS[system]) {
      setUnitSystemState(system);
      localStorage.setItem('toolkit_units', system);
    }
  };

  const currencyInfo = CURRENCIES[currency];
  const unitInfo = UNIT_SYSTEMS[unitSystem];

  // Format currency amount
  const formatCurrency = (amount, opts = {}) => {
    const { maximumFractionDigits = 0, compact = false } = opts;
    try {
      if (compact && Math.abs(amount) >= 10000000 && currency === 'INR') {
        return `${currencyInfo.symbol}${(amount / 10000000).toFixed(2)} Cr`;
      }
      if (compact && Math.abs(amount) >= 100000 && currency === 'INR') {
        return `${currencyInfo.symbol}${(amount / 100000).toFixed(2)} L`;
      }
      if (compact && Math.abs(amount) >= 1000000 && currency !== 'INR') {
        return `${currencyInfo.symbol}${(amount / 1000000).toFixed(2)}M`;
      }
      if (compact && Math.abs(amount) >= 1000 && currency !== 'INR') {
        return `${currencyInfo.symbol}${(amount / 1000).toFixed(1)}K`;
      }
      return new Intl.NumberFormat(currencyInfo.locale, {
        style: 'currency',
        currency: currencyInfo.code,
        maximumFractionDigits,
      }).format(amount);
    } catch {
      return `${currencyInfo.symbol}${amount.toFixed(maximumFractionDigits)}`;
    }
  };

  return (
    <SettingsContext.Provider value={{
      currency,
      setCurrency,
      currencyInfo,
      currencySymbol: currencyInfo.symbol,
      formatCurrency,
      currencies: CURRENCIES,
      unitSystem,
      setUnitSystem,
      unitInfo,
      unitSystems: UNIT_SYSTEMS,
    }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
  return ctx;
};

export default SettingsContext;
