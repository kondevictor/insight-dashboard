'use client';
import fs from 'fs';

/**
 * This is the parent class for the text and image processors
 */
export class BaseProcessor {
  /**
   * @param {string} filePath - absolute path to the file saved on disk
   */
  constructor(filePath) {
    this.filePath = filePath;
  }

  /**
   * This method analyses the file to determin the type
   * @returns {Promise<object>}
   */
  async process() {
    const stats = fs.statSync(this.filePath);
    return {
      note: 'Stored without specialized content analysis',
      sizeBytes: stats.size,
    };
  }
}