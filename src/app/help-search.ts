/** English labels for the assistant's own chrome when the visitor is on /en; Arabic stays the default. */
let englishHelp = false;
export function setHelpLanguage(en: boolean): void { englishHelp = en; }
const L = (ar: string): string => (englishHelp ? HELP_EN[ar] ?? ar : ar);
const HELP_EN: Record<string, string> = {
  "المقابل المالي: قيد التحديث.": "The financial consideration: being updated.",
  "المقابل المالي:\n": "The financial consideration:\n",
  "المقابل المالي غير مذكور في بيانات هذه الخدمة على الموقع.": "The financial consideration is not stated in this service's data on the site.",
  "الأساس: ": "Basis: ",
  "الخدمات المنشورة لحالتك، والترتيب المقترح خطوة خطوة:": "The published services for your situation, in the suggested step-by-step order:",
  "الخدمة المنشورة لحالتك:": "The published service for your situation:",
  "الأساس المنشور لكل خدمة:\n": "The published basis for each service:\n",
  "القوانين المنشورة على الموقع:\n": "The laws published on the site:\n",
  "أسئلة توضيحية:\n": "Clarifying questions:\n",
  "مسارات بديلة:\n": "Alternative paths:\n",
  "المستندات والاشتراطات:\n": "Documents and requirements:\n",
  "البيانات المطلوبة:\n": "Data required:\n",
  "الرسوم المنشورة:\n": "Published fees:\n",
  "الرسوم: غير مذكورة في بيانات الخدمة على الموقع.": "Fees: not stated in the service data on the site.",
  "مش لاقي حالة مطابقة لوصفك. اختار أقرب حالة من اللي تحت، أو اكتب تفاصيل أكتر: نوع النقل (ركاب ولا بضائع)، مركبة ولا شركة، وأول مرة ولا تجديد.": "I cannot find a matching case for your description. Pick the closest case below, or add more detail: the type of transport (passengers or freight), a vehicle or a company, and first time or renewal.",
  "البريد: ": "Email: ",
  "الهاتف: ": "Phone: ",
  "أو قدّم الشكوى عبر ": "Or submit the complaint through ",
  "منظومة الشكاوى الحكومية": "the government complaints system",
  "مواعيد العمل المنشورة في الأسئلة الشائعة:\n": "Working hours published in the FAQ:\n",
  "منافذ الخدمة بحسب الأسئلة الشائعة:\n": "Service outlets according to the FAQ:\n",
  "عنوان مقر الجهاز: ": "Authority headquarters address: ",
  "عنوان إضافي منشور: ": "Another published address: ",
  "الموقع لا يعرض قائمة بعناوين الفروع أو المكاتب. يمكنك التواصل مع الجهاز للتأكد من أقرب منفذ مناسب.": "The site does not show a list of branch or office addresses. You can contact the Authority to confirm the nearest suitable outlet.",
  "بيانات التواصل المنشورة:": "Published contact details:",
  "يوجد على الموقع فيديو «طريقة عمل حساب على المنصة». افتح صفحة الخبر واضغط «شاهد الفيديو».": "The site has a video «طريقة عمل حساب على المنصة» (how to create an account on the platform). Open the news page and press «شاهد الفيديو» (watch the video).",
  "هل تقصد خدمة نقل الركاب أم نقل البضائع؟ اكتب نوع النقل، أو افتح صفحة الخدمة المناسبة:": "Do you mean the passenger transport service or the freight transport service? Write the type of transport, or open the right service page:",
  "نقل ": "Transport ",
  "لا أجد إجابة مؤكدة لهذا السؤال في البيانات المنشورة. جرّب اسم الخدمة ونوع النقل (ركاب أو بضائع)، أو تواصل مع الجهاز للتأكد.": "I cannot find a confirmed answer to this question in the published data. Try the service name and the type of transport (passengers or freight), or contact the Authority to confirm.",
  "نقل الركاب": "Passenger transport",
  "نقل البضائع": "Freight transport",
  "يمكنك تقديم شكوى أو مقترح من صفحة المقترحات والشكاوى. النموذج يفتح برنامج البريد على جهازك لتُرسل الرسالة بنفسك.": "You can submit a complaint or a suggestion from the suggestions and complaints page. The form opens your email program so you send the message yourself.",
  "فيديو طريقة عمل حساب على المنصة": "Video: how to create an account on the platform",
  "الرسوم والمستندات تختلف حسب نوع الخدمة. اختر الخدمة المقصودة أو اكتب اسمها:": "Fees and documents differ by type of service. Pick the service you mean or write its name:",
  "هذه الخدمات المنشورة على الموقع. اختر خدمة أو اكتب اسمها:": "These are the services published on the site. Pick a service or write its name:",
};

export type ChatLink = { label: string; router?: string; fragment?: string; href?: string; ask?: string; heading?: string };
export type ChatStep = { title: string; group?: string; why: string; router?: string; fragment?: string };
export type ChatAnswer = { text: string; links: ChatLink[]; steps?: ChatStep[]; outro?: string; legal?: string; nextService?: string };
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
  questions?: string[]; data?: string[]; documents?: string[]; fees?: string[];
  alternatives?: { when: string; then: string }[];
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

/** The same concepts in English, so a question on /en reaches the same published answer as its Arabic twin. */
const termsEn = {
  fees: 'fee fees cost costs price prices charge charges tariff paid pay payment free exempt',
  papers: 'document documents paper papers requirement requirements condition conditions needed required need',
  passengers: 'passenger passengers bus buses microbus minibus taxi taxis tourism tourist',
  cargo: 'cargo freight goods truck trucks lorry lorries trailer trailers shipment shipments haulage load loads',
  card: 'card cards',
  operation: 'operation operations operating operate running run',
  branch: 'branch branches office offices outlet outlets',
  renewal: 'renew renewal renewing renews extend extension',
  license: 'licence license licences licenses permit permits authorisation authorization',
  approval: 'approval approvals approve prior preliminary',
  operating: 'practise practice practising practicing activity activities',
  vehicle: 'vehicle vehicles car cars plate plates registration',
  company: 'company companies firm firms establishment',
  establish: 'establish establishing found founding open opening start starting set setting',
  register: 'register registry commercial',
  add: 'add adding addition include including',
  complaints: 'complaint complaints complain suggestion suggestions feedback grievance',
  servicePoints: 'outlet outlets office offices post mail',
  where: 'where location address headquarters situated',
  contact: 'contact call phone telephone email mail reach number',
  hours: 'hours timing schedule open close opening closing working',
  platform: 'platform portal',
  account: 'account signup sign register',
  meaning: 'meaning define definition',
  services: 'service services'
} as const;
const dictionaryEn = (Object.entries(termsEn) as [Concept, string][]).map(([name, words]) =>
  [name, new Set(words.split(' '))] as const);
const ignoredEn = new Set(('the a an of to in on for is are was were do does did i my me you your we our it its this that ' +
  'how what where when which who can could should would please want wants know get gets have has had with and or at from about ' +
  'there here am be been being will shall may might must not no yes so if then than too also just only very more most much many').split(' '));
const enStems = (w: string): string[] => {
  const v = new Set([w]);
  if (w.endsWith('ies') && w.length > 4) v.add(w.slice(0, -3) + 'y');
  if (w.endsWith('es') && w.length > 3) v.add(w.slice(0, -2));
  if (w.endsWith('s') && w.length > 3) v.add(w.slice(0, -1));
  if (w.endsWith('ing') && w.length > 5) { v.add(w.slice(0, -3)); v.add(w.slice(0, -3) + 'e'); }
  if (w.endsWith('ed') && w.length > 4) v.add(w.slice(0, -2));
  return [...v];
};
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
    if (token.length < 2) continue;
    if (/^[a-z]/.test(token)) {
      if (ignoredEn.has(token)) continue;
      const stems = enStems(token);
      for (const [concept, words] of dictionaryEn) if (stems.some(st => words.has(st))) hits.add(concept);
      continue;
    }
    if (ignored.has(token)) continue;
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
    const kind: Kind = /بطاقه تشغيل|operating card/i.test(t) ? 'card' : /ترخيص فرع|branch licen[cs]e/i.test(t) ? 'branch' : /تجديد|renew/i.test(t) ? 'renewal' :
      /اضافه|add/i.test(t) ? 'register' : /تاسيس|establish|found/i.test(t) ? 'company' : /موافقه|approval/i.test(t) ? 'approval' : 'operating';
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
/** Arabic keeps its published wording; the English site names the transport group in English. */
const groupPrefix = (group: string): string =>
  englishHelp ? (group === 'ركاب' ? 'Passenger transport' : 'Freight transport') : 'نقل ' + group;

function answerService(s: Entry, fees: boolean, papers: boolean): ChatAnswer {
  const lines = [s.title];
  if (!fees && !papers && s.summary) lines.push(s.summary);
  if (papers || !fees) lines.push(s.requirements?.length
    ? 'المستندات والاشتراطات:\n' + items(s.requirements)
    : 'المستندات والاشتراطات غير مذكورة في بيانات هذه الخدمة على الموقع.');
  if (fees || !papers) {
    if (s.feePending) lines.push(L('المقابل المالي: قيد التحديث.'));
    else if (s.fees?.length) lines.push(L('المقابل المالي:\n') + items(s.fees.map(f => f.label + ': ' + f.amount)));
    else lines.push(L('المقابل المالي غير مذكور في بيانات هذه الخدمة على الموقع.'));
    if (s.feeNote) lines.push(s.feeNote);
  }
  if (s.basis) lines.push(L('الأساس: ') + s.basis);
  return { text: lines.join('\n\n'), links: [serviceLink(s), contactLink], nextService: entryKey(s) };
}

const guidanceSituations = (content: HelpContent): GuidanceSituation[] =>
  (content.lawGuidance?.situations ?? []).filter(s => Boolean(s.id && s.ask));

/** Every situation answer is assembled from the published service records and the laws list. */
function guidanceAnswerFor(situation: GuidanceSituation, content: HelpContent): ChatAnswer {
  const entries = index(content);
  const resolved = (situation.steps ?? []).map(step => ({ step, entry: entries.find(e => entryKey(e) === step.service) }));
  const steps: ChatStep[] = resolved.filter(x => x.entry).map(({ step, entry }) => ({
    title: (entry as Entry).title,
    group: L((entry as Entry).group === 'ركاب' ? 'نقل الركاب' : 'نقل البضائع'),
    why: step.because,
    router: (entry as Entry).route,
    fragment: (entry as Entry).fragment
  }));
  const lines: string[] = [];
  if (situation.text) lines.push(situation.text);
  if (steps.length) lines.push(steps.length > 1 ? L('الخدمات المنشورة لحالتك، والترتيب المقترح خطوة خطوة:') : L('الخدمة المنشورة لحالتك:'));

  const legal: string[] = [];
  const bases = [...new Set(resolved.map(x => x.entry?.basis).filter((b): b is string => Boolean(b)))];
  if (bases.length) legal.push(L('الأساس المنشور لكل خدمة:\n') + items(bases));
  const laws = (situation.lawIds ?? []).flatMap(id => content.laws?.filter(l => l.id === id) ?? []);
  if (laws.length) legal.push(L('القوانين المنشورة على الموقع:\n') + items(laws.map(l => [l.instrument ?? l.title, l.title, l.reference].filter(Boolean).join(' — '))));
  if (content.lawGuidance?.note) legal.push(content.lawGuidance.note);

  const details: string[] = [];
  if (situation.extra) details.push(situation.extra);
  if (situation.questions?.length) details.push(L('أسئلة توضيحية:\n') + items(situation.questions));
  if (situation.alternatives?.length) {
    details.push(L('مسارات بديلة:\n') + items(situation.alternatives.map(a => a.when + ' ← ' + a.then)));
  }
  const documents = situation.documents?.length ? situation.documents : (resolved[0]?.entry?.requirements ?? []);
  if (documents.length) details.push(L('المستندات والاشتراطات:\n') + items(documents));
  if (situation.data?.length) details.push(L('البيانات المطلوبة:\n') + items(situation.data));
  const feeLines = situation.fees?.length ? situation.fees
    : resolved.flatMap(({ entry }) => {
      const options = (entry?.fees ?? []).map(f => f.label + ': ' + f.amount);
      return options.length ? [(entry as Entry).title + ' — ' + options.join(' · ')] : [];
    });
  if (feeLines.length) details.push(L('الرسوم المنشورة:\n') + items(feeLines));
  else if (resolved.length) details.push(L('الرسوم: غير مذكورة في بيانات الخدمة على الموقع.'));

  const first = resolved.find(x => x.entry)?.entry;
  return {
    text: lines.join('\n\n'),
    steps,
    outro: details.join('\n\n'),
    legal: legal.join('\n\n'),
    // Arabic keeps its existing case answers untouched; the English site also gets the clickable service links.
    links: englishHelp && first ? [serviceLink(first), contactLink] : []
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
    text: L('مش لاقي حالة مطابقة لوصفك. اختار أقرب حالة من اللي تحت، أو اكتب تفاصيل أكتر: نوع النقل (ركاب ولا بضائع)، مركبة ولا شركة، وأول مرة ولا تجديد.'),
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
  // English questions are matched on English keywords, where one long, specific phrase is enough.
  const english = !/[\u0600-\u06FF]/.test(question);
  // On the English site a visitor's wording that matches a case's own published question picks that case.
  if (english && q.length >= 10) {
    const own = guidanceSituations(content).find(s => {
      const a = normalizeArabic(s.ask ?? '');
      return a.length >= 10 && (q.includes(a) || a.includes(q));
    });
    if (own) return own;
  }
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
  const strong = best.hits >= 2 || (english && best.weight >= 10);
  return marked || strong ? best.situation : undefined;
}

export function isSituationQuestion(question: string): boolean {
  const q = normalizeArabic(question);
  return situationMarkers.some(marker => q.includes(marker));
}

export function answerHelp(question: string, content: HelpContent, site: HelpSite, prior?: string): ChatAnswer {
  const normalized = normalizeArabic(question).slice(0, 500);
  // On the English site an English question about a situation goes straight to that case's answer.
  const tags = concepts(normalized);
  // On the English site an English question about a situation goes to that case's answer, unless it asks
  // for a service detail (fees, documents, hours, contact) that the published service answer covers.
  const detailConcepts: Concept[] = ['fees', 'papers', 'hours', 'contact', 'where', 'complaints', 'servicePoints', 'platform', 'account', 'meaning', 'services'];
  if (!/[\u0600-\u06FF]/.test(question) && !detailConcepts.some(x => tags.has(x))) {
    const g = matchGuidance(question, content);
    if (g) return guidanceAnswerFor(g, content);
  }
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
    const lines = [L('يمكنك تقديم شكوى أو مقترح من صفحة المقترحات والشكاوى. النموذج يفتح برنامج البريد على جهازك لتُرسل الرسالة بنفسك.')];
    if (options.email) lines.push(L('البريد: ') + options.email);
    if (options.phone) lines.push(L('الهاتف: ') + options.phone);
    const portal = content.suggestions?.portalUrl;
    if (portal) lines.push(L('أو قدّم الشكوى عبر ') + (content.suggestions?.portalName ?? L('منظومة الشكاوى الحكومية')) + '.');
    return { text: lines.join('\n'), links: [complaintLink, ...contactLinks(options), ...(portal ? [{ label: L('منظومة الشكاوى الحكومية'), href: portal }] : [])] };
  }
  if (has('hours') && faq(10) && (!has('card','renewal','license','papers','fees') || has('where','contact'))) {
    return { text: L('مواعيد العمل المنشورة في الأسئلة الشائعة:\n') + faq(10), links: [faqLink, contactLink] };
  }
  if (!requestedBranchLicense && (has('servicePoints') || has('branch') || has('where') && !has('card','license','platform','renewal','company'))) {
    const lines: string[] = [];
    if (has('servicePoints') && faq(19)) lines.push(L('منافذ الخدمة بحسب الأسئلة الشائعة:\n') + faq(19));
    if (c.address) lines.push(L('عنوان مقر الجهاز: ') + c.address.replace(/ـ/g, '').replace(/\s+/g, ' '));
    if (c.secondAddress) lines.push(L('عنوان إضافي منشور: ') + c.secondAddress);
    if (has('branch','servicePoints')) lines.push(L('الموقع لا يعرض قائمة بعناوين الفروع أو المكاتب. يمكنك التواصل مع الجهاز للتأكد من أقرب منفذ مناسب.'));
    if (has('branch') && !has('servicePoints') && faq(19)) lines.push(L('منافذ الخدمة بحسب الأسئلة الشائعة:\n') + faq(19));
    if (lines.length) return { text: lines.join('\n\n'), links: [contactLink, ...contactLinks(c), ...(faq(19) ? [faqLink] : [])] };
  }
  if (has('contact') && (c.phone || c.email) && !has('card','license','company','vehicle','renewal','register','papers')) {
    return { text: [L('بيانات التواصل المنشورة:'), c.phone && L('الهاتف: ') + c.phone, c.email && L('البريد: ') + c.email].filter(Boolean).join('\n'), links: [contactLink, ...contactLinks(c)] };
  }
  if (has('platform') && has('account')) return {
    text: L('يوجد على الموقع فيديو «طريقة عمل حساب على المنصة». افتح صفحة الخبر واضغط «شاهد الفيديو».'),
    links: [{ label: L('فيديو طريقة عمل حساب على المنصة'), router: '/news/1114' }, faqLink]
  };
  if (has('platform') && !fee && !docs && !has('card','license','branch','renewal','approval') && faq(15)) {
    return { text: faq(15)!, links: [faqLink] };
  }
  if (has('card') && has('meaning') && !fee && !docs && !group && faq(18)) return { text: faq(18)!, links: [faqLink, servicesLink] };

  if (!fee && !docs && !has('complaints', 'hours', 'contact', 'servicePoints', 'platform', 'account')) {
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
      text: L('هل تقصد خدمة نقل الركاب أم نقل البضائع؟ اكتب نوع النقل، أو افتح صفحة الخدمة المناسبة:'),
      links: matches.map(s => serviceLink(s, groupPrefix(s.group) + ': ' + s.title)), nextService: '@' + [kind, fee ? 'fees' : '', docs ? 'papers' : ''].join(':')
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
    const lines = [fee || docs ? L('الرسوم والمستندات تختلف حسب نوع الخدمة. اختر الخدمة المقصودة أو اكتب اسمها:') : L('هذه الخدمات المنشورة على الموقع. اختر خدمة أو اكتب اسمها:')];
    return { text: lines.join('\n'), links: [...list.map(s => serviceLink(s, (group ? '' : groupPrefix(s.group) + ': ') + s.title)), servicesLink] };
  }
  if (/(?:ما هو|ماهو|ايه هو|تعريف|دور) جهاز/.test(normalized) && faq(8)) return { text: faq(8)!, links: [faqLink] };
  if (isSituationQuestion(question)) {
    const clarify = guidanceClarify(content);
    if (clarify) return clarify;
  }
  return { text: L('لا أجد إجابة مؤكدة لهذا السؤال في البيانات المنشورة. جرّب اسم الخدمة ونوع النقل (ركاب أو بضائع)، أو تواصل مع الجهاز للتأكد.'), links: [servicesLink, faqLink, complaintLink, contactLink] };
}
