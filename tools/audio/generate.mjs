#!/usr/bin/env node
/**
 * Generates the stored read-aloud audio for every news article, in both languages.
 *
 * For each article it writes two files:
 *   public/audio/<lang>/<id>.mp3    the narration
 *   public/audio/<lang>/<id>.json   the same words with their start and end times
 *
 * The spoken text is built exactly the way the page renders it (title, then the body
 * paragraph by paragraph), so the timings line up with the words on screen.
 *
 * Usage:
 *   AZURE_SPEECH_KEY=... AZURE_SPEECH_REGION=... node tools/audio/generate.mjs
 *   node tools/audio/generate.mjs --dry-run          # show what would be generated
 *   node tools/audio/generate.mjs --only 1115 --force
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const DATA = path.join(ROOT, 'public/data');
const OUT = path.join(ROOT, 'public/audio');

const argv = process.argv.slice(2);
const flag = name => argv.includes('--' + name);
const value = (name, fallback) => {
  const at = argv.indexOf('--' + name);
  return at >= 0 && argv[at + 1] ? argv[at + 1] : fallback;
};

const dryRun = flag('dry-run');
const force = flag('force');
const only = value('only', '');
const key = process.env.AZURE_SPEECH_KEY || value('key', '');
const region = process.env.AZURE_SPEECH_REGION || value('region', '');
const voiceAr = value('voice-ar', 'ar-EG-SalmaNeural');
const voiceEn = value('voice-en', 'en-GB-SoniaNeural');

const read = file => JSON.parse(fs.readFileSync(path.join(DATA, file), 'utf8'));

/** The same cleaning the page applies before it renders an article body. */
function blocks(value) {
  if (typeof value !== 'string' || !value.trim()) return [];
  const normalized = value
    .replace(/\r\n?/g, '\n')
    .replace(/[=\u2013\u2014_-]{3,}/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/ ?\* ?/g, '\n* ')
    .replace(/\n{2,}/g, '\n');
  const out = [];
  for (const raw of normalized.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    out.push({ bullet: /^[-*\u2022]\s+/.test(line), text: line.replace(/^[-*\u2022]\s+/, '') });
  }
  return out;
}

const words = text => text.split(/\s+/).filter(Boolean);

function clean(value) {
  return typeof value === 'string' ? value.replace(/[=\u2013\u2014_-]{3,}/g, ' ').replace(/\s+/g, ' ').trim() : '';
}

function collect(site, content) {
  const fromContent = Array.isArray(content?.news) ? content.news : [];
  const fromSite = Array.isArray(site?.['/api/News/GetAll/1']?.data) ? site['/api/News/GetAll/1'].data : [];
  return [...fromContent, ...fromSite];
}

function articles() {
  const arSite = read('site-data.json');
  const enSite = read('site-data.en.json');
  const arContent = read('content.json');
  const enContent = read('content.en.json');
  const ar = collect(arSite, arContent);
  const en = collect(enSite, enContent);
  const byId = new Map();
  for (const item of ar) {
    const id = String(item?.id ?? '').trim();
    if (!id) continue;
    const twin = en.find(x => String(x?.id ?? '').trim() === id) || {};
    byId.set(id, {
      id,
      ar: { title: clean(item.titleAr), body: item.descriptionAr },
      en: { title: clean(twin.titleAr) || clean(item.titleEn), body: twin.descriptionAr || item.descriptionEn }
    });
  }
  return [...byId.values()];
}

/** The words the page shows, in order, and the single text that reads them aloud. */
function spoken(article) {
  const titleWords = words(article.title || '');
  const bodyBlocks = blocks(article.body);
  const bodyWords = bodyBlocks.flatMap(block => words(block.text));
  const flat = [...titleWords, ...bodyWords];
  return { flat, text: flat.join(' ') };
}

/** Start and end character offsets of every word in the spoken text. */
function offsets(flat) {
  const spans = [];
  let at = 0;
  for (const word of flat) {
    spans.push({ start: at, end: at + word.length });
    at += word.length + 1;
  }
  return spans;
}

/** The sentences the player steps through, by word index, using the same rule as the page. */
function sentences(flat) {
  const out = [];
  let start = 0;
  for (let i = 0; i < flat.length; i++) {
    const closes = /[.!?؟]$/.test(flat[i]) || i - start >= 34;
    if (closes || i === flat.length - 1) { out.push({ start, end: i + 1 }); start = i + 1; }
  }
  return out;
}

async function synthesize(text, voice) {
  const sdk = await import('microsoft-cognitiveservices-speech-sdk');
  const config = sdk.SpeechConfig.fromSubscription(key, region);
  config.speechSynthesisVoiceName = voice;
  config.speechSynthesisOutputFormat = sdk.SpeechSynthesisOutputFormat.Audio24Khz48KBitrateMonoMp3;
  const synthesizer = new sdk.SpeechSynthesizer(config, null);
  const boundaries = [];
  synthesizer.wordBoundary = (_sender, event) => {
    if (!event) return;
    boundaries.push({
      textOffset: Number(event.textOffset ?? 0),
      length: Number(event.length ?? 0),
      audioOffset: Number(event.audioOffset ?? 0) / 10000, // 100-ns ticks to ms
      duration: Number(event.duration ?? 0) / 10000
    });
  };
  const result = await new Promise((resolve, reject) => {
    synthesizer.speakTextAsync(text, resolve, reject);
  });
  synthesizer.close();
  if (!result || result.reason !== sdk.ResultReason.SynthesizingAudioCompleted) {
    const detail = result?.errorDetails || result?.reason || 'no audio';
    throw new Error(String(detail));
  }
  return { audio: Buffer.from(result.audioData), boundaries, durationMs: Number(result.audioDuration ?? 0) / 10000 };
}

/** Attach a time to every word the page shows, from the engine's own boundaries. */
function withTimes(flat, boundaries, durationMs) {
  const spans = offsets(flat);
  const timed = flat.map(() => null);
  for (const boundary of boundaries) {
    // Which of our words does this boundary start inside?
    let index = spans.findIndex(span => boundary.textOffset >= span.start && boundary.textOffset <= span.end);
    if (index < 0) index = spans.findIndex(span => span.start >= boundary.textOffset);
    if (index < 0) continue;
    if (timed[index] === null) timed[index] = { start: boundary.audioOffset, end: boundary.audioOffset + boundary.duration };
  }
  // Words the engine skipped keep their neighbours' shape, so the highlight never jumps backwards.
  let last = 0;
  for (let i = 0; i < timed.length; i++) {
    if (timed[i]) { last = i; continue; }
    const next = timed.slice(i + 1).find(Boolean);
    const start = timed[last] ? timed[last].end : 0;
    const end = next ? next.start : Math.max(start, durationMs);
    timed[i] = { start, end: Math.max(start + 40, end) };
  }
  return timed;
}

async function main() {
  const list = articles();
  if (!list.length) { console.error('No articles found in the site data.'); process.exit(1); }
  if (only) {
    const keep = new Set(String(only).split(',').map(x => x.trim()));
    list.splice(0, list.length, ...list.filter(a => keep.has(a.id)));
  }
  if (dryRun) {
    let totalBytes = 0;
    for (const article of list) {
      for (const lang of ['ar', 'en']) {
        const text = spoken(article[lang] || {});
        const minutes = text.flat.length / 150; // about 150 words a minute
        const bytes = Math.round(minutes * 60 * 48000 / 8);
        totalBytes += bytes;
        console.log(`${lang}/${article.id}  ${text.flat.length} words  ~${minutes.toFixed(1)} min  ~${(bytes / 1048576).toFixed(2)} MB`);
      }
    }
    console.log(`Total ~${(totalBytes / 1048576).toFixed(1)} MB for ${list.length} articles in both languages.`);
    return;
  }
  if (!key || !region) {
    console.error('Missing Azure Speech credentials. Set AZURE_SPEECH_KEY and AZURE_SPEECH_REGION, or pass --key and --region.');
    process.exit(2);
  }
  let made = 0, skipped = 0, failed = 0;
  for (const article of list) {
    for (const lang of ['ar', 'en']) {
      const source = article[lang];
      const { flat, text } = spoken(source || {});
      if (!flat.length) { skipped++; continue; }
      const dir = path.join(OUT, lang);
      const mp3 = path.join(dir, article.id + '.mp3');
      const json = path.join(dir, article.id + '.json');
      if (!force && fs.existsSync(mp3) && fs.existsSync(json)) { skipped++; continue; }
      const voice = lang === 'ar' ? voiceAr : voiceEn;
      try {
        const { audio, boundaries, durationMs } = await synthesize(text, voice);
        const timed = withTimes(flat, boundaries, durationMs);
        const sentenceTimes = sentences(flat).map(s => ({ start: timed[s.start]?.start ?? 0, end: timed[s.end - 1]?.end ?? 0 }));
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(mp3, audio);
        fs.writeFileSync(json, JSON.stringify({
          id: article.id,
          lang,
          voice,
          durationMs: Math.round(durationMs),
          words: flat.map((w, i) => ({ w, s: Math.round(timed[i].start), e: Math.round(timed[i].end) })),
          sentences: sentenceTimes
        }));
        made++;
        console.log(`wrote ${lang}/${article.id}.mp3  ${(audio.length / 1048576).toFixed(2)} MB  ${(durationMs / 1000).toFixed(0)}s`);
      } catch (error) {
        failed++;
        console.error(`failed ${lang}/${article.id}: ${error.message}`);
      }
    }
  }
  console.log(`done: ${made} generated, ${skipped} skipped, ${failed} failed`);
  if (failed) process.exit(1);
}

main().catch(error => { console.error(error); process.exit(1); });
