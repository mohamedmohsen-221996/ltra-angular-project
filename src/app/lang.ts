/**
 * Language support. Arabic is the default and the source of truth; the English site lives under /en.
 * Every English string is a faithful translation of the Arabic one that is actually published —
 * nothing is added, and anything without a published Arabic original is left out rather than invented.
 */
export type Lang = 'ar' | 'en';

export function currentLang(): Lang {
  return /^\/en(\/|$)/.test(typeof location !== 'undefined' ? location.pathname : '') ? 'en' : 'ar';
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
  const path = typeof location !== 'undefined' ? location.pathname : '/';
  const rest = path.replace(/^\/en(\/|$)/, '/');
  return isEnglish() ? rest : (rest === '/' ? '/en' : '/en' + rest);
}

export const EN: Record<string, string> = {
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
  'اختيار حالة تانية': 'Choose another situation',
  'إغلاق قائمة الحالات': 'Close the situation list',
  'إرسال': 'Send',
  'فتح القائمة': 'Open menu',
  'إغلاق مساعد الخدمات': 'Close the services assistant',
  'اكتب سؤالك...': 'Type your question…',
  'اكتب سؤالك': 'Type your question',
  'إرسال السؤال': 'Send the question',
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
    'Watch the video on creating an account on the platform, on Google Drive (opens in a new window)'
};
