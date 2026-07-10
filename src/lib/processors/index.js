'use client';
import { BaseProcessor } from './BaseProcessor.js';
import { TextProcessor } from './TextProcessor.js';
import { ImageProcessor } from './ImageProcessor.js';

/**
 * Picks the right processor + category label based on file type.
 * @param {string} mimeType
 * @param {string} originalName
 * @param {string} filePath
 * @returns {{ category: string, processor: BaseProcessor }}
 */
export function getProcessor(mimeType, originalName, filePath) {
  const ext = originalName.split('.').pop().toLowerCase();
  const isText = mimeType.startsWith('text/') || ['txt', 'md', 'csv', 'json'].includes(ext);
  const isImage = mimeType.startsWith('image/');
  const isPdf = mimeType === 'application/pdf' || ext === 'pdf';
  const isWord = ext === 'doc' || ext === 'docx' || mimeType.includes('word');

  if (isText) return { category: 'text', processor: new TextProcessor(filePath) };
  if (isImage) return { category: 'image', processor: new ImageProcessor(filePath) };
  if (isPdf) return { category: 'pdf', processor: new BaseProcessor(filePath) };
  if (isWord) return { category: 'word', processor: new BaseProcessor(filePath) };
  return { category: 'other', processor: new BaseProcessor(filePath) };
}