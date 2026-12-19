/**
 * Language support. Arabic is the default and the source of truth; the English site lives under /en.
 * Every English string is a faithful translation of the Arabic one that is actually published —
 * nothing is added, and anything without a published Arabic original is left out rather than invented.
 */
export type Lang = 'ar' | 'en';

/** The language of a URL path: the English site lives under /en. */
export function langFromUrl(url: string): Lang {
  // A query string or fragment must not hide the /en prefix, or an English link with tracking
  // parameters would open the Arabic page.
  const path = (url || '').split('#')[0].split('?')[0];
  return /^\/en(\/|$)/.test(path) ? 'en' : 'ar';
}

let activeLang: Lang | null = null;

type LangListener = (lang: Lang) => void;
const listeners = new Set<LangListener>();

/** Directives subscribe so text already on screen follows a language change, not only a fresh page load. */
export function onLangChange(fn: LangListener): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** The router sets the active language on every navigation, so a page keeps it while the visitor moves around. */
export function setLang(lang: Lang): void {
  if (activeLang === lang) return;
  activeLang = lang;
  listeners.forEach(fn => fn(lang));
}

export function currentLang(): Lang {
  return activeLang ?? langFromUrl(typeof location !== 'undefined' ? location.pathname : '');
}

/** An internal path in the current language, so navigation never drops back to Arabic. */
export function langLink(path: string): string {
  if (!isEnglish() || !path || !path.startsWith('/')) return path;
  return path === '/' ? '/en' : '/en' + path;
}

/** The same page in the other language, keeping the query and the fragment. */
export function otherLangPathFrom(url: string): string {
  const hashAt = url.indexOf('#');
  const hash = hashAt >= 0 ? url.slice(hashAt) : '';
  const beforeHash = hashAt >= 0 ? url.slice(0, hashAt) : url;
  const queryAt = beforeHash.indexOf('?');
  const query = queryAt >= 0 ? beforeHash.slice(queryAt) : '';
  const path = queryAt >= 0 ? beforeHash.slice(0, queryAt) : beforeHash;
  const english = /^\/en(\/|$)/.test(path);
  const rest = path.replace(/^\/en(\/|$)/, '/');
  const other = english ? rest : (rest === '/' ? '/en' : '/en' + rest);
  return other + query + hash;
}

export function isEnglish(): boolean {
  return currentLang() === 'en';
}

/** English text for a published Arabic string; Arabic wins whenever there is no translation. */
export function t(ar: string): string {
  if (!isEnglish()) return ar;
  return EN[ar] ?? ar;
}

/** Prefix an internal path with /en when the visitor is on the English site. */
export function langPath(path: string): string {
  if (!isEnglish()) return path;
  if (!path.startsWith('/')) return path;
  return path === '/' ? '/en' : '/en' + path;
}

/** The same page in the other language. */
export function otherLangPath(): string {
  const path = typeof location !== 'undefined' ? location.pathname + location.search + location.hash : '/';
  return otherLangPathFrom(path);
}

export const EN: Record<string, string> = {
  'اكتب سؤالك...': 'Write your question...',
  'اكتب سؤالك': 'Write your question',
  'إرسال': 'Send',
  'إرسال السؤال': 'Send the question',
  'اختيار حالة تانية': 'Choose another case',
  'إغلاق قائمة الحالات': 'Close the case list',
  // Shell
  'جمهورية مصر العربية': 'Arab Republic of Egypt',
  'وزارة النقل': 'Ministry of Transport',
  'وزارة النقل · جمهورية مصر العربية': 'Ministry of Transport · Arab Republic of Egypt',
  'جهاز تنظيم النقل البري الداخلي والدولي': 'Land Transport Regulatory Authority',
  '© جهاز تنظيم النقل البري الداخلي والدولي': '© Land Transport Regulatory Authority',
  'المنصة الإلكترونية': 'Online platform',
  'روابط سريعة': 'Quick links',
  'بيانات التواصل': 'Contact details',
  'مساعد الخدمات': 'Services assistant',
  'إجابات من البيانات المنشورة على الموقع فقط': 'Answers only from the data published on this site',
  'الاسترشاد': 'Guidance',
  'اختار حالة تانية': 'Choose another situation',
  'فتح القائمة': 'Open menu',
  'إغلاق مساعد الخدمات': 'Close the services assistant',
  'إيقاف الاستماع': 'Stop listening',
  'الإدخال بالميكروفون': 'Voice input',
  'تحدث بالعربية المصرية': 'Speak in Egyptian Arabic',

  // Navigation
  'الرئيسية': 'Home',
  'عن الجهاز': 'About the Authority',
  'الاختصاصات': 'Mandate',
  'الخدمات': 'Services',
  'القوانين': 'Laws',
  'الأخبار': 'News',
  'الفعاليات': 'Events',
  'معرض الصور': 'Photo gallery',
  'المكتبة': 'Library',
  'إنجازات الجهاز': 'Achievements',
  'الأسئلة الشائعة': 'FAQ',
  'المقترحات والشكاوى': 'Suggestions and complaints',
  'تواصل معنا': 'Contact us',
  'تواصل مع الجهاز': 'Contact the Authority',

  // Shared page chrome
  'جارٍ تحميل محتوى الموقع...': 'Loading site content…',
  'تعذر تحميل بيانات الموقع. تحقق من وجود الملف data/site-data.json.':
    'The site data could not be loaded. Check that the file data/site-data.json exists.',
  'قراءة الخبر': 'Read the news item',
  'المركز الإعلامي': 'Media centre',
  'آخر الأخبار': 'Latest news',
  'آخر أخبار الجهاز': 'Latest Authority news',
  'عرض كل الأخبار ←': 'View all news ←',
  'تاريخ إنشاء الجهاز': 'How the Authority was established',
  'القانون رقم 73 لسنة 2019': 'Law No. 73 of 2019',
  'المزيد عن الجهاز': 'More about the Authority',
  'تنظيم وتطوير منظومة النقل البري': 'Regulating and developing the land transport system',
  'نحو منظومة نقل أكثر كفاءة': 'Towards a more efficient transport system',
  'تنظيم · تطوير · سلامة · استدامة': 'Regulation · Development · Safety · Sustainability',
  'خدمات الجهاز': 'Authority services',
  'خدمات النقل البري': 'Land transport services',
  'خدمات النقل البري للركاب': 'Passenger land transport services',
  'خدمات النقل البري للبضائع': 'Freight land transport services',
  'خدمات نقل الركاب': 'Passenger transport services',
  'خدمات نقل البضائع': 'Freight transport services',
  'جميع خدمات الركاب ←': 'All passenger services ←',
  'جميع خدمات البضائع ←': 'All freight services ←',
  'الوصول إلى خدماتنا': 'Access our services',
  'المنصة الإلكترونية وتطبيق الهاتف': 'The online platform and the mobile app',
  'الدخول إلى المنصة': 'Enter the platform',
  'متوفر على': 'Available on',
  'مشروعات وإنجازات الجهاز': 'Projects and achievements',
  'قراءة المزيد ←': 'Read more ←',
  'عرض جميع المشروعات والإنجازات ←': 'View all projects and achievements ←',
  'قيادات الجهاز': 'Authority leadership',
  'كلمات المسؤولين': 'Statements from officials',
  'معالي الفريق مهندس / كامل الوزير': 'H.E. Lieutenant General Eng. Kamel El-Wazir',
  'معالي الفريق مهندس كامل الوزير': 'H.E. Lieutenant General Eng. Kamel El-Wazir',
  'السيد المهندس / ضياء الدين مصطفى يوسف': 'Eng. Diaa El-Din Mostafa Youssef',
  'السيد المهندس ضياء الدين مصطفى يوسف': 'Eng. Diaa El-Din Mostafa Youssef',
  'الرئيس التنفيذي للجهاز': 'Executive Director of the Authority',
  'أرقام الجهاز': 'The Authority in numbers',
  'أرقام وإحصائيات': 'Figures and statistics',
  'رأيك يهمنا': 'Your opinion matters',
  'يمكنك إرسال مقترح أو شكوى إلى الجهاز مباشرة، أو تقديم شكوى عبر منظومة الشكاوى الحكومية الموحدة.':
    'You can send a suggestion or complaint to the Authority directly, or file a complaint through the unified government complaints system.',
  'إرسال مقترح أو شكوى': 'Send a suggestion or complaint',
  'قناة مباشرة للتواصل': 'A direct channel to reach us',
  'مقترح · شكوى · استفسار': 'Suggestion · Complaint · Enquiry',
  'السابق': 'Previous',
  'التالي': 'Next',
  'العودة إلى الأخبار': 'Back to news',
  'العودة إلى الأخبار ←': 'Back to news ←',
  'الخبر غير موجود': 'News item not found',
  'الإنجازات والمشروعات': 'Achievements and projects',
  'العودة إلى الإنجازات والمشروعات': 'Back to achievements and projects',
  'العودة إلى الإنجازات والمشروعات ←': 'Back to achievements and projects ←',
  'العنصر غير موجود': 'Item not found',
  'الموقع المرتبط ↗': 'Related website ↗',
  'العودة إلى الفعاليات': 'Back to events',
  'العودة إلى الفعاليات ←': 'Back to events ←',
  'الفعالية غير موجودة': 'Event not found',
  'تحميل الملف (PDF)': 'Download the file (PDF)',
  'قيد التحديث': 'Being updated',
  'المصدر ↗': 'Source ↗',
  'اختر الخدمة لعرض وصفها ومستنداتها ومقابلها المالي.':
    'Choose a service to see its description, documents and fee.',
  'كل الخدمات': 'All services',
  'المستندات والاشتراطات': 'Documents and requirements',
  'المقابل المالي': 'Fee',
  'العودة إلى كل الخدمات': 'Back to all services',
  'لا توجد أخبار تطابق البحث المحدد.': 'No news matches this search.',
  'لا توجد مشروعات أو إنجازات تطابق البحث.': 'No projects or achievements match this search.',
  'التفاصيل ←': 'Details ←',
  'لا توجد فعاليات منشورة حالياً.': 'No events are published yet.',
  'إصدارات ومطبوعات الجهاز المتاحة إلكترونيًا.': "The Authority's publications, available electronically.",
  'كتاب إلكتروني': 'E-book',
  'فتح الكتاب (نسخة مصورة)': 'Open the book (scanned copy)',
  'لا يوجد رابط تحميل': 'No download link',
  'لا توجد إصدارات منشورة.': 'No publications are published yet.',
  'صور من الأنشطة الرسمية المتعلقة بالجهاز، وبيان مصدر كل صورة أسفلها.':
    "Photos from the Authority's official activities, with each photo's source shown below it.",
  'لا توجد صور منشورة حالياً.': 'No photos are published yet.',
  'المناقصات النشطة': 'Active tenders',
  'لا توجد مناقصات نشطة في الاستجابة المسجلة.': 'No active tenders in the recorded response.',
  'المناقصات المنتهية': 'Closed tenders',
  'لم تتضمن الاستجابة المسجلة تفاصيل قابلة للعرض عن الهيكل التنظيمي.':
    'The recorded response contained no displayable details about the organisational structure.',
  'العنوان': 'Address',
  'البريد الإلكتروني': 'Email',
  'الهاتف': 'Phone',
  'لإرسال مقترح أو شكوى يمكنك استخدام': 'To send a suggestion or complaint you can use',
  'صفحة المقترحات والشكاوى': 'the Suggestions and complaints page',
  'نوع الرسالة': 'Message type',
  'مقترح': 'Suggestion',
  'شكوى': 'Complaint',
  'استفسار': 'Enquiry',
  'الاسم': 'Name',
  'الاسم بالكامل': 'Full name',
  'البريد الإلكتروني أو رقم الهاتف': 'Email or phone number',
  'الموضوع': 'Subject',
  'موضوع الرسالة': 'Message subject',
  'نص الرسالة': 'Message',
  'إرسال بالبريد': 'Send by email',
  'قنوات رسمية': 'Official channels',
  'البريد الإلكتروني:': 'Email:',
  'الهاتف:': 'Phone:',
  'العنوان:': 'Address:',
  'تقديم شكوى عبر المنظومة الحكومية ↗': 'File a complaint through the government system ↗',
  'شاهد الفيديو ↗': 'Watch the video ↗',
  'فتح الفيديو ↗': 'Open the video ↗',
  'فتح الفيديو في نافذة جديدة ↗': 'Open the video in a new window ↗',
  'المتصفح لا يدعم تشغيل الفيديو.': 'Your browser does not support video playback.',
  'ابحث في الأسئلة الشائعة...': 'Search the FAQ…',
  'ابحث في الأخبار...': 'Search news…',
  'صفحات الأخبار': 'News pages',
  'ابحث في المشروعات والإنجازات...': 'Search projects and achievements…',
  'للتواصل بشأن الرسالة': 'So we can contact you about the message',
  'اكتب تفاصيل المقترح أو الشكوى': 'Write the details of your suggestion or complaint',
  'صورة الرئيس عند تأسيس جهاز تنظيم النقل البري':
    'Photo of the President at the establishment of the Land Transport Regulatory Authority',
  'شاهد فيديو طريقة عمل حساب على المنصة على Google Drive (يفتح في نافذة جديدة)':
    'Watch the video on creating an account on the platform, on Google Drive (opens in a new window)',
  "اكتب حالتك بكلامك العادي، أو اختار أقرب حالة من اللي تحت. هقولك الخدمة المناسبة والخطوات بالترتيب.": "Describe your situation in your own words, or pick the closest case below. I will tell you the right service and the steps in order.",
  "أهلاً بك في مساعد الخدمات. جارٍ تحميل بيانات الموقع…": "Welcome to the services assistant. The site data is loading…",
  "تعذّر تحميل بيانات الموقع الآن. يمكنك فتح صفحة الخدمات أو التواصل مع الجهاز.": "The site data could not be loaded now. You can open the services page or contact the Authority.",
  "صفحة الخدمة": "Service page",
  "صفحة القوانين واللوائح": "Laws and regulations page",
  "المقدمة والرؤية والرسالة والأهداف": "Introduction, vision, mission and objectives",
  "الهيكل التنظيمي": "Organisational structure",
  "بيانات مجلس الإدارة والهيكل المتاحة في التصدير": "Board and structure data available in the export",
  "اختصاصات الجهاز": "Mandate of the Authority",
  "الاختصاصات المسجلة في الموقع": "The mandate recorded on the site",
  "القوانين والتشريعات": "Laws and legislation",
  "القوانين واللوائح المنشورة": "Published laws and regulations",
  "تصنيفات خدمات الجهاز": "Service categories of the Authority",
  "إجابات الأسئلة المنشورة": "Published FAQ answers",
  "آخر الأخبار المسجلة": "Latest recorded news",
  "فعاليات وأنشطة الجهاز": "Events and activities of the Authority",
  "صور من أنشطة الجهاز والفعاليات الرسمية": "Photos from the activities of the Authority and official events",
  "تفاصيل الفعالية": "Event details",
  "إصدارات ومطبوعات الجهاز": "Publications and printed material of the Authority",
  "المناقصات": "Tenders",
  "المناقصات النشطة والمنتهية حسب البيانات المتاحة": "Active and finished tenders, according to the available data",
  "الإنجازات والمشروعات المسجلة": "Recorded achievements and projects",
  "تفاصيل الإنجاز أو المشروع": "Achievement or project details",
  "بيانات الاتصال المنشورة": "Published contact details",
  "إرسال مقترح أو شكوى إلى الجهاز": "Send a suggestion or complaint to the Authority",
  "غير متاح": "Not available",
  "لا يوجد وصف تفصيلي في بيانات التصدير.": "No detailed description in the export data.",
  "بيان مجلس الإدارة": "Board statement",
  "عضو مجلس الإدارة": "Board member",
  "بدون موضوع": "No subject",
  "شريحة ": "Slide ",
  "مشروع": "Project",
  "إنجاز": "Achievement",
  "ركاب": "Passengers",
  "الموافقة علي الترخيص": "Approval of the licence",
  "اصدار ترخيص مزاولة نشاط النقل البري للركاب": "Issuing a licence to practise the passenger land transport activity",
  "تجديد ترخيص بتسيير أحد مركبات النقل البري للركاب": "Renewing the licence to operate one of the passenger land transport vehicles",
  "اصدار ترخيص فرع لمزاولة نشاط النقل البري للركاب": "Issuing a branch licence to practise the passenger land transport activity",
  "اصدار بطاقة تشغيل لوسيلة نقل تعمل في النقل البري للركاب": "Issuing an operating card for a vehicle working in passenger land transport",
  "الموافقة علي تأسيس شركة لمزاولة نشاط النقل البري": "Approval to establish a company to practise land transport activity",
  "الموافقة علي اضافة أحد أنشطة النقل البري بالسجل التجاري لشركات نشاطها الرئيسي غير النقل البري": "Approval to add one of the land transport activities to the commercial register for companies whose main activity is not land transport",
  "ترخيص مزاولة نشاط النقل البري للبضائع الداخلي والدولي": "Licence to practise domestic and international freight land transport activity",
  "اصدار ترخيص فرع لمزاولة نشاط النقل البري للبضائع": "Issuing a branch licence to practise the freight land transport activity",
  "اصدار بطاقة تشغيل لوسيلة نقل تعمل في النقل البري للبضائع": "Issuing an operating card for a vehicle working in freight land transport",
  "تجديد ترخيص بتسيير أحد مركبات النقل البري للبضائع سنويا": "Renewing the licence to operate one of the freight land transport vehicles annually",
  "أنشئت جمهورية مصر العربية جهاز تنظيم النقل البري بموجب القانون رقم 73 لسنة 2019، ليكون جهة التنظيم والإشراف على خدمات النقل البري للركاب والبضائع داخل مصر وعلى المستوى الدولي، بما يضمن جودة الخدمة وسلامة المستخدمين وانسيابية حركة النقل والتجارة.": "The Arab Republic of Egypt established the Land Transport Regulatory Authority under Law No. 73 of 2019, as the body regulating and supervising passenger and freight land transport services inside Egypt and internationally, ensuring service quality, user safety and the smooth flow of transport and trade.",
  "الملفات أدناه هي نصوص التشريعات كما نُشرت في الجريدة الرسمية أو الوقائع المصرية، ومتاحة للتحميل بصيغة PDF. لكل ملف المصدر الذي رُوجع منه.": "The files below are the texts of the legislation as published in the Official Gazette or the Egyptian Gazette, available for download as PDF. Each file shows the source it was checked against.",
  "لإرسال مقترح أو شكوى يمكنك استخدام ": "To send a suggestion or a complaint you can use the ",
  "اكتب بياناتك ورسالتك، ثم اضغط زر الإرسال لفتح برنامج البريد على جهازك وإرسال الرسالة إلى البريد الرسمي للجهاز. لا يُرسل النموذج أي بيانات إلى خادم.": "Write your details and your message, then press the send button to open your email program and send the message to the official address of the Authority. The form sends no data to any server.",
  "الوصف والاشتراطات مأخوذة من اللائحة التنفيذية لقانون الجهاز (قرار وزير النقل رقم 90 لسنة 2021).": "The description and requirements are taken from the executive regulations of the Authority's law (Minister of Transport Decree No. 90 of 2021).",
  "المصدر": "Source",
  "عرض": "Showing",
  "من": "of",
  "خبر": "news items",
  "شاهد الفيديو": "Watch the video",
  "الأساس": "Basis",
  "وزير النقل": "Minister of Transport",
  "جهاز تنظيم النقل البري الداخلي والدولي - جمهورية مصر العربية": "Land Transport Regulatory Authority - Arab Republic of Egypt",
  "النسخة الإنجليزية": "English version",
  "‹": "›",
  "›": "‹",
  'مشاركة الخبر': 'Share this article',
  'نسخ الرابط': 'Copy link',
  'تم نسخ الرابط': 'Link copied',
  'مشاركة': 'Share',
  'إيقاف القراءة': 'Stop reading',
  'استمع للخبر': 'Listen to the article',
  'إيقاف مؤقت': 'Pause',
  'متابعة القراءة': 'Resume reading',
  'القراءة متوقفة مؤقتًا': 'Reading paused',
  'جارٍ قراءة الخبر…': 'Reading the article…',
  'الجملة السابقة': 'Previous sentence',
  'الجملة التالية': 'Next sentence',
  'تقدم القراءة': 'Reading progress',
  'القراءة الصوتية غير متاحة لأن جهازك لا يدعم الصوت': 'Reading aloud is not available because your device does not support it',
};
