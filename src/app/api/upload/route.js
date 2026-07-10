import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import db from '@/lib/db';
import { getProcessor } from '@/lib/processors';

const MAX_SIZE = 10 * 1024 * 1024; // 10 MB
const ALLOWED_EXT = ['txt', 'md', 'csv', 'json', 'jpg', 'jpeg', 'png', 'gif', 'webp', 'pdf', 'doc', 'docx'];

/**
 * POST /api/upload
 * Accepts multipart/form-data with a "file" field, validates it,
 * saves it to /uploads, runs the matching processor, and stores a
 * record in SQLite. Returns the created record as JSON.
 */
export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!file || typeof file === 'string') {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }
    if (file.size > MAX_SIZE) {
      return NextResponse.json({ error: 'File exceeds 10MB limit' }, { status: 400 });
    }
    const ext = file.name.split('.').pop().toLowerCase();
    if (!ALLOWED_EXT.includes(ext)) {
      return NextResponse.json({ error: `Unsupported file type: .${ext}` }, { status: 400 });
    }

    const uploadsDir = path.join(process.cwd(), 'uploads');
    fs.mkdirSync(uploadsDir, { recursive: true });

    const storedName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.\-_]/g, '_')}`;
    const filePath = path.join(uploadsDir, storedName);
    const buffer = Buffer.from(await file.arrayBuffer());
    fs.writeFileSync(filePath, buffer);

    const { category, processor } = getProcessor(file.type || '', file.name, filePath);
    const result = await processor.process();

    const stmt = db.prepare(`
      INSERT INTO uploads
        (original_name, stored_name, mime_type, file_category, size_bytes,
         word_count, char_count, line_count, width, height, format, extra_json, created_at)
      VALUES
        (@original_name, @stored_name, @mime_type, @file_category, @size_bytes,
         @word_count, @char_count, @line_count, @width, @height, @format, @extra_json, @created_at)
    `);

    const info = stmt.run({
      original_name: file.name,
      stored_name: storedName,
      mime_type: file.type || null,
      file_category: category,
      size_bytes: file.size,
      word_count: result.wordCount ?? null,
      char_count: result.charCount ?? null,
      line_count: result.lineCount ?? null,
      width: result.width ?? null,
      height: result.height ?? null,
      format: result.format ?? null,
      extra_json: JSON.stringify(result),
      created_at: new Date().toISOString(),
    });

    return NextResponse.json({ success: true, id: info.lastInsertRowid, category, result }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Upload failed', details: err.message }, { status: 500 });
  }
}