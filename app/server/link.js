// The private address other devices use, saved by scripts/private-link.js. Only a full Tailscale name counts.
import fs from 'node:fs';
import path from 'node:path';

export const linkFile = (dataDir) => path.join(dataDir, 'private-link.json');
export const cleanHost = (v) => { const s = String(v ?? '').toLowerCase().replace(/\.$/, ''); return /^[a-z0-9-]+\.[a-z0-9-]+\.ts\.net$/.test(s) ? s : null; };

// Read again whenever the file changes, so turning the link on or off needs no restart.
export function linkReader(dataDir) {
  const file = linkFile(dataDir); let seen = null, host = null;
  return () => {
    const at = fs.statSync(file, { throwIfNoEntry: false })?.mtimeMs ?? null;
    if (at !== seen) { seen = at; try { host = at === null ? null : cleanHost(JSON.parse(fs.readFileSync(file, 'utf8')).host); } catch { host = null; } }
    return host;
  };
}
