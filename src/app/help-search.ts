export type ChatLink = { label: string; router?: string; fragment?: string; href?: string; ask?: string; heading?: string };
export type ChatAnswer = { text: string; links: ChatLink[]; nextService?: string };
type Group = 'ركاب' | 'بضائع';
type Kind = 'card' | 'branch' | 'renewal' | 'operating' | 'approval' | 'company' | 'register';
type Service = {
  title: string; summary?: string; requirements?: string[];
  fees?: { label: string; amount: string }[]; feeNote?: string; feePending?: boolean; basis?: string;
};
type Contact = { address?: string; secondAddress?: string; phone?: string; email?: string };
type Faq = { id: number; titleAr: string; descriptionAr: string };
export type LawRecord = { id: number; title: string; instrument?: string; reference?: string; file?: string; sourceUrl?: string };
export type GuidanceStep = { service: string; because: string };
export type GuidanceSituation = {
  id: string; ask: string; keywords: string[]; group?: string; text?: string;
  steps?: GuidanceStep[]; extra?: string; lawIds?: number[];
};
export type Guidance = { intro?: string; note?: string; groups?: string[]; situations?: GuidanceSituation[] };
export type HelpContent = {
  passengers?: Service[]; cargo?: Service[]; laws?: LawRecord[]; lawGuidance?: Guidance;
  suggestions?: Contact & { portalUrl?: string; portalName?: string };
};
export type HelpSite = { contact?: Contact; faq?: Faq[] };
type Entry = Service & { group: Group; kind: Kind; route: string; fragment: string };

export function normalizeArabic(value: string): string {
  return value.normalize('NFKC').replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06EDـ]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/[ىئ]/g, 'ي').replace(/ؤ/g, 'و').replace(/ة/g, 'ه')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ').toLowerCase().trim().replace(/\s+/g, ' ');
}

const terms = {
  fees: 'رسوم رسومها مصاريف مصاريفها تكلفه تكلفتها تمن ثمن سعر سعرها كام بكام كم بتكلف يكلف اسعار مقابل مجاني معفاه دفع هدفع ادفع بدفع',
  papers: 'مستندات مستند ورق اوراق اوراقه وثائق اشتراطات شروط متطلبات مطلوب لازمه محتاج يتطلب',
  passengers: 'ركاب اجره ميكروباص ميكروباصات مكروباص اتوبيس اتوبيسات باص باصات حافله حافلات تاكسي مواصلات سياحي',
  cargo: 'بضائع بضايع شحن بضاعه شاحنه شاحنات تريلا تريلات لوري نقلات نقل ثقيل تقيل حموله حمولات',
  card: 'بطاقه بطاقات كارت كرت كروت كارد',
  operation: 'تشغيل تشغيليه تشغيلها',
  branch: 'فرع فروع فرعه فروعكم فرعكم',
  renewal: 'تجديد اجدد يجدد جدد تجديدها تجديده',
  license: 'ترخيص تراخيص رخصه رخص تصاريح تصريح ترخيصه ترخيصها',
  approval: 'موافقه موافقات مبدئيه مسبقه',
  operating: 'مزاوله نشاط مزاوله',
  vehicle: 'تسيير مركبه مركبات عربيه عربيات سياره سيارات لوحه ملاكي',
  company: 'شركه شركات مؤسسه مؤسسات',
  establish: 'تاسيس اسس انشاء انشي افتح فتح تاسيسها',
  register: 'السجل سجل تجاري التجاري',
  add: 'اضافه اضيف اضيفه ضم',
  complaints: 'شكوي شكاوي شكواي شكوه شكاوه اشتكي بشتكي شكوتي تظلم تظلمات مقترح مقترحات اقتراح اقتراحات',
  servicePoints: 'منافذ منفذ مكاتب مكتب البريد بريد الاستثمار',
  where: 'فين وين اين مكان مكانه مكانكم عنوان عناوين عنوانكم مقر موقعه',
  contact: 'تواصل اتواصل اكلم اتصل اتصال رقم تليفون تلفون هاتف موبايل ايميل ميل بريدكم',
  hours: 'مواعيد ساعات ساعه دوام مواعيدكم بتفتح تقفل بتقفل بيقفل بيفتح',
  platform: 'منصه منصتكم بوابه',
  account: 'حساب اكونت تسجيل حسابي',
  meaning: 'يعني ايه تعريف ماهو ماهي',
  services: 'خدمات خدمه خدماتكم'
} as const;
type Concept = keyof typeof terms;
const dictionary = (Object.entries(terms) as [Concept, string][]).map(([name, words]) =>
  [name, new Set(normalizeArabic(words).split(' '))] as const);
const ignored = new Set(normalizeArabic('في من علي عن الي ما هي هو ده دي بتاع بتاعت انا احنا عايز عاوز عاوزه عايزه عاوزين ممكن ازاي كيف اعمل اسال طب طيب لو سمحت معلش حاجه انا عايز اعرف اقدر هل بردو كمان عشان عندكم عندكو عندك عندنا لكم دلوقتي دلوقت ضروري').split(' '));
function variants(word: string): string[] {
  const v = new Set([word]);
  for (const prefix of ['ال', 'وال', 'فال', 'بال', 'كال', 'عال', 'لل']) {
    if (word.startsWith(prefix) && word.length - prefix.length >= 3) v.add(word.slice(prefix.length));
  }
  if (/^[وبل]/.test(word) && word.length >= 5) v.add(word.slice(1));
  return [...v];
}

// Accept a single insertion, deletion, substitution or adjacent swap. Short words stay exact.
function oneEdit(a: string, b: string): boolean {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  if (a.length > b.length) return oneEdit(b, a);
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length !== b.length) return a.slice(i) === b.slice(i + 1);
  return a.slice(i + 1) === b.slice(i + 1) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
}
function concepts(normalized: string): Set<Concept> {
  const hits = new Set<Concept>();
  for (const token of normalized.split(' ')) {
    if (ignored.has(token) || token.length < 2) continue;
    const candidates = variants(token);
    // Prefer a literal match over stripping an attached Arabic article/preposition.
    const full = dictionary.filter(([, words]) => words.has(token));
    const exact = full.length ? full : dictionary.filter(([, words]) => candidates.some(w => words.has(w)));
    if (exact.length) { exact.forEach(([concept]) => hits.add(concept)); continue; }
    const fuzzy = dictionary.filter(([, words]) => candidates.some(w => w.length >= 4 && [...words].some(v => v.length >= 4 && oneEdit(w, v))));
    if (fuzzy.length === 1) hits.add(fuzzy[0][0]);
  }
  return hits;
}

function index(content: HelpContent): Entry[] {
  const groupEntries = (list: Service[] | undefined, group: Group, route: string): Entry[] => (list ?? []).map((record, i) => {
    const t = normalizeArabic(record.title);
    const kind: Kind = /بطاقه تشغيل/.test(t) ? 'card' : /ترخيص فرع/.test(t) ? 'branch' : /تجديد/.test(t) ? 'renewal' :
      /اضافه/.test(t) ? 'register' : /تاسيس/.test(t) ? 'company' : /موافقه/.test(t) ? 'approval' : 'operating';
    return { ...record, kind, group, route, fragment: 's' + i };
  });
  return [...groupEntries(content.passengers, 'ركاب', '/passengers'), ...groupEntries(content.cargo, 'بضائع', '/cargo')];
}
const contactLink: ChatLink = { label: 'تواصل مع الجهاز', router: '/contact' };
const servicesLink: ChatLink = { label: 'كل الخدمات', router: '/services' };
const complaintLink: ChatLink = { label: 'المقترحات والشكاوى', router: '/suggestions' };
const faqLink: ChatLink = { label: 'الأسئلة الشائعة', router: '/faq' };
const serviceLink = (s: Entry, label = 'صفحة الخدمة'): ChatLink => ({ label, router: s.route, fragment: s.fragment });
const entryKey = (s: Entry) => s.route + '#' + s.fragment;
const contactLinks = (c: Contact): ChatLink[] => [
  ...(c.phone ? [{ label: 'اتصال: ' + c.phone, href: 'tel:' + c.phone }] : []),
  ...(c.email ? [{ label: 'بريد: ' + c.email, href: 'mailto:' + c.email }] : [])
];
const items = (lines: string[]) => lines.map(x => '• ' + x).join('\n');

function answerService(s: Entry, fees: boolean, papers: boolean): ChatAnswer {
  const lines = [s.title];
  if (!fees && !papers && s.summary) lines.push(s.summary);
  if (papers || !fees) lines.push(s.requirements?.length
    ? 'المستندات والاشتراطات:\n' + items(s.requirements)
    : 'المستندات والاشتراطات غير مذكورة في بيانات هذه الخدمة على الموقع.');
  if (fees || !papers) {
    if (s.feePending) lines.push('المقابل المالي: قيد التحديث.');
    else if (s.fees?.length) lines.push('المقابل المالي:\n' + items(s.fees.map(f => f.label + ': ' + f.amount)));
    else lines.push('المقابل المالي غير مذكور في بيانات هذه الخدمة على الموقع.');
    if (s.feeNote) lines.push(s.feeNote);
  }
  if (s.basis) lines.push('الأساس: ' + s.basis);
  return { text: lines.join('\n\n'), links: [serviceLink(s), contactLink], nextService: entryKey(s) };
}

export const GUIDANCE_ID = '@laws';
export const GUIDANCE_TITLE = 'القوانين واللوائح: اعرف الخدمة المناسبة لحالتك';

const guidanceSituations = (content: HelpContent): GuidanceSituation[] =>
  (content.lawGuidance?.situations ?? []).filter(s => Boolean(s.id && s.ask));

function lawLinks(content: HelpContent, ids: number[] | undefined): ChatLink[] {
  return (ids ?? []).flatMap(id => {
    const law = content.laws?.find(l => l.id === id);
    return law ? [{ label: (law.instrument ?? law.title) + ' (القوانين)', router: '/laws', fragment: 'law-' + id }] : [];
  });
}

/** Every situation answer is assembled from the published service records and the laws list. */
function guidanceAnswerFor(situation: GuidanceSituation, content: HelpContent): ChatAnswer {
  const entries = index(content);
  const steps = (situation.steps ?? []).map(step => ({ step, entry: entries.find(e => entryKey(e) === step.service) }));
  const lines: string[] = [];
  if (situation.text) lines.push(situation.text);
  if (steps.length) {
    lines.push(steps.length > 1 ? 'الخدمات المنشورة لحالتك، والترتيب المقترح خطوة خطوة:' : 'الخدمة المنشورة لحالتك:');
    steps.forEach(({ step, entry }, i) => {
      const label = entry ? entry.title + ' (' + (entry.group === 'ركاب' ? 'نقل الركاب' : 'نقل البضائع') + ')' : step.service;
      lines.push(steps.length > 1 ? (i + 1) + ') ' + label + '\n' + step.because : label + '\n' + step.because);
    });
    const bases = [...new Set(steps.map(x => x.entry?.basis).filter((b): b is string => Boolean(b)))];
    if (bases.length) lines.push('الأساس المنشور لكل خدمة:\n' + items(bases));
  }
  if (situation.extra) lines.push(situation.extra);
  if (content.lawGuidance?.note) lines.push(content.lawGuidance.note);
  return {
    text: lines.join('\n\n'),
    links: [
      ...steps.flatMap(({ entry }) => entry ? [serviceLink(entry, (entry.group === 'ركاب' ? 'خدمة الركاب: ' : 'خدمة البضائع: ') + entry.title)] : []),
      ...lawLinks(content, situation.lawIds),
      { label: 'صفحة القوانين واللوائح', router: '/laws' },
      contactLink
    ]
  };
}

const situationLinks = (content: HelpContent): ChatLink[] => {
  const situations = guidanceSituations(content);
  const order = content.lawGuidance?.groups ?? [];
  const groups = [...order, ...new Set(situations.map(s => s.group ?? '').filter(g => !order.includes(g)))];
  const links: ChatLink[] = [];
  for (const group of groups) {
    const inGroup = situations.filter(s => (s.group ?? '') === group);
    if (!inGroup.length) continue;
    if (group) links.push({ label: group, heading: group });
    links.push(...inGroup.map(s => ({ label: s.ask, ask: s.id })));
  }
  return links;
};

export function guidanceOverview(content: HelpContent): ChatAnswer | undefined {
  const situations = guidanceSituations(content);
  if (!content.lawGuidance || !situations.length) return undefined;
  const lines = [content.lawGuidance.intro ?? '', content.lawGuidance.note ?? ''].filter(Boolean);
  return {
    text: lines.join('\n\n'),
    links: [...situationLinks(content), { label: 'صفحة القوانين واللوائح', router: '/laws' }]
  };
}

/** Shown when someone describes a situation that matches no published case, so the list is never a dead end. */
export function guidanceClarify(content: HelpContent): ChatAnswer | undefined {
  const situations = guidanceSituations(content);
  if (!situations.length) return undefined;
  return {
    text: 'مش لاقي حالة مطابقة لوصفك. اختار أقرب حالة من اللي تحت، أو اكتب تفاصيل أكتر: نوع النقل (ركاب ولا بضائع)، مركبة ولا شركة، وأول مرة ولا تجديد.',
    links: [...situationLinks(content), { label: 'صفحة القوانين واللوائح', router: '/laws' }]
  };
}

export function answerGuidance(id: string, content: HelpContent): { question: string; answer: ChatAnswer } | undefined {
  const situation = guidanceSituations(content).find(s => s.id === id);
  return situation ? { question: situation.ask, answer: guidanceAnswerFor(situation, content) } : undefined;
}

// Whole phrases only: a bare "عايز" or "مش" is not enough to treat a question as a situation.
const situationMarkers = ['مش عارف', 'معرفش', 'مش فاهم', 'مش متاكد', 'محتار', 'عندي', 'معايا', 'عايز اشغل',
  'عايز افتح', 'عايز اسس', 'عايز اعمل شركه', 'لسه ببدا', 'اول مره', 'ابدا منين', 'ازاي ابدا', 'انهي خدمه',
  'انهي ترخيص', 'ايه المطلوب مني', 'قرب يخلص', 'قربت تخلص', 'قرب ينتهي', 'هيخلص'].map(marker => normalizeArabic(marker));

/** Picks the published situation that best matches a free-text description, if any. */
export function matchGuidance(question: string, content: HelpContent): GuidanceSituation | undefined {
  const q = normalizeArabic(question);
  if (!q) return undefined;
  const marked = situationMarkers.some(marker => q.includes(marker));
  let best: { situation: GuidanceSituation; hits: number; weight: number } | undefined;
  for (const situation of guidanceSituations(content)) {
    let hits = 0;
    let weight = 0;
    for (const keyword of situation.keywords) {
      const phrase = normalizeArabic(keyword);
      if (phrase && q.includes(phrase)) { hits += 1; weight += phrase.length; }
    }
    // The longest matching phrases are the most specific, so they decide between similar cases.
    if (!hits) continue;
    if (!best || weight > best.weight || (weight === best.weight && hits > best.hits)) best = { situation, hits, weight };
  }
  if (!best) return undefined;
  return marked || best.hits >= 2 ? best.situation : undefined;
}

export function isSituationQuestion(question: string): boolean {
  const q = normalizeArabic(question);
  return situationMarkers.some(marker => q.includes(marker));
}

export type HelpServiceGroup = { label: string; services: { id: string; title: string }[] };
export function listHelpServices(content: HelpContent): HelpServiceGroup[] {
  const entries = index(content);
  const groups = (['ركاب', 'بضائع'] as const).map(group => ({
    label: 'خدمات نقل ' + (group === 'ركاب' ? 'الركاب' : 'البضائع'),
    services: entries.filter(s => s.group === group).map(s => ({ id: entryKey(s), title: s.title }))
  })).filter(g => g.services.length);
  const guidance = guidanceOverview(content);
  return guidance ? [{ label: 'القوانين واللوائح', services: [{ id: GUIDANCE_ID, title: GUIDANCE_TITLE }] }, ...groups] : groups;
}

export function selectHelpService(id: string, content: HelpContent): { question: string; answer: ChatAnswer } | undefined {
  if (id === GUIDANCE_ID) {
    const overview = guidanceOverview(content);
    return overview ? { question: GUIDANCE_TITLE, answer: overview } : undefined;
  }
  const entry = index(content).find(s => entryKey(s) === id);
  if (!entry) return undefined;
  return { question: entry.title + ' (' + (entry.group === 'ركاب' ? 'نقل الركاب' : 'نقل البضائع') + ')', answer: answerService(entry, false, false) };
}

export function answerHelp(question: string, content: HelpContent, site: HelpSite, prior?: string): ChatAnswer {
  const normalized = normalizeArabic(question).slice(0, 500);
  const tags = concepts(normalized);
  const has = (...k: Concept[]) => k.some(x => tags.has(x));
  const all = index(content);
  const c = site.contact ?? {};
  const faq = (id: number) => site.faq?.find(x => x.id === id)?.descriptionAr.trim();
  const fee = has('fees'), docs = has('papers');
  const cargo = has('cargo'), pax = has('passengers');
  const group: Group | undefined = cargo === pax ? undefined : cargo ? 'بضائع' : 'ركاب';
  const requestedBranchLicense = has('branch') && !has('servicePoints') &&
    (has('establish','license','operating') || (!has('where') && (has('company') || group || fee || docs)));

  if (has('complaints') && (content.suggestions || c.email || c.phone)) {
    const options = content.suggestions ?? c;
    const lines = ['يمكنك تقديم شكوى أو مقترح من صفحة المقترحات والشكاوى. النموذج يفتح برنامج البريد على جهازك لتُرسل الرسالة بنفسك.'];
    if (options.email) lines.push('البريد: ' + options.email);
    if (options.phone) lines.push('الهاتف: ' + options.phone);
    const portal = content.suggestions?.portalUrl;
    if (portal) lines.push('أو قدّم الشكوى عبر ' + (content.suggestions?.portalName ?? 'منظومة الشكاوى الحكومية') + '.');
    return { text: lines.join('\n'), links: [complaintLink, ...contactLinks(options), ...(portal ? [{ label: 'منظومة الشكاوى الحكومية', href: portal }] : [])] };
  }
  if (has('hours') && faq(10) && (!has('card','renewal','license','papers','fees') || has('where','contact'))) {
    return { text: 'مواعيد العمل المنشورة في الأسئلة الشائعة:\n' + faq(10), links: [faqLink, contactLink] };
  }
  if (!requestedBranchLicense && (has('servicePoints') || has('branch') || has('where') && !has('card','license','platform','renewal','company'))) {
    const lines: string[] = [];
    if (has('servicePoints') && faq(19)) lines.push('منافذ الخدمة بحسب الأسئلة الشائعة:\n' + faq(19));
    if (c.address) lines.push('عنوان مقر الجهاز: ' + c.address.replace(/ـ/g, '').replace(/\s+/g, ' '));
    if (c.secondAddress) lines.push('عنوان إضافي منشور: ' + c.secondAddress);
    if (has('branch','servicePoints')) lines.push('الموقع لا يعرض قائمة بعناوين الفروع أو المكاتب. يمكنك التواصل مع الجهاز للتأكد من أقرب منفذ مناسب.');
    if (has('branch') && !has('servicePoints') && faq(19)) lines.push('منافذ الخدمة بحسب الأسئلة الشائعة:\n' + faq(19));
    if (lines.length) return { text: lines.join('\n\n'), links: [contactLink, ...contactLinks(c), ...(faq(19) ? [faqLink] : [])] };
  }
  if (has('contact') && (c.phone || c.email) && !has('card','license','company','vehicle','renewal','register','papers')) {
    return { text: ['بيانات التواصل المنشورة:', c.phone && 'الهاتف: ' + c.phone, c.email && 'البريد: ' + c.email].filter(Boolean).join('\n'), links: [contactLink, ...contactLinks(c)] };
  }
  if (has('platform') && has('account')) return {
    text: 'يوجد على الموقع فيديو «طريقة عمل حساب على المنصة». افتح صفحة الخبر واضغط «شاهد الفيديو».',
    links: [{ label: 'فيديو طريقة عمل حساب على المنصة', router: '/news/1114' }, faqLink]
  };
  if (has('platform') && !fee && !docs && !has('card','license','branch','renewal','approval') && faq(15)) {
    return { text: faq(15)!, links: [faqLink] };
  }
  if (has('card') && has('meaning') && !fee && !docs && !group && faq(18)) return { text: faq(18)!, links: [faqLink, servicesLink] };

  if (!fee && !docs && !has('complaints', 'hours', 'contact', 'branch', 'servicePoints', 'where', 'platform', 'account')) {
    const situation = matchGuidance(question, content);
    if (situation) return guidanceAnswerFor(situation, content);
  }

  let kind: Kind | undefined;
  if (requestedBranchLicense) kind = 'branch';
  else if (has('register') && (has('add','operating','company') || fee || docs)) kind = 'register';
  else if (has('company') && has('establish')) kind = 'company';
  else if (has('card') || (has('operation') && has('license'))) kind = 'card';
  else if (has('renewal')) kind = 'renewal';
  else if (has('approval') && (has('license','vehicle') || group)) kind = 'approval';
  else if ((has('operating') && has('license','company','services')) || (has('license') && has('company'))) kind = 'operating';
  else if (has('license') && has('vehicle')) kind = 'approval';
  if (kind) {
    const matches = all.filter(s => s.kind === kind && (!group || s.group === group));
    if (matches.length === 1) return answerService(matches[0], fee, docs);
    if (matches.length > 1) return {
      text: 'هل تقصد خدمة نقل الركاب أم نقل البضائع؟ اكتب نوع النقل، أو افتح صفحة الخدمة المناسبة:',
      links: matches.map(s => serviceLink(s, 'نقل ' + s.group + ': ' + s.title)), nextService: '@' + [kind, fee ? 'fees' : '', docs ? 'papers' : ''].join(':')
    };
  }
  if (prior?.startsWith('@') && group && !kind && !has('license','services','register','vehicle','company')) {
    const [pendingKind, pendingFee, pendingDocs] = prior.slice(1).split(':');
    const selected = all.find(s => s.kind === pendingKind && s.group === group);
    if (selected) return answerService(selected, fee || (!docs && !!pendingFee), docs || (!fee && !!pendingDocs));
  }
  if ((fee || docs) && !kind && !group && !has('license','services','register','vehicle','company','operating','platform')) {
    const selected = all.find(s => entryKey(s) === prior);
    if (selected) return answerService(selected, fee, docs);
  }
  if (all.length && (fee || docs || has('services','license') || group)) {
    const licenseKinds: Kind[] = ['operating', 'approval', 'renewal', 'branch'];
    const list = all.filter(s => (!group || s.group === group) && (!has('license') || licenseKinds.includes(s.kind)));
    const lines = [fee || docs ? 'الرسوم والمستندات تختلف حسب نوع الخدمة. اختر الخدمة المقصودة أو اكتب اسمها:' : 'هذه الخدمات المنشورة على الموقع. اختر خدمة أو اكتب اسمها:'];
    return { text: lines.join('\n'), links: [...list.map(s => serviceLink(s, (group ? '' : 'نقل ' + s.group + ': ') + s.title)), servicesLink] };
  }
  if (/(?:ما هو|ماهو|ايه هو|تعريف|دور) جهاز/.test(normalized) && faq(8)) return { text: faq(8)!, links: [faqLink] };
  if (isSituationQuestion(question)) {
    const clarify = guidanceClarify(content);
    if (clarify) return clarify;
  }
  return { text: 'لا أجد إجابة مؤكدة لهذا السؤال في البيانات المنشورة. جرّب اسم الخدمة ونوع النقل (ركاب أو بضائع)، أو تواصل مع الجهاز للتأكد.', links: [servicesLink, faqLink, complaintLink, contactLink] };
}
