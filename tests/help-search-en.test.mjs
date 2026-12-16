import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { matchGuidance, normalizeArabic } from '../src/app/help-search.ts';
const content = JSON.parse(readFileSync(new URL('../public/data/content.en.json', import.meta.url)));
const situations = content.lawGuidance.situations;
const ask = q => matchGuidance(q, content);
assert.ok(situations.length === 49, 'expected 49 situations, got ' + situations.length);
for (const s of situations) {
  const m = ask(s.ask);
  assert.equal(m?.id, s.id, `own ask did not route to itself: ${s.id} -> ${m?.id} (ask: ${s.ask})`);
}
const route = (q, id) => { const m = ask(q); assert.equal(m?.id, id, `${q} -> ${m?.id}`); };
route('my operating card expired', 'renew-card-cargo');
route('I want to work as a freight broker', 'freight-broker');
route('how much is the supervision fee for my route', 'line-supervision-fee');
route('the licence expired and I did not renew it', 'expired-license');
route('I have a car rental office', 'vehicle-rental');
route('I want to operate tourist buses', 'tourist-transport');
route('my application was rejected', 'rejected-request');
route('I want to work as a truck driver', 'driver-qualification');
route('I want to run trips outside my licensed routes', 'irregular-services');
route('company wants to operate a route between two governorates', 'line-operation-license');
const noArabic = [];
const walk = (o, p = '') => {
  if (o && typeof o === 'object') { for (const [k, v] of Object.entries(o)) walk(v, p + '/' + k); }
  else if (typeof o === 'string' && /[\u0600-\u06FF]/.test(o.replace(/«[^»]*»/g, ''))) noArabic.push(p + ' ' + o.slice(0, 60));
};
walk(content.lawGuidance);
assert.equal(noArabic.length, 0, 'untranslated Arabic outside legal quotes: ' + noArabic.join(' | '));
console.log('English help search: 49 situations route to themselves, extra phrasings pass, no untranslated text outside legal quotes');
import { answerHelp, setHelpLanguage } from '../src/app/help-search.ts';
setHelpLanguage(true);
const ans = answerHelp('my operating card expired', content, { contact: {}, faq: [] });
const all = [ans.text, ans.outro, ans.legal].join('\n');
for (const label of ['Clarifying questions', 'Published fees', 'Documents and requirements', 'The published basis for each service', 'The laws published on the site']) {
  assert.ok(all.includes(label), 'missing English label: ' + label);
}
assert.ok(!/أسئلة توضيحية|الرسوم المنشورة|المستندات والاشتراطات/.test(all), 'Arabic label left in the English assistant');
console.log('English assistant labels: English chrome verified');
