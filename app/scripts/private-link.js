// Opens Cairn to your own devices through Tailscale: `npm run private-link`. Turn it off with `npm run private-link off`.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { cleanHost, linkFile } from '../server/link.js';

const dataDir = process.env.CAIRN_DATA || path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data'), port = String(Number(process.env.PORT) || 4870);
const stop = (m) => { console.error(m); process.exit(1); };
const tool = [process.env.CAIRN_TAILSCALE, 'tailscale', 'C:/Program Files/Tailscale/tailscale.exe', '/Applications/Tailscale.app/Contents/MacOS/Tailscale'].filter(Boolean).find((t) => spawnSync(t, ['version']).status === 0);
if (!tool) stop('Tailscale is not installed on this computer. Get it from https://tailscale.com/download, sign in, then run this again.');

if (process.argv[2] === 'off') {
  fs.rmSync(linkFile(dataDir), { force: true }); // Cairn refuses the address from now on, even if the next step fails.
  spawnSync(tool, ['serve', '--https=443', 'off'], { stdio: 'inherit' });
  console.log('The private link is off. Cairn only opens on this computer.');
} else {
  let s; try { s = JSON.parse(spawnSync(tool, ['status', '--json'], { encoding: 'utf8' }).stdout); } catch { stop('Tailscale did not answer. Open the Tailscale app, then run this again.'); }
  if (s.BackendState !== 'Running') stop('Tailscale is not connected. Open the Tailscale app and sign in, then run this again.');
  const host = cleanHost(s.Self?.DNSName);
  if (!host) stop('Tailscale has no private name for this computer. Turn on MagicDNS at https://login.tailscale.com/admin/dns, then run this again.');
  console.log('If Tailscale shows a web address below, open it, allow HTTPS, and leave the public option (Funnel) off.');
  if (spawnSync(tool, ['serve', '--bg', port], { stdio: 'inherit' }).status !== 0) stop('Tailscale could not start the link. Read its message above, then run this again.');
  fs.mkdirSync(dataDir, { recursive: true }); fs.writeFileSync(linkFile(dataDir), JSON.stringify({ host }));
  console.log(`\nReady. On your other device, turn on Tailscale and open:\n\n  https://${host}\n\nThis computer must be awake, with Cairn running.`);
}
