'use client';
import fs from 'fs';
import { BaseProcessor } from './BaseProcessor.js';

/**
 * Processor for text based filed. It is the sub-class of BaseProcessor.
 * Computes word count, character count and line count.
 */
export class TextProcessor extends BaseProcessor {
  /** @returns {Promise<{wordCount:number, charCount:number, lineCount:number}>} */
  async process() {
    const content = fs.readFileSync(this.filePath, 'utf-8');
    const trimmed = content.trim();
    const wordCount = trimmed.length ? trimmed.split(/\s+/).length : 0;
    const charCount = content.length;
    const lineCount = content.split(/\r\n|\r|\n/).length;
    return { wordCount, charCount, lineCount };
  }
}