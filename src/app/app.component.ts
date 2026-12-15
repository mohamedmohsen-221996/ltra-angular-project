import { Component } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { FormsModule } from '@angular/forms';

type ChatLink = { label: string; router?: string; fragment?: string; href?: string };
type ServiceInfo = { title: string; summary: string; requirements: string[]; fees: { label: string; amount: string }[]; basis: string; route: string; fragment: string; group: string };

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, FormsModule],
  template: `
    <div class="identity-strip">
      <div class="container identity-inner">
        <div class="ministry-identity">
          <div class="identity-copy">
            <strong>جمهورية مصر العربية</strong>
            <span>وزارة النقل</span>
          </div>
          <a class="brand ministry-brand" href="https://mot.gov.eg/" target="_blank" rel="noopener" aria-label="وزارة النقل">
            <img src="/images/mot-logo.png" alt="وزارة النقل">
          </a>
        </div>
        <a class="brand authority-brand" routerLink="/" aria-label="الرئيسية">
          <img src="/images/ltra-logo.png" alt="جهاز تنظيم النقل البري الداخلي والدولي">
        </a>
      </div>
    </div>
    <header class="header">
      <div class="container headrow">
        <button class="nav-toggle" type="button" aria-label="فتح القائمة" (click)="menuOpen = !menuOpen">☰</button>
        <nav class="nav" [class.open]="menuOpen">
          @for (item of nav; track item.path) {
            <a [routerLink]="item.path" routerLinkActive="active" [routerLinkActiveOptions]="{exact: item.path === '/'}" (click)="menuOpen = false">{{item.label}}</a>
          }
          <a href="https://ltra.gov.eg/Services/" target="_blank" rel="noopener noreferrer" (click)="openPlatform($event)">المنصة الإلكترونية</a>
        </nav>
      </div>
    </header>
    <router-outlet />
    <footer class="footer">
      <div class="container footer-grid">
        <div><h3>جهاز تنظيم النقل البري الداخلي والدولي</h3><p>وزارة النقل · جمهورية مصر العربية</p><p>{{contactAddress}}</p></div>
        <div><h4>روابط سريعة</h4>@for (item of footerLinks; track item.path) { <a [routerLink]="item.path">{{item.label}}</a> }</div>
        <div><h4>بيانات التواصل</h4><a [href]="'mailto:' + contactEmail">{{contactEmail}}</a><a [href]="'tel:' + contactPhone">{{contactPhone}}</a></div>
      </div>
      <div class="footer-bottom">© جهاز تنظيم النقل البري الداخلي والدولي</div>
    </footer>
    @if (!chatOpen) {
      <button class="chat-fab" type="button" aria-controls="helpChat" aria-label="مساعد الموقع" (click)="toggleChat()">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3C7 3 3 6.6 3 11c0 1.9.8 3.7 2.1 5.1-.2 1.2-.8 2.3-1.7 3.1 1.6.1 3.1-.4 4.3-1.2 1.3.5 2.8.8 4.3.8 5 0 9-3.6 9-8s-4-7.8-9-7.8Z"/></svg>
        <span>مساعدة</span>
      </button>
    }
    @if (chatOpen) {
      <section class="chat-panel" id="helpChat" aria-label="مساعد الموقع">
        <header class="chat-head">
          <div>
            <strong>مساعد الموقع</strong>
            <small>يجيب من بيانات خدمات الجهاز المنشورة على الموقع فقط</small>
          </div>
          <button type="button" aria-label="إغلاق المساعد" (click)="toggleChat()">✕</button>
        </header>
        <div class="chat-body">
          @for (m of chatMessages; track $index) {
            <div class="chat-msg" [class.me]="m.from === 'user'">
              <p>{{m.text}}</p>
              @if (m.links?.length) {
                <div class="chat-links">
                  @for (l of m.links; track l.label) {
                    @if (l.router) { <a [routerLink]="l.router" [fragment]="l.fragment || undefined" (click)="closeChatLink(l)">{{l.label}}</a> }
                    @else { <a [href]="l.href">{{l.label}}</a> }
                  }
                </div>
              }
            </div>
          }
        </div>
        @if (chatSuggestions.length) {
          <div class="chat-chips">
            @for (s of chatSuggestions; track s.q) { <button type="button" (click)="askChat(s.q)" [title]="s.q">{{s.label}}</button> }
          </div>
        }
        <form class="chat-input" (submit)="sendChat($event)">
          <input type="text" name="chatInput" [(ngModel)]="chatInput" placeholder="اكتب سؤالك..." aria-label="اكتب سؤالك">
          <button type="submit" aria-label="إرسال السؤال">إرسال</button>
        </form>
      </section>
    }
  `
})
export class AppComponent {
  menuOpen = false;
  contactAddress = '';
  contactEmail = '';
  contactPhone = '';
  chatOpen = false;
  chatInput = '';
  chatMessages: { from: 'bot' | 'user'; text: string; links?: ChatLink[] }[] = [];
  services: ServiceInfo[] = [];
  chatSuggestions: { q: string; label: string }[] = [
    { q: 'رسوم ومستندات الخدمات', label: 'رسوم ومستندات الخدمات' },
    { q: 'رسوم بطاقة تشغيل الركاب', label: 'رسوم بطاقة تشغيل الركاب' },
    { q: 'مستندات ترخيص مزاولة النشاط للركاب', label: 'مستندات ترخيص مزاولة النشاط' },
    { q: 'رسوم إصدار ترخيص فرع للبضائع', label: 'رسوم ترخيص فرع للبضائع' }
  ];
  private static readonly synonyms: { [k: string]: string } = {
    'ازاي': 'كيف', 'فين': 'اين', 'امتي': 'متى', 'ليه': 'لماذا', 'ليش': 'لماذا',
    'ايه': 'ما', 'ايش': 'ما', 'عايز': 'اريد', 'عاوز': 'اريد', 'ابغى': 'اريد',
    'مكان': 'اين', 'مكانه': 'اين', 'بقدر': 'يمكن', 'ممكن': 'يمكن', 'اقدر': 'يمكن'
  };

  private static readonly stopWords = new Set(['من','في','على','عن','الي','إلى','ما','ماذا','هل','هو','هي','هذا','هذه','ذلك','التي','الذي','و','او','أو','كيف','متي','متى','لماذا','لي','مع','انا','أنا','اريد','أريد','عايز','عاوز','ممكن','لو','كان','كانت','يكون','ان','أن','إن','اي','أي','كل','بعض','هناك','ثم','قد','ليه','ايه','إيه','ازاي','إزاي','اعرف','أعرف','اعمل','أعمل','فين','كام','بس','بقي','بقى']);
  nav = [
    {path:'/',label:'الرئيسية'}, {path:'/about',label:'عن الجهاز'},
    {path:'/specializations',label:'الاختصاصات'}, {path:'/services',label:'الخدمات'},
    {path:'/laws',label:'القوانين'}, {path:'/news',label:'الأخبار'},
    {path:'/events',label:'الفعاليات'}, {path:'/gallery',label:'معرض الصور'}, {path:'/library',label:'المكتبة'},
    {path:'/achievements',label:'إنجازات الجهاز'},
    {path:'/faq',label:'الأسئلة الشائعة'}, {path:'/suggestions',label:'المقترحات والشكاوى'}, {path:'/contact',label:'تواصل معنا'}
  ];
  footerLinks = [
    {path:'/about',label:'عن الجهاز'}, {path:'/services',label:'الخدمات'},
    {path:'/laws',label:'القوانين'}, {path:'/news',label:'الأخبار'},
    {path:'/events',label:'الفعاليات'}, {path:'/gallery',label:'معرض الصور'}, {path:'/library',label:'المكتبة'},
    {path:'/faq',label:'الأسئلة الشائعة'}, {path:'/suggestions',label:'المقترحات والشكاوى'},
    {path:'/contact',label:'تواصل معنا'}
  ];
  openPlatform(event: MouseEvent): void {
    event.preventDefault();
    window.open('https://ltra.gov.eg/Services/', '_blank', 'noopener,noreferrer');
    this.menuOpen = false;
  }
  constructor(private router: Router) {
    fetch('/data/site-data.json').then(r => r.json()).then(d => {
      const c = d['/api/ContactUs']?.data ?? {};
      this.contactAddress = c.address ?? '';
      this.contactEmail = c.email ?? '';
      this.contactPhone = c.phone ?? '';
    }).catch(() => {});
    fetch('/data/content.json').then(r => r.json()).then((c: any) => {
      const build = (list: any[], route: string, group: string): ServiceInfo[] => (Array.isArray(list) ? list : []).map((s: any, i: number) => ({
        title: String(s?.title ?? ''),
        summary: String(s?.summary ?? ''),
        requirements: Array.isArray(s?.requirements) ? s.requirements.map((x: any) => String(x)) : [],
        fees: Array.isArray(s?.fees) ? s.fees.map((f: any) => ({ label: String(f?.label ?? ''), amount: String(f?.amount ?? '') })) : [],
        basis: String(s?.basis ?? ''),
        route,
        fragment: 's' + i,
        group
      }));
      this.services = [...build(c?.['passengers'], '/passengers', 'ركاب'), ...build(c?.['cargo'], '/cargo', 'بضائع')];
    }).catch(() => {});
  }

  closeChatLink(link: ChatLink): void {
    this.chatOpen = false;
    if (!link.fragment) return;
    const path = this.router.url.split('#')[0];
    if (path === link.router) {
      setTimeout(() => document.getElementById(link.fragment as string)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
    }
  }

  toggleChat(): void {
    this.chatOpen = !this.chatOpen;
    if (this.chatOpen && !this.chatMessages.length) {
      this.chatMessages.push({
        from: 'bot',
        text: 'أهلاً بك. أنا مساعد آلي ويجيب من بيانات خدمات الجهاز المنشورة على الموقع فقط: وصف الخدمة والمستندات المطلوبة والرسوم. اكتب سؤالك عن خدمة أو اختر أحد الأسئلة المتاحة.'
      });
    }
  }

  private shortLabel(value: string): string {
    const text = (value || '').replace(/\s+/g, ' ').trim();
    if (text.length <= 34) return text;
    const cut = text.slice(0, 34);
    const space = cut.lastIndexOf(' ');
    return (space > 18 ? cut.slice(0, space) : cut).trim() + '…';
  }

  askChat(question: string): void {
    this.chatInput = question;
    this.sendChat();
  }

  sendChat(event?: Event): void {
    event?.preventDefault();
    const question = this.chatInput.trim();
    if (!question) return;
    this.chatMessages.push({ from: 'user', text: question });
    this.chatInput = '';
    const service = this.matchService(question);
    if (service) {
      this.chatMessages.push({ from: 'bot', text: service.text, links: service.links });
    } else {
      this.chatMessages.push({
        from: 'bot',
        text: 'لا أجد إجابة لهذا السؤال في بيانات الخدمات المنشورة على الموقع. يمكنك إرساله للجهاز مباشرة أو التواصل معنا:',
        links: [
          { label: 'إرسال مقترح أو شكوى', router: '/suggestions' },
          ...(this.contactPhone ? [{ label: 'اتصال: ' + this.contactPhone, href: 'tel:' + this.contactPhone }] : []),
          ...(this.contactEmail ? [{ label: 'بريد: ' + this.contactEmail, href: 'mailto:' + this.contactEmail }] : [])
        ]
      });
    }
    this.scrollChat();
  }

  private scrollChat(): void {
    setTimeout(() => {
      const body = document.querySelector('.chat-body');
      if (body) body.scrollTop = body.scrollHeight;
    }, 0);
  }

  private normalizeText(value: string): string {
    return (value || '')
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/[^\p{L}\p{N}\s]/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  private static readonly weakWords = new Set(['رسوم', 'رسومها', 'مستندات', 'اوراق', 'ورق', 'متطلبات', 'خدمه', 'خدمات', 'معلومات', 'تفاصيل', 'تكلفه', 'سعر', 'اسعار']);
  private static readonly serviceIntent = new Set(['رسوم', 'رسومها', 'مستندات', 'اوراق', 'ورق', 'متطلبات', 'تكلفه', 'سعر', 'اسعار', 'اصدار', 'اصدر', 'اطلع', 'استخرج', 'اجدد', 'تجديد', 'خدمات']);

  private static readonly domainWords = new Set(['خدمه', 'خدمات', 'ترخيص', 'رخصه', 'تصريح', 'بطاقه', 'مركبه', 'مركبات', 'شركه', 'شركات', 'نقل', 'بري', 'ركاب', 'بضائع', 'اصدار', 'تجديد', 'موافقه', 'فرع', 'تشغيل']);

  private tokenVariants(token: string): string[] {
    const out = new Set<string>([token]);
    const add = (t: string) => { if (t.length > 2) out.add(t); };
    if (token.startsWith('لل')) add(token.slice(2));
    if (token.startsWith('ال')) add(token.slice(2));
    for (const p of ['وال', 'بال', 'فال', 'كال']) if (token.startsWith(p)) add(token.slice(3));
    for (const p of ['و', 'ف', 'ب', 'ل', 'ك']) if (token.startsWith(p)) add(token.slice(1));
    for (const t of Array.from(out)) if (t.startsWith('ال')) add(t.slice(2));
    return Array.from(out).filter(t => t.length > 2);
  }

  private expandWords(text: string): string[] {
    const out = new Set<string>();
    for (const w of text.split(' ')) {
      if (!w) continue;
      out.add(w);
      for (const v of this.tokenVariants(w)) out.add(v);
    }
    return Array.from(out);
  }

  private matchWords(words: string[], variants: string[]): boolean {
    return variants.some(v => words.includes(v) || (v.length >= 4 && words.some(w => w.startsWith(v))));
  }

  private hasWord(tokens: string[], words: Set<string>): boolean {
    return tokens.some(t => this.tokenVariants(t).some(v => words.has(v)));
  }

  private queryTokens(query: string): string[] {
    const normalized = this.normalizeText(query);
    if (!normalized) return [];
    const mapped = normalized.split(' ').map(t => AppComponent.synonyms[t] || t);
    return Array.from(new Set(mapped)).filter(t => t.length > 1 && !AppComponent.stopWords.has(t));
  }

  private matchService(query: string): { text: string; links: ChatLink[] } | null {
    if (!this.services.length) return null;
    const tokens = this.queryTokens(query);
    if (!tokens.length) return null;
    const normalized = this.normalizeText(query);
    const wantsCargo = /بضائع|شاحن|نقل ثقيل/.test(normalized);
    const wantsPax = /ركاب|اجره|ميكروباص|اتوبيس|حافل/.test(normalized);
    const titleWordLists = this.services.map(s => this.expandWords(this.normalizeText(s.title)));
    const rare = new Set(tokens.filter(t => {
      const variants = this.tokenVariants(t);
      const n = titleWordLists.filter(w => this.matchWords(w, variants)).length;
      return n > 0 && n <= 2;
    }));
    const scored = this.services.map(s => {
      const titleWords = this.expandWords(this.normalizeText(s.title));
      const summaryWords = this.expandWords(this.normalizeText(s.summary));
      const restWords = this.expandWords(this.normalizeText([s.requirements.join(' '), s.fees.map(f => f.label + ' ' + f.amount).join(' '), s.basis].join(' ')));
      let score = 0;
      let titleHits = 0;
      for (const t of tokens) {
        const variants = this.tokenVariants(t);
        if (this.matchWords(titleWords, variants)) { score += rare.has(t) ? 6 : 4; titleHits += 1; continue; }
        if (this.matchWords(summaryWords, variants)) { score += 2; continue; }
        if (this.matchWords(restWords, variants)) { score += 1; }
      }
      if (wantsCargo && s.group === 'بضائع') score += 2;
      if (wantsPax && s.group === 'ركاب') score += 2;
      if (titleWords.includes('فرع') && !normalized.includes('فرع')) score -= 3;
      return { s, score, titleHits };
    }).sort((a, b) => b.score - a.score);
    const best = scored[0];
    const gap = best.score - (scored[1] ? scored[1].score : 0);
    if (best.score >= 6 && best.titleHits >= 1 && gap >= 3) return this.serviceAnswer(best.s);
    if (best.score >= 6 && best.titleHits >= 1) {
      const near = scored.filter(x => x.score >= best.score - 1 && x.titleHits >= 1).slice(0, 4);
      if (near.length > 1) return this.serviceList(near.map(x => x.s));
    }
    if (this.hasWord(tokens, AppComponent.weakWords) && (this.hasWord(tokens, AppComponent.domainWords) || tokens.length <= 2)) {
      return this.servicesOverview(wantsCargo ? 'بضائع' : wantsPax ? 'ركاب' : '');
    }
    return null;
  }

  private serviceAnswer(s: ServiceInfo): { text: string; links: ChatLink[] } {
    const lines: string[] = [s.title];
    if (s.summary) lines.push(s.summary);
    if (s.requirements.length) lines.push('المستندات المطلوبة:\n' + s.requirements.map(r => '• ' + r).join('\n'));
    if (s.fees.length) {
      lines.push('الرسوم:\n' + s.fees.map(f => '• ' + f.label + ' — ' + f.amount).join('\n'));
      if (s.fees.some(f => f.amount.includes('قيد التحديث'))) {
        lines.push('ملاحظة: هذا الرسم قيد التحديث ولم يُعلن بعد، وليس منشورًا في المصادر المتاحة.');
      }
    }
    if (s.basis) lines.push('الأساس القانوني: ' + s.basis);
    return {
      text: lines.join('\n\n'),
      links: [
        { label: 'صفحة الخدمة', router: s.route, fragment: s.fragment },
        { label: 'كل الخدمات', router: '/services' },
        { label: 'تواصل مع الجهاز', router: '/contact' }
      ]
    };
  }

  private serviceList(list: ServiceInfo[]): { text: string; links: ChatLink[] } {
    return {
      text: 'في أكثر من خدمة تنطبق على سؤالك. اختر الخدمة التي تقصدها:',
      links: [
        ...list.map(s => ({ label: s.group + ': ' + this.shortLabel(s.title), router: s.route, fragment: s.fragment })),
        { label: 'كل الخدمات', router: '/services' }
      ]
    };
  }

  private servicesOverview(group: string): { text: string; links: ChatLink[] } {
    const pax = this.services.filter(s => s.group === 'ركاب');
    const cargo = this.services.filter(s => s.group === 'بضائع');
    const list = group === 'ركاب' ? pax : group === 'بضائع' ? cargo : this.services;
    const head = group === 'ركاب'
      ? 'خدمات نقل الركاب المنشورة على الموقع (' + pax.length + '):'
      : group === 'بضائع'
        ? 'خدمات نقل البضائع المنشورة على الموقع (' + cargo.length + '):'
        : 'الخدمات المنشورة على الموقع ' + this.services.length + ' خدمة: ' + pax.length + ' لخدمات نقل الركاب و' + cargo.length + ' لخدمات نقل البضائع.';
    return {
      text: head + '\n' + list.map(s => '• ' + s.title).join('\n') + '\n\nكل خدمة في صفحتها الوصف والمستندات المطلوبة والرسوم.',
      links: [
        { label: 'كل الخدمات', router: '/services' },
        { label: 'خدمات نقل الركاب', router: '/passengers' },
        { label: 'خدمات نقل البضائع', router: '/cargo' }
      ]
    };
  }
}