import { renderPdfPage } from './pdfRendering';

const previewLimit = 1300;
const gridSize = 12;

async function rasterize(page, signal, scale) {
  signal.throwIfAborted();
  const rendered = renderPdfPage(page, previewLimit, scale);
  const cancel = () => rendered.task.cancel();
  signal.addEventListener('abort', cancel, { once: true });

  try {
    await rendered.task.promise;
    signal.throwIfAborted();
    return rendered;
  } catch (error) {
    rendered.canvas.width = rendered.canvas.height = 0;
    throw error;
  } finally {
    signal.removeEventListener('abort', cancel);
  }
}

async function pixelSignature(bytes) {
  if (globalThis.crypto?.subtle) {
    const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
    return [...new Uint32Array(digest)].join(',');
  }

  let first = 2166136261;
  let second = 5381;
  for (let index = 0; index < bytes.length; index++) {
    first = Math.imul(first ^ bytes[index], 16777619);
    second = Math.imul(second, 33) ^ bytes[index];
  }
  return `${first},${second}`;
}

export async function describePdfPages(pdf, signal, onPage) {
  const descriptions = [];
  const miniature = document.createElement('canvas');
  miniature.width = miniature.height = gridSize;
  const smallContext = miniature.getContext('2d', { willReadFrequently: true });

  for (let number = 1; number <= pdf.numPages; number++) {
    signal.throwIfAborted();
    const page = await pdf.getPage(number);
    let rendered;
    try {
      signal.throwIfAborted();
      onPage(number);
      rendered = await rasterize(page, signal);
      const { canvas, width, height } = rendered;
      const image = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
      const hash = await pixelSignature(image.data);
      smallContext.drawImage(canvas, 0, 0, gridSize, gridSize);
      const thumbnail = smallContext.getImageData(0, 0, gridSize, gridSize).data;
      const ink = new Uint8Array(gridSize * gridSize * 3);
      for (let pixel = 0; pixel < gridSize * gridSize; pixel++) {
        for (let channel = 0; channel < 3; channel++) {
          ink[pixel * 3 + channel] = 255 - thumbnail[pixel * 4 + channel];
        }
      }
      descriptions.push({ number, width, height, hash, ink });
    } finally {
      if (rendered) rendered.canvas.width = rendered.canvas.height = 0;
      page.cleanup();
    }
  }
  return descriptions;
}

function equalPage(before, after) {
  return before.hash === after.hash && before.width === after.width && before.height === after.height;
}

function changeCost(before, after) {
  if (equalPage(before, after)) return 0;
  let difference = 0;
  let content = 0;
  for (let index = 0; index < before.ink.length; index++) {
    const a = before.ink[index];
    const b = after.ink[index];
    difference += Math.abs(a - b);
    content += a + b;
  }
  const aspect = Math.min(1, Math.abs(Math.log((before.width * after.height) / (after.width * before.height))));
  // Two false substitutions should cost more than inserting and removing a page around an exact match.
  return 1.25 + 0.52 * (difference / Math.max(1, content)) + 0.15 * aspect;
}

export async function alignPdfPages(before, after, signal) {
  const stride = after.length + 1;
  // Keep two rows of scores and one byte per step for backtracking.
  let previous = Float32Array.from({ length: stride }, (_, index) => index);
  let current = new Float32Array(stride);
  const steps = new Uint8Array((before.length + 1) * stride);
  const paired = 0;
  const removed = 1;
  const added = 2;
  steps.fill(added, 1, stride);

  for (let row = 1; row <= before.length; row++) {
    signal.throwIfAborted();
    current[0] = row;
    const offset = row * stride;
    steps[offset] = removed;
    for (let column = 1; column < stride; column++) {
      const pair = previous[column - 1] + changeCost(before[row - 1], after[column - 1]);
      const remove = previous[column] + 1;
      const add = current[column - 1] + 1;
      current[column] = Math.min(pair, remove, add);
      steps[offset + column] = pair <= remove && pair <= add ? paired : remove <= add ? removed : added;
    }
    [previous, current] = [current, previous];
    if (row % 32 === 0) await new Promise((resolve) => setTimeout(resolve, 0));
  }

  const rows = [];
  let row = before.length;
  let column = after.length;
  while (row || column) {
    const step = steps[row * stride + column];
    if (step === paired) {
      const first = before[--row];
      const second = after[--column];
      rows.push({ before: first.number, after: second.number, status: equalPage(first, second) ? 'unchanged' : 'changed' });
    } else if (step === removed) {
      rows.push({ before: before[--row].number, after: null, status: 'removed' });
    } else {
      rows.push({ before: null, after: after[--column].number, status: 'added' });
    }
  }
  return rows.reverse();
}

function addPadding(canvas, width, height) {
  if (canvas.width === width && canvas.height === height) return canvas;
  const padded = document.createElement('canvas');
  padded.width = width;
  padded.height = height;
  const context = padded.getContext('2d');
  context.fillStyle = '#fff';
  context.fillRect(0, 0, width, height);
  context.drawImage(canvas, 0, 0);
  canvas.width = canvas.height = 0;
  return padded;
}

function highlightDifferences(before, after) {
  const width = Math.max(before.width, after.width);
  const height = Math.max(before.height, after.height);
  const beforeWidth = before.width;
  const beforeHeight = before.height;
  const afterWidth = after.width;
  const afterHeight = after.height;
  const beforeCanvas = addPadding(before, width, height);
  const afterCanvas = addPadding(after, width, height);
  const a = beforeCanvas.getContext('2d').getImageData(0, 0, width, height).data;
  const b = afterCanvas.getContext('2d').getImageData(0, 0, width, height).data;
  const overlay = document.createElement('canvas');
  overlay.width = width;
  overlay.height = height;
  const context = overlay.getContext('2d');
  const block = 4;
  const columns = Math.ceil(width / block);
  const marks = new Uint8Array(columns * Math.ceil(height / block));

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const insideBefore = x < beforeWidth && y < beforeHeight;
      const insideAfter = x < afterWidth && y < afterHeight;
      const difference = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2]));
      const mark = Math.floor(y / block) * columns + Math.floor(x / block);
      if (insideBefore !== insideAfter || difference >= 16) marks[mark] = 2;
      else if (difference > 0 && marks[mark] === 0) marks[mark] = 1;
    }
  }

  const threshold = marks.includes(2) ? 2 : 1;
  context.fillStyle = 'rgba(225, 65, 35, .46)';
  for (let index = 0; index < marks.length; index++) {
    if (marks[index] >= threshold) context.fillRect(index % columns * block, Math.floor(index / columns) * block, block, block);
  }
  return { before: beforeCanvas, after: afterCanvas, overlay };
}

export async function renderPdfComparison(beforePdf, afterPdf, row, signal) {
  const [first, second] = await Promise.all([
    row.before ? beforePdf.getPage(row.before) : null,
    row.after ? afterPdf.getPage(row.after) : null,
  ]);
  signal.throwIfAborted();
  const sizes = [first, second].filter(Boolean).map((page) => page.getViewport({ scale: 1 }));
  const scale = previewLimit / Math.max(...sizes.flatMap(({ width, height }) => [width, height]));
  try {
    const before = first ? (await rasterize(first, signal, scale)).canvas : null;
    const after = second ? (await rasterize(second, signal, scale)).canvas : null;
    return row.status === 'changed' ? highlightDifferences(before, after) : { before, after, overlay: null };
  } finally {
    first?.cleanup();
    second?.cleanup();
  }
}
