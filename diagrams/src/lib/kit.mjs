import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ICON_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'icons');

export const FONT = "'Segoe UI', 'Helvetica Neue', Arial, sans-serif";
export const SUBTITLE = 'Vertex Commerce Inc.  ·  Accounting-Centered ERP built on EverShop 2.1.3';

export const INK = '#1E293B';
export const MUTED = '#5B6B7F';
export const LINE = '#334155';
export const HEAD = '#0F2E4C';

export const T = {
  blue: { fill: '#EAF2FB', stroke: '#2F5C8F', text: '#15304D', head: '#D3E4F6', icon: '#2F5C8F' },
  orange: { fill: '#FFF3E2', stroke: '#C26A00', text: '#4F2C00', head: '#FFE0B5', icon: '#C26A00' },
  green: { fill: '#E9F6EE', stroke: '#2E7D4F', text: '#123D25', head: '#CBEBD7', icon: '#2E7D4F' },
  purple: { fill: '#F3EEFC', stroke: '#6B46C1', text: '#31205C', head: '#E1D5F7', icon: '#6B46C1' },
  yellow: { fill: '#FFF9DD', stroke: '#9A7400', text: '#433200', head: '#FBEAA6', icon: '#9A7400' },
  gray: { fill: '#F4F6F9', stroke: '#64748B', text: '#1E293B', head: '#E2E8F0', icon: '#475569' },
  red: { fill: '#FDEEED', stroke: '#B42318', text: '#5A130C', head: '#F8D3CF', icon: '#B42318' },
  teal: { fill: '#E8F6F7', stroke: '#0E7C86', text: '#0B3A3F', head: '#C9EBEE', icon: '#0E7C86' },
  white: { fill: '#FFFFFF', stroke: '#334155', text: '#1E293B', head: '#EEF2F6', icon: '#334155' },
  frame: { fill: '#FBFCFE', stroke: '#475569', text: '#1E293B', head: '#E8EEF5', icon: '#475569' },
  note: { fill: '#FFFBE8', stroke: '#B08D00', text: '#3D3200', head: '#FFF3BF', icon: '#B08D00' }
};

export const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const NARROW = new Set("iljI.,:;|!'`".split(''));
const SEMI = new Set('frt()[]{}" -/'.split(''));
const WIDE = new Set('mwMW@%'.split(''));

export function textWidth(s, size = 12, bold = false) {
  let w = 0;
  for (const ch of String(s)) {
    if (NARROW.has(ch)) w += 0.27;
    else if (SEMI.has(ch)) w += 0.36;
    else if (WIDE.has(ch)) w += 0.85;
    else if (ch >= 'A' && ch <= 'Z') w += 0.63;
    else if (ch >= '0' && ch <= '9') w += 0.56;
    else if (ch === '«' || ch === '»') w += 0.5;
    else w += 0.53;
  }
  return w * size * (bold ? 1.07 : 1);
}

const SIMPLE_ICONS = new Set(['stripe', 'paypal']);
const iconCache = new Map();

export function iconHref(name, color = INK) {
  const key = `${name}|${color}`;
  if (iconCache.has(key)) return iconCache.get(key);
  let svg = readFileSync(join(ICON_DIR, `${name}.svg`), 'utf8');
  if (name.startsWith('tb-')) svg = svg.replace(/currentColor/g, color).replace(/stroke-width="2"/, 'stroke-width="1.8"');
  if (SIMPLE_ICONS.has(name)) svg = svg.replace('<svg ', `<svg fill="${color}" `);
  const href = `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
  iconCache.set(key, href);
  return href;
}

function at(base, len, f) {
  return f <= 1 ? base + len * f : base + f;
}

export function geom(x, y, w, h) {
  return {
    x, y, w, h,
    cx: x + w / 2,
    cy: y + h / 2,
    r: x + w,
    b: y + h,
    T: (f = 0.5) => [at(x, w, f), y],
    B: (f = 0.5) => [at(x, w, f), y + h],
    L: (f = 0.5) => [x, at(y, h, f)],
    R: (f = 0.5) => [x + w, at(y, h, f)]
  };
}

const MARK = {
  arrow: { len: 11 },
  open: { len: 0 },
  tri: { len: 14 },
  triF: { len: 14 },
  diamond: { len: 18 },
  diamondO: { len: 18 },
  none: { len: 0 }
};

function markerDefs() {
  return `
  <marker id="m-arrow" viewBox="0 0 11 11" refX="0" refY="5.5" markerWidth="11" markerHeight="11" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0,0.8 L11,5.5 L0,10.2 Z" fill="${LINE}"/></marker>
  <marker id="m-open" viewBox="0 0 12 12" refX="11.4" refY="6" markerWidth="12" markerHeight="12" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0.8,0.8 L11.4,6 L0.8,11.2" fill="none" stroke="${LINE}" stroke-width="1.5" stroke-linejoin="miter"/></marker>
  <marker id="m-tri" viewBox="0 0 14 16" refX="0" refY="8" markerWidth="14" markerHeight="16" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0.7,0.8 L13.4,8 L0.7,15.2 Z" fill="#FFFFFF" stroke="${LINE}" stroke-width="1.4"/></marker>
  <marker id="m-triF" viewBox="0 0 14 16" refX="0" refY="8" markerWidth="14" markerHeight="16" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0.7,0.8 L13.4,8 L0.7,15.2 Z" fill="${LINE}" stroke="${LINE}" stroke-width="1.2"/></marker>
  <marker id="m-diamond" viewBox="0 0 18 12" refX="0" refY="6" markerWidth="18" markerHeight="12" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0.6,6 L9,0.8 L17.4,6 L9,11.2 Z" fill="${LINE}" stroke="${LINE}" stroke-width="1.2"/></marker>
  <marker id="m-diamondO" viewBox="0 0 18 12" refX="0" refY="6" markerWidth="18" markerHeight="12" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0.6,6 L9,0.8 L17.4,6 L9,11.2 Z" fill="#FFFFFF" stroke="${LINE}" stroke-width="1.3"/></marker>`;
}

function shorten(p, q, len) {
  if (!len) return p;
  const dx = q[0] - p[0];
  const dy = q[1] - p[1];
  const d = Math.hypot(dx, dy) || 1;
  return [p[0] + (dx / d) * len, p[1] + (dy / d) * len];
}

export class Diagram {
  constructor({ width, height, title, subtitle = SUBTITLE, footer }) {
    this.W = width;
    this.H = height;
    this.title = title;
    this.subtitle = subtitle;
    this.footerText = footer;
    this.layers = { bg: [], edge: [], node: [], fg: [] };
  }

  push(layer, s) {
    this.layers[layer].push(s);
  }

  text(x, y, s, o = {}) {
    const size = o.size ?? 12;
    const lh = o.lh ?? size * 1.32;
    const lines = Array.isArray(s) ? s : String(s).split('\n');
    const attrs = [
      `font-size="${size}"`,
      `fill="${o.color ?? INK}"`,
      `text-anchor="${o.anchor ?? 'start'}"`,
      o.weight ? `font-weight="${o.weight}"` : '',
      o.italic ? 'font-style="italic"' : '',
      o.underline ? 'text-decoration="underline"' : '',
      o.family ? `font-family="${o.family}"` : '',
      o.spacing ? `letter-spacing="${o.spacing}"` : ''
    ].filter(Boolean).join(' ');
    const out = lines
      .map((l, i) => `<text x="${x}" y="${(y + i * lh).toFixed(1)}" ${attrs}>${esc(l)}</text>`)
      .join('');
    this.push(o.layer ?? 'fg', out);
    return lines.length * lh;
  }

  tag(x, y, s, o = {}) {
    const size = o.size ?? 11;
    const lines = String(s).split('\n');
    const lh = size * 1.3;
    const w = Math.max(...lines.map((l) => textWidth(l, size, o.weight === 'bold'))) + 8;
    const h = lines.length * lh + 3;
    const anchor = o.anchor ?? 'middle';
    const left = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
    const top = y - size - 2;
    this.push(o.layer ?? 'fg', `<rect x="${left.toFixed(1)}" y="${top.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="3" fill="${o.bg ?? '#FFFFFF'}" fill-opacity="0.96"${o.border ? ` stroke="${o.border}" stroke-width="1"` : ''}/>`);
    const tx = anchor === 'middle' ? x : anchor === 'end' ? x - 4 : x + 4;
    this.text(tx, y, lines, { size, anchor, color: o.color ?? INK, weight: o.weight, italic: o.italic, layer: o.layer ?? 'fg', lh });
  }

  icon(name, x, y, size = 20, color = INK, layer = 'fg') {
    this.push(layer, `<image href="${iconHref(name, color)}" x="${x}" y="${y}" width="${size}" height="${size}"/>`);
  }

  rect(x, y, w, h, o = {}) {
    const t = o.theme ? T[o.theme] : null;
    const fill = o.fill ?? t?.fill ?? '#FFFFFF';
    const stroke = o.stroke ?? t?.stroke ?? LINE;
    this.push(o.layer ?? 'node', `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 0}" fill="${fill}" stroke="${stroke}" stroke-width="${o.sw ?? 1.4}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`);
    return geom(x, y, w, h);
  }

  line(points, o = {}) {
    for (let i = 1; i < points.length; i++) {
      const [x0, y0] = points[i - 1];
      const [x1, y1] = points[i];
      if (Math.abs(x0 - x1) > 0.01 && Math.abs(y0 - y1) > 0.01 && !o.diagonal) {
        throw new Error(`Non-orthogonal segment ${JSON.stringify(points[i - 1])} -> ${JSON.stringify(points[i])} in "${this.title}"`);
      }
    }
    const pts = points.map((p) => [...p]);
    const start = o.start ?? 'none';
    const end = o.end ?? 'none';
    if (MARK[end].len) pts[pts.length - 1] = shorten(pts[pts.length - 1], pts[pts.length - 2], MARK[end].len);
    if (MARK[start].len) pts[0] = shorten(pts[0], pts[1], MARK[start].len);
    const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
    const markers = `${start !== 'none' ? ` marker-start="url(#m-${start})"` : ''}${end !== 'none' ? ` marker-end="url(#m-${end})"` : ''}`;
    this.push(o.layer ?? 'edge', `<path d="${d}" fill="none" stroke="${o.color ?? LINE}" stroke-width="${o.sw ?? 1.5}" stroke-linejoin="miter" stroke-linecap="butt"${o.dash ? ` stroke-dasharray="${o.dash === true ? '7 5' : o.dash}"` : ''}${markers}/>`);
    if (o.label) {
      const [lx, ly] = o.labelAt ?? this.midOf(points);
      this.tag(lx, ly, o.label, { size: o.labelSize ?? 11, anchor: o.labelAnchor ?? 'middle', italic: o.labelItalic, weight: o.labelWeight, color: o.labelColor });
    }
  }

  midOf(points) {
    let best = 0;
    let bi = 1;
    for (let i = 1; i < points.length; i++) {
      const len = Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
      if (len > best) {
        best = len;
        bi = i;
      }
    }
    const [x0, y0] = points[bi - 1];
    const [x1, y1] = points[bi];
    const horizontal = Math.abs(y0 - y1) < 0.01;
    return horizontal ? [(x0 + x1) / 2, y0 - 6] : [x0 + 8, (y0 + y1) / 2 + 4];
  }

  header() {
    this.text(32, 42, this.title, { size: 23, weight: 'bold', color: HEAD, layer: 'bg' });
    this.text(32, 64, this.subtitle, { size: 13, color: MUTED, layer: 'bg' });
    this.push('bg', `<line x1="32" y1="78" x2="${this.W - 32}" y2="78" stroke="#CBD5E1" stroke-width="1.2"/>`);
    if (this.footerText) {
      this.push('bg', `<line x1="32" y1="${this.H - 34}" x2="${this.W - 32}" y2="${this.H - 34}" stroke="#E2E8F0" stroke-width="1"/>`);
      this.text(32, this.H - 15, this.footerText, { size: 11, color: MUTED, layer: 'bg' });
    }
  }

  frame(x, y, w, h, label, o = {}) {
    const tw = textWidth(label, 12.5, true) + 18;
    this.push(o.layer ?? 'bg', `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${o.fill ?? '#FFFFFF'}" stroke="${o.stroke ?? '#475569'}" stroke-width="1.4"/>`);
    this.push(o.layer ?? 'bg', `<path d="M${x},${y} H${x + tw} V${y + 14} L${x + tw - 9},${y + 24} H${x} Z" fill="${o.tabFill ?? T.frame.head}" stroke="${o.stroke ?? '#475569'}" stroke-width="1.4"/>`);
    this.text(x + 8, y + 17, label, { size: 12.5, weight: 'bold', color: INK, layer: o.layer ?? 'bg' });
    return geom(x, y, w, h);
  }

  fragment(x, y, w, h, op, o = {}) {
    const tw = textWidth(op, 12, true) + 16;
    this.push('bg', `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${o.fill ?? 'none'}" stroke="#475569" stroke-width="1.3"/>`);
    this.push('bg', `<path d="M${x},${y} H${x + tw} V${y + 12} L${x + tw - 8},${y + 20} H${x} Z" fill="${T.frame.head}" stroke="#475569" stroke-width="1.3"/>`);
    this.text(x + 6, y + 15, op, { size: 12, weight: 'bold', layer: 'bg' });
    const guard = (gx, gy, s) => this.tag(gx, gy, s, { size: 11.5, weight: 'bold', color: '#334155', anchor: 'start' });
    if (o.guard) guard(o.guardX ?? x + tw + 4, y + 16, o.guard);
    for (const s of o.sections ?? []) {
      this.push('bg', `<line x1="${x}" y1="${s.y}" x2="${x + w}" y2="${s.y}" stroke="#475569" stroke-width="1.2" stroke-dasharray="6 4"/>`);
      if (s.guard) guard(s.guardX ?? o.guardX ?? x + 4, s.y + 16, s.guard);
    }
    return geom(x, y, w, h);
  }

  box(o) {
    const t = T[o.theme ?? 'blue'];
    const { x, y, w, h } = o;
    const rx = o.rx ?? 6;
    if (o.shadow) this.push(o.layer ?? 'node', `<rect x="${x + 3}" y="${y + 3}" width="${w}" height="${h}" rx="${rx}" fill="#CBD5E1"/>`);
    this.push(o.layer ?? 'node', `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${o.fill ?? t.fill}" stroke="${o.stroke ?? t.stroke}" stroke-width="${o.sw ?? 1.5}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`);
    const titleSize = o.titleSize ?? 13;
    const lineSize = o.lineSize ?? 11.5;
    const lines = o.lines ?? [];
    const stereoH = o.stereo ? 15 : 0;
    const blockH = stereoH + (o.title ? titleSize * 1.3 : 0) + lines.length * lineSize * 1.36;
    const iconSize = o.iconSize ?? 24;
    if ((o.align ?? 'left') === 'center') {
      let top = y + (h - blockH - (o.icon ? iconSize + 6 : 0)) / 2;
      if (o.icon) {
        this.icon(o.icon, x + w / 2 - iconSize / 2, top, iconSize, o.iconColor ?? t.icon);
        top += iconSize + 6;
      }
      let ty = top + (o.stereo ? 11 : 0);
      if (o.stereo) this.text(x + w / 2, ty, o.stereo, { size: 10.5, italic: true, color: MUTED, anchor: 'middle' });
      ty += o.stereo ? 4 + titleSize : titleSize;
      if (o.title) this.text(x + w / 2, ty, o.title, { size: titleSize, weight: 'bold', color: t.text, anchor: 'middle' });
      ty += titleSize * 0.3 + lineSize * 1.1;
      lines.forEach((l, i) => this.text(x + w / 2, ty + i * lineSize * 1.36, l, { size: lineSize, color: o.lineColor ?? '#334155', anchor: 'middle' }));
    } else {
      const pad = o.pad ?? 12;
      let tx = x + pad;
      if (o.icon) {
        const iy = o.iconTop ? y + pad : y + (h - iconSize) / 2;
        this.icon(o.icon, x + pad, iy, iconSize, o.iconColor ?? t.icon);
        tx += iconSize + 10;
      }
      let ty = y + (h - blockH) / 2;
      if (o.stereo) {
        this.text(tx, ty + 11, o.stereo, { size: 10.5, italic: true, color: MUTED });
        ty += stereoH;
      }
      if (o.title) {
        this.text(tx, ty + titleSize, o.title, { size: titleSize, weight: 'bold', color: t.text });
        ty += titleSize * 1.3;
      }
      lines.forEach((l, i) => this.text(tx, ty + lineSize + i * lineSize * 1.36, l, { size: lineSize, color: o.lineColor ?? '#334155' }));
    }
    return geom(x, y, w, h);
  }

  container(o) {
    const t = T[o.theme ?? 'gray'];
    const { x, y, w, h } = o;
    const barH = o.barH ?? 30;
    this.push(o.layer ?? 'bg', `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 8}" fill="${o.fill ?? t.fill}" stroke="${t.stroke}" stroke-width="1.5"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`);
    this.push(o.layer ?? 'bg', `<path d="M${x + (o.rx ?? 8)},${y} H${x + w - (o.rx ?? 8)} Q${x + w},${y} ${x + w},${y + (o.rx ?? 8)} V${y + barH} H${x} V${y + (o.rx ?? 8)} Q${x},${y} ${x + (o.rx ?? 8)},${y} Z" fill="${t.head}" stroke="none"/>`);
    this.push(o.layer ?? 'bg', `<line x1="${x}" y1="${y + barH}" x2="${x + w}" y2="${y + barH}" stroke="${t.stroke}" stroke-width="1"/>`);
    let tx = x + 12;
    const titleW = textWidth(o.title, o.titleSize ?? 13.5, true) + (o.icon ? 28 : 0) + 12;
    this.push('fg', `<rect x="${x + 4}" y="${y + 3}" width="${titleW}" height="${barH - 6}" fill="${t.head}"/>`);
    if (o.icon) {
      this.icon(o.icon, x + 10, y + (barH - 20) / 2, 20, o.iconColor ?? t.icon, 'fg');
      tx += 28;
    }
    this.text(tx, y + barH / 2 + 5, o.title, { size: o.titleSize ?? 13.5, weight: 'bold', color: t.text, layer: 'fg' });
    if (o.right) this.text(x + w - 12, y + barH / 2 + 5, o.right, { size: 11.5, color: MUTED, anchor: 'end', layer: o.layer ?? 'bg' });
    return geom(x, y, w, h);
  }

  chip(o) {
    const t = T[o.theme ?? 'blue'];
    const { x, y, w } = o;
    const h = o.h ?? 30;
    this.push('node', `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 6}" fill="${o.fill ?? '#FFFFFF'}" stroke="${t.stroke}" stroke-width="1.2"/>`);
    let tx = x + 10;
    if (o.icon) {
      this.icon(o.icon, x + 8, y + (h - 18) / 2, 18, o.iconColor ?? t.icon);
      tx += 24;
    }
    this.text(tx, y + h / 2 + 4.5, o.text, { size: o.size ?? 12, color: t.text, weight: o.weight ?? '600' });
    return geom(x, y, w, h);
  }

  classBox(o) {
    const t = T[o.theme ?? 'blue'];
    const { x, y, w } = o;
    const attrs = o.attrs ?? [];
    const ops = o.ops ?? [];
    const rowH = 16;
    const nameH = (o.stereo ? 15 : 0) + 30;
    const attrH = attrs.length ? attrs.length * rowH + 10 : 10;
    const opsH = o.noOps ? 0 : ops.length ? ops.length * rowH + 10 : 10;
    const h = nameH + attrH + opsH;
    this.push('node', `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#FFFFFF" stroke="${t.stroke}" stroke-width="1.5"/>`);
    this.push('node', `<rect x="${x}" y="${y}" width="${w}" height="${nameH}" fill="${t.head}" stroke="${t.stroke}" stroke-width="1.5"/>`);
    let ny = y + 21;
    if (o.stereo) {
      this.text(x + w / 2, y + 15, o.stereo, { size: 10.5, italic: true, color: MUTED, anchor: 'middle' });
      ny += 14;
    }
    if (o.icon) this.icon(o.icon, x + 8, y + (nameH - 20) / 2, 20, t.icon);
    this.text(x + w / 2 + (o.icon ? 8 : 0), ny, o.name, { size: 13.5, weight: 'bold', color: t.text, anchor: 'middle', italic: o.abstract, underline: o.underline });
    const ay = y + nameH;
    attrs.forEach((a, i) => this.text(x + 9, ay + 17 + i * rowH, a, { size: 11.5, color: INK, underline: false }));
    if (!o.noOps) {
      const oy = ay + attrH;
      this.push('node', `<line x1="${x}" y1="${oy}" x2="${x + w}" y2="${oy}" stroke="${t.stroke}" stroke-width="1.2"/>`);
      ops.forEach((p, i) => this.text(x + 9, oy + 17 + i * rowH, p, { size: 11.5, color: INK }));
    }
    return geom(x, y, w, h);
  }

  usecase(o) {
    const { cx, cy } = o;
    const rx = o.rx ?? 95;
    const ry = o.ry ?? 27;
    const t = T[o.theme ?? 'blue'];
    this.push('node', `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${t.fill}" stroke="${t.stroke}" stroke-width="1.5"/>`);
    const lines = String(o.text).split('\n');
    const size = o.size ?? 12;
    const lh = size * 1.25;
    const top = cy - ((lines.length - 1) * lh) / 2 + size * 0.36;
    let shift = 0;
    if (o.icon) {
      const iw = 18;
      const tw = Math.max(...lines.map((l) => textWidth(l, size, true)));
      const left = cx - (tw + iw + 6) / 2;
      this.icon(o.icon, left, cy - 9, iw, t.icon);
      shift = (iw + 6) / 2;
    }
    lines.forEach((l, i) => this.text(cx + shift, top + i * lh, l, { size, weight: '600', color: t.text, anchor: 'middle' }));
    const g = geom(cx - rx, cy - ry, rx * 2, ry * 2);
    g.atY = (yy, side) => {
      const dy = (yy - cy) / ry;
      const dx = rx * Math.sqrt(Math.max(0, 1 - dy * dy));
      return [side === 'L' ? cx - dx : cx + dx, yy];
    };
    g.atX = (xx, side) => {
      const dx = (xx - cx) / rx;
      const dy = ry * Math.sqrt(Math.max(0, 1 - dx * dx));
      return [xx, side === 'T' ? cy - dy : cy + dy];
    };
    return g;
  }

  actor(o) {
    const { x, y } = o;
    const s = o.scale ?? 1;
    const col = o.color ?? INK;
    const sw = 1.7;
    const head = 9 * s;
    const out = [
      `<circle cx="${x}" cy="${y + head}" r="${head}" fill="#FFFFFF" stroke="${col}" stroke-width="${sw}"/>`,
      `<line x1="${x}" y1="${y + head * 2}" x2="${x}" y2="${y + 44 * s}" stroke="${col}" stroke-width="${sw}"/>`,
      `<line x1="${x - 17 * s}" y1="${y + 28 * s}" x2="${x + 17 * s}" y2="${y + 28 * s}" stroke="${col}" stroke-width="${sw}"/>`,
      `<line x1="${x}" y1="${y + 44 * s}" x2="${x - 14 * s}" y2="${y + 64 * s}" stroke="${col}" stroke-width="${sw}"/>`,
      `<line x1="${x}" y1="${y + 44 * s}" x2="${x + 14 * s}" y2="${y + 64 * s}" stroke="${col}" stroke-width="${sw}"/>`
    ];
    this.push('node', out.join(''));
    if (o.badge) {
      const bx = x + 15 * s;
      const by = y - 4;
      const t = T[o.badgeTheme ?? 'blue'];
      this.push('node', `<circle cx="${bx + 12}" cy="${by + 12}" r="13" fill="${t.fill}" stroke="${t.stroke}" stroke-width="1.3"/>`);
      this.icon(o.badge, bx + 3, by + 3, 18, t.icon);
    }
    const name = String(o.name).split('\n');
    name.forEach((l, i) => this.text(x, y + 82 * s + i * 15, l, { size: 12.5, weight: 'bold', anchor: 'middle', color: INK }));
    const g = geom(x - 18 * s, y, 36 * s, 66 * s);
    g.body = y + 28 * s;
    g.nameBottom = y + 82 * s + (name.length - 1) * 15 + 4;
    return g;
  }

  state(o) {
    const t = T[o.theme ?? 'blue'];
    const { x, y, w, h } = o;
    this.push('node', `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 14}" fill="${t.fill}" stroke="${t.stroke}" stroke-width="1.6"/>`);
    const lines = o.lines ?? [];
    let tx = x + w / 2;
    if (o.icon) {
      const tw = textWidth(o.name, 13.5, true);
      this.icon(o.icon, x + w / 2 - (tw + 26) / 2, y + 9, 18, t.icon);
      tx += 13;
    }
    this.text(tx, y + 23, o.name, { size: 13.5, weight: 'bold', anchor: 'middle', color: t.text });
    if (lines.length) {
      this.push('node', `<line x1="${x}" y1="${y + 33}" x2="${x + w}" y2="${y + 33}" stroke="${t.stroke}" stroke-width="1.1"/>`);
      lines.forEach((l, i) => this.text(x + 10, y + 50 + i * 15.5, l, { size: 11.5, color: INK }));
    }
    return geom(x, y, w, h);
  }

  act(o) {
    const t = T[o.theme ?? 'blue'];
    const { x, y, w, h } = o;
    this.push('node', `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 13}" fill="${t.fill}" stroke="${t.stroke}" stroke-width="1.5"/>`);
    const lines = String(o.text).split('\n');
    const size = o.size ?? 12;
    const lh = size * 1.28;
    let cx = x + w / 2;
    if (o.icon) {
      const tw = Math.max(...lines.map((l) => textWidth(l, size, false)));
      this.icon(o.icon, cx - (tw + 24) / 2, y + h / 2 - 9, 18, t.icon);
      cx += 12;
    }
    const top = y + h / 2 - ((lines.length - 1) * lh) / 2 + size * 0.36;
    lines.forEach((l, i) => this.text(cx, top + i * lh, l, { size, anchor: 'middle', color: t.text, weight: o.weight }));
    return geom(x, y, w, h);
  }

  diamond(cx, cy, o = {}) {
    const w = o.w ?? 30;
    const h = o.h ?? 30;
    const t = T[o.theme ?? 'white'];
    this.push('node', `<path d="M${cx},${cy - h / 2} L${cx + w / 2},${cy} L${cx},${cy + h / 2} L${cx - w / 2},${cy} Z" fill="${t.fill}" stroke="${LINE}" stroke-width="1.5"/>`);
    const g = geom(cx - w / 2, cy - h / 2, w, h);
    return g;
  }

  initial(cx, cy, r = 10) {
    this.push('node', `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${INK}"/>`);
    return geom(cx - r, cy - r, r * 2, r * 2);
  }

  final(cx, cy, r = 12) {
    this.push('node', `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#FFFFFF" stroke="${INK}" stroke-width="1.6"/><circle cx="${cx}" cy="${cy}" r="${r - 4.5}" fill="${INK}"/>`);
    return geom(cx - r, cy - r, r * 2, r * 2);
  }

  bar(x, y, w, h = 7) {
    this.push('node', `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" fill="${INK}"/>`);
    return geom(x, y, w, h);
  }

  note(o) {
    const t = T.note;
    const { x, y, w, h } = o;
    const f = 12;
    this.push(o.layer ?? 'node', `<path d="M${x},${y} H${x + w - f} L${x + w},${y + f} V${y + h} H${x} Z" fill="${t.fill}" stroke="${t.stroke}" stroke-width="1.3"/><path d="M${x + w - f},${y} V${y + f} H${x + w}" fill="none" stroke="${t.stroke}" stroke-width="1.3"/>`);
    const lines = Array.isArray(o.lines) ? o.lines : String(o.lines).split('\n');
    lines.forEach((l, i) => this.text(x + 10, y + 18 + i * 15, l, { size: o.size ?? 11.5, color: t.text, italic: o.italic, weight: i === 0 && o.boldFirst ? 'bold' : undefined, layer: o.layer ?? 'fg' }));
    return geom(x, y, w, h);
  }

  pkg(o) {
    const t = T[o.theme ?? 'white'];
    const { x, y, w, h } = o;
    const tabW = o.tabW ?? Math.max(90, textWidth(o.tab ?? '', 11, true) + 22);
    const tabH = 20;
    this.push(o.layer ?? 'bg', `<path d="M${x},${y + tabH} V${y} H${x + tabW} V${y + tabH}" fill="${t.head}" stroke="${t.stroke}" stroke-width="1.5"/>`);
    this.push(o.layer ?? 'bg', `<rect x="${x}" y="${y + tabH}" width="${w}" height="${h - tabH}" fill="${o.fill ?? t.fill}" stroke="${t.stroke}" stroke-width="1.5"/>`);
    if (o.tab) this.text(x + 10, y + 14, o.tab, { size: 11, weight: 'bold', color: t.text, layer: o.layer ?? 'bg' });
    let ty = y + tabH + 20;
    if (o.stereo) {
      this.text(x + w / 2, ty, o.stereo, { size: 11, italic: true, color: MUTED, anchor: 'middle', layer: o.layer ?? 'bg' });
      ty += 17;
    }
    if (o.name) this.text(x + w / 2, ty, o.name, { size: 14, weight: 'bold', color: t.text, anchor: 'middle', layer: o.layer ?? 'bg' });
    if (o.icon) this.icon(o.icon, x + w - 30, y + tabH + 8, 20, t.icon, o.layer ?? 'bg');
    return geom(x, y + tabH, w, h - tabH);
  }

  node3d(o) {
    const t = T[o.theme ?? 'gray'];
    const { x, y, w, h } = o;
    const d = o.depth ?? 12;
    const layer = o.layer ?? 'bg';
    this.push(layer, `<path d="M${x},${y + d} L${x + d},${y} H${x + w} L${x + w - d},${y + d} Z" fill="${t.head}" stroke="${t.stroke}" stroke-width="1.4"/>`);
    this.push(layer, `<path d="M${x + w - d},${y + d} L${x + w},${y} V${y + h - d} L${x + w - d},${y + h} Z" fill="${t.head}" stroke="${t.stroke}" stroke-width="1.4"/>`);
    this.push(layer, `<rect x="${x}" y="${y + d}" width="${w - d}" height="${h - d}" fill="${o.fill ?? t.fill}" stroke="${t.stroke}" stroke-width="1.5"/>`);
    let tx = x + 12;
    if (o.icon) {
      this.icon(o.icon, x + 10, y + d + 9, o.iconSize ?? 24, o.iconColor ?? t.icon, layer);
      tx += (o.iconSize ?? 24) + 8;
    }
    if (o.stereo) this.text(tx, y + d + 18, o.stereo, { size: 10.5, italic: true, color: MUTED, layer });
    this.text(tx, y + d + (o.stereo ? 33 : 26), o.name, { size: 13, weight: 'bold', color: t.text, layer });
    if (o.sub) this.text(tx, y + d + (o.stereo ? 48 : 41), o.sub, { size: 11, color: MUTED, layer });
    return geom(x, y + d, w - d, h - d);
  }

  component(o) {
    const t = T[o.theme ?? 'blue'];
    const { x, y, w, h } = o;
    this.push(o.layer ?? 'node', `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${o.fill ?? t.fill}" stroke="${t.stroke}" stroke-width="1.5"/>`);
    const gx = x + w - 24;
    const gy = y + 8;
    this.push(o.layer ?? 'node', `<rect x="${gx}" y="${gy}" width="14" height="17" fill="#FFFFFF" stroke="${t.stroke}" stroke-width="1.2"/><rect x="${gx - 4}" y="${gy + 3}" width="8" height="4" fill="#FFFFFF" stroke="${t.stroke}" stroke-width="1.1"/><rect x="${gx - 4}" y="${gy + 10}" width="8" height="4" fill="#FFFFFF" stroke="${t.stroke}" stroke-width="1.1"/>`);
    this.labelBlock(o, t);
    return geom(x, y, w, h);
  }

  artifact(o) {
    const t = T[o.theme ?? 'white'];
    const { x, y, w, h } = o;
    this.push(o.layer ?? 'node', `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${o.fill ?? t.fill}" stroke="${t.stroke}" stroke-width="1.4"/>`);
    const gx = x + w - 22;
    const gy = y + 7;
    this.push(o.layer ?? 'node', `<path d="M${gx},${gy} H${gx + 9} L${gx + 14},${gy + 5} V${gy + 18} H${gx} Z" fill="#FFFFFF" stroke="${t.stroke}" stroke-width="1.1"/><path d="M${gx + 9},${gy} V${gy + 5} H${gx + 14}" fill="none" stroke="${t.stroke}" stroke-width="1.1"/>`);
    this.labelBlock({ ...o, stereo: o.stereo ?? '«artifact»' }, t);
    return geom(x, y, w, h);
  }

  labelBlock(o, t) {
    const { x, y, w, h } = o;
    const lines = o.lines ?? [];
    const iconSize = o.iconSize ?? 22;
    const hasIcon = Boolean(o.icon);
    const tx = x + 12 + (hasIcon ? iconSize + 9 : 0);
    const blockH = (o.stereo ? 14 : 0) + 17 + lines.length * 15;
    let ty = y + (h - blockH) / 2;
    if (hasIcon) this.icon(o.icon, x + 11, y + (h - iconSize) / 2, iconSize, o.iconColor ?? t.icon, o.layer ?? 'fg');
    if (o.stereo) {
      this.text(tx, ty + 11, o.stereo, { size: 10.5, italic: true, color: MUTED });
      ty += 14;
    }
    this.text(tx, ty + 13, o.name, { size: o.nameSize ?? 13, weight: 'bold', color: t.text });
    lines.forEach((l, i) => this.text(tx, ty + 29 + i * 15, l, { size: 11, color: '#334155' }));
  }

  cylinder(o) {
    const t = T[o.theme ?? 'yellow'];
    const { x, y, w, h } = o;
    const ry = o.ry ?? 9;
    this.push(o.layer ?? 'node', `<path d="M${x},${y + ry} V${y + h - ry} A${w / 2},${ry} 0 0 0 ${x + w},${y + h - ry} V${y + ry}" fill="${t.fill}" stroke="${t.stroke}" stroke-width="1.5"/><ellipse cx="${x + w / 2}" cy="${y + ry}" rx="${w / 2}" ry="${ry}" fill="${t.head}" stroke="${t.stroke}" stroke-width="1.5"/>`);
    const lines = o.lines ?? [];
    const iconSize = o.iconSize ?? 26;
    let top = y + ry * 2 + 8;
    if (o.icon) {
      this.icon(o.icon, x + w / 2 - iconSize / 2, top, iconSize, o.iconColor ?? t.icon);
      top += iconSize + 4;
    }
    this.text(x + w / 2, top + 13, o.name, { size: 13, weight: 'bold', color: t.text, anchor: 'middle' });
    lines.forEach((l, i) => this.text(x + w / 2, top + 30 + i * 14.5, l, { size: 11, color: '#334155', anchor: 'middle' }));
    return geom(x, y, w, h);
  }

  port(cx, cy, o = {}) {
    const s = o.size ?? 12;
    const t = T[o.theme ?? 'white'];
    this.push('fg', `<rect x="${cx - s / 2}" y="${cy - s / 2}" width="${s}" height="${s}" fill="${t.head}" stroke="${LINE}" stroke-width="1.4"/>`);
    if (o.label) this.text(o.lx ?? cx, o.ly ?? cy - s, o.label, { size: 11, anchor: o.anchor ?? 'middle', color: INK, weight: '600' });
    return geom(cx - s / 2, cy - s / 2, s, s);
  }

  lollipop(x, y, dir, o = {}) {
    const len = o.len ?? 22;
    const r = o.r ?? 7;
    const v = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[dir];
    const ex = x + v[0] * len;
    const ey = y + v[1] * len;
    this.push('fg', `<line x1="${x}" y1="${y}" x2="${ex}" y2="${ey}" stroke="${LINE}" stroke-width="1.5"/><circle cx="${ex + v[0] * r}" cy="${ey + v[1] * r}" r="${r}" fill="#FFFFFF" stroke="${LINE}" stroke-width="1.5"/>`);
    if (o.label) this.text(o.lx ?? ex + v[0] * (r * 2 + 4), o.ly ?? ey + v[1] * (r * 2 + 4) + 4, o.label, { size: 11, anchor: o.anchor ?? (dir === 'left' ? 'end' : dir === 'right' ? 'start' : 'middle'), color: INK, weight: '600' });
    return [ex + v[0] * r * 2, ey + v[1] * r * 2];
  }

  socket(x, y, dir, o = {}) {
    const len = o.len ?? 22;
    const r = o.r ?? 10;
    const v = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[dir];
    const ex = x + v[0] * len;
    const ey = y + v[1] * len;
    const cx = ex + v[0] * r;
    const cy = ey + v[1] * r;
    const arc =
      dir === 'left' || dir === 'right'
        ? `M${cx},${cy - r} A${r},${r} 0 0 ${dir === 'right' ? 0 : 1} ${cx},${cy + r}`
        : `M${cx - r},${cy} A${r},${r} 0 0 ${dir === 'down' ? 1 : 0} ${cx + r},${cy}`;
    this.push('fg', `<line x1="${x}" y1="${y}" x2="${ex}" y2="${ey}" stroke="${LINE}" stroke-width="1.5"/><path d="${arc}" fill="none" stroke="${LINE}" stroke-width="1.5"/>`);
    if (o.label) this.text(o.lx ?? cx + v[0] * (r + 4), o.ly ?? cy + v[1] * (r + 4) + 4, o.label, { size: 11, anchor: o.anchor ?? (dir === 'left' ? 'end' : dir === 'right' ? 'start' : 'middle'), color: INK, weight: '600' });
    return [cx, cy];
  }

  gsEntity(o) {
    const t = T[o.theme ?? 'blue'];
    const { x, y, w, h } = o;
    this.push('node', `<rect x="${x + 5}" y="${y + 5}" width="${w}" height="${h}" fill="${t.stroke}" fill-opacity="0.85"/>`);
    this.push('node', `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${t.head}" stroke="${t.stroke}" stroke-width="1.5"/>`);
    const iconSize = o.iconSize ?? 26;
    const lines = String(o.name).split('\n');
    const blockH = iconSize + 8 + lines.length * 15;
    let top = y + (h - blockH) / 2;
    if (o.icon) this.icon(o.icon, x + w / 2 - iconSize / 2, top, iconSize, o.iconColor ?? t.icon);
    top += iconSize + 8;
    lines.forEach((l, i) => this.text(x + w / 2, top + 12 + i * 15, l.toUpperCase(), { size: 11.5, weight: 'bold', anchor: 'middle', color: t.text, spacing: 0.3 }));
    return geom(x, y, w, h);
  }

  gsProcess(o) {
    const t = T[o.theme ?? 'orange'];
    const { x, y, w, h } = o;
    const band = 24;
    this.push('node', `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${t.fill}" stroke="${t.stroke}" stroke-width="1.6"/>`);
    this.push('node', `<path d="M${x},${y + band} H${x + w}" stroke="${t.stroke}" stroke-width="1.3"/>`);
    this.text(x + w / 2, y + 17, o.id, { size: 12.5, weight: 'bold', anchor: 'middle', color: t.text });
    const lines = String(o.name).split('\n');
    const iconSize = o.icon ? 20 : 0;
    const blockH = (o.icon ? iconSize + 6 : 0) + lines.length * 15;
    let top = y + band + (h - band - blockH) / 2;
    if (o.icon) {
      this.icon(o.icon, x + w / 2 - iconSize / 2, top, iconSize, t.icon);
      top += iconSize + 6;
    }
    lines.forEach((l, i) => this.text(x + w / 2, top + 12 + i * 15, l.toUpperCase(), { size: 11.5, weight: 'bold', anchor: 'middle', color: t.text, spacing: 0.3 }));
    return geom(x, y, w, h);
  }

  gsStore(o) {
    const t = T[o.theme ?? 'yellow'];
    const { x, y, w, h } = o;
    const idW = o.idW ?? 42;
    this.push('node', `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${t.fill}" stroke="none"/>`);
    this.push('node', `<path d="M${x + w},${y} H${x} V${y + h} H${x + w} M${x + idW},${y} V${y + h}" fill="none" stroke="${t.stroke}" stroke-width="1.6"/>`);
    this.push('node', `<rect x="${x}" y="${y}" width="${idW}" height="${h}" fill="${t.head}" stroke="none"/><path d="M${x + w},${y} H${x} V${y + h} H${x + w} M${x + idW},${y} V${y + h}" fill="none" stroke="${t.stroke}" stroke-width="1.6"/>`);
    this.text(x + idW / 2, y + h / 2 + 4.5, o.id, { size: 12, weight: 'bold', anchor: 'middle', color: t.text });
    let tx = x + idW + 10;
    if (o.icon) {
      this.icon(o.icon, tx, y + h / 2 - 9, 18, t.icon);
      tx += 24;
    }
    this.text(tx, y + h / 2 + 4.5, o.name.toUpperCase(), { size: 11.5, weight: 'bold', color: t.text, spacing: 0.3 });
    return geom(x, y, w, h);
  }

  legend(x, y, items, o = {}) {
    let cx = x;
    const gap = o.gap ?? 26;
    if (o.title) {
      this.text(cx, y + 4, o.title, { size: 11.5, weight: 'bold', color: MUTED, layer: 'bg' });
      cx += textWidth(o.title, 11.5, true) + 14;
    }
    for (const it of items) {
      if (it.theme) {
        const t = T[it.theme];
        this.push('bg', `<rect x="${cx}" y="${y - 8}" width="22" height="14" rx="3" fill="${t.fill}" stroke="${t.stroke}" stroke-width="1.3"/>`);
        cx += 30;
      } else if (it.line) {
        const sLen = it.start ? MARK[it.start].len : 0;
        const eLen = it.end ? MARK[it.end].len : 0;
        this.push('bg', `<path d="M${cx + sLen},${y - 1} H${cx + 34}" stroke="${LINE}" stroke-width="1.5"${it.line === 'dash' ? ' stroke-dasharray="7 5"' : ''}${it.start ? ` marker-start="url(#m-${it.start})"` : ''}${it.end ? ` marker-end="url(#m-${it.end})"` : ''}/>`);
        cx += 44 + eLen;
      } else if (it.icon) {
        this.icon(it.icon, cx, y - 10, 18, it.color ?? INK, 'bg');
        cx += 24;
      }
      this.text(cx, y + 3.5, it.label, { size: 11.5, color: INK, layer: 'bg' });
      cx += textWidth(it.label, 11.5) + gap;
    }
  }

  svg() {
    this.header();
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${this.W}" height="${this.H}" viewBox="0 0 ${this.W} ${this.H}" font-family="${FONT}">
<defs>${markerDefs()}</defs>
<rect width="100%" height="100%" fill="#FFFFFF"/>
${this.layers.bg.join('\n')}
${this.layers.edge.join('\n')}
${this.layers.node.join('\n')}
${this.layers.fg.join('\n')}
</svg>`;
  }
}
