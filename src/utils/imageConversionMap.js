import { extraImageConversionMap } from './extraImageConversionMap';
// Import converters from imageConverters.js
import {
  pngToJpeg,
  pngToWebp,
  pngToPdf,
  jpegToPng,
  jpegToWebp,
  jpegToPdf,
  webpToPng,
  webpToJpeg,
  webpToPdf,
  gifToPng,
  gifToJpeg,
  gifToWebp,
} from './imageConverters';

// Image conversion map following the same pattern as conversionMap.js
export const imageConversionMap = {
  ...extraImageConversionMap,
  // Image compression
  'image-compress': {
    label: 'Compress Image (Target Size)',
    handler: () => {}, // Handled separately via compressImageToSizeWithPreview
    fromType: 'image',
    toType: 'image',
    hasQuality: false,
    hasTargetSize: true,
  },
  // PNG conversions
  'png-jpeg': {
    label: 'PNG to JPEG',
    handler: pngToJpeg,
    fromType: 'png',
    toType: 'jpeg',
    hasQuality: true,
  },
  'png-webp': {
    label: 'PNG to WebP',
    handler: pngToWebp,
    fromType: 'png',
    toType: 'webp',
    hasQuality: true,
  },
  'png-pdf': {
    label: 'PNG to PDF',
    handler: pngToPdf,
    fromType: 'png',
    toType: 'pdf',
    hasQuality: false,
  },

  // JPEG conversions
  'jpeg-png': {
    label: 'JPEG to PNG',
    handler: jpegToPng,
    fromType: 'jpeg',
    toType: 'png',
    hasQuality: false,
  },
  'jpeg-webp': {
    label: 'JPEG to WebP',
    handler: jpegToWebp,
    fromType: 'jpeg',
    toType: 'webp',
    hasQuality: true,
  },
  'jpeg-pdf': {
    label: 'JPEG to PDF',
    handler: jpegToPdf,
    fromType: 'jpeg',
    toType: 'pdf',
    hasQuality: false,
  },

  // JPG conversions (same as JPEG)
  'jpg-png': {
    label: 'JPG to PNG',
    handler: jpegToPng,
    fromType: 'jpg',
    toType: 'png',
    hasQuality: false,
  },
  'jpg-webp': {
    label: 'JPG to WebP',
    handler: jpegToWebp,
    fromType: 'jpg',
    toType: 'webp',
    hasQuality: true,
  },
  'jpg-pdf': {
    label: 'JPG to PDF',
    handler: jpegToPdf,
    fromType: 'jpg',
    toType: 'pdf',
    hasQuality: false,
  },

  // WebP conversions
  'webp-png': {
    label: 'WebP to PNG',
    handler: webpToPng,
    fromType: 'webp',
    toType: 'png',
    hasQuality: false,
  },
  'webp-jpeg': {
    label: 'WebP to JPEG',
    handler: webpToJpeg,
    fromType: 'webp',
    toType: 'jpeg',
    hasQuality: true,
  },
  'webp-pdf': {
    label: 'WebP to PDF',
    handler: webpToPdf,
    fromType: 'webp',
    toType: 'pdf',
    hasQuality: false,
  },

  // GIF conversions (static - first frame only)
  'gif-png': {
    label: 'GIF to PNG (static)',
    handler: gifToPng,
    fromType: 'gif',
    toType: 'png',
    hasQuality: false,
  },
  'gif-jpeg': {
    label: 'GIF to JPEG (static)',
    handler: gifToJpeg,
    fromType: 'gif',
    toType: 'jpeg',
    hasQuality: true,
  },
  'gif-webp': {
    label: 'GIF to WebP (static)',
    handler: gifToWebp,
    fromType: 'gif',
    toType: 'webp',
    hasQuality: true,
  },
};

// Helper function to get available conversions for a file extension
export const getAvailableImageConversions = (fileExtension) => {
  const ext = fileExtension.toLowerCase();
  return Object.entries(imageConversionMap)
    .filter(([key, value]) => value.fromType === ext || value.fromType === 'image')
    .map(([key, value]) => ({ key, ...value }));
};

// Helper function to get all supported image file types
export const getSupportedImageTypes = () => {
  const types = new Set();
  Object.values(imageConversionMap).forEach((conv) => {
    types.add(conv.fromType);
  });
  return Array.from(types);
};
