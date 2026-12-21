import path from 'node:path';
import mammoth from 'mammoth';
import { PDFParse } from 'pdf-parse';

export const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_CHUNKS_PER_DOCUMENT = 60;

export class DocumentExtractionError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = 'DocumentExtractionError';
    this.statusCode = statusCode;
  }
}

const ALLOWED_EXTENSIONS = new Set(['.pdf', '.docx', '.txt', '.md', '.csv']);
const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
  'text/markdown',
  'text/csv',
  'application/csv',
  'application/octet-stream', // fallback when browser omits MIME for .md/.csv
]);

export function sanitizeFileName(rawName: string): string {
  const base = path.basename(rawName || 'document.txt').replace(/[\x00-\x1f<>:"/\\|?*]+/g, '_');
  return base.slice(0, 140) || 'document.txt';
}

export function validateUploadedFile(file: {
  originalname: string;
  mimetype: string;
  size: number;
}) {
  if (!file || file.size <= 0) {
    throw new DocumentExtractionError('Uploaded file is empty.', 400);
  }
  if (file.size > MAX_DOCUMENT_BYTES) {
    throw new DocumentExtractionError('File size exceeds the 10 MB upload limit.', 413);
  }

  const safeName = sanitizeFileName(file.originalname);
  const ext = path.extname(safeName).toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    throw new DocumentExtractionError(
      'Unsupported file format. Upload PDF, DOCX, TXT, MD, or CSV files.',
      400,
    );
  }

  const mime = (file.mimetype || '').toLowerCase().split(';')[0].trim();
  if (mime && !ALLOWED_MIME_TYPES.has(mime)) {
    throw new DocumentExtractionError('Unsupported file MIME type.', 400);
  }

  return { safeName, ext, mime: mime || 'text/plain' };
}

export async function extractTextFromFileBuffer(
  buffer: Buffer,
  ext: string,
): Promise<string> {
  let rawText = '';

  if (ext === '.pdf') {
    const parser = new PDFParse({ data: buffer });
    try {
      const result = await parser.getText();
      rawText = result.text ?? '';
    } finally {
      await parser.destroy().catch(() => undefined);
    }
  } else if (ext === '.docx') {
    const result = await mammoth.extractRawText({ buffer });
    rawText = result.value ?? '';
  } else if (ext === '.txt' || ext === '.md' || ext === '.csv') {
    rawText = buffer.toString('utf8');
  } else {
    throw new DocumentExtractionError('Unsupported document format.', 400);
  }

  const normalized = normalizeExtractedText(rawText);
  if (normalized.length < 10) {
    throw new DocumentExtractionError(
      'No readable text could be extracted from this document. If this is a scanned PDF, run OCR before uploading.',
      422,
    );
  }

  return normalized;
}

export function normalizeExtractedText(text: string): string {
  return text
    .replace(/\u0000/g, '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function buildDocumentSummary(text: string): string {
  const singleLine = text.replace(/\s+/g, ' ').trim();
  if (singleLine.length <= 240) return singleLine;
  return `${singleLine.slice(0, 237).trimEnd()}...`;
}

export function chunkDocumentText(
  text: string,
  targetChunkChars = 1000,
  overlapChars = 150,
): string[] {
  const clean = normalizeExtractedText(text);
  if (!clean) return [];
  if (clean.length <= targetChunkChars) return [clean];

  const chunks: string[] = [];
  let start = 0;

  while (start < clean.length && chunks.length < MAX_CHUNKS_PER_DOCUMENT) {
    let end = Math.min(start + targetChunkChars, clean.length);

    if (end < clean.length) {
      const windowSlice = clean.slice(start, end);
      const breakCandidates = [
        windowSlice.lastIndexOf('\n\n'),
        windowSlice.lastIndexOf('. '),
        windowSlice.lastIndexOf('\n'),
        windowSlice.lastIndexOf(' '),
      ];
      const bestBreak = breakCandidates.find((idx) => idx >= Math.floor(targetChunkChars * 0.55));
      if (bestBreak !== undefined && bestBreak > 0) {
        end = start + bestBreak + 1;
      }
    }

    const piece = clean.slice(start, end).trim();
    if (piece.length > 0) {
      chunks.push(piece);
    }

    if (end >= clean.length) break;
    start = Math.max(end - overlapChars, start + 200);
  }

  return chunks;
}
