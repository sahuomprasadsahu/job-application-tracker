// Resume files on disk. Names are random; the user's filename is never used as a path.
import { randomUUID } from 'node:crypto';
import { writeFile, unlink } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const UPLOAD_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'uploads');

// Check the file CONTENT, not the extension or the browser's claimed type.
function detectType(buffer) {
  if (buffer.subarray(0, 5).toString() === '%PDF-') {
    return { ext: '.pdf', mimeType: 'application/pdf' };
  }
  const isZip = buffer.subarray(0, 4).equals(Buffer.from([0x50, 0x4b, 0x03, 0x04]));
  if (isZip && buffer.includes('word/document.xml')) {
    return { ext: '.docx', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' };
  }
  return null;
}

export const filePath = (storedName) => path.join(UPLOAD_DIR, path.basename(storedName));

export async function saveResume(file) {
  const type = detectType(file.buffer);
  if (!type) throw Object.assign(new Error('Only PDF or DOCX files are allowed'), { status: 400 });
  const storedName = randomUUID() + type.ext;
  await writeFile(filePath(storedName), file.buffer);
  return {
    originalName: path.basename(file.originalname),
    storedName,
    mimeType: type.mimeType,
    size: file.size,
    uploadedAt: new Date(),
  };
}

export async function removeResume(resume) {
  if (!resume?.storedName) return;
  await unlink(filePath(resume.storedName)).catch((err) => console.error('File cleanup failed:', err.message));
}
