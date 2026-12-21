import DOMPurify from 'dompurify';
import JSZip from 'jszip';
import { Document, HeadingLevel, Packer, Paragraph, Table, TableCell, TableRow, TextRun } from 'docx';
import mammoth from 'mammoth';
import { marked } from 'marked';

const odtMime = 'application/vnd.oasis.opendocument.text';
const namespaces = {
  office: 'urn:oasis:names:tc:opendocument:xmlns:office:1.0',
  text: 'urn:oasis:names:tc:opendocument:xmlns:text:1.0',
  table: 'urn:oasis:names:tc:opendocument:xmlns:table:1.0',
  manifest: 'urn:oasis:names:tc:opendocument:xmlns:manifest:1.0',
};
const presentation = 'http://schemas.openxmlformats.org/presentationml/2006/main';
const drawing = 'http://schemas.openxmlformats.org/drawingml/2006/main';
const relationships = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';

export function parseDocumentXml(source) {
  if (/<!DOCTYPE\b/i.test(source)) throw new Error('XML with a document type declaration is unsupported.');
  const xml = new DOMParser().parseFromString(source, 'application/xml');
  const parserErrorNamespaces = ['http://www.mozilla.org/newlayout/xml/parsererror.xml', 'http://www.w3.org/1999/xhtml'];
  if (!xml.documentElement || parserErrorNamespaces.some((uri) => xml.getElementsByTagNameNS(uri, 'parsererror').length)) {
    throw new Error('The file contains invalid XML.');
  }
  return xml;
}

async function readPart(zip, path) {
  const part = zip.file(path);
  if (!part) throw new Error(`The document is missing ${path}.`);
  return part.async('string');
}

const htmlTags = ['a', 'b', 'blockquote', 'br', 'code', 'del', 'em', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'hr', 'i', 'img', 'li', 'ol', 'p', 'pre', 's', 'strong', 'table', 'tbody', 'td', 'th', 'thead', 'tr', 'u', 'ul'];

function htmlContent(html) {
  const template = document.createElement('template');
  template.innerHTML = DOMPurify.sanitize(html, {
    ALLOWED_TAGS: htmlTags, ALLOWED_ATTR: ['href', 'src', 'alt', 'colspan', 'rowspan'], ALLOW_DATA_ATTR: false,
  });
  for (const image of template.content.querySelectorAll('img')) {
    if (!/^data:image\/(?:png|jpeg|gif|webp);base64,/i.test(image.getAttribute('src') ?? '')) {
      image.replaceWith(document.createTextNode(image.getAttribute('alt') ?? ''));
    }
  }
  return template;
}

export async function readWord(file, plain = false) {
  const input = { arrayBuffer: await file.arrayBuffer() };
  if (plain) return (await mammoth.extractRawText(input)).value;
  const result = await mammoth.convertToHtml(input, { externalFileAccess: false, includeEmbeddedStyleMap: false });
  return htmlContent(result.value).innerHTML;
}

function wordRuns(node, format = {}) {
  if (node.nodeType === Node.TEXT_NODE) {
    return node.textContent.split(/\r?\n/).map((text, index) => new TextRun({ ...format, text, break: index ? 1 : undefined }));
  }
  const tag = node.localName;
  if (tag === 'br') return [new TextRun({ break: 1 })];
  if (tag === 'img') return [new TextRun(node.getAttribute('alt') ?? '')];
  return Array.from(node.childNodes).flatMap((child) => wordRuns(child, {
    bold: format.bold || tag === 'b' || tag === 'strong',
    italics: format.italics || tag === 'i' || tag === 'em',
    strike: format.strike || tag === 'del' || tag === 's',
  }));
}

function wordBlocks(nodes) {
  return Array.from(nodes).flatMap((node) => {
    const name = node.localName;
    if (node.nodeType === Node.TEXT_NODE && !node.textContent.trim()) return [];
    if (name === 'ul' || name === 'ol') {
      return Array.from(node.children).flatMap((item, index) => {
        const nested = Array.from(item.children).filter((child) => ['ul', 'ol'].includes(child.localName));
        const content = Array.from(item.childNodes).filter((child) => !nested.includes(child));
        const runs = content.flatMap((child) => wordRuns(child));
        return [new Paragraph(name === 'ul' ? { children: runs, bullet: { level: 0 } }
          : { children: [new TextRun(`${index + 1}. `), ...runs] }), ...wordBlocks(nested)];
      });
    }
    if (name === 'table') {
      const rows = Array.from(node.rows).map((row) => new TableRow({
        children: Array.from(row.cells).map((cell) => {
          const children = wordBlocks(cell.childNodes);
          return new TableCell({ children: children.length ? children : [new Paragraph('')], columnSpan: cell.colSpan });
        }),
      }));
      return rows.length ? [new Table({ rows })] : [];
    }
    if (name === 'blockquote') return wordBlocks(node.childNodes);
    const heading = /^h[1-6]$/.test(name ?? '') ? HeadingLevel[`HEADING_${name[1]}`] : undefined;
    return [new Paragraph({ children: wordRuns(node), heading })];
  });
}

export function writeWord({ html, text }) {
  const children = html !== undefined
    ? wordBlocks(htmlContent(html).content.childNodes)
    : text.split(/\r\n?|\n/).map((line) => new Paragraph(line));
  const word = new Document({ sections: [{ children: children.length ? children : [new Paragraph('')] }] });
  return Packer.toBlob(word);
}

export async function markdownToWord(file) {
  return writeWord({ html: await marked.parse(await file.text()) });
}

function escapeXml(value) {
  // XML 1.0 excludes these control characters.
  // eslint-disable-next-line no-control-regex
  const text = String(value).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/gu, '');
  return text.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;',
  })[character]);
}

function toOdt(node) {
  if (node.nodeType === Node.TEXT_NODE) return escapeXml(node.textContent);
  const name = node.localName;
  const contents = Array.from(node.childNodes).map(toOdt).join('');
  if (/^h[1-6]$/.test(name ?? '')) return `<text:h text:outline-level="${name[1]}">${contents}</text:h>`;
  if (name === 'p' || name === 'pre') return `<text:p>${contents}</text:p>`;
  if (name === 'br') return '<text:line-break/>';
  if (name === 'img') return escapeXml(node.getAttribute('alt') ?? '');
  if (name === 'b' || name === 'strong') return `<text:span text:style-name="Bold">${contents}</text:span>`;
  if (name === 'i' || name === 'em') return `<text:span text:style-name="Italic">${contents}</text:span>`;
  if (name === 'ul' || name === 'ol') return `<text:list text:style-name="${name === 'ul' ? 'Bullet' : 'Number'}">${contents}</text:list>`;
  if (name === 'li') {
    const nested = Array.from(node.children).some((child) => ['p', 'ul', 'ol'].includes(child.localName));
    return `<text:list-item>${nested ? Array.from(node.childNodes).map((child) =>
      ['p', 'ul', 'ol'].includes(child.localName) ? toOdt(child) : `<text:p>${toOdt(child)}</text:p>`).join('')
      : `<text:p>${contents}</text:p>`}</text:list-item>`;
  }
  if (name === 'table') {
    const columns = Math.max(1, ...Array.from(node.rows).map((row) => row.cells.length));
    return `<table:table><table:table-column table:number-columns-repeated="${columns}"/>${contents}</table:table>`;
  }
  if (name === 'tr') return `<table:table-row>${contents}</table:table-row>`;
  if (name === 'th' || name === 'td') {
    const hasParagraph = Array.from(node.children).some((child) => child.localName === 'p');
    return `<table:table-cell>${hasParagraph ? contents : `<text:p>${contents}</text:p>`}</table:table-cell>`;
  }
  return contents;
}

export async function wordToOdt(file) {
  const template = htmlContent(await readWord(file));
  const content = Array.from(template.content.childNodes).map(toOdt).join('');
  const { office, text, table, manifest } = namespaces;
  const zip = new JSZip();
  zip.file('mimetype', odtMime, { compression: 'STORE' });
  zip.file('content.xml', `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="${office}" xmlns:text="${text}" xmlns:table="${table}"
 xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
 xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0" office:version="1.2">
<office:automatic-styles>
<style:style style:name="Bold" style:family="text"><style:text-properties fo:font-weight="bold"/></style:style>
<style:style style:name="Italic" style:family="text"><style:text-properties fo:font-style="italic"/></style:style>
<text:list-style style:name="Bullet"><text:list-level-style-bullet text:level="1" text:bullet-char="•"/></text:list-style>
<text:list-style style:name="Number"><text:list-level-style-number text:level="1" style:num-format="1" style:num-suffix="."/></text:list-style>
</office:automatic-styles>
<office:body><office:text>${content}</office:text></office:body></office:document-content>`);
  zip.file('META-INF/manifest.xml', `<?xml version="1.0" encoding="UTF-8"?>
<manifest:manifest xmlns:manifest="${manifest}" manifest:version="1.2"><manifest:file-entry manifest:full-path="/" manifest:media-type="${odtMime}"/><manifest:file-entry manifest:full-path="content.xml" manifest:media-type="text/xml"/></manifest:manifest>`);
  return zip.generateAsync({ type: 'blob', mimeType: odtMime, compression: 'DEFLATE' });
}

function fromOdt(node, styles) {
  if (node.nodeType === Node.TEXT_NODE) return escapeXml(node.textContent);
  if (![namespaces.text, namespaces.table].includes(node.namespaceURI)) return '';
  const children = Array.from(node.childNodes).map((child) => fromOdt(child, styles)).join('');
  const tags = { p: 'p', list: 'ul', 'list-item': 'li', table: 'table', 'table-row': 'tr', 'table-cell': 'td' };
  const name = node.localName;
  const tag = name === 'h' ? `h${Math.max(1, Math.min(6, Number(node.getAttributeNS(namespaces.text, 'outline-level')) || 1))}`
    : name === 'list' && node.getAttributeNS(namespaces.text, 'style-name') === 'Number' ? 'ol' : tags[name];
  if (tag) return `<${tag}>${children}</${tag}>`;
  if (name === 'span') {
    const format = styles.get(node.getAttributeNS(namespaces.text, 'style-name'));
    const text = format?.bold ? `<strong>${children}</strong>` : children;
    return format?.italic ? `<em>${text}</em>` : text;
  }
  if (name === 'line-break') return '<br>';
  if (name === 'tab') return '\t';
  if (name === 's') return ' '.repeat(Math.max(1, Math.min(10000, Number(node.getAttributeNS(namespaces.text, 'c')) || 1)));
  return children;
}

export async function odtToWord(file) {
  const zip = await JSZip.loadAsync(await file.arrayBuffer());
  const xml = parseDocumentXml(await readPart(zip, 'content.xml'));
  const body = xml.getElementsByTagNameNS(namespaces.office, 'text')[0];
  if (!body) throw new Error('This file does not contain an OpenDocument text document.');
  const styleNamespace = 'urn:oasis:names:tc:opendocument:xmlns:style:1.0';
  const fo = 'urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0';
  const styles = new Map();
  const stylesPart = zip.file('styles.xml');
  const documents = stylesPart ? [parseDocumentXml(await stylesPart.async('string')), xml] : [xml];
  for (const source of documents) {
    for (const style of source.getElementsByTagNameNS(styleNamespace, 'style')) {
      const properties = style.getElementsByTagNameNS(styleNamespace, 'text-properties')[0];
      styles.set(style.getAttributeNS(styleNamespace, 'name'), {
        bold: properties?.getAttributeNS(fo, 'font-weight') === 'bold',
        italic: properties?.getAttributeNS(fo, 'font-style') === 'italic',
      });
    }
  }
  return writeWord({ html: Array.from(body.childNodes).map((node) => fromOdt(node, styles)).join('') });
}

export async function extractSlides(file) {
  const zip = await JSZip.loadAsync(await file.arrayBuffer());
  const manifest = parseDocumentXml(await readPart(zip, 'ppt/presentation.xml'));
  const relationXml = parseDocumentXml(await readPart(zip, 'ppt/_rels/presentation.xml.rels'));
  const targets = new Map(Array.from(relationXml.documentElement.children)
    .filter((item) => item.getAttribute('TargetMode') !== 'External')
    .map((item) => [item.getAttribute('Id'), item.getAttribute('Target')]));
  const slides = [...manifest.getElementsByTagNameNS(presentation, 'sldId')];
  return (await Promise.all(slides.map(async (slide, index) => {
    const target = targets.get(slide.getAttributeNS(relationships, 'id'));
    if (!target) throw new Error(`Slide ${index + 1} could not be found.`);
    const path = new URL(target, 'https://local.invalid/ppt/presentation.xml').pathname.slice(1);
    const xml = parseDocumentXml(await readPart(zip, path));
    const lines = Array.from(xml.getElementsByTagNameNS(drawing, 'p')).map((paragraph) =>
      Array.from(paragraph.getElementsByTagNameNS(drawing, 't')).map((run) => run.textContent).join('')).filter(Boolean);
    return [`Slide ${index + 1}`, ...lines].join('\n');
  }))).join('\n\n');
}
