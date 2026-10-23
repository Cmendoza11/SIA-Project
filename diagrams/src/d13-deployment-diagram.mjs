import { Diagram } from './lib/kit.mjs';

export default function build() {
  const d = new Diagram({
    width: 950,
    height: 1300,
    title: 'Deployment Diagram',
    footer: 'Basis: evershop-dev/docker-compose.yml (app + database services, MyEverShop network, postgres-data volume), lib/event/event-manager.ts, Activity 1 hosting profile.'
  });

  const n3 = (o) => d.node3d({ depth: 12, iconSize: 22, ...o });

  n3({ x: 24, y: 100, w: 286, h: 172, theme: 'blue', icon: 'tb-device-mobile', stereo: '«device»', name: 'Customer Device', sub: 'phone / laptop' });
  n3({ x: 38, y: 162, w: 246, h: 98, theme: 'white', icon: 'tb-browser', stereo: '«executionEnvironment»', name: 'Web Browser' });
  d.artifact({ x: 52, y: 218, w: 208, h: 34, theme: 'white', name: 'storefront bundle', stereo: '', nameSize: 12 });

  n3({ x: 330, y: 100, w: 286, h: 172, theme: 'orange', icon: 'tb-device-desktop', stereo: '«device»', name: 'Staff Workstation', sub: 'office PC' });
  n3({ x: 344, y: 162, w: 246, h: 98, theme: 'white', icon: 'tb-browser', stereo: '«executionEnvironment»', name: 'Web Browser' });
  d.artifact({ x: 358, y: 218, w: 208, h: 34, theme: 'white', name: 'admin bundle', stereo: '', nameSize: 12 });

  d.note({ x: 640, y: 100, w: 286, h: 172, boldFirst: true, lines: [
    'Deployment facts',
    'Two Compose services on one VM:',
    'app (evershop/evershop) and',
    'database (postgres:16)',
    'Bridge network MyEverShop',
    'Named volume postgres-data',
    'Port 3000 published over HTTPS',
    'Nightly pg_dump to object storage'
  ] });

  n3({ x: 24, y: 320, w: 676, h: 856, theme: 'gray', icon: 'tb-cloud', stereo: '«device»', name: 'Cloud VM', sub: 'Singapore region · Docker host' });
  n3({ x: 40, y: 384, w: 644, h: 776, theme: 'white', icon: 'docker-original', stereo: '«executionEnvironment»', name: 'Docker Engine (Compose)', sub: 'network MyEverShop', fill: '#FBFCFE' });

  n3({ x: 56, y: 448, w: 612, h: 370, theme: 'blue', icon: 'nodejs-original', stereo: '«container»', name: 'app · evershop/evershop', sub: 'restart: always · :3000' });
  n3({ x: 72, y: 520, w: 440, h: 284, theme: 'white', icon: 'nodejs-original', stereo: '«executionEnvironment»', name: 'Node.js 20' });
  d.artifact({ x: 84, y: 576, w: 200, h: 100, theme: 'orange', icon: 'tb-calculator', name: 'accounting module', lines: ['modules/accounting', 'REST · GraphQL · hooks'], fill: '#FFFFFF' });
  d.artifact({ x: 298, y: 576, w: 200, h: 100, theme: 'blue', icon: 'webpack-original', name: 'UI bundles', lines: ['frontStore + admin', 'webpack 5 · SWC'], fill: '#FFFFFF' });
  d.artifact({ x: 84, y: 690, w: 200, h: 100, theme: 'blue', icon: 'express-original', name: 'EverShop server', lines: ['Express · :3000', 'dist/ (SSR + GraphQL)'], fill: '#FFFFFF' });
  d.artifact({ x: 298, y: 690, w: 200, h: 100, theme: 'teal', icon: 'tb-topology-star', name: 'event-manager', lines: ['child process', 'LISTEN new_event'], fill: '#FFFFFF' });
  d.artifact({ x: 526, y: 576, w: 124, h: 214, theme: 'yellow', icon: 'tb-folder', stereo: '«folder»', name: 'media/', lines: ['product', 'images'], fill: '#FFFFFF', iconSize: 18 });

  n3({ x: 56, y: 850, w: 612, h: 296, theme: 'yellow', icon: 'postgresql-original', stereo: '«container»', name: 'database · postgres:16', sub: 'port 5432' });
  d.cylinder({ x: 300, y: 930, w: 350, h: 190, theme: 'yellow', icon: 'postgresql-original', iconSize: 32, name: 'PostgreSQL 16', lines: ['database "postgres"', 'commerce + accounting', 'tables'] });
  const vol = d.artifact({ x: 72, y: 960, w: 210, h: 100, theme: 'yellow', icon: 'tb-database', stereo: '«volume»', name: 'postgres-data', lines: ['/var/lib/postgresql/data'], fill: '#FFFFFF' });
  d.line([[300, 1010], [vol.r, 1010]], { dash: '5 4', end: 'open' });

  d.line([[250, 272 - 12], [250, 296], [360, 296], [360, 448 + 12]], { label: 'HTTPS', labelAt: [305, 290] });
  d.line([[470, 272 - 12], [470, 448 + 12]], { label: 'HTTPS', labelAt: [500, 300] });

  d.line([[184, 790], [184, 834], [330, 834], [330, 936]], { label: 'SQL · TCP 5432', labelAt: [336, 880], labelAnchor: 'start' });
  d.line([[398, 790], [398, 932]], { label: 'LISTEN / NOTIFY', labelAt: [404, 912], labelAnchor: 'start' });

  d.text(730, 456, 'External services (Internet)', { size: 11, italic: true, color: '#5B6B7F' });
  [
    ['stripe', '#635BFF', 'Stripe API', 'cards · webhooks', 'HTTPS'],
    ['paypal', '#003087', 'PayPal API', 'wallet · return URL', 'HTTPS'],
    ['tb-mail', undefined, 'SMTP Server', 'order e-mails', 'SMTP']
  ].forEach(([icon, iconColor, name, sub, proto], i) => {
    const y = 470 + i * 90;
    n3({ x: 730, y, w: 196, h: 66, theme: 'purple', icon, iconColor, stereo: '', name, sub });
    const cy = y + 12 + 27;
    d.line([[656, cy], [730, cy]], { label: proto, labelAt: [710, cy - 6] });
  });

  n3({ x: 730, y: 930, w: 196, h: 160, theme: 'gray', icon: 'tb-cloud-upload', stereo: '«device»', name: 'Object Storage', sub: 'backup bucket' });
  d.artifact({ x: 742, y: 1010, w: 170, h: 66, theme: 'white', icon: 'tb-archive', stereo: '', name: 'nightly pg_dump', lines: ['database backup'], iconSize: 18 });
  d.line([[656, 980], [730, 980]], { label: 'backup', labelAt: [710, 974] });

  d.legend(36, 1212, [
    { theme: 'gray', label: '«device»' },
    { theme: 'white', label: 'Exec. environment' },
    { theme: 'blue', label: 'App container' },
    { theme: 'yellow', label: 'Database / storage' },
    { theme: 'purple', label: 'External' }
  ], { title: 'Legend', gap: 14 });
  d.legend(96, 1236, [
    { line: 'solid', label: 'Communication path (protocol)' },
    { line: 'dash', end: 'open', label: 'Uses / mounts' }
  ]);
  d.H = 1290;
  return d;
}
