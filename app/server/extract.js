import fs from 'node:fs/promises';
import path from 'node:path';
import mammoth from 'mammoth';
import { extractText, getDocumentProxy } from 'unpdf';
import { UserError } from './lib.js';

export async function extractFile(file, name) {
  const ext = path.extname(name).toLowerCase();
  let text;
  try {
    if (ext === '.pdf') {
      const pdf = await getDocumentProxy(new Uint8Array(await fs.readFile(file)));
      text = (await extractText(pdf, { mergePages: false })).text.join('\n\n');
    } else if (ext === '.docx') text = (await mammoth.extractRawText({ path: file })).value;
    else if (['.txt', '.md', '.markdown', '.csv'].includes(ext)) text = new TextDecoder().decode(await fs.readFile(file));
    else throw new UserError('Cairn can read PDF, Word (.docx), text, Markdown and audio files.');
  } catch (e) {
    if (e instanceof UserError) throw e;
    throw new UserError('That file could not be opened. It may be damaged or password-protected.');
  }
  text = text.replaceAll('\0', '').trim();
  if (!text) throw new UserError('No text was found. If this is a scan, it needs text recognition (OCR) first.');
  return text;
}
