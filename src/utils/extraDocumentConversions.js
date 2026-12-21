import JSZip from 'jszip';
import TurndownService from 'turndown';
import * as XLSX from 'xlsx';
import { extractSlides, markdownToWord, odtToWord, readWord, wordToOdt, writeWord } from './officeDocuments';
import { jsonToXml, stringifyYaml, xmlToJson, yamlToJson } from './structuredDocuments';

const textMimes = { html: 'text/html', md: 'text/markdown', txt: 'text/plain', yaml: 'application/yaml', xml: 'application/xml', json: 'application/json' };

function result(file, outputType, content, mime = textMimes[outputType]) {
  const stem = file.name.replace(/\.[^.]+$/, '');
  const blob = typeof content === 'string' ? new Blob([content], { type: mime }) : content;
  return { blob, content, outputType, filename: `${stem}.${outputType}` };
}

async function convertWorkbook(file, type) {
  const book = XLSX.read(await file.arrayBuffer());
  const mime = type === 'ods' ? 'application/vnd.oasis.opendocument.spreadsheet'
    : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  const data = XLSX.write(book, { bookType: type, type: 'array' });
  return result(file, type, new Blob([data], { type: mime }));
}

async function worksheetArchive(file) {
  const book = XLSX.read(await file.arrayBuffer());
  const zip = new JSZip();
  const names = new Set();
  for (const sheet of book.SheetNames) {
    const base = sheet.replace(/[/\\:*?"<>|]/g, '_').trim() || 'Sheet';
    let name = `${base}.csv`;
    let suffix = 2;
    while (names.has(name.toLowerCase())) name = `${base}-${suffix++}.csv`;
    names.add(name.toLowerCase());
    zip.file(name, XLSX.utils.sheet_to_csv(book.Sheets[sheet]));
  }
  return result(file, 'zip', await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' }));
}

const readJson = async (file) => JSON.parse((await file.text()).replace(/^\uFEFF/, ''));

async function wordToMarkdown(file) {
  const turndown = new TurndownService({ headingStyle: 'atx' });
  turndown.keep('table');
  return turndown.turndown(await readWord(file));
}

export const extraDocumentConverters = {
  'docx-html': async (file) => result(file, 'html', await readWord(file)),
  'docx-md': async (file) => result(file, 'md', await wordToMarkdown(file)),
  'docx-txt': async (file) => result(file, 'txt', await readWord(file, true)),
  'md-docx': async (file) => result(file, 'docx', await markdownToWord(file)),
  'txt-docx': async (file) => result(file, 'docx', await writeWord({ text: await file.text() })),
  'odt-docx': async (file) => result(file, 'docx', await odtToWord(file)),
  'docx-odt': async (file) => result(file, 'odt', await wordToOdt(file)),
  'ods-xlsx': (file) => convertWorkbook(file, 'xlsx'),
  'xlsx-ods': (file) => convertWorkbook(file, 'ods'),
  'pptx-txt': async (file) => result(file, 'txt', await extractSlides(file)),
  'xlsx-csv-zip': worksheetArchive,
  'json-yaml': async (file) => result(file, 'yaml', stringifyYaml(await readJson(file))),
  'yaml-json': async (file) => result(file, 'json', yamlToJson(await file.text())),
  'xml-json': async (file) => result(file, 'json', xmlToJson(await file.text())),
  'json-xml': async (file) => result(file, 'xml', jsonToXml(await readJson(file))),
};
