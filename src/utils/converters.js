import jsPDF from 'jspdf';
import { marked } from 'marked';
import TurndownService from 'turndown';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import html2pdf from 'html2pdf.js';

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

// Helper function to download file
export const downloadFile = (blob, filename) => {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  // Delay revoke to avoid premature cancellation in some browsers.
  setTimeout(() => {
    window.URL.revokeObjectURL(url);
  }, 1000);
};

// TXT to PDF
export const txtToPdf = async (file) => {
  const text = await file.text();
  const pdf = new jsPDF();
  const lines = pdf.splitTextToSize(text, 180);
  pdf.text(lines, 15, 15);
  const blob = pdf.output('blob');
  downloadFile(blob, file.name.replace(/\.[^/.]+$/, '') + '.pdf');
};

// HTML to PDF - Using html2pdf.js for high-quality conversion
export const htmlToPdf = async (file) => {
  const html = await file.text();

  // Create a temporary container to render HTML
  const tempContainer = document.createElement('div');
  tempContainer.style.position = 'absolute';
  tempContainer.style.left = '-9999px';
  tempContainer.style.top = '0';
  tempContainer.style.width = '210mm'; // A4 width
  tempContainer.style.padding = '20px';
  tempContainer.style.backgroundColor = 'white';
  tempContainer.innerHTML = html;

  document.body.appendChild(tempContainer);

  try {
    // Wait for images and styles to load
    await new Promise(resolve => setTimeout(resolve, 300));

    const opt = {
      margin: [10, 10, 20, 10], // top, left, bottom, right in mm
      filename: file.name.replace(/\.[^/.]+$/, '') + '.pdf',
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        logging: false,
        allowTaint: false,
        backgroundColor: '#ffffff'
      },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak: { mode: ['css', 'legacy'] }
    };

    await html2pdf().set(opt).from(tempContainer).save();
  } finally {
    // Clean up
    document.body.removeChild(tempContainer);
  }
};

// Markdown to HTML
export const markdownToHtml = async (file) => {
  const markdown = await file.text();
  const html = marked(markdown);
  const blob = new Blob([html], { type: 'text/html' });
  downloadFile(blob, file.name.replace(/\.[^/.]+$/, '') + '.html');
};

// Markdown to PDF
export const markdownToPdf = async (file) => {
  const markdown = await file.text();
  const html = marked(markdown);

  // Create temporary div to parse HTML
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = html;
  const text = tempDiv.textContent || tempDiv.innerText;

  const pdf = new jsPDF();
  const lines = pdf.splitTextToSize(text, 180);
  pdf.text(lines, 15, 15);
  const blob = pdf.output('blob');
  downloadFile(blob, file.name.replace(/\.[^/.]+$/, '') + '.pdf');
};

// HTML to Markdown
export const htmlToMarkdown = async (file) => {
  const html = await file.text();
  const turndownService = new TurndownService();
  const markdown = turndownService.turndown(html);
  const blob = new Blob([markdown], { type: 'text/markdown' });
  downloadFile(blob, file.name.replace(/\.[^/.]+$/, '') + '.md');
};

// CSV to JSON
export const csvToJson = async (file) => {
  const text = stripBom(await file.text());
  const { rows } = parseCsvWithValidation(text);
  const cleanedRows = rows;
  const json = JSON.stringify(cleanedRows, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  downloadFile(blob, file.name.replace(/\.[^/.]+$/, '') + '.json');
};

// JSON to CSV
export const jsonToCsv = async (file) => {
  const text = stripBom(await file.text());
  const json = JSON.parse(text);
  const rows = normalizeJsonToRows(json);
  const csv = Papa.unparse(rows, { skipEmptyLines: 'greedy' });
  const blob = new Blob([csv], { type: 'text/csv' });
  downloadFile(blob, file.name.replace(/\.[^/.]+$/, '') + '.csv');
};

// CSV to PDF
export const csvToPdf = async (file) => {
  const text = stripBom(await file.text());
  const { rows, headers } = parseCsvWithValidation(text);

  const pdf = new jsPDF();
  let y = 20;

  // Add headers
  if (headers.length > 0) {
    pdf.setFontSize(10);
    pdf.text(headers.join(' | '), 15, y);
    y += 10;

    // Add data rows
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
  downloadFile(blob, file.name.replace(/\.[^/.]+$/, '') + '.pdf');
};

// Excel to CSV
export const excelToCsv = async (file) => {
  const data = await file.arrayBuffer();
  const workbook = XLSX.read(data);
  const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
  const csv = XLSX.utils.sheet_to_csv(firstSheet);
  const blob = new Blob([csv], { type: 'text/csv' });
  downloadFile(blob, file.name.replace(/\.[^/.]+$/, '') + '.csv');
};

// CSV to Excel
export const csvToExcel = async (file) => {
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
  downloadFile(blob, file.name.replace(/\.[^/.]+$/, '') + '.xlsx');
};

// Excel to JSON
export const excelToJson = async (file) => {
  const data = await file.arrayBuffer();
  const workbook = XLSX.read(data);
  const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
  const json = XLSX.utils.sheet_to_json(firstSheet);
  const blob = new Blob([JSON.stringify(json, null, 2)], { type: 'application/json' });
  downloadFile(blob, file.name.replace(/\.[^/.]+$/, '') + '.json');
};

// JSON to Excel
export const jsonToExcel = async (file) => {
  const text = stripBom(await file.text());
  const json = JSON.parse(text);
  const rows = normalizeJsonToRows(json);
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
  const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  downloadFile(blob, file.name.replace(/\.[^/.]+$/, '') + '.xlsx');
};

// Excel to PDF
export const excelToPdf = async (file) => {
  const data = await file.arrayBuffer();
  const workbook = XLSX.read(data);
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
  downloadFile(blob, file.name.replace(/\.[^/.]+$/, '') + '.pdf');
};

// HTML to TXT
export const htmlToTxt = async (file) => {
  const html = await file.text();
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = html;
  const text = tempDiv.textContent || tempDiv.innerText;
  const blob = new Blob([text], { type: 'text/plain' });
  downloadFile(blob, file.name.replace(/\.[^/.]+$/, '') + '.txt');
};

// Markdown to TXT
export const markdownToTxt = async (file) => {
  const markdown = await file.text();
  const html = marked(markdown);
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = html;
  const text = tempDiv.textContent || tempDiv.innerText;
  const blob = new Blob([text], { type: 'text/plain' });
  downloadFile(blob, file.name.replace(/\.[^/.]+$/, '') + '.txt');
};

// JSON to PDF
export const jsonToPdf = async (file) => {
  const text = stripBom(await file.text());
  const json = JSON.parse(text);
  const formatted = JSON.stringify(json, null, 2);

  const pdf = new jsPDF();
  const lines = pdf.splitTextToSize(formatted, 180);
  pdf.text(lines, 15, 15);
  const blob = pdf.output('blob');
  downloadFile(blob, file.name.replace(/\.[^/.]+$/, '') + '.pdf');
};
