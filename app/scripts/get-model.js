// Downloads model files from Hugging Face at a pinned version and checks them.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

export async function getModel({ repo: REPO, revision: REVISION, files: FILES, dir: MODEL_DIR }) {
  const info = await (await fetch(`https://huggingface.co/api/models/${REPO}/revision/${REVISION}?blobs=true`)).json();
  for (const name of FILES) {
    const meta = info.siblings.find((f) => f.rfilename === name);
    if (!meta) throw new Error(`${name} is missing from the model page`);
    const to = path.join(MODEL_DIR, path.basename(name));
    if (fs.existsSync(to) && fs.statSync(to).size === meta.size) { console.log(`have  ${name}`); continue; }
    fs.mkdirSync(path.dirname(to), { recursive: true });
    const res = await fetch(`https://huggingface.co/${REPO}/resolve/${REVISION}/${name}`);
    if (!res.ok) throw new Error(`${name}: HTTP ${res.status}`);
    const hash = crypto.createHash('sha256');
    const part = `${to}.part`;
    await pipeline(Readable.fromWeb(res.body), async function* (src) { for await (const c of src) { hash.update(c); yield c; } }, fs.createWriteStream(part));
    const size = fs.statSync(part).size, sha = hash.digest('hex');
    if (size !== meta.size || (meta.lfs?.sha256 && meta.lfs.sha256 !== sha)) { fs.rmSync(part); throw new Error(`${name} did not match its checksum`); }
    fs.renameSync(part, to);
    console.log(`saved ${name} ${(size / 1e6).toFixed(1)} MB${meta.lfs?.sha256 ? ', checksum ok' : ''}`);
  }
}
