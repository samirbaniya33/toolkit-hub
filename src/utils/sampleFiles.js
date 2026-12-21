const textSamples = {
  txt: ['text/plain', 'Workshop plan\n\nBring a notebook and a pen.\nCheck that the room has 12 seats.\n'],
  html: ['text/html', '<!doctype html><html lang="en"><meta charset="utf-8"><title>Workshop plan</title><h1>Workshop plan</h1><p>Bring a <strong>notebook</strong> and a pen.</p><ul><li>Check the room.</li><li>Share the notes.</li></ul></html>'],
  md: ['text/markdown', '# Workshop plan\n\nBring a **notebook** and a pen.\n\n- Check the room.\n- Share the notes.\n'],
  csv: ['text/csv', 'Item,Quantity\nNotebooks,4\nPens,8\n'],
  json: ['application/json', '[\n  { "item": "Notebooks", "quantity": 4 },\n  { "item": "Pens", "quantity": 8 }\n]\n'],
  yaml: ['application/yaml', 'workshop: Room setup\nsupplies:\n  - item: Notebooks\n    quantity: 4\n  - item: Pens\n    quantity: 8\n'],
  xml: ['application/xml', '<?xml version="1.0" encoding="UTF-8"?>\n<workshop><item quantity="4">Notebooks</item><item quantity="8">Pens</item></workshop>\n'],
  svg: ['image/svg+xml', '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="160" viewBox="0 0 240 160"><rect width="240" height="160" rx="16" fill="#183658"/><circle cx="86" cy="80" r="40" fill="#f9b44e"/><path d="m127 113 31-62 31 62z" fill="#64d8c4"/></svg>'],
};

const bundledSamples = {
  pdf: ['sample.pdf', 'application/pdf'],
  pdfAppendix: ['appendix.pdf', 'application/pdf'],
  docx: ['sample.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  pptx: ['sample.pptx', 'application/vnd.openxmlformats-officedocument.presentationml.presentation'],
  odt: ['sample.odt', 'application/vnd.oasis.opendocument.text'],
  ods: ['sample.ods', 'application/vnd.oasis.opendocument.spreadsheet'],
  xlsx: ['sample.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],
  xls: ['sample.xls', 'application/vnd.ms-excel'],
  heic: ['sample.heic', 'image/heic'],
  avif: ['sample.avif', 'image/avif'],
  tiff: ['sample.tiff', 'image/tiff'],
  bmp: ['sample.bmp', 'image/bmp'],
  gif: ['sample.gif', 'image/gif'],
  webp: ['sample.webp', 'image/webp'],
  jpeg: ['sample.jpg', 'image/jpeg'],
  png: ['sample.png', 'image/png'],
  video: ['sample.mp4', 'video/mp4'],
};

const aliases = { jpg: 'jpeg', image: 'png' };

export function hasSampleFile(format) {
  const key = aliases[format] ?? format;
  return Object.hasOwn(textSamples, key) || Object.hasOwn(bundledSamples, key);
}

export async function loadSampleFile(format, signal) {
  const key = aliases[format] ?? format;
  if (Object.hasOwn(textSamples, key)) {
    const [type, content] = textSamples[key];
    return new File([content], `sample.${key}`, { type });
  }

  const [filename, type] = bundledSamples[key];
  const response = await fetch(`${import.meta.env.BASE_URL}samples/${filename}`, { signal });
  if (!response.ok || response.headers.get('content-type')?.includes('text/html')) {
    throw new Error('The sample file could not be loaded.');
  }
  return new File([await response.blob()], filename, { type });
}
