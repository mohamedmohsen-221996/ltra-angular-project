/**
 * Serves the Angular single-page app, and for news articles rewrites the head of the served HTML
 * so social crawlers (which never run the app) see the article's own title, description, image
 * and address. Everything else is passed straight through to the static assets.
 */

const SITE_NAME_AR = 'جهاز تنظيم النقل البري الداخلي والدولي';
const SITE_NAME_EN = 'Land Transport Regulatory Authority';
const DEFAULT_IMAGE = '/images/share-default.jpg';

let articleIndex = null; // memoised per isolate

async function loadJson(env, path) {
  const res = await env.ASSETS.fetch(new Request('https://assets.local' + path));
  if (!res.ok) return null;
  try { return await res.json(); } catch { return null; }
}

/** Every published news item, Arabic and English, keyed by id. */
async function articles(env) {
  if (articleIndex) return articleIndex;
  const [arSite, enSite, arContent, enContent] = await Promise.all([
    loadJson(env, '/data/site-data.json'),
    loadJson(env, '/data/site-data.en.json'),
    loadJson(env, '/data/content.json'),
    loadJson(env, '/data/content.en.json')
  ]);
  const collect = (site, content) => {
    const fromContent = Array.isArray(content?.news) ? content.news : [];
    const fromSite = Array.isArray(site?.['/api/News/GetAll/1']?.data) ? site['/api/News/GetAll/1'].data : [];
    return [...fromContent, ...fromSite];
  };
  const ar = collect(arSite, arContent);
  const en = collect(enSite, enContent);
  const map = new Map();
  for (const item of ar) {
    const id = String(item?.id ?? '');
    if (!id) continue;
    const twin = en.find(x => String(x?.id ?? '') === id) || {};
    map.set(id, {
      id,
      titleAr: clean(item.titleAr),
      titleEn: clean(twin.titleAr) || clean(item.titleEn),
      descriptionAr: clean(item.descriptionAr),
      descriptionEn: clean(twin.descriptionAr) || clean(item.descriptionEn),
      image: pickImage(item) || pickImage(twin)
    });
  }
  articleIndex = map;
  return map;
}

function clean(value) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[=\u2013\u2014_-]{3,}/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Only real pictures: the app maps a couple of legacy file names to local copies, and skips the rest. */
function pickImage(item) {
  const images = Array.isArray(item?.getImage) ? item.getImage : [];
  const raw = item?.image || images.find(entry => entry && entry.image)?.image;
  if (typeof raw !== 'string' || !raw.trim()) return '';
  if (/^https:\/\//i.test(raw)) return raw;
  if (raw.startsWith('/images/')) return raw;
  const known = { 'clzd22w4.5qq285.jpg': '/images/news-1.jpg', 'tyzuu2kr.5tn195.jpg': '/images/news-2.jpg' };
  const fileName = (raw.replace(/\\/g, '/').split('/').pop() || '').trim();
  return known[fileName] || '';
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function truncate(text, max) {
  if (!text) return '';
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const space = cut.lastIndexOf(' ');
  return (space > max * 0.6 ? cut.slice(0, space) : cut).trim() + '…';
}

function absolute(origin, path) {
  if (!path) return origin + DEFAULT_IMAGE;
  if (/^https?:\/\//i.test(path)) return path;
  return origin + (path.startsWith('/') ? path : '/' + path);
}

function metaTags({ title, description, image, url, english, article, sized }) {
  const siteName = english ? SITE_NAME_EN : SITE_NAME_AR;
  const locale = english ? 'en_US' : 'ar_EG';
  const og = [
    ['og:site_name', siteName],
    ['og:type', article ? 'article' : 'website'],
    ['og:locale', locale],
    ['og:title', title],
    ['og:description', description],
    ['og:url', url],
    ['og:image', image],
    ['og:image:alt', siteName]
  ];
  // Only the picture we made is a known 1200x630; an article photo keeps its own real size.
  if (sized) og.push(['og:image:width', '1200'], ['og:image:height', '630']);
  const twitter = [
    ['twitter:card', 'summary_large_image'],
    ['twitter:title', title],
    ['twitter:description', description],
    ['twitter:image', image]
  ];
  return [
    ...og.map(([property, content]) => `<meta property="${property}" content="${escapeHtml(content)}">`),
    ...twitter.map(([name, content]) => `<meta name="${name}" content="${escapeHtml(content)}">`)
  ].join('\n  ');
}

function rewriteHead(html, opts) {
  const { title, description, image, url, english } = opts;
  let out = html;
  const fullTitle = escapeHtml(title);
  out = out.replace(/<title>[\s\S]*?<\/title>/i, `<title>${fullTitle}</title>`);
  out = out.replace(/<meta\s+name="description"[^>]*>/i, `<meta name="description" content="${escapeHtml(description)}">`);
  if (!/<meta\s+name="description"/i.test(out)) {
    out = out.replace(/<\/title>/i, `</title>\n  <meta name="description" content="${escapeHtml(description)}">`);
  }
  out = out.replace(/<html[^>]*>/i, `<html lang="${english ? 'en' : 'ar'}" dir="${english ? 'ltr' : 'rtl'}">`);
  const injected = `${metaTags(opts)}\n  <link rel="canonical" href="${escapeHtml(url)}">\n</head>`;
  out = out.replace(/<\/head>/i, injected);
  return out;
}

/**
 * Audio needs byte ranges so a player can seek, and Safari refuses a file that has none.
 * Static assets answer a Range request with the whole file, so the slices are cut here.
 */
async function serveAudio(request, env) {
  const response = await env.ASSETS.fetch(request);
  const type = response.headers.get('content-type') || '';
  // The site falls back to index.html for anything missing; an audio address must not answer with a page.
  if (!type.startsWith('audio/') && !type.includes('application/json')) {
    return new Response('Not found', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  }
  if (type.includes('application/json')) return response;
  const buffer = await response.arrayBuffer();
  const total = buffer.byteLength;
  const headers = new Headers(response.headers);
  headers.set('accept-ranges', 'bytes');
  headers.set('cache-control', 'public, max-age=86400');
  const range = request.headers.get('range');
  const parsed = range ? /^bytes=(\d*)-(\d*)$/.exec(range.trim()) : null;
  if (!parsed) return new Response(buffer, { status: response.status, headers });
  const start = parsed[1] ? parseInt(parsed[1], 10) : 0;
  const end = Math.min(parsed[2] ? parseInt(parsed[2], 10) : total - 1, total - 1);
  if (Number.isNaN(start) || start > end || start >= total) {
    return new Response(null, { status: 416, headers: { 'content-range': `bytes */${total}` } });
  }
  const slice = buffer.slice(start, end + 1);
  headers.set('content-range', `bytes ${start}-${end}/${total}`);
  headers.set('content-length', String(slice.byteLength));
  return new Response(slice, { status: 206, headers });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/audio/')) return serveAudio(request, env);
    const response = await env.ASSETS.fetch(request);
    const type = response.headers.get('content-type') || '';
    if (!type.includes('text/html')) return response;

    const match = url.pathname.match(/^\/(en\/)?news\/([^/]+)\/?$/);
    const english = Boolean(match && match[1]);
    let opts = null;

    if (match) {
      const id = decodeURIComponent(match[2]);
      const index = await articles(env);
      const item = index.get(id);
      if (item) {
        const title = (english ? item.titleEn : item.titleAr) || item.titleAr || SITE_NAME_AR;
        const description = truncate((english ? item.descriptionEn : item.descriptionAr) || item.descriptionAr || '', 190);
        const canonical = `${url.origin}${english ? '/en' : ''}/news/${encodeURIComponent(id)}`;
        opts = {
          title,
          description: description || (english ? SITE_NAME_EN : SITE_NAME_AR),
          image: absolute(url.origin, item.image),
          sized: !item.image,
          url: canonical,
          english,
          article: true
        };
      }
    }

    if (!opts) {
      const english = url.pathname === '/en' || url.pathname.startsWith('/en/');
      opts = {
        title: english ? SITE_NAME_EN : SITE_NAME_AR,
        description: english
          ? 'Land Transport Regulatory Authority of the Arab Republic of Egypt.'
          : 'جهاز تنظيم النقل البري الداخلي والدولي - جمهورية مصر العربية',
        image: absolute(url.origin, DEFAULT_IMAGE),
        sized: true,
        url: url.origin + url.pathname,
        english,
        article: false
      };
    }

    const html = rewriteHead(await response.text(), opts);
    const headers = new Headers(response.headers);
    headers.delete('content-length');
    headers.delete('etag');
    headers.set('content-type', 'text/html; charset=utf-8');
    headers.set('cache-control', 'public, max-age=300');
    return new Response(html, { status: response.status, headers });
  }
};
