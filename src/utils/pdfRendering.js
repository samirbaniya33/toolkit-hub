import { version } from 'pdfjs-dist/package.json';

const appUrl = new URL(import.meta.env.BASE_URL, window.location.origin);
const engineUrl = new URL(`pdf-engine/${version}/`, appUrl);
const manifestUrl = new URL('offline-assets.json', engineUrl).href;

export async function getPdfOfflineAssets() {
  const response = await fetch(manifestUrl);
  if (!response.ok) throw new Error('The offline PDF assets are unavailable.');
  const files = await response.json();
  return [manifestUrl, ...files.map((file) => new URL(file, engineUrl).href)];
}

export async function startPdfLoad(data) {
  const moduleUrl = new URL('build/pdf.min.mjs', engineUrl).href;
  const pdfjs = await import(/* @vite-ignore */ moduleUrl);
  pdfjs.GlobalWorkerOptions.workerSrc = new URL('build/pdf.worker.min.mjs', engineUrl).href;
  return pdfjs.getDocument({
    data,
    stopAtErrors: true,
    enableXfa: false,
    isEvalSupported: false,
    disableWorkerRendering: true,
    cMapUrl: new URL('cmaps/', engineUrl).href,
    standardFontDataUrl: new URL('standard_fonts/', engineUrl).href,
    iccUrl: new URL('iccs/', engineUrl).href,
    wasmUrl: new URL('wasm/', engineUrl).href,
  });
}

export function renderPdfPage(page, maxSide, desiredScale = Infinity) {
  const natural = page.getViewport({ scale: 1 });
  const scale = Math.min(desiredScale, maxSide / Math.max(natural.width, natural.height));
  if (!(scale > 0) || !Number.isFinite(scale)) throw new Error('The PDF page has invalid dimensions.');

  const viewport = page.getViewport({ scale });
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(viewport.width);
  canvas.height = Math.ceil(viewport.height);
  const task = page.render({ canvas, viewport, background: '#ffffff' });
  return { canvas, task, width: natural.width, height: natural.height };
}
