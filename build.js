#!/usr/bin/env node
// Builds the CrossFit 239 demo site into dist/. Plain Node, nothing to install.
//
//   node build.js                       pages at the root of dist/ (uses basePath from settings.json)
//   BASE=/crossfit-239/ node build.js   pages under a sub-path, for the shared preview site
//
// Words and facts come from content.json. Colors, corners and motion come from settings.json.
// Page structure is template/page.js, styles are template/site.css, behaviour is template/site.js.

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { renderHome, renderCoaches, renderLearnMore, renderPlain } = require('./template/page.js');

const ROOT = __dirname;
const OUT = path.join(ROOT, 'dist');
const notes = [];

const readJson = (file) => {
  try {
    return JSON.parse(fs.readFileSync(path.join(ROOT, file), 'utf8'));
  } catch (err) {
    throw new Error(`${file} is not valid JSON: ${err.message}`);
  }
};

// ---------- colors ----------

const hexToRgb = (hex) => {
  const m = /^#?([0-9a-f]{6}|[0-9a-f]{3})$/i.exec(String(hex).trim());
  if (!m) return null;
  let h = m[1];
  if (h.length === 3) h = h.replace(/./g, (ch) => ch + ch);
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
};
const rgbToHex = (rgb) => '#' + rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => rgbToHex(hexToRgb(a).map((v, i) => v + (hexToRgb(b)[i] - v) * t));
const luminance = (hex) => {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

function theme(settings) {
  const c = { green: '#0bc48f', black: '#121613', paper: '#ffffff', mint: '#e4f8f0', ...(settings.colors || {}) };
  for (const key of Object.keys(c)) {
    if (!hexToRgb(c[key])) throw new Error(`settings.json: colors.${key} should be a hex color like #0bc48f, got "${c[key]}"`);
  }
  if (contrast(c.black, c.green) < 4.5) notes.push(`the black (${c.black}) does not read clearly on the green (${c.green}); pick a darker black or a brighter green`);
  const clamp = (v, lo, hi, name) => {
    const n = Number(v);
    if (Number.isNaN(n)) throw new Error(`settings.json: ${name} should be a number from ${lo} to ${hi}`);
    return Math.max(lo, Math.min(hi, n));
  };
  return {
    ...c,
    greenDeep: mix(c.green, c.black, 0.38), // green for small text on white, and the hover shade
    greenSoft: mix(c.green, c.paper, 0.82),
    inkSoft: mix(c.black, c.paper, 0.32), // grey text that still reads on paper and mint
    rule: mix(c.black, c.paper, 0.86),
    corners: clamp(settings.corners == null ? 70 : settings.corners, 0, 100, 'corners'),
    motion: clamp(settings.motion == null ? 50 : settings.motion, 0, 100, 'motion'),
  };
}

// ---------- content checks ----------

function checkContent(content) {
  const need = (obj, keys, where) => {
    for (const k of keys) if (obj == null || obj[k] == null || obj[k] === '') throw new Error(`content.json: ${where}.${k} is missing`);
  };
  need(content, ['gym', 'reviews', 'home', 'coaches', 'coachesPage', 'learnMorePage', 'footer'], 'content');
  need(content.gym, ['name', 'address', 'email', 'scheduleUrl'], 'gym');
  need(content.home, ['headline', 'button', 'form', 'schedule', 'prices'], 'home');
  need(content.home.form, ['classOptions', 'experienceOptions', 'success'], 'home.form');
  if (!Array.isArray(content.coaches) || !content.coaches.length) throw new Error('content.json: coaches should be a list with at least one coach');
  content.coaches.forEach((c, i) => need(c, ['name', 'bio'], `coaches[${i}]`));
  const r = content.reviews;
  if (r.rating && (r.rating < 1 || r.rating > 5)) throw new Error('content.json: reviews.rating must be between 1 and 5');

  // Count the open blanks so the report lists them.
  const blanks = new Set();
  JSON.stringify(content, (k, v) => (k.startsWith('_') ? undefined : v)).replace(/\[([A-Z][A-Z0-9 ]*[A-Z0-9])(?::[^\]]*)?\]/g, (m, name) => blanks.add(name));
  return [...blanks];
}

// ---------- files ----------

function copy(rel, to) {
  const dest = path.join(OUT, to || rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(path.join(ROOT, rel), dest);
}

function versioned(rel, to, base) {
  const hash = crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex').slice(0, 8);
  copy(rel, to);
  return `${base}${to}?v=${hash}`;
}

function main() {
  const settings = readJson('settings.json');
  const content = readJson('content.json');
  const blanks = checkContent(content);
  const look = theme(settings);

  let base = process.env.BASE || settings.basePath || '/';
  if (!base.startsWith('/')) base = '/' + base;
  if (!base.endsWith('/')) base += '/';

  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });

  const assets = {
    css: versioned('template/site.css', 'assets/site.css', base),
    js: versioned('template/site.js', 'assets/site.js', base),
    logo: `${base}assets/logo.png`,
  };
  copy('template/logo.png', 'assets/logo.png');
  for (const file of fs.readdirSync(path.join(ROOT, 'template/fonts'))) {
    if (file.endsWith('.woff2')) copy(`template/fonts/${file}`, `assets/fonts/${file}`);
  }

  // Photos: only the ones the content mentions are copied. A missing one becomes a labelled grey box.
  const used = new Set();
  const photo = (file) => {
    if (!file) return null;
    const rel = `photos/web/${file}`;
    if (!fs.existsSync(path.join(ROOT, rel))) {
      notes.push(`photo "${file}" is not in photos/web/, so a grey box stands in for it`);
      return null;
    }
    used.add(rel);
    return `${base}photos/${file}`;
  };

  const siteUrl = (settings.baseUrl || '').replace(/\/+$/, '') + base;
  const ctx = { content, look, assets, base, photo, siteUrl, year: new Date().getFullYear() };

  const pages = [
    ['', renderHome(ctx)],
    ['coaches/', renderCoaches(ctx)],
    ['learn-more/', renderLearnMore(ctx)],
  ];
  for (const [dir, html] of pages) {
    const file = path.join(OUT, dir, 'index.html');
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, html);
  }
  for (const rel of used) copy(rel, rel.replace('photos/web/', 'photos/'));

  fs.writeFileSync(path.join(OUT, '404.html'), renderPlain(ctx, 'Page not found', 'Check the link and try again.'));

  // The demo stays out of search engines: a meta tag on every page, a header, and robots.txt.
  fs.writeFileSync(path.join(OUT, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
  fs.writeFileSync(
    path.join(OUT, '_headers'),
    [
      '/*',
      '  X-Content-Type-Options: nosniff',
      '  Referrer-Policy: strict-origin-when-cross-origin',
      '  X-Robots-Tag: noindex',
      `${base}assets/*`,
      '  Cache-Control: public, max-age=31536000, immutable',
      `${base}photos/*`,
      '  Cache-Control: public, max-age=86400',
      '',
    ].join('\n')
  );

  for (const [dir] of pages) console.log(`built  ${siteUrl}${dir}`);
  for (const n of notes) console.log(`note   ${n}`);
  if (blanks.length) console.log(`blanks still open in content.json: ${blanks.join(', ')}`);
  console.log(`${pages.length} pages in dist/`);
}

try {
  main();
} catch (err) {
  console.error(`Build stopped: ${err.message}`);
  process.exit(1);
}
