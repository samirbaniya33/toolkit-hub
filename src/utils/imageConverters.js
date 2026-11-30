import jsPDF from 'jspdf';

// Helper function to download files (same as in converters.js)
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

// Helper function to convert canvas to blob
const canvasToBlob = (canvas, mimeType, quality = 0.9) => {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Failed to convert canvas to blob'));
        }
      },
      mimeType,
      quality
    );
  });
};

// Helper function to convert image to data URL
const imageToDataURL = (img, format = 'image/jpeg', quality = 0.95) => {
  const canvas = imageToCanvas(img);
  return canvas.toDataURL(format, quality);
};

// PNG Conversions
export const pngToJpeg = async (file, quality = 0.9) => {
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
  downloadFile(blob, file.name.replace(/\.[^/.]+$/, '') + '.jpeg');
};

export const pngToWebp = async (file, quality = 0.9) => {
  const img = await loadImage(file);
  const canvas = imageToCanvas(img);
  const blob = await canvasToBlob(canvas, 'image/webp', quality);
  downloadFile(blob, file.name.replace(/\.[^/.]+$/, '') + '.webp');
};

export const pngToPdf = async (file) => {
  const img = await loadImage(file);
  const pdf = new jsPDF({
    orientation: img.width > img.height ? 'landscape' : 'portrait',
    unit: 'px',
    format: [img.width, img.height]
  });

  const imgData = imageToDataURL(img, 'image/png', 1.0);
  pdf.addImage(imgData, 'PNG', 0, 0, img.width, img.height);

  const blob = pdf.output('blob');
  downloadFile(blob, file.name.replace(/\.[^/.]+$/, '') + '.pdf');
};

// JPEG Conversions
export const jpegToPng = async (file) => {
  const img = await loadImage(file);
  const canvas = imageToCanvas(img);
  const blob = await canvasToBlob(canvas, 'image/png', 1.0);
  downloadFile(blob, file.name.replace(/\.[^/.]+$/, '') + '.png');
};

export const jpegToWebp = async (file, quality = 0.9) => {
  const img = await loadImage(file);
  const canvas = imageToCanvas(img);
  const blob = await canvasToBlob(canvas, 'image/webp', quality);
  downloadFile(blob, file.name.replace(/\.[^/.]+$/, '') + '.webp');
};

export const jpegToPdf = async (file) => {
  const img = await loadImage(file);
  const pdf = new jsPDF({
    orientation: img.width > img.height ? 'landscape' : 'portrait',
    unit: 'px',
    format: [img.width, img.height]
  });

  const imgData = imageToDataURL(img, 'image/jpeg', 0.95);
  pdf.addImage(imgData, 'JPEG', 0, 0, img.width, img.height);

  const blob = pdf.output('blob');
  downloadFile(blob, file.name.replace(/\.[^/.]+$/, '') + '.pdf');
};

// WebP Conversions
export const webpToPng = async (file) => {
  const img = await loadImage(file);
  const canvas = imageToCanvas(img);
  const blob = await canvasToBlob(canvas, 'image/png', 1.0);
  downloadFile(blob, file.name.replace(/\.[^/.]+$/, '') + '.png');
};

export const webpToJpeg = async (file, quality = 0.9) => {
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
  downloadFile(blob, file.name.replace(/\.[^/.]+$/, '') + '.jpeg');
};

export const webpToPdf = async (file) => {
  const img = await loadImage(file);
  const pdf = new jsPDF({
    orientation: img.width > img.height ? 'landscape' : 'portrait',
    unit: 'px',
    format: [img.width, img.height]
  });

  const imgData = imageToDataURL(img, 'image/jpeg', 0.95);
  pdf.addImage(imgData, 'JPEG', 0, 0, img.width, img.height);

  const blob = pdf.output('blob');
  downloadFile(blob, file.name.replace(/\.[^/.]+$/, '') + '.pdf');
};

// GIF Conversions (static - first frame only)
export const gifToPng = async (file) => {
  const img = await loadImage(file);
  const canvas = imageToCanvas(img);
  const blob = await canvasToBlob(canvas, 'image/png', 1.0);
  downloadFile(blob, file.name.replace(/\.[^/.]+$/, '') + '.png');
};

export const gifToJpeg = async (file, quality = 0.9) => {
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
  downloadFile(blob, file.name.replace(/\.[^/.]+$/, '') + '.jpeg');
};

export const gifToWebp = async (file, quality = 0.9) => {
  const img = await loadImage(file);
  const canvas = imageToCanvas(img);
  const blob = await canvasToBlob(canvas, 'image/webp', quality);
  downloadFile(blob, file.name.replace(/\.[^/.]+$/, '') + '.webp');
};
