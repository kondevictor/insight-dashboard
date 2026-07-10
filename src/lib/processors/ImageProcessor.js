'use client';
import sharp from 'sharp';
import { BaseProcessor } from './BaseProcessor.js';

/**
 * Processor for image files. It is the subclass of BaseProcessor. Uses sharp to read intrinsic
 * width, height, and format metadata.
 */
export class ImageProcessor extends BaseProcessor {
  /** @returns {Promise<{width:number, height:number, format:string}>} */
  async process() {
    const meta = await sharp(this.filePath).metadata();
    return { width: meta.width, height: meta.height, format: meta.format };
  }
}