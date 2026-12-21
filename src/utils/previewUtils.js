import DOMPurify from 'dompurify';
import { marked } from 'marked';
import Papa from 'papaparse';

const stripBom = (text) => (text && text.charCodeAt(0) === 0xFEFF ? text.slice(1) : text);

// Preview generators for different file types
export const generatePreview = async (file, fileType) => {
  switch (fileType) {
    case 'yaml':
    case 'xml':
    case 'txt':
      return await previewTXT(file);
    case 'html':
      return await previewHTML(file);
    case 'md':
      return await previewMarkdown(file);
    case 'csv':
      return await previewCSV(file);
    case 'json':
      return await previewJSON(file);
    case 'pdf':
      return await previewPDF(file);
    case 'xlsx':
    case 'xls':
    case 'ods':
      return await previewExcel(file);
    case 'docx':
    case 'odt':
    case 'pptx':
      return { type: 'info', content: file.name, title: 'Selected document' };
    case 'heic':
    case 'tiff':
      return { type: 'info', content: file.name, title: 'Selected image' };
    case 'avif':
    case 'bmp':
    case 'svg':
    case 'png':
    case 'jpeg':
    case 'jpg':
    case 'webp':
    case 'gif':
    case 'image':
      return await previewImage(file);
    default:
      return { type: 'error', content: 'Preview not available for this file type' };
  }
};

// TXT Preview
const previewTXT = async (file) => {
  const text = await file.text();
  return {
    type: 'text',
    content: text,
    title: 'Text File Preview'
  };
};

// HTML Preview
const previewHTML = async (file) => {
  const html = await file.text();
  return {
    type: 'html',
    content: html,
    title: 'HTML Preview'
  };
};

// Markdown Preview (render as HTML)
const previewMarkdown = async (file) => {
  const markdown = await file.text();
  const html = DOMPurify.sanitize(await marked(markdown));
  return {
    type: 'markdown',
    rawContent: markdown,
    htmlContent: html,
    title: 'Markdown Preview'
  };
};

// CSV Preview (as table)
const previewCSV = async (file) => {
  const text = stripBom(await file.text());
  const result = Papa.parse(text, {
    header: true,
    skipEmptyLines: true
  });

  return {
    type: 'csv',
    headers: result.meta.fields || [],
    allRows: result.data,
    rows: result.data.slice(0, 100), // Limit to first 100 rows for preview
    totalRows: result.data.length,
    title: 'CSV Data Preview'
  };
};

// JSON Preview (formatted)
const previewJSON = async (file) => {
  const text = stripBom(await file.text());
  try {
    const json = JSON.parse(text);
    const formatted = JSON.stringify(json, null, 2);
    return {
      type: 'json',
      content: formatted,
      parsed: json,
      title: 'JSON Preview'
    };
  } catch (error) {
    return {
      type: 'error',
      content: `Invalid JSON: ${error.message}`
    };
  }
};

// PDF Preview
const previewPDF = async (file) => {
  const url = URL.createObjectURL(file);
  return {
    type: 'pdf',
    url: url,
    title: 'PDF Preview'
  };
};

// Excel Preview (parse and show as table)
const previewExcel = async (file) => {
  try {
    const XLSX = await import('xlsx');
    const data = await file.arrayBuffer();
    const workbook = XLSX.read(data);
    const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
    const jsonData = XLSX.utils.sheet_to_json(firstSheet);

    const headers = jsonData.length > 0 ? Object.keys(jsonData[0]) : [];

    return {
      type: 'excel',
      headers: headers,
      allRows: jsonData,
      rows: jsonData.slice(0, 100), // Limit to first 100 rows
      totalRows: jsonData.length,
      sheetName: workbook.SheetNames[0],
      title: 'Excel Preview'
    };
  } catch (error) {
    return {
      type: 'error',
      content: `Error previewing Excel file: ${error.message}`
    };
  }
};

// Image Preview
const previewImage = async (file) => {
  const url = URL.createObjectURL(file);
  return {
    type: 'image',
    url: url,
    title: 'Image Preview',
    filename: file.name
  };
};

// Generate preview for converted content (not from file, but from data)
export const generateOutputPreview = async (content, outputType) => {
  switch (outputType) {
    case 'html-to-pdf':
      // HTML to PDF conversion - show rendered HTML instead of PDF
      return {
        type: 'html',
        content: content,
        title: 'HTML Preview (Converting to PDF)'
      };
    case 'pdf': {
      // PDF blob - create object URL
      const url = URL.createObjectURL(content);
      return {
        type: 'pdf',
        url: url,
        title: 'PDF Output Preview'
      };
    }
    case 'html':
      return {
        type: 'html',
        content: content,
        title: 'HTML Output Preview'
      };
    case 'md':
      return {
        type: 'markdown',
        rawContent: content,
        htmlContent: DOMPurify.sanitize(await marked(content)),
        title: 'Markdown Output Preview'
      };
    case 'yaml':
    case 'xml':
    case 'txt':
      return {
        type: 'text',
        content: content,
        title: 'Text Output Preview'
      };
    case 'json':
      try {
        const formatted = typeof content === 'string' ? content : JSON.stringify(JSON.parse(content), null, 2);
        return {
          type: 'json',
          content: formatted,
          title: 'JSON Output Preview'
        };
      } catch {
        return {
          type: 'text',
          content: content,
          title: 'Output Preview'
        };
      }
    case 'csv': {
      const result = Papa.parse(content, {
        header: true,
        skipEmptyLines: true
      });
      return {
        type: 'csv',
        headers: result.meta.fields || [],
        rows: result.data.slice(0, 100),
        totalRows: result.data.length,
        title: 'CSV Output Preview'
      };
    }
    case 'ods':
    case 'xlsx':
      // Parse the Excel blob and show as table
      return previewExcelBlob(content);
    case 'mp4':
    case 'webm':
      return { type: 'video', url: URL.createObjectURL(content) };
    case 'png':
    case 'jpeg':
    case 'jpg':
    case 'webp':
    case 'gif': {
      // Image blob - create object URL
      const imageUrl = URL.createObjectURL(content);
      return {
        type: 'image',
        url: imageUrl,
        title: 'Image Output Preview'
      };
    }
    default:
      return {
        type: 'info',
        content: 'File converted successfully. Click download to save.',
        title: 'Output'
      };
  }
};

// Helper function to preview Excel blob (output)
const previewExcelBlob = async (blob) => {
  try {
    const XLSX = await import('xlsx');
    const data = await blob.arrayBuffer();
    const workbook = XLSX.read(data);
    const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
    const jsonData = XLSX.utils.sheet_to_json(firstSheet);

    const headers = jsonData.length > 0 ? Object.keys(jsonData[0]) : [];

    return {
      type: 'excel',
      headers: headers,
      allRows: jsonData,
      rows: jsonData.slice(0, 100), // Limit to first 100 rows
      totalRows: jsonData.length,
      sheetName: workbook.SheetNames[0],
      title: 'Excel Output Preview'
    };
  } catch {
    return {
      type: 'info',
      content: 'Excel file generated successfully. Click download to save.',
      title: 'Excel Output'
    };
  }
};
