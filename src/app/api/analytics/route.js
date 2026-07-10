import { NextResponse } from 'next/server';
import db from '@/lib/db';

/**
 * GET /api/analytics
 * Returns aggregate stats: total uploads, counts per type,
 * and average processing metrics across all uploads.
 */
export async function GET() {
  const total = db.prepare('SELECT COUNT(*) AS count FROM uploads').get().count;

  const byType = db.prepare(`
    SELECT file_category, COUNT(*) AS count
    FROM uploads GROUP BY file_category
  `).all();

  const averages = db.prepare(`
    SELECT
      AVG(size_bytes) AS avgSizeBytes,
      AVG(word_count) AS avgWordCount,
      AVG(char_count) AS avgCharCount,
      AVG(width) AS avgWidth,
      AVG(height) AS avgHeight
    FROM uploads
  `).get();

  const recent = db.prepare(`
    SELECT id, original_name, file_category, size_bytes, created_at
    FROM uploads ORDER BY created_at DESC LIMIT 5
  `).all();

  return NextResponse.json({ total, byType, averages, recent });
}