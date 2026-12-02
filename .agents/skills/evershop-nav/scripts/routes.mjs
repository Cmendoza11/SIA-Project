import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const workspace = join(here, '..', '..', '..', '..');
const modulesDir = join(workspace, 'evershop-dev', 'packages', 'evershop', 'src', 'modules');
const filter = (process.argv[2] || '').toLowerCase();

if (!existsSync(modulesDir)) {
  console.error(`modules folder not found: ${modulesDir}`);
  process.exit(1);
}

const rows = [];

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      walk(full);
    } else if (name === 'route.json') {
      const rel = relative(modulesDir, dir).split(sep);
      const [module, kind, area] = rel;
      const routeId = rel[rel.length - 1];
      let json = {};
      try {
        json = JSON.parse(readFileSync(full, 'utf8'));
      } catch {
        json = { path: '(invalid route.json)' };
      }
      const scope = kind === 'api' ? 'api' : area;
      const prefix = kind === 'api' ? '/api' : area === 'admin' ? '/admin' : '';
      rows.push({
        module,
        scope,
        methods: (json.methods || ['GET']).join(','),
        url: prefix + (json.path || ''),
        routeId,
        folder: relative(workspace, dir).split(sep).join('/'),
        access: json.access || ''
      });
    }
  }
}

walk(modulesDir);

const matches = rows
  .filter((r) =>
    !filter ||
    [r.module, r.scope, r.url, r.routeId].some((v) => v.toLowerCase().includes(filter))
  )
  .sort((a, b) => a.url.localeCompare(b.url) || a.methods.localeCompare(b.methods));

for (const r of matches) {
  console.log(
    `${r.methods.padEnd(12)} ${r.url.padEnd(48)} ${r.scope.padEnd(10)} ${r.routeId.padEnd(32)} ${r.folder}${r.access ? `  [${r.access}]` : ''}`
  );
}
console.log(`\n${matches.length} route(s)${filter ? ` matching "${filter}"` : ''}`);
