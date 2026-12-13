import { PDFDocument } from 'pdf-lib';
import { renderPdfPage } from './pdfRendering';

function snapshotPage(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => blob?.type === 'image/jpeg'
      ? resolve(blob.arrayBuffer())
      : reject(new Error('The redacted page could not be encoded.')), 'image/jpeg', 0.96);
  });
}

export async function buildRedactedPdf(source, boxesByPage, onProgress, signal) {
  const output = await PDFDocument.create();
  output.setTitle('Redacted document');

  for (let number = 1; number <= source.numPages; number++) {
    signal.throwIfAborted();
    onProgress(number);
    const page = await source.getPage(number);
    signal.throwIfAborted();
    const { canvas, task, width, height } = renderPdfPage(page, 3200, 3);
    const cancel = () => task.cancel();
    signal.addEventListener('abort', cancel, { once: true });

    try {
      await task.promise;
      signal.throwIfAborted();
      const context = canvas.getContext('2d');
      context.fillStyle = '#000000';
      for (const box of boxesByPage[number] ?? []) {
        // Round outward and include the boundary pixels before encoding the page image.
        const left = Math.floor(box.left * canvas.width);
        const top = Math.floor(box.top * canvas.height);
        const right = Math.ceil((box.left + box.width) * canvas.width);
        const bottom = Math.ceil((box.top + box.height) * canvas.height);
        context.fillRect(left, top, right - left, bottom - top);
      }

      const image = await output.embedJpg(await snapshotPage(canvas));
      output.addPage([width, height]).drawImage(image, { x: 0, y: 0, width, height });
    } finally {
      signal.removeEventListener('abort', cancel);
      canvas.width = 0;
      canvas.height = 0;
      page.cleanup();
    }
  }

  signal.throwIfAborted();
  return new Blob([await output.save()], { type: 'application/pdf' });
}
