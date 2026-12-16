import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { answerGuidance, answerHelp, guidanceClarify, guidanceOverview, matchGuidance, normalizeArabic } from '../src/app/help-search.ts';
const content = JSON.parse(readFileSync(new URL('../public/data/content.json', import.meta.url)));
const exportData = JSON.parse(readFileSync(new URL('../public/data/site-data.json', import.meta.url)));
const site = { contact: exportData['/api/ContactUs'].data, faq: exportData['/api/FAQ/GetAllFAQ'].data };
const ask = (question, nextService) => answerHelp(question, content, site, nextService);
const verify = (question, page, fragment, expected, forbidden = '') => {
  const a = ask(question);
  assert.equal(a.links[0].router, page, question);
  assert.equal(a.links[0].fragment, fragment, question);
  assert.ok(a.text.includes(expected), `${question}\n${a.text}`);
  if (forbidden) assert.ok(!a.text.includes(forbidden), question);
};
assert.equal(normalizeArabic('أَوْرَاق البِطـاقَة وَالمسئول'), 'اوراق البطاقه والمسيول');
verify('بكام كرت تشغبل شاحنه؟', '/cargo', 's4', '150 جنيهًا', 'المستندات والاشتراطات');
verify('إيه الوِرق المطلوب عشان أطلّع بتاقة تشغيل ميكروباس؟', '/passengers', 's4', content.passengers[4].requirements[0], '5,000');
verify('مصاريف فتح فرع شركة شحن كام؟', '/cargo', 's3', '4,000 جنيه');
verify('فين فروعكم في اسكندريه؟', '/contact', undefined, 'الموقع لا يعرض قائمة بعناوين الفروع');
verify('إزاي اقدم شكوه؟', '/suggestions', undefined, 'البريد: ' + content.suggestions.email);
verify('عاوز اجدد رخصة عربيه نقل تقيل', '/cargo', 's6', '90 يومًا');
verify('كام كارت تشغيل أتوبيس؟', '/passengers', 's4', 'القيم المعروضة هي الحد الأقصى');
verify('فين أقرب منفذ خدمة؟', '/contact', undefined, 'مكاتب البريد');
verify('المقر فين؟', '/contact', undefined, 'العاصمة الادارية الجديدة');
verify('إيه مواعيد الشغل؟', '/faq', undefined, 'الساعة 8 صباحا');
verify('عايز افتح اكونت عالمنصه', '/news/1114', undefined, 'شاهد الفيديو');
verify('عايز اضيف نشاط نقل للسجل التجارى', '/cargo', 's1', '500 جنيه');
verify('هل عندكم وصفة كيك؟', '/services', undefined, 'لا أجد إجابة مؤكدة');
const choice = ask('كم رسوم بطاقة التشغيل؟');
assert.equal(choice.links.length, 2);
const selected = ask('شاحنات', choice.nextService);
assert.ok(selected.text.includes('150 جنيهًا'));
assert.ok(!selected.text.includes('المستندات والاشتراطات'));
assert.ok(ask('طب والورق؟', selected.nextService).text.includes(content.cargo[4].requirements[0]));
assert.ok(!ask('طب والورق؟', selected.nextService).text.includes('150 جنيهًا'));
// The assistant is for picking the situation only: its menu is the situation chips, never the service list.
const situationsOnly = guidanceOverview(content);
assert.equal(situationsOnly.links.filter(l => l.ask).length, content.lawGuidance.situations.length);
assert.ok(!situationsOnly.links.some(l => l.router && l.router !== '/laws'));
assert.ok(!situationsOnly.text.includes('اصدار بطاقة تشغيل لوسيلة نقل تعمل في النقل البري للركاب'));

// ---- القوانين واللوائح: situation guidance ----
const services = [...content.passengers.map((s, i) => ({ ...s, route: '/passengers', fragment: 's' + i })), ...content.cargo.map((s, i) => ({ ...s, route: '/cargo', fragment: 's' + i }))];
const record = id => services.find(s => s.route + '#' + s.fragment === id);
const situations = content.lawGuidance.situations;

// Every situation points at real published services and real published laws.
let quotesFromRecords = 0;
let quotesFromArticles = 0;
for (const situation of situations) {
  assert.ok(situation.ask && situation.keywords.length, situation.id);
  for (const step of situation.steps ?? []) {
    const service = record(step.service);
    assert.ok(service, `${situation.id} points at ${step.service}`);
    const published = [service.title, service.summary, ...(service.requirements ?? [])].filter(Boolean).join(' ');
    let anchored = 0;
    for (const quote of step.because.match(/«[^»]+»/g) ?? []) {
      const text = quote.slice(1, -1).trim();
      if (published.includes(text)) { quotesFromRecords += 1; anchored += 1; continue; }
      // A short quote may point at another situation's question, or name another published service.
      if (situations.some(other => other.ask.includes(text))) continue;
      if (services.some(other => other.title === text)) continue;
      // Anything else must be a legal quote, so the situation has to name the law it comes from.
      assert.ok((situation.lawIds ?? []).length, `${situation.id}: quote without a law: ${text}`);
      quotesFromArticles += 1;
    }
    // Every step is still anchored in its own published service record.
    assert.ok(anchored > 0 || (situation.lawIds ?? []).length, `${situation.id}: step not tied to its service: ${step.service}`);
  }
  for (const id of situation.lawIds ?? []) assert.ok(content.laws.some(l => l.id === id), `${situation.id}: law ${id}`);
}
assert.ok(quotesFromRecords > quotesFromArticles, 'most quotes should still be the service records own words');

// Every situation answers its own question when a visitor types it.
for (const situation of situations) {
  const matched = matchGuidance(situation.ask, content);
  assert.equal(matched && matched.id, situation.id, 'ask does not route to itself: ' + situation.id);
}

// The app-transport situation must stay honest about the published service list.
const appSituation = situations.find(s => s.id === 'app-passenger');
assert.ok(appSituation.text.includes('لا تعرض خدمة ترخيص مخصصة'));
for (const service of services) {
  const published = [service.title, service.summary, ...(service.requirements ?? [])].join(' ');
  assert.ok(!published.includes('تكنولوجيا المعلومات'), 'a published service now covers app transport: ' + service.title);
}

// Every published service is reachable from at least one situation, so no case is left out.
const covered = new Set(situations.flatMap(s => (s.steps ?? []).map(step => step.service)));
const published = services.map(s => s.route + '#' + s.fragment);
assert.deepEqual([...covered].sort(), [...published].sort());

// Overview lists every situation as a chip, grouped, and links the laws page.
const overview = guidanceOverview(content);
assert.equal(overview.links.filter(l => l.ask).length, situations.length);
const groupedIds = content.lawGuidance.groups.flatMap(group => situations.filter(s => s.group === group).map(s => s.id));
assert.deepEqual(overview.links.filter(l => l.ask).map(l => l.ask), groupedIds);
assert.deepEqual(overview.links.filter(l => l.heading).map(l => l.heading), content.lawGuidance.groups);
assert.ok(overview.text.includes(content.lawGuidance.intro));

// A description that fits no published case still lands on the situation list instead of a dead end.
const clarify = ask('عايز أفتح مشروع ومش عارف أبدأ منين');
assert.equal(clarify.text, guidanceClarify(content).text);
assert.equal(clarify.links.filter(l => l.ask).length, situations.length);
assert.equal(ask('عندي شكوى').links[0].router, '/suggestions');

// Each situation answers with its steps in order, each step linking its own service page,
// and the legal text kept behind the الاسترشاد toggle instead of printed under the steps.
for (const situation of situations) {
  const { question, answer } = answerGuidance(situation.id, content);
  assert.equal(question, situation.ask);
  const stepCount = (situation.steps ?? []).length;
  if (stepCount > 1) assert.ok(answer.text.includes('الترتيب المقترح خطوة خطوة'), situation.id);
  if (stepCount === 1) assert.ok(answer.text.includes('الخدمة المنشورة لحالتك:'), situation.id);
  assert.deepEqual(answer.steps.map(s => s.router + '#' + s.fragment), (situation.steps ?? []).map(s => s.service), situation.id);
  for (const step of answer.steps) assert.ok(step.title && step.why && step.group, situation.id);
  assert.deepEqual(answer.links, [], situation.id);
  assert.ok(!answer.text.includes('الأساس المنشور'), situation.id);
  assert.ok(!answer.text.includes(content.lawGuidance.note), situation.id);
  if (situation.extra) assert.ok((answer.outro ?? '').includes(situation.extra), situation.id);
  if (situation.questions?.length) assert.ok((answer.outro ?? '').includes('أسئلة توضيحية'), situation.id);
  if (situation.fees?.length) assert.ok((answer.outro ?? '').includes(situation.fees[0]), situation.id);
  for (const step of situation.steps ?? []) assert.ok(answer.legal.includes(record(step.service).basis), situation.id);
  assert.ok(answer.legal.includes(content.lawGuidance.note), situation.id);
  for (const id of situation.lawIds ?? []) {
    const law = content.laws.find(l => l.id === id);
    assert.ok(answer.legal.includes(law.title), situation.id);
  }
}
// Every situation carries the clarifying questions the bot asks before it settles on an answer.
for (const situation of situations) assert.ok((situation.questions ?? []).length >= 2, 'no clarifying questions: ' + situation.id);

// Real-world phrasings of the added cases still land on the right situation.
const phrasings = [
  ['طلع لي محضر مخالفه واتغرمت', 'violation-notice'],
  ['مفتشين الجهاز عايزين يشوفوا حسابات الشركه', 'inspection-visit'],
  ['الرخصه انتهت ومجدتهاش', 'expired-license'],
  ['بعت الشاحنه بتاعتي وعايز انقل الملكيه', 'transfer-vehicle-ownership'],
  ['عايز ألغي الترخيص', 'cancel-operating-license'],
  ['غيّرت عنوان الشركة', 'company-data-change'],
  ['عايز اغير سواق العربيه', 'change-driver'],
  ['الجهاز رفض طلبي', 'rejected-request'],
  ['عايز اعرف تعريفه الاجره', 'fare-tariff'],
  ['عندي عربيه وعايز اأجرها لشركه', 'lease-vehicle-to-carrier'],
  ['مقابل الاشراف على الخط كام', 'line-supervision-fee'],
  ['الجهاز طلب مني استكمال مستندات الطلب', 'complete-missing-documents'],
  ['وصلني انذار بوقف الترخيص', 'suspend-or-cancel-notice']
];
for (const [question, expected] of phrasings) {
  const matched = matchGuidance(question, content);
  assert.equal(matched && matched.id, expected, question);
}

assert.equal(answerGuidance('nope', content), undefined);

// Free-text descriptions in the user's own words route to the right situation.
const truck = ask('عندي عربية نقل ومش عارف أطلع ترخيص إيه');
assert.equal(truck.steps[0].router, '/cargo');
assert.equal(truck.steps[0].fragment, 's2');
assert.equal(truck.steps[1].title, 'الموافقة علي الترخيص');
assert.ok(truck.legal.includes(content.cargo[5].basis));
const company = ask('عايز أشغل شركة نقل');
assert.equal(company.steps[0].router, '/cargo');
assert.equal(company.steps[0].fragment, 's0');
const microbuss = ask('معايا ميكروباص وعايز أشغله بأجر');
assert.equal(microbuss.steps[0].router, '/passengers');
assert.equal(microbuss.steps[0].fragment, 's1');
assert.equal(matchGuidance('شكرا', content), undefined);
assert.equal(matchGuidance('فين الفروع', content), undefined);

console.log('Arabic help search: regression cases passed');
