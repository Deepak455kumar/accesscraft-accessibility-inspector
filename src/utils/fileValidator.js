import { ALLOWED_EXTENSIONS, MAX_HTML_BYTES } from '../constants/sampleHtml.js';
import { sanitizeSourceLabel } from '../engine/analyzer.js';

export class FileValidationError extends Error {
  constructor(message, code = 'INVALID_FILE') {
    super(message);
    this.name = 'FileValidationError';
    this.code = code;
  }
}

export function hasSupportedHtmlExtension(filename) {
  if (typeof filename !== 'string') return false;
  const lower = filename.trim().toLowerCase();
  return ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

/**
 * Validates and decodes an uploaded .html/.htm File strictly on the client.
 * Enforces file extension and 1 MiB size ceiling BEFORE reading the file contents.
 */
export async function readAndValidateHtmlFile(file, maxBytes = MAX_HTML_BYTES) {
  if (!file || typeof file !== 'object') {
    throw new FileValidationError('No file was selected.', 'NO_FILE');
  }

  const rawName = typeof file.name === 'string' ? file.name : '';
  if (!hasSupportedHtmlExtension(rawName)) {
    throw new FileValidationError(
      'Unsupported file format. Please upload an .html or .htm file.',
      'UNSUPPORTED_EXTENSION'
    );
  }

  const fileSize = typeof file.size === 'number' ? file.size : -1;
  if (fileSize < 0) {
    throw new FileValidationError('Unable to determine file size.', 'INVALID_SIZE');
  }

  if (fileSize === 0) {
    throw new FileValidationError(
      'The selected HTML file is empty (0 bytes). Add HTML markup before analyzing.',
      'EMPTY_FILE'
    );
  }

  // Mandatory pre-read ceiling check (Section 7)
  if (fileSize > maxBytes) {
    const sizeMiB = (fileSize / (1024 * 1024)).toFixed(2);
    throw new FileValidationError(
      `File size (${sizeMiB} MiB) exceeds the 1.00 MiB safety limit for AccessCraft v0.1.0.`,
      'FILE_TOO_LARGE'
    );
  }

  let buffer;
  try {
    if (typeof file.arrayBuffer === 'function') {
      buffer = await file.arrayBuffer();
    } else if (typeof FileReader !== 'undefined' && file instanceof Blob) {
      buffer = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error || new Error('FileReader error'));
        reader.readAsArrayBuffer(file);
      });
    } else if (typeof file.text === 'function') {
      const textContent = await file.text();
      buffer = new TextEncoder().encode(textContent).buffer;
    } else {
      throw new Error('File reader API unavailable');
    }
  } catch (err) {
    if (err instanceof FileValidationError) throw err;
    throw new FileValidationError('Failed to read the selected HTML file.', 'READ_ERROR');
  }

  const bytesView = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);

  if (bytesView.byteLength > maxBytes) {
    throw new FileValidationError(
      'Decoded file exceeds the 1.00 MiB safety limit.',
      'FILE_TOO_LARGE'
    );
  }

  let decodedText;
  try {
    const decoder = new TextDecoder('utf-8', { fatal: true });
    decodedText = decoder.decode(bytesView);
  } catch {
    throw new FileValidationError(
      'File could not be decoded as valid UTF-8 text. Ensure the .html file is UTF-8 encoded.',
      'INVALID_UTF8'
    );
  }

  // Strip UTF-8 BOM if present
  if (decodedText.charCodeAt(0) === 0xfeff) {
    decodedText = decodedText.slice(1);
  }

  if (decodedText.trim().length === 0) {
    throw new FileValidationError(
      'The uploaded HTML file contains only whitespace. Add HTML elements to analyze.',
      'WHITESPACE_ONLY'
    );
  }

  return {
    filename: sanitizeSourceLabel(rawName),
    byteLength: buffer.byteLength,
    content: decodedText,
  };
}
