const definitions = [
  ['docx-html', 'Word to HTML', 'docx', 'html'],
  ['docx-md', 'Word to Markdown', 'docx', 'md'],
  ['docx-txt', 'Word to TXT', 'docx', 'txt'],
  ['md-docx', 'Markdown to Word', 'md', 'docx'],
  ['txt-docx', 'TXT to Word', 'txt', 'docx'],
  ['odt-docx', 'OpenDocument Text (ODT) to Word', 'odt', 'docx'],
  ['docx-odt', 'Word to OpenDocument Text (ODT)', 'docx', 'odt'],
  ['ods-xlsx', 'OpenDocument Spreadsheet (ODS) to Excel', 'ods', 'xlsx'],
  ['xlsx-ods', 'Excel to OpenDocument Spreadsheet (ODS)', 'xlsx', 'ods'],
  ['pptx-txt', 'PowerPoint to TXT', 'pptx', 'txt'],
  ['xlsx-csv-zip', 'Excel to CSV (All Sheets ZIP)', 'xlsx', 'zip'],
  ['json-yaml', 'JSON to YAML', 'json', 'yaml'],
  ['yaml-json', 'YAML to JSON', 'yaml', 'json'],
  ['xml-json', 'XML to JSON', 'xml', 'json'],
  ['json-xml', 'JSON to XML', 'json', 'xml'],
];

export const extraDocumentPreviews = Object.fromEntries(definitions.map(([key]) => [
  key, async (file) => {
    const { extraDocumentConverters } = await import('./extraDocumentConversions');
    return extraDocumentConverters[key](file);
  },
]));

export const extraDocumentConversionMap = Object.fromEntries(definitions.map(([key, label, fromType, toType]) => [
  key, { label, fromType, toType, handler: async (file) => (await extraDocumentPreviews[key](file)).blob },
]));
