import { extraDocumentConversionMap } from './extraDocumentConversionMap';
import { pdfImageConversionMap } from './pdfImageConversions';
import {
  txtToPdf,
  htmlToPdf,
  markdownToHtml,
  markdownToPdf,
  htmlToMarkdown,
  csvToJson,
  jsonToCsv,
  csvToPdf,
  excelToCsv,
  csvToExcel,
  excelToJson,
  jsonToExcel,
  excelToPdf,
  htmlToTxt,
  markdownToTxt,
  jsonToPdf
} from './converters';

export const conversionMap = {
  ...extraDocumentConversionMap,
  ...pdfImageConversionMap,
  // TXT conversions
  'txt-pdf': { label: 'TXT to PDF', handler: txtToPdf, fromType: 'txt', toType: 'pdf' },

  // HTML conversions
  'html-pdf': { label: 'HTML to PDF', handler: htmlToPdf, fromType: 'html', toType: 'pdf' },
  'html-md': { label: 'HTML to Markdown', handler: htmlToMarkdown, fromType: 'html', toType: 'md' },
  'html-txt': { label: 'HTML to TXT', handler: htmlToTxt, fromType: 'html', toType: 'txt' },

  // Markdown conversions
  'md-html': { label: 'Markdown to HTML', handler: markdownToHtml, fromType: 'md', toType: 'html' },
  'md-pdf': { label: 'Markdown to PDF', handler: markdownToPdf, fromType: 'md', toType: 'pdf' },
  'md-txt': { label: 'Markdown to TXT', handler: markdownToTxt, fromType: 'md', toType: 'txt' },

  // CSV conversions
  'csv-json': { label: 'CSV to JSON', handler: csvToJson, fromType: 'csv', toType: 'json' },
  'csv-pdf': { label: 'CSV to PDF', handler: csvToPdf, fromType: 'csv', toType: 'pdf' },
  'csv-xlsx': { label: 'CSV to Excel', handler: csvToExcel, fromType: 'csv', toType: 'xlsx' },

  // JSON conversions
  'json-csv': { label: 'JSON to CSV', handler: jsonToCsv, fromType: 'json', toType: 'csv' },
  'json-xlsx': { label: 'JSON to Excel', handler: jsonToExcel, fromType: 'json', toType: 'xlsx' },
  'json-pdf': { label: 'JSON to PDF', handler: jsonToPdf, fromType: 'json', toType: 'pdf' },

  // Excel conversions
  'xlsx-csv': { label: 'Excel to CSV', handler: excelToCsv, fromType: 'xlsx', toType: 'csv' },
  'xlsx-json': { label: 'Excel to JSON', handler: excelToJson, fromType: 'xlsx', toType: 'json' },
  'xlsx-pdf': { label: 'Excel to PDF', handler: excelToPdf, fromType: 'xlsx', toType: 'pdf' },
  'xls-csv': { label: 'Excel to CSV', handler: excelToCsv, fromType: 'xls', toType: 'csv' },
  'xls-json': { label: 'Excel to JSON', handler: excelToJson, fromType: 'xls', toType: 'json' },
  'xls-pdf': { label: 'Excel to PDF', handler: excelToPdf, fromType: 'xls', toType: 'pdf' },
};

// Get file extension from filename
export const getFileExtension = (filename) => {
  return filename.split('.').pop().toLowerCase();
};

// Get available conversions for a file type
export const getAvailableConversions = (fileExtension) => {
  return Object.entries(conversionMap)
    .filter(([, value]) => value.fromType === fileExtension)
    .map(([key, value]) => ({ key, ...value }));
};

// Get all supported file types
export const getSupportedFileTypes = () => {
  const types = new Set();
  Object.values(conversionMap).forEach(conv => {
    types.add(conv.fromType);
  });
  return Array.from(types);
};
