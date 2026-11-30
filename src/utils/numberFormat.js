export const formatIndianNumber = (value, options = {}) => {
  const numericValue = Number(value);
  if (!Number.isFinite(numericValue)) return '';

  return new Intl.NumberFormat('en-IN', options).format(numericValue);
};

export const formatIndianNumberInput = (value) => {
  if (value === null || value === undefined) return '';

  const stringValue = String(value).replace(/,/g, '');
  if (!stringValue) return '';

  const sanitized = stringValue.replace(/[^\d.]/g, '');
  if (!sanitized) return '';

  const [integerPartRaw, ...fractionParts] = sanitized.split('.');
  const integerPart = integerPartRaw.replace(/^0+(?=\d)/, '') || '0';
  const fractionPart = fractionParts.join('');

  const formattedInteger = new Intl.NumberFormat('en-IN').format(Number(integerPart));

  if (sanitized.endsWith('.') && fractionPart === '') {
    return `${formattedInteger}.`;
  }

  return fractionPart ? `${formattedInteger}.${fractionPart}` : formattedInteger;
};

export const formatIndianCurrency = (value, options = {}) => {
  const numericValue = Number(value);
  if (!Number.isFinite(numericValue)) return '';

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
    ...options,
  }).format(numericValue);
};

export const parseFormattedNumber = (value) => {
  if (typeof value !== 'string') return Number(value);
  const normalized = value.replace(/,/g, '').trim();
  if (!normalized) return NaN;
  return Number(normalized);
};
