import jsPDF from 'jspdf';
import { extraImagePreviews } from './extraImageConversionMap';

// Helper function to load image from file
const loadImage = (file) => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load image'));
    };
    img.src = url;
  });
};

// Helper function to convert image to canvas
const imageToCanvas = (img) => {
  const canvas = document.createElement('canvas');
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0);
  return canvas;
};

const imageToCanvasWithScale = (img, scale = 1) => {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(img.width * scale));
  canvas.height = Math.max(1, Math.round(img.height * scale));
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas;
};

// Helper function to convert canvas to blob
const canvasToBlob = (canvas, mimeType, quality = 0.9) => {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          try {
            const dataUrl = canvas.toDataURL(mimeType, quality);
            const blobFromDataUrl = dataURLToBlob(dataUrl);
            resolve(blobFromDataUrl);
          } catch (error) {
            reject(new Error('Failed to convert canvas to blob'));
          }
        }
      },
      mimeType,
      quality
    );
  });
};

const dataURLToBlob = (dataUrl) => {
  const [header, data] = dataUrl.split(',');
  const mimeMatch = header.match(/:(.*?);/);
  const mimeType = mimeMatch ? mimeMatch[1] : 'application/octet-stream';
  const binary = atob(data);
  const len = binary.length;
  const buffer = new Uint8Array(len);
  for (let i = 0; i < len; i += 1) {
    buffer[i] = binary.charCodeAt(i);
  }
  return new Blob([buffer], { type: mimeType });
};

// Helper function to convert image to data URL
const imageToDataURL = (img, format = 'image/jpeg', quality = 0.95) => {
  const canvas = imageToCanvas(img);
  return canvas.toDataURL(format, quality);
};

const getMimeForFile = (file) => {
  if (file.type && file.type.startsWith('image/')) return file.type;
  const ext = file.name.split('.').pop()?.toLowerCase();
  const extToMime = {
    png: 'image/png',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    webp: 'image/webp',
    gif: 'image/gif'
  };
  return extToMime[ext] || 'image/jpeg';
};

const getExtForMime = (mime) => {
  const mimeToExt = {
    'image/png': 'png',
    'image/jpeg': 'jpeg',
    'image/webp': 'webp',
    'image/gif': 'gif'
  };
  return mimeToExt[mime] || 'jpeg';
};

const tryCompressToTarget = async ({ img, mimeType, targetBytes }) => {
  const supportsQuality = mimeType === 'image/jpeg' || mimeType === 'image/webp';

  let scale = 1;
  let bestBlob = null;
  let bestUnder = null;
  let bestDelta = Infinity;

  // Try more scale steps and go smaller if needed
  for (let step = 0; step < 10; step += 1) {
    const canvas = imageToCanvasWithScale(img, scale);

    if (supportsQuality) {
      // Binary search with more iterations for better precision
      let low = 0.05;
      let high = 0.95;
      for (let i = 0; i < 12; i += 1) {
        const mid = (low + high) / 2;
        const blob = await canvasToBlob(canvas, mimeType, mid);
        const delta = Math.abs(blob.size - targetBytes);
        if (delta < bestDelta) {
          bestDelta = delta;
          bestBlob = blob;
        }
        if (blob.size <= targetBytes && (!bestUnder || blob.size > bestUnder.size)) {
          bestUnder = blob;
        }
        if (blob.size > targetBytes) {
          high = mid;
        } else {
          low = mid;
        }
      }
      // Also try lowest quality at this scale
      if (!bestUnder) {
        const minBlob = await canvasToBlob(canvas, mimeType, 0.01);
        if (minBlob.size <= targetBytes && (!bestUnder || minBlob.size > bestUnder.size)) {
          bestUnder = minBlob;
        }
        const delta = Math.abs(minBlob.size - targetBytes);
        if (delta < bestDelta) {
          bestDelta = delta;
          bestBlob = minBlob;
        }
      }
    } else {
      // PNG is lossless — quality param has no effect. Only scaling reduces size.
      const blob = await canvasToBlob(canvas, mimeType, 1.0);
      const delta = Math.abs(blob.size - targetBytes);
      if (delta < bestDelta) {
        bestDelta = delta;
        bestBlob = blob;
      }
      if (blob.size <= targetBytes && (!bestUnder || blob.size > bestUnder.size)) {
        bestUnder = blob;
      }
    }

    // If we found a good result under target, keep going one more step
    // to see if we can get closer (higher quality while still under)
    if (bestUnder && bestUnder.size >= targetBytes * 0.7) {
      break; // Close enough to target, stop
    }
    scale *= 0.85;
    if (scale < 0.15) break;
  }

  return bestUnder || bestBlob;
};

// PNG Conversions with Preview
export const pngToJpegWithPreview = async (file, quality = 0.9) => {
  const img = await loadImage(file);
  const canvas = document.createElement('canvas');
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext('2d');

  // Fill white background (JPEG doesn't support transparency)
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0);

  const blob = await canvasToBlob(canvas, 'image/jpeg', quality);

  return {
    blob,
    content: blob,
    outputType: 'jpeg',
    filename: file.name.replace(/\.[^/.]+$/, '') + '.jpeg'
  };
};

export const pngToWebpWithPreview = async (file, quality = 0.9) => {
  const img = await loadImage(file);
  const canvas = imageToCanvas(img);
  const blob = await canvasToBlob(canvas, 'image/webp', quality);

  return {
    blob,
    content: blob,
    outputType: 'webp',
    filename: file.name.replace(/\.[^/.]+$/, '') + '.webp'
  };
};

export const pngToPdfWithPreview = async (file) => {
  const img = await loadImage(file);
  const pdf = new jsPDF({
    orientation: img.width > img.height ? 'landscape' : 'portrait',
    unit: 'px',
    format: [img.width, img.height]
  });

  const imgData = imageToDataURL(img, 'image/png', 1.0);
  pdf.addImage(imgData, 'PNG', 0, 0, img.width, img.height);

  const blob = pdf.output('blob');

  return {
    blob,
    content: blob,
    outputType: 'pdf',
    filename: file.name.replace(/\.[^/.]+$/, '') + '.pdf'
  };
};

export const compressImageToSizeWithPreview = async (file, targetKB = 100) => {
  const img = await loadImage(file);
  const mimeType = getMimeForFile(file);
  const targetBytes = Math.max(1, Math.round(targetKB * 1024));
  const blob = await tryCompressToTarget({ img, mimeType, targetBytes });
  const ext = getExtForMime(mimeType);

  return {
    blob,
    content: blob,
    outputType: ext,
    filename: file.name.replace(/\.[^/.]+$/, '') + `-compressed.${ext}`
  };
};

// JPEG Conversions with Preview
export const jpegToPngWithPreview = async (file) => {
  const img = await loadImage(file);
  const canvas = imageToCanvas(img);
  const blob = await canvasToBlob(canvas, 'image/png', 1.0);

  return {
    blob,
    content: blob,
    outputType: 'png',
    filename: file.name.replace(/\.[^/.]+$/, '') + '.png'
  };
};

export const jpegToWebpWithPreview = async (file, quality = 0.9) => {
  const img = await loadImage(file);
  const canvas = imageToCanvas(img);
  const blob = await canvasToBlob(canvas, 'image/webp', quality);

  return {
    blob,
    content: blob,
    outputType: 'webp',
    filename: file.name.replace(/\.[^/.]+$/, '') + '.webp'
  };
};

export const jpegToPdfWithPreview = async (file) => {
  const img = await loadImage(file);
  const pdf = new jsPDF({
    orientation: img.width > img.height ? 'landscape' : 'portrait',
    unit: 'px',
    format: [img.width, img.height]
  });

  const imgData = imageToDataURL(img, 'image/jpeg', 0.95);
  pdf.addImage(imgData, 'JPEG', 0, 0, img.width, img.height);

  const blob = pdf.output('blob');

  return {
    blob,
    content: blob,
    outputType: 'pdf',
    filename: file.name.replace(/\.[^/.]+$/, '') + '.pdf'
  };
};

// WebP Conversions with Preview
export const webpToPngWithPreview = async (file) => {
  const img = await loadImage(file);
  const canvas = imageToCanvas(img);
  const blob = await canvasToBlob(canvas, 'image/png', 1.0);

  return {
    blob,
    content: blob,
    outputType: 'png',
    filename: file.name.replace(/\.[^/.]+$/, '') + '.png'
  };
};

export const webpToJpegWithPreview = async (file, quality = 0.9) => {
  const img = await loadImage(file);
  const canvas = document.createElement('canvas');
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext('2d');

  // Fill white background (JPEG doesn't support transparency)
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0);

  const blob = await canvasToBlob(canvas, 'image/jpeg', quality);

  return {
    blob,
    content: blob,
    outputType: 'jpeg',
    filename: file.name.replace(/\.[^/.]+$/, '') + '.jpeg'
  };
};

export const webpToPdfWithPreview = async (file) => {
  const img = await loadImage(file);
  const pdf = new jsPDF({
    orientation: img.width > img.height ? 'landscape' : 'portrait',
    unit: 'px',
    format: [img.width, img.height]
  });

  const imgData = imageToDataURL(img, 'image/png', 1.0);
  pdf.addImage(imgData, 'PNG', 0, 0, img.width, img.height);

  const blob = pdf.output('blob');

  return {
    blob,
    content: blob,
    outputType: 'pdf',
    filename: file.name.replace(/\.[^/.]+$/, '') + '.pdf'
  };
};

// GIF Conversions with Preview (static - first frame only)
export const gifToPngWithPreview = async (file) => {
  const img = await loadImage(file);
  const canvas = imageToCanvas(img);
  const blob = await canvasToBlob(canvas, 'image/png', 1.0);

  return {
    blob,
    content: blob,
    outputType: 'png',
    filename: file.name.replace(/\.[^/.]+$/, '') + '.png'
  };
};

export const gifToJpegWithPreview = async (file, quality = 0.9) => {
  const img = await loadImage(file);
  const canvas = document.createElement('canvas');
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext('2d');

  // Fill white background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0);

  const blob = await canvasToBlob(canvas, 'image/jpeg', quality);

  return {
    blob,
    content: blob,
    outputType: 'jpeg',
    filename: file.name.replace(/\.[^/.]+$/, '') + '.jpeg'
  };
};

export const gifToWebpWithPreview = async (file, quality = 0.9) => {
  const img = await loadImage(file);
  const canvas = imageToCanvas(img);
  const blob = await canvasToBlob(canvas, 'image/webp', quality);

  return {
    blob,
    content: blob,
    outputType: 'webp',
    filename: file.name.replace(/\.[^/.]+$/, '') + '.webp'
  };
};

// Export map for easy access (following the pattern from convertersWithPreview.js)
export const imageConvertersWithPreview = {
  ...extraImagePreviews,
  'image-compress': compressImageToSizeWithPreview,
  'png-jpeg': pngToJpegWithPreview,
  'png-webp': pngToWebpWithPreview,
  'png-pdf': pngToPdfWithPreview,
  'jpeg-png': jpegToPngWithPreview,
  'jpeg-webp': jpegToWebpWithPreview,
  'jpeg-pdf': jpegToPdfWithPreview,
  'jpg-png': jpegToPngWithPreview,
  'jpg-webp': jpegToWebpWithPreview,
  'jpg-pdf': jpegToPdfWithPreview,
  'webp-png': webpToPngWithPreview,
  'webp-jpeg': webpToJpegWithPreview,
  'webp-pdf': webpToPdfWithPreview,
  'gif-png': gifToPngWithPreview,
  'gif-jpeg': gifToJpegWithPreview,
  'gif-webp': gifToWebpWithPreview,
};
