import {
  beginText, endText, PageSizes, PDFDocument, popGraphicsState, pushGraphicsState,
  setFontAndSize, setTextMatrix, setTextRenderingMode, showText, TextRenderingMode,
} from 'pdf-lib';
import { ocrFontKitUrl, ocrFontUrl } from './documentOcrAssets';

export const emptyCrop = { top: 0, right: 0, bottom: 0, left: 0 };
export const initialScanCorners = [
  { x: 0.05, y: 0.05 }, { x: 0.95, y: 0.05 },
  { x: 0.95, y: 0.95 }, { x: 0.05, y: 0.95 },
];

function createCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

async function decodeImage(blob) {
  const url = URL.createObjectURL(blob);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    return image;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function encodePage(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob?.type === 'image/jpeg') resolve(blob);
      else reject(new Error('Could not encode the page.'));
    }, 'image/jpeg', 0.92);
  });
}

function fitImage(width, height, limit) {
  const scale = Math.min(1, limit / Math.max(width, height));
  return [Math.max(1, Math.round(width * scale)), Math.max(1, Math.round(height * scale))];
}

export function captureScanImage(source, width, height) {
  const canvas = createCanvas(...fitImage(width, height, 2400));
  const context = canvas.getContext('2d', { alpha: false });
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  return encodePage(canvas);
}

export async function importScanImage(file) {
  const image = await decodeImage(file);
  return captureScanImage(image, image.naturalWidth, image.naturalHeight);
}

export function validScanCorners(corners) {
  return corners.every((point, index) => {
    const next = corners[(index + 1) % 4];
    const after = corners[(index + 2) % 4];
    const turn = (next.x - point.x) * (after.y - next.y) - (next.y - point.y) * (after.x - next.x);
    return turn > 0.0005;
  });
}

function straightenImage(image, corners, limit) {
  const width = image.naturalWidth;
  const height = image.naturalHeight;
  const [topLeft, topRight, bottomRight, bottomLeft] = corners.map(({ x, y }) => ({
    x: x * (width - 1), y: y * (height - 1),
  }));
  const distance = (start, end) => Math.hypot(end.x - start.x, end.y - start.y);
  const pageWidth = Math.max(distance(topLeft, topRight), distance(bottomLeft, bottomRight));
  const pageHeight = Math.max(distance(topLeft, bottomLeft), distance(topRight, bottomRight));
  const [outputWidth, outputHeight] = fitImage(pageWidth, pageHeight, limit);

  // Map the output rectangle back into the photo with a projective transform.
  const dx1 = topRight.x - bottomRight.x;
  const dx2 = bottomLeft.x - bottomRight.x;
  const dx3 = topLeft.x - topRight.x + bottomRight.x - bottomLeft.x;
  const dy1 = topRight.y - bottomRight.y;
  const dy2 = bottomLeft.y - bottomRight.y;
  const dy3 = topLeft.y - topRight.y + bottomRight.y - bottomLeft.y;
  const determinant = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / determinant;
  const h = (dx1 * dy3 - dx3 * dy1) / determinant;
  const a = topRight.x * (1 + g) - topLeft.x;
  const b = bottomLeft.x * (1 + h) - topLeft.x;
  const d = topRight.y * (1 + g) - topLeft.y;
  const e = bottomLeft.y * (1 + h) - topLeft.y;

  const input = createCanvas(width, height).getContext('2d', { willReadFrequently: true });
  input.drawImage(image, 0, 0);
  const source = input.getImageData(0, 0, width, height).data;
  const output = createCanvas(outputWidth, outputHeight);
  const context = output.getContext('2d');
  const pixels = context.createImageData(outputWidth, outputHeight);
  const columnStep = 1 / Math.max(1, outputWidth - 1);
  const rowStep = 1 / Math.max(1, outputHeight - 1);

  for (let row = 0; row < outputHeight; row++) {
    const v = row * rowStep;
    for (let column = 0; column < outputWidth; column++) {
      const u = column * columnStep;
      const divisor = 1 + g * u + h * v;
      const x = Math.max(0, Math.min(width - 1, (a * u + b * v + topLeft.x) / divisor));
      const y = Math.max(0, Math.min(height - 1, (d * u + e * v + topLeft.y) / divisor));
      const x0 = Math.floor(x);
      const y0 = Math.floor(y);
      const x1 = Math.min(x0 + 1, width - 1);
      const y1 = Math.min(y0 + 1, height - 1);
      const fx = x - x0;
      const fy = y - y0;
      const target = (row * outputWidth + column) * 4;

      for (let channel = 0; channel < 3; channel++) {
        const upper = source[(y0 * width + x0) * 4 + channel] * (1 - fx)
          + source[(y0 * width + x1) * 4 + channel] * fx;
        const lower = source[(y1 * width + x0) * 4 + channel] * (1 - fx)
          + source[(y1 * width + x1) * 4 + channel] * fx;
        pixels.data[target + channel] = upper * (1 - fy) + lower * fy;
      }
      pixels.data[target + 3] = 255;
    }
  }

  context.putImageData(pixels, 0, 0);
  return output;
}

export async function renderScanPage(page, limit = 2400) {
  const image = await decodeImage(page.blob);
  const corrected = page.corners && validScanCorners(page.corners) ? straightenImage(image, page.corners, limit) : null;
  const source = corrected || image;
  const imageWidth = corrected?.width ?? image.naturalWidth;
  const imageHeight = corrected?.height ?? image.naturalHeight;
  const { top, right, bottom, left } = page.crop;
  const sourceWidth = imageWidth * (100 - left - right) / 100;
  const sourceHeight = imageHeight * (100 - top - bottom) / 100;
  const [width, height] = fitImage(sourceWidth, sourceHeight, limit);
  const sideways = page.rotation % 180 !== 0;
  const canvas = createCanvas(sideways ? height : width, sideways ? width : height);
  const context = canvas.getContext('2d', { alpha: false, willReadFrequently: page.mode !== 'color' });
  context.save();
  context.translate(canvas.width / 2, canvas.height / 2);
  context.rotate(page.rotation * Math.PI / 180);
  context.drawImage(source, imageWidth * left / 100, imageHeight * top / 100,
    sourceWidth, sourceHeight, -width / 2, -height / 2, width, height);
  context.restore();

  if (page.mode !== 'color') {
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
    const data = pixels.data;
    for (let index = 0; index < data.length; index += 4) {
      const luma = 0.2126 * data[index] + 0.7152 * data[index + 1] + 0.0722 * data[index + 2];
      const value = page.mode === 'bw' ? (luma >= 155 ? 255 : 0) : luma;
      data[index] = data[index + 1] = data[index + 2] = value;
    }
    context.putImageData(pixels, 0, 0);
  }

  return canvas;
}

function addSearchText(page, font, ocr, imageBounds) {
  const textLines = ocr.text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const sameLayout = ocr.lines.length === textLines.length;
  const { x, y, width, height } = imageBounds;
  const fontKey = page.node.newFontDictionary(font.name, font.ref);
  const operators = [pushGraphicsState(), beginText(), setTextRenderingMode(TextRenderingMode.Invisible)];

  for (const [index, text] of textLines.entries()) {
    const spacing = Math.min(0.055, 0.9 / textLines.length);
    const box = sameLayout ? ocr.lines[index] : {
      left: 0.05, right: 0.95, top: 0.05 + index * spacing, bottom: 0.05 + (index + 0.8) * spacing,
    };
    const fontSize = Math.max(1, (box.bottom - box.top) * height);
    const textWidth = font.widthOfTextAtSize(text, fontSize);
    if (textWidth <= 0) continue;
    const widthScale = (box.right - box.left) * width / textWidth;
    operators.push(
      setFontAndSize(fontKey, fontSize),
      setTextMatrix(widthScale, 0, 0, 1, x + box.left * width, y + (1 - box.bottom) * height),
      showText(font.encodeText(text)),
    );
  }

  page.pushOperators(...operators, endText(), popGraphicsState());
}

export async function buildScanPdf(pages, { searchable = false } = {}) {
  const pdf = await PDFDocument.create();
  pdf.setTitle('Scanned document');

  let font;
  if (searchable && pages.some(({ ocr }) => ocr?.text.trim() && !ocr.stale)) {
    const [response] = await Promise.all([
      fetch(ocrFontUrl),
      import(/* @vite-ignore */ ocrFontKitUrl),
    ]);
    if (!response.ok) throw new Error('The searchable PDF font could not be loaded.');
    pdf.registerFontkit(globalThis.fontkit);
    font = await pdf.embedFont(await response.arrayBuffer(), { subset: true });
  }

  for (const page of pages) {
    const canvas = await renderScanPage(page);
    const jpeg = await encodePage(canvas);
    const image = await pdf.embedJpg(await jpeg.arrayBuffer());
    const [paperWidth, paperHeight] = canvas.width > canvas.height ? [...PageSizes.A4].reverse() : PageSizes.A4;
    const margin = 20;
    const { width, height } = image.scaleToFit(paperWidth - margin * 2, paperHeight - margin * 2);
    const pdfPage = pdf.addPage([paperWidth, paperHeight]);
    const imageBounds = {
      x: (paperWidth - width) / 2,
      y: (paperHeight - height) / 2,
      width, height,
    };
    pdfPage.drawImage(image, imageBounds);
    if (font && page.ocr?.text.trim() && !page.ocr.stale) addSearchText(pdfPage, font, page.ocr, imageBounds);
  }

  return new Blob([await pdf.save()], { type: 'application/pdf' });
}
