import { writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, '..');
const SVG_DIR = join(OUT, 'svg');
const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

mkdirSync(SVG_DIR, { recursive: true });

const only = process.argv.slice(2);
const files = readdirSync(HERE).filter((f) => /^d\d\d[a-z]?-.*\.mjs$/.test(f)).sort();

for (const file of files) {
  const id = file.slice(1, file.indexOf('-'));
  if (only.length && !only.includes(id)) continue;
  const mod = await import(`${pathToFileURL(join(HERE, file)).href}?t=${Date.now()}`);
  const diagram = mod.default();
  const name = file.replace(/^d/, '').replace(/\.mjs$/, '');
  const svgPath = join(SVG_DIR, `${name}.svg`);
  writeFileSync(svgPath, diagram.svg());
  const png = join(OUT, `${name}.png`);
  const result = spawnSync(
    EDGE,
    [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--force-device-scale-factor=2',
      `--window-size=${diagram.W},${diagram.H}`,
      `--screenshot=${png}`,
      pathToFileURL(svgPath).href
    ],
    { encoding: 'utf8' }
  );
  const ok = /written/.test(`${result.stdout}${result.stderr}`);
  console.log(`${ok ? 'ok ' : 'ERR'} ${name}.png ${diagram.W}x${diagram.H}`);
}
