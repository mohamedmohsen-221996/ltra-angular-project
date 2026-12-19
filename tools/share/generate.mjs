#!/usr/bin/env node
/**
 * Builds one share card per news article: the article's own photo filling a 1200x630 frame
 * with a small Authority badge in the corner, so a shared link leads with the story and still
 * carries the complete logo.
 *
 * Articles without a usable photo get no file of their own and fall back to the brand card
 * at /images/share-default.jpg.
 *
 * Output: public/images/share/<id>.jpg plus public/images/share/index.json listing them.
 * Needs ImageMagick (`magick`) on the machine that runs it.
 *
 * Usage: node tools/share/generate.mjs [--force] [--only 1115,cab-63674]
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const DATA = path.join(ROOT, 'public/data');
const OUT = path.join(ROOT, 'public/images/share');
const BADGE = path.join(ROOT, 'public/images/share-badge.png');
const WIDTH = 1200, HEIGHT = 630, LIMIT_BYTES = 200 * 1024;

const argv = process.argv.slice(2);
const force = argv.includes('--force');
const onlyAt = argv.indexOf('--only');
const only = onlyAt >= 0 ? new Set(String(argv[onlyAt + 1] || '').split(',').map(x => x.trim()).filter(Boolean)) : null;

const read = file => JSON.parse(fs.readFileSync(path.join(DATA, file), 'utf8'));

function collect(site, content) {
  const fromContent = Array.isArray(content?.news) ? content.news : [];
  const fromSite = Array.isArray(site?.['/api/News/GetAll/1']?.data) ? site['/api/News/GetAll/1'].data : [];
  return [...fromContent, ...fromSite];
}

/** The same picture the page shows for an article, or null when there is none to use. */
const KNOWN = { 'clzd22w4.5qq285.jpg': '/images/news-1.jpg', 'tyzuu2kr.5tn195.jpg': '/images/news-2.jpg' };
function photo(item) {
  const images = Array.isArray(item?.getImage) ? item.getImage : [];
  const raw = item?.image || images.find(entry => entry && entry.image)?.image;
  if (typeof raw !== 'string' || !raw.trim()) return null;
  if (/^https:\/\//i.test(raw)) return { remote: raw };
  if (raw.startsWith('/images/')) return { local: path.join(ROOT, 'public', raw) };
  const fileName = (raw.replace(/\\/g, '/').split('/').pop() || '').trim();
  const mapped = KNOWN[fileName];
  return mapped ? { local: path.join(ROOT, 'public', mapped) } : null;
}

async function localPhoto(source, id) {
  if (source.local) return fs.existsSync(source.local) ? source.local : null;
  // A picture hosted elsewhere is fetched once so the card is built from real bytes.
  const cache = path.join(ROOT, '.share-cache', id + path.extname(new URL(source.remote).pathname || '.jpg'));
  if (fs.existsSync(cache)) return cache;
  try {
    const response = await fetch(source.remote);
    if (!response.ok) return null;
    const bytes = Buffer.from(await response.arrayBuffer());
    fs.mkdirSync(path.dirname(cache), { recursive: true });
    fs.writeFileSync(cache, bytes);
    return cache;
  } catch { return null; }
}

function magick(args) {
  execFileSync('magick', args, { stdio: 'pipe' });
}

async function main() {
  if (!fs.existsSync(BADGE)) {
    console.error('Missing public/images/share-badge.png; run the badge step first.');
    process.exit(1);
  }
  const articles = collect(read('site-data.json'), read('content.json'));
  const seen = new Set();
  fs.mkdirSync(OUT, { recursive: true });
  const made = [];
  let built = 0, skipped = 0, missing = 0;

  for (const item of articles) {
    const id = String(item?.id ?? '').trim();
    if (!id || seen.has(id)) continue;
    seen.add(id);
    if (only && !only.has(id)) continue;
    const source = photo(item);
    const target = path.join(OUT, id + '.jpg');
    if (!source) { missing++; console.log(`skip ${id}: no usable photo, it keeps the brand card`); continue; }
    if (!force && fs.existsSync(target)) { made.push(id); skipped++; continue; }
    const file = await localPhoto(source, id);
    if (!file) { missing++; console.log(`skip ${id}: the photo could not be read`); continue; }
    magick([
      file,
      '-resize', `${WIDTH}x${HEIGHT}^`,
      '-gravity', 'center',
      '-extent', `${WIDTH}x${HEIGHT}`,
      '(', BADGE, ')',
      '-gravity', 'northwest',
      '-geometry', '+44+44',
      '-composite',
      '-strip',
      '-quality', '82',
      '-sampling-factor', '4:2:0',
      target
    ]);
    const size = fs.statSync(target).size;
    built++;
    made.push(id);
    const heavy = size > LIMIT_BYTES ? '  OVER 200 KB' : '';
    console.log(`wrote ${id}.jpg  ${(size / 1024).toFixed(0)} KB${heavy}`);
  }

  const ids = [...new Set(made)].sort();
  fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify({ width: WIDTH, height: HEIGHT, ids }, null, 1));
  console.log(`done: ${built} built, ${skipped} already there, ${missing} without a photo, ${ids.length} in the index`);
}

main().catch(error => { console.error(error); process.exit(1); });
