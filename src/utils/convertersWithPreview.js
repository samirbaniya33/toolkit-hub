import { extraDocumentPreviews } from './extraDocumentConversionMap';
import { pdfImagePreviews } from './pdfImageConversions';
import jsPDF from 'jspdf';
import { marked } from 'marked';
import TurndownService from 'turndown';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import html2pdf from 'html2pdf.js';

// Modified converters that return content AND download
// Returns: { blob, content, outputType } for preview

const stripBom = (text) => (text && text.charCodeAt(0) === 0xFEFF ? text.slice(1) : text);

const parseCsvWithValidation = (text) => {
  const result = Papa.parse(text, {
    header: true,
    skipEmptyLines: 'greedy',
    transformHeader: (header) => header.trim()
  });

  if (result.errors?.length) {
    const firstError = result.errors[0];
    throw new Error(`CSV parse error at row ${firstError.row ?? 'unknown'}: ${firstError.message}`);
  }

  const rows = result.data.filter((row) =>
    Object.values(row || {}).some((value) => value !== '' && value !== null && value !== undefined)
  );

  return {
    rows,
    headers: result.meta.fields || []
  };
};

const normalizeJsonToRows = (json) => {
  let data = json;

  if (!Array.isArray(data) && data && typeof data === 'object') {
    if (Array.isArray(data.data)) {
      data = data.data;
    } else {
      const firstArrayEntry = Object.values(data).find((value) => Array.isArray(value));
      if (Array.isArray(firstArrayEntry)) {
        data = firstArrayEntry;
      } else {
        data = [data];
      }
    }
  }

  if (!Array.isArray(data)) {
    data = [{ value: data }];
  }

  if (data.length === 0) {
    throw new Error('JSON array is empty. Add at least one record.');
  }

  if (typeof data[0] !== 'object' || data[0] === null || Array.isArray(data[0])) {
    return data.map((value) => ({ value }));
  }

  const allFields = Array.from(
    data.reduce((fields, row) => {
      Object.keys(row || {}).forEach((key) => fields.add(key));
      return fields;
    }, new Set())
  );

  return data.map((row) => {
    const normalized = {};
    allFields.forEach((field) => {
      const value = row?.[field];
      if (value === undefined || value === null) {
        normalized[field] = '';
      } else if (typeof value === 'object') {
        normalized[field] = JSON.stringify(value);
      } else {
        normalized[field] = value;
      }
    });
    return normalized;
  });
};

// TXT to PDF
export const txtToPdfWithPreview = async (file) => {
  const text = await file.text();
  const pdf = new jsPDF();
  const lines = pdf.splitTextToSize(text, 180);
  pdf.text(lines, 15, 15);
  const blob = pdf.output('blob');
  return {
    blob,
    content: URL.createObjectURL(blob),
    outputType: 'pdf',
    filename: file.name.replace(/\.[^/.]+$/, '') + '.pdf'
  };
};

// HTML to PDF - Using html2pdf.js for high-quality conversion
export const htmlToPdfWithPreview = async (file) => {
  const html = await file.text();

  // Render HTML in an offscreen iframe
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.left = '-9999px';
  iframe.style.top = '0';
  const previewWidth =
    document.querySelector('.preview-html-iframe')?.clientWidth ||
    document.querySelector('.converter-card')?.clientWidth ||
    794;
  iframe.style.width = `${previewWidth}px`;
  iframe.style.height = '10px';
  iframe.style.border = '0';
  iframe.style.opacity = '0';
  iframe.style.pointerEvents = 'none';
  // No sandbox — allows external CSS, fonts, images to load
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument;
  doc.open();
  doc.write(html);
  doc.close();

  const waitForImages = async () => {
    const images = Array.from(doc.querySelectorAll('img'));
    if (images.length === 0) return;

    await Promise.race([
      Promise.all(images.map((img) => (
        img.complete
          ? Promise.resolve()
          : new Promise((resolve) => {
              img.onload = resolve;
              img.onerror = resolve;
            })
      ))),
      new Promise((resolve) => setTimeout(resolve, 3000))
    ]);
  };

  const waitForStylesheets = async () => {
    const links = Array.from(doc.querySelectorAll('link[rel="stylesheet"]'));
    if (links.length === 0) return;
    await Promise.race([
      Promise.all(links.map((link) =>
        new Promise((resolve) => {
          if (link.sheet) return resolve();
          link.onload = resolve;
          link.onerror = resolve;
        })
      )),
      new Promise((resolve) => setTimeout(resolve, 3000))
    ]);
  };

  try {
    // Wait for all resources to load
    await new Promise(resolve => setTimeout(resolve, 500));
    await waitForStylesheets();
    if (doc.fonts && doc.fonts.ready) {
      await Promise.race([
        doc.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 3000))
      ]);
    }
    await waitForImages();

    // Ensure all elements have explicit background to prevent black boxes
    const allElements = doc.querySelectorAll('*');
    allElements.forEach(el => {
      const style = iframe.contentWindow.getComputedStyle(el);
      if (style.backgroundColor === 'rgba(0, 0, 0, 0)' && style.background === 'none') {
        // transparent — leave as is, html2canvas will use parent bg
      }
    });

    const body = iframe.contentDocument.body;
    const htmlEl = iframe.contentDocument.documentElement;

    // Ensure body has white background
    if (!body.style.backgroundColor) {
      body.style.backgroundColor = '#ffffff';
    }

    const contentWidth = Math.max(
      body.scrollWidth,
      body.offsetWidth,
      htmlEl.clientWidth,
      htmlEl.scrollWidth,
      htmlEl.offsetWidth
    );
    const contentHeight = Math.max(
      body.scrollHeight,
      body.offsetHeight,
      htmlEl.clientHeight,
      htmlEl.scrollHeight,
      htmlEl.offsetHeight
    );

    const opt = {
      margin: 0,
      filename: file.name.replace(/\.[^/.]+$/, '') + '.pdf',
      image: { type: 'png', quality: 1.0 },
      html2canvas: {
        scale: 3,
        useCORS: true,
        logging: false,
        allowTaint: true,
        backgroundColor: '#ffffff',
        scrollX: 0,
        scrollY: 0,
        windowWidth: contentWidth,
        windowHeight: contentHeight,
        removeContainer: true,
        imageTimeout: 5000
      },
      jsPDF: { unit: 'px', format: [contentWidth, contentHeight], orientation: contentWidth > contentHeight ? 'landscape' : 'portrait' },
      pagebreak: { mode: [] }
    };

    // Generate PDF
    const pdf = await html2pdf().set(opt).from(iframe.contentDocument.body).toPdf().get('pdf');
    const pdfBlob = pdf.output('blob');

    return {
      blob: pdfBlob,
      content: html,
      outputType: 'html-to-pdf',
      filename: file.name.replace(/\.[^/.]+$/, '') + '.pdf'
    };
  } finally {
    document.body.removeChild(iframe);
  }
};

// Markdown to HTML
export const markdownToHtmlWithPreview = async (file) => {
  const markdown = await file.text();
  const html = marked(markdown);
  const blob = new Blob([html], { type: 'text/html' });
  return {
    blob,
    content: html,
    outputType: 'html',
    filename: file.name.replace(/\.[^/.]+$/, '') + '.html'
  };
};

// Markdown to PDF
export const markdownToPdfWithPreview = async (file) => {
  const markdown = await file.text();
  const html = marked(markdown);
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = html;
  const text = tempDiv.textContent || tempDiv.innerText;
  const pdf = new jsPDF();
  const lines = pdf.splitTextToSize(text, 180);
  pdf.text(lines, 15, 15);
  const blob = pdf.output('blob');
  return {
    blob,
    content: URL.createObjectURL(blob),
    outputType: 'pdf',
    filename: file.name.replace(/\.[^/.]+$/, '') + '.pdf'
  };
};

// HTML to Markdown
export const htmlToMarkdownWithPreview = async (file) => {
  const html = await file.text();
  const turndownService = new TurndownService();
  const markdown = turndownService.turndown(html);
  const blob = new Blob([markdown], { type: 'text/markdown' });
  return {
    blob,
    content: markdown,
    outputType: 'md',
    filename: file.name.replace(/\.[^/.]+$/, '') + '.md'
  };
};

// CSV to JSON
export const csvToJsonWithPreview = async (file) => {
  const text = stripBom(await file.text());
  const { rows } = parseCsvWithValidation(text);
  const cleanedRows = rows;
  const json = JSON.stringify(cleanedRows, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  return {
    blob,
    content: json,
    outputType: 'json',
    filename: file.name.replace(/\.[^/.]+$/, '') + '.json'
  };
};

// JSON to CSV
export const jsonToCsvWithPreview = async (file) => {
  const text = stripBom(await file.text());
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error('Invalid JSON file. Please check the file contents.');
  }
  const rows = normalizeJsonToRows(json);
  const csv = Papa.unparse(rows, { skipEmptyLines: 'greedy' });
  const blob = new Blob([csv], { type: 'text/csv' });
  return {
    blob,
    content: csv,
    outputType: 'csv',
    filename: file.name.replace(/\.[^/.]+$/, '') + '.csv'
  };
};

// CSV to PDF
export const csvToPdfWithPreview = async (file) => {
  const text = stripBom(await file.text());
  const { rows, headers } = parseCsvWithValidation(text);
  const pdf = new jsPDF();
  let y = 20;

  if (headers.length > 0) {
    pdf.setFontSize(10);
    pdf.text(headers.join(' | '), 15, y);
    y += 10;

    rows.forEach((row) => {
      if (y > 280) {
        pdf.addPage();
        y = 20;
      }
      const values = headers.map(h => row[h] || '');
      pdf.text(values.join(' | '), 15, y);
      y += 7;
    });
  }

  const blob = pdf.output('blob');
  return {
    blob,
    content: URL.createObjectURL(blob),
    outputType: 'pdf',
    filename: file.name.replace(/\.[^/.]+$/, '') + '.pdf'
  };
};

// Excel to CSV
export const excelToCsvWithPreview = async (file) => {
  const data = await file.arrayBuffer();
  const workbook = XLSX.read(data);
  if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
    throw new Error('Excel file has no sheets.');
  }
  const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
  const csv = XLSX.utils.sheet_to_csv(firstSheet);
  const blob = new Blob([csv], { type: 'text/csv' });
  return {
    blob,
    content: csv,
    outputType: 'csv',
    filename: file.name.replace(/\.[^/.]+$/, '') + '.csv'
  };
};

// CSV to Excel
export const csvToExcelWithPreview = async (file) => {
  const text = stripBom(await file.text());
  const { rows, headers } = parseCsvWithValidation(text);
  const worksheet = rows.length > 0
    ? XLSX.utils.json_to_sheet(rows, { header: headers.length > 0 ? headers : undefined })
    : headers.length > 0
      ? XLSX.utils.aoa_to_sheet([headers])
      : XLSX.utils.aoa_to_sheet([]);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
  const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  return {
    blob,
    content: blob,
    outputType: 'xlsx',
    filename: file.name.replace(/\.[^/.]+$/, '') + '.xlsx'
  };
};

// Excel to JSON
export const excelToJsonWithPreview = async (file) => {
  const data = await file.arrayBuffer();
  const workbook = XLSX.read(data);
  if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
    throw new Error('Excel file has no sheets.');
  }
  const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
  const json = XLSX.utils.sheet_to_json(firstSheet);
  const jsonString = JSON.stringify(json, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  return {
    blob,
    content: jsonString,
    outputType: 'json',
    filename: file.name.replace(/\.[^/.]+$/, '') + '.json'
  };
};

// JSON to Excel
export const jsonToExcelWithPreview = async (file) => {
  const text = stripBom(await file.text());
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error('Invalid JSON file. Please check the file contents.');
  }
  const rows = normalizeJsonToRows(json);
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
  const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  return {
    blob,
    content: blob,
    outputType: 'xlsx',
    filename: file.name.replace(/\.[^/.]+$/, '') + '.xlsx'
  };
};

// Excel to PDF
export const excelToPdfWithPreview = async (file) => {
  const data = await file.arrayBuffer();
  const workbook = XLSX.read(data);
  if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
    throw new Error('Excel file has no sheets.');
  }
  const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
  const jsonData = XLSX.utils.sheet_to_json(firstSheet);

  const pdf = new jsPDF();
  let y = 20;

  if (jsonData.length > 0) {
    const headers = Object.keys(jsonData[0]);
    pdf.setFontSize(10);
    pdf.text(headers.join(' | '), 15, y);
    y += 10;

    jsonData.forEach((row) => {
      if (y > 280) {
        pdf.addPage();
        y = 20;
      }
      const values = headers.map(h => row[h]?.toString() || '');
      pdf.text(values.join(' | '), 15, y);
      y += 7;
    });
  }

  const blob = pdf.output('blob');
  return {
    blob,
    content: URL.createObjectURL(blob),
    outputType: 'pdf',
    filename: file.name.replace(/\.[^/.]+$/, '') + '.pdf'
  };
};

// HTML to TXT
export const htmlToTxtWithPreview = async (file) => {
  const html = await file.text();
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = html;
  const text = tempDiv.textContent || tempDiv.innerText;
  const blob = new Blob([text], { type: 'text/plain' });
  return {
    blob,
    content: text,
    outputType: 'txt',
    filename: file.name.replace(/\.[^/.]+$/, '') + '.txt'
  };
};

// Markdown to TXT
export const markdownToTxtWithPreview = async (file) => {
  const markdown = await file.text();
  const html = marked(markdown);
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = html;
  const text = tempDiv.textContent || tempDiv.innerText;
  const blob = new Blob([text], { type: 'text/plain' });
  return {
    blob,
    content: text,
    outputType: 'txt',
    filename: file.name.replace(/\.[^/.]+$/, '') + '.txt'
  };
};

// JSON to PDF
export const jsonToPdfWithPreview = async (file) => {
  const text = stripBom(await file.text());
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error('Invalid JSON file. Please check the file contents.');
  }
  const formatted = JSON.stringify(json, null, 2);

  const pdf = new jsPDF();
  const lines = pdf.splitTextToSize(formatted, 180);
  pdf.text(lines, 15, 15);
  const blob = pdf.output('blob');
  return {
    blob,
    content: URL.createObjectURL(blob),
    outputType: 'pdf',
    filename: file.name.replace(/\.[^/.]+$/, '') + '.pdf'
  };
};

// Map of converters with preview
export const convertersWithPreview = {
  ...extraDocumentPreviews,
  ...pdfImagePreviews,
  'txt-pdf': txtToPdfWithPreview,
  'html-pdf': htmlToPdfWithPreview,
  'html-md': htmlToMarkdownWithPreview,
  'html-txt': htmlToTxtWithPreview,
  'md-html': markdownToHtmlWithPreview,
  'md-pdf': markdownToPdfWithPreview,
  'md-txt': markdownToTxtWithPreview,
  'csv-json': csvToJsonWithPreview,
  'csv-pdf': csvToPdfWithPreview,
  'csv-xlsx': csvToExcelWithPreview,
  'json-csv': jsonToCsvWithPreview,
  'json-xlsx': jsonToExcelWithPreview,
  'json-pdf': jsonToPdfWithPreview,
  'xlsx-csv': excelToCsvWithPreview,
  'xlsx-json': excelToJsonWithPreview,
  'xlsx-pdf': excelToPdfWithPreview,
  'xls-csv': excelToCsvWithPreview,
  'xls-json': excelToJsonWithPreview,
  'xls-pdf': excelToPdfWithPreview,
};
