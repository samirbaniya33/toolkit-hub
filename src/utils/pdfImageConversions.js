import { renderPdfPage, startPdfLoad } from './pdfRendering';

const formats = {
  jpeg: { extension: 'jpg', mime: 'image/jpeg', quality: 0.92 },
  png: { extension: 'png', mime: 'image/png' },
};

async function renderImage(pdf, number, { mime, quality }) {
  const page = await pdf.getPage(number);
  const { canvas, task } = renderPdfPage(page, 4096, 2);
  try {
    await task.promise;
    return await new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob?.type === mime) resolve(blob);
        else reject(new Error(`Page ${number} could not be saved as an image.`));
      }, mime, quality);
    });
  } finally {
    canvas.width = 0;
    canvas.height = 0;
    page.cleanup();
  }
}

async function convertPdf(file, format) {
  const stem = file.name.replace(/\.pdf$/i, '') || 'document';
  const options = formats[format];
  const loading = await startPdfLoad(new Uint8Array(await file.arrayBuffer()));
  try {
    const pdf = await loading.promise;
    if (!pdf.numPages) throw new Error('The PDF has no pages.');

    const firstImage = await renderImage(pdf, 1, options);
    if (pdf.numPages === 1) {
      return { blob: firstImage, content: firstImage, outputType: format, filename: `${stem}.${options.extension}` };
    }

    const { default: JSZip } = await import('jszip');
    const zip = new JSZip();
    const digits = String(pdf.numPages).length;
    for (let page = 1; page <= pdf.numPages; page++) {
      const number = String(page).padStart(digits, '0');
      const image = page === 1 ? firstImage : await renderImage(pdf, page, options);
      zip.file(`${stem}-page-${number}.${options.extension}`, image);
    }
    const blob = await zip.generateAsync({ type: 'blob' });
    return {
      blob, content: firstImage, outputType: 'zip', previewType: format,
      previewTitle: `Page 1 of ${pdf.numPages}`, filename: `${stem}-${format}.zip`,
    };
  } catch (error) {
    if (error?.name === 'PasswordException') throw new Error('This PDF is password protected. Choose an unlocked copy.');
    throw error;
  } finally {
    await loading.destroy();
  }
}

export const pdfImagePreviews = {
  'pdf-jpeg': (file) => convertPdf(file, 'jpeg'),
  'pdf-png': (file) => convertPdf(file, 'png'),
};

const description = 'Download a single page as an image, or all pages together as a ZIP.';

export const pdfImageConversionMap = {
  'pdf-jpeg': {
    label: 'PDF to JPEG', fromType: 'pdf', toType: 'jpeg', description,
    handler: async (file) => (await pdfImagePreviews['pdf-jpeg'](file)).blob,
  },
  'pdf-png': {
    label: 'PDF to PNG', fromType: 'pdf', toType: 'png', description,
    handler: async (file) => (await pdfImagePreviews['pdf-png'](file)).blob,
  },
};
