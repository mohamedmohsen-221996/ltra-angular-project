import { Component, NgZone } from '@angular/core';
import { NavigationEnd, NavigationStart, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { answerGuidance, answerHelp, guidanceOverview, type ChatAnswer, type ChatLink, type ChatStep, type HelpContent, type HelpSite } from './help-search';
import { LangTextDirective } from './lang-text.directive';
import { isEnglish, langFromUrl, langLink, otherLangPathFrom, setLang, t } from './lang';
import { setHelpLanguage } from './help-search';
import { getSpeechRecognition, noSpeechMessage, speechErrorMessage, type BrowserRecognition } from './help-voice';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, FormsModule, LangTextDirective],
  template: `
    <div class="identity-strip">
      <div class="container identity-inner">
        <div class="ministry-identity">
          <div class="identity-copy">
            <strong appT>جمهورية مصر العربية</strong>
            <span appT>وزارة النقل</span>
          </div>
          <a class="brand ministry-brand" href="https://mot.gov.eg/" target="_blank" rel="noopener" [attr.aria-label]="t('وزارة النقل')">
            <img src="/images/mot-logo.png" [attr.alt]="t('وزارة النقل')">
          </a>
        </div>
        <a class="brand authority-brand" [routerLink]="langLink('/')" [attr.aria-label]="t('الرئيسية')">
          <img src="/images/ltra-logo.png" [attr.alt]="t('جهاز تنظيم النقل البري الداخلي والدولي')">
        </a>
      </div>
    </div>
    <header class="header">
      <div class="container headrow">
        <button class="nav-toggle" type="button" [attr.aria-label]="t('فتح القائمة')" [attr.aria-expanded]="menuOpen" (click)="toggleMenu()">☰</button>
        <nav class="nav" [class.open]="menuOpen">
          @for (item of nav; track item.path) {
            <a [routerLink]="langLink(item.path)" routerLinkActive="active" [routerLinkActiveOptions]="{exact: item.path === '/'}" (click)="closeMenu()">{{t(item.label)}}</a>
            @if (item.path === '/services') {
              <a href="https://ltra.gov.eg/Services/" target="_blank" rel="noopener noreferrer" (click)="openPlatform($event)" appT>المنصة الإلكترونية</a>
            }
          }
          <a class="lang-switch" [href]="langHref" [attr.aria-label]="langLabel" [attr.title]="langLabel">@if (isEnglish()) { <svg class="flag" viewBox="0 0 30 20" aria-hidden="true" focusable="false"><rect width="30" height="20" fill="#fff"/><rect width="30" height="6.67" fill="#ce1126"/><rect y="13.33" width="30" height="6.67" fill="#000"/><path d="M15 7.3c.9 0 1.6.6 1.9 1.3l1.7-1-.7 1.7 1.2.6-2.1.2c-.3.7-1.1 1.2-2 1.2s-1.7-.5-2-1.2l-2.1-.2 1.2-.6-.7-1.7 1.7 1c.3-.7 1-1.3 1.9-1.3z" fill="#c09300"/></svg> } @else { <svg class="flag" viewBox="0 0 60 30" aria-hidden="true" focusable="false"><rect width="60" height="30" fill="#012169"/><path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" stroke-width="6"/><path d="M0,0 L60,30 M60,0 L0,30" stroke="#C8102E" stroke-width="4"/><path d="M30,0 V30 M0,15 H60" stroke="#fff" stroke-width="10"/><path d="M30,0 V30 M0,15 H60" stroke="#C8102E" stroke-width="6"/></svg> }<span>{{langText}}</span></a>
        </nav>
      </div>
    </header>
    <router-outlet />
    <footer class="footer">
      <div class="container footer-grid">
        <div><h3 appT>جهاز تنظيم النقل البري الداخلي والدولي</h3><p appT>وزارة النقل · جمهورية مصر العربية</p><p>{{contactAddress}}</p></div>
        <div><h4 appT>روابط سريعة</h4>@for (item of footerLinks; track item.path) { <a [routerLink]="langLink(item.path)">{{t(item.label)}}</a> }</div>
        <div><h4 appT>بيانات التواصل</h4><a [href]="'mailto:' + contactEmail">{{contactEmail}}</a><a [href]="'tel:' + contactPhone">{{contactPhone}}</a></div>
      </div>
      <div class="footer-bottom" appT>© جهاز تنظيم النقل البري الداخلي والدولي</div>
    </footer>
    @if (!chatOpen && !menuOpen) {
      <button class="chat-fab" type="button" aria-controls="helpChat" [attr.aria-label]="t('مساعد الخدمات')" (click)="toggleChat()">
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
          <path d="M20.6 11.4c0 4.4-3.8 8-8.4 8a9.2 9.2 0 0 1-3.2-.6L4.4 20.6l1.5-4.1a7.7 7.7 0 0 1-1.9-5.1c0-4.4 3.8-8 8.2-8s8.4 3.6 8.4 7.9Z"/>
          <circle cx="8.7" cy="11.3" r="1.05" fill="currentColor" stroke="none"/>
          <circle cx="12.2" cy="11.3" r="1.05" fill="currentColor" stroke="none"/>
          <circle cx="15.7" cy="11.3" r="1.05" fill="currentColor" stroke="none"/>
        </svg>
        <span appT>مساعد الخدمات</span>
      </button>
    }
    @if (chatOpen) {
      <section class="chat-panel" id="helpChat" [attr.aria-label]="t('مساعد الخدمات')">
        <header class="chat-head">
          <div>
            <strong appT>مساعد الخدمات</strong>
            <small appT>إجابات من البيانات المنشورة على الموقع فقط</small>
          </div>
          <button type="button" [attr.aria-label]="t('إغلاق مساعد الخدمات')" (click)="toggleChat()">✕</button>
        </header>
        <div class="chat-body" role="log" aria-live="polite">
          @for (m of chatMessages; track $index) {
            <div class="chat-msg" [class.me]="m.from === 'user'">
              @if (m.text) { <p>{{m.text}}</p> }
              @if (m.steps?.length) {
                <ol class="chat-steps">
                  @for (s of m.steps; track $index) {
                    <li>
                      @if (s.router) { <a class="chat-step-link" [routerLink]="langLink(s.router)" [fragment]="s.fragment || undefined" (click)="closeChatLink(s)">{{s.title}}</a> }
                      @else { <span class="chat-step-link">{{s.title}}</span> }
                      @if (s.group) { <small>{{s.group}}</small> }
                      <span class="chat-step-why">{{s.why}}</span>
                    </li>
                  }
                </ol>
              }
              @if (m.outro) { <p class="chat-outro">{{m.outro}}</p> }
              @if (m.legal) {
                <button type="button" class="chat-legal-toggle" [attr.aria-expanded]="!!m.legalOpen" (click)="m.legalOpen = !m.legalOpen" appT>الاسترشاد</button>
                @if (m.legalOpen) { <div class="chat-legal">{{m.legal}}</div> }
              }
              @if (m.links?.length) {
                <div class="chat-links">
                  @for (l of m.links; track l.label) {
                    @if (l.heading) { <span class="chat-chip-heading">{{l.heading}}</span> }
                    @else if (l.router) { <a [routerLink]="langLink(l.router)" [fragment]="l.fragment || undefined" (click)="closeChatLink(l)">{{l.label}}</a> }
                    @else if (l.ask) { <button type="button" class="chat-chip" (click)="askGuidance(l.ask)">{{l.label}}</button> }
                    @else { <a [href]="l.href">{{l.label}}</a> }
                  }
                </div>
              }
              @if (m.from === 'bot' && $last && chips.length && !(m.links && m.links.length)) {
                <div class="chat-links">
                  <button type="button" class="chat-chip" aria-expanded="{{chipsOpen}}" aria-controls="chatSituationPicker" (click)="toggleChips()">{{chipsOpen ? t('إغلاق قائمة الحالات') : t('اختيار حالة تانية')}}</button>
                </div>
              }
            </div>
          }
        </div>
        @if (chipsOpen) {
          <div class="chat-chip-drawer" id="chatSituationPicker" role="group" [attr.aria-label]="t('اختيار حالة تانية')">
            <div class="chat-chip-drawer-head">
              <strong appT>اختار حالة تانية</strong>
              <button type="button" [attr.aria-label]="t('إغلاق قائمة الحالات')" (click)="chipsOpen = false">✕</button>
            </div>
            <div class="chat-links chat-chip-scroll">
              @for (l of chips; track l.label) {
                @if (l.heading) { <span class="chat-chip-heading">{{l.heading}}</span> }
                @else if (l.ask) { <button type="button" class="chat-chip" (click)="pickChip(l.ask)">{{l.label}}</button> }
              }
            </div>
          </div>
        }
        @if (voiceStatus) { <p class="chat-voice-status" id="chatVoiceStatus" role="status" [class.error]="voiceError">{{voiceStatus}}</p> }
        <form class="chat-input" (submit)="sendChat($event)">
          <input type="text" maxlength="500" name="chatInput" [(ngModel)]="chatInput" [attr.placeholder]="t('اكتب سؤالك...')" [attr.aria-label]="t('اكتب سؤالك')">
          @if (voiceSupported) {
            <button type="button" class="chat-mic" [class.listening]="voiceListening" [attr.aria-pressed]="voiceListening" [attr.aria-label]="voiceListening ? t('إيقاف الاستماع') : t('الإدخال بالميكروفون')" [attr.title]="voiceListening ? t('إيقاف الاستماع') : t('تحدث بالعربية المصرية')" [disabled]="voiceStopping" (click)="toggleVoice()">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                @if (voiceListening) { <rect x="6" y="6" width="12" height="12" rx="2" /> }
                @else { <rect x="9" y="2" width="6" height="12" rx="3" /><path d="M5 10v1a7 7 0 0 0 14 0v-1M12 18v4M9 22h6" /> }
              </svg>
            </button>
          }
          <button type="submit" [disabled]="chatLoading" [attr.aria-label]="t('إرسال السؤال')">{{t('إرسال')}}</button>
        </form>
      </section>
    }
  `
})
export class AppComponent {
  readonly t = t;
  /** The same page in the other language, following the router so the switch never drops the visitor on the home page. */
  get langHref(): string { return otherLangPathFrom(this.router.url || '/'); }
  get langText(): string { return isEnglish() ? 'ع' : 'EN'; }
  get langLabel(): string { return isEnglish() ? 'Arabic version' : 'النسخة الإنجليزية'; }
  readonly langLink = langLink;
  readonly isEnglish = isEnglish;
  menuOpen = false;
  contactAddress = '';
  contactEmail = '';
  contactPhone = '';
  chatOpen = false;
  chatInput = '';
  chatMessages: { from: 'bot' | 'user'; text: string; links?: ChatLink[]; steps?: ChatStep[]; outro?: string; legal?: string; legalOpen?: boolean }[] = [];
  chatLoading = true;
  /** The situation chips, kept so a visitor can pick another one from the end of an answer. */
  chips: ChatLink[] = [];
  chipsOpen = false;
  voiceStatus = '';
  voiceListening = false;
  voiceStopping = false;
  voiceError = false;
  private readonly SpeechRecognition = getSpeechRecognition();
  readonly voiceSupported = Boolean(this.SpeechRecognition);
  private recognition?: BrowserRecognition;

  private helpContent: HelpContent = {};
  private helpSite: HelpSite = {};
  private chatContext?: string;
  private chatDataAvailable = false;
  private greeted = false;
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
  /** The mobile menu is a sheet under the header; anchor it to wherever the header currently is. */
  /** Page language, direction, title and assistant language, applied on every navigation. */
  private applyLanguage(): void {
    const english = isEnglish();
    document.documentElement.lang = english ? 'en' : 'ar';
    document.documentElement.dir = english ? 'ltr' : 'rtl';
    setHelpLanguage(english);
    // The page component sets the full tab title; this only covers the moment before it loads.
    if (typeof document !== 'undefined' && !document.title.includes(t('جهاز تنظيم النقل البري الداخلي والدولي'))) {
      document.title = t('جهاز تنظيم النقل البري الداخلي والدولي');
    }
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', t('جهاز تنظيم النقل البري الداخلي والدولي - جمهورية مصر العربية'));
  }

  toggleMenu(): void {
    if (this.menuOpen) { this.closeMenu(); return; }
    this.menuOpen = true;
    const header = document.querySelector('.header');
    const bottom = header ? Math.round(header.getBoundingClientRect().bottom) : 52;
    const viewport = window.innerHeight || document.documentElement.clientHeight;
    const top = Math.max(0, Math.min(bottom, Math.max(0, viewport - 120)));
    document.documentElement.style.setProperty('--menu-top', top + 'px');
    this.resetMenuScroll();
  }

  closeMenu(): void {
    this.menuOpen = false;
    this.resetMenuScroll();
  }

  /** The sheet keeps its own scroll offset between openings, so every open starts at the first item. */
  private resetMenuScroll(): void {
    const reset = () => {
      const sheet = document.querySelector<HTMLElement>('.nav');
      if (sheet) sheet.scrollTop = 0;
    };
    reset();
    requestAnimationFrame(reset);
    setTimeout(reset, 60);
    setTimeout(reset, 220);
  }

  openPlatform(event: MouseEvent): void {
    event.preventDefault();
    window.open('https://ltra.gov.eg/Services/', '_blank', 'noopener,noreferrer');
    this.closeMenu();
  }
  constructor(private router: Router, private zone: NgZone) {
    // The browser URL is the source of truth on a fresh load; the router may still report '/' at this point.
    setLang(langFromUrl(typeof location !== 'undefined' ? location.pathname : '/'));
    this.applyLanguage();
    // The language follows every navigation, so an English page never falls back to Arabic content.
    this.router.events.subscribe(event => {
      if (event instanceof NavigationStart) {
        // The first navigation can report "/" before the URL is resolved; the browser URL is the truth then.
        const url = event.url && event.url !== '/' ? event.url : (typeof location !== 'undefined' ? location.pathname : '/');
        setLang(langFromUrl(url));
      }
      else if (event instanceof NavigationEnd) this.applyLanguage();
    });
    const read = (path: string) => fetch(path).then(r => {
      if (!r.ok) throw new Error('Site data unavailable');
      return r.json();
    });
    const site = read(isEnglish() ? '/data/site-data.en.json' : '/data/site-data.json').then(d => {
      const c = d['/api/ContactUs']?.data ?? {};
      this.contactAddress = c.address ?? '';
      this.contactEmail = c.email ?? '';
      this.contactPhone = c.phone ?? '';
      const faq = d['/api/FAQ/GetAllFAQ']?.data;
      this.helpSite = { contact: c, faq: Array.isArray(faq) ? faq : [] };
      this.chatDataAvailable = true;
    });
    const content = read(isEnglish() ? '/data/content.en.json' : '/data/content.json').then(c => {
      this.helpContent = c;
      this.chatDataAvailable = true;
      this.chips = (guidanceOverview(c)?.links ?? []).filter(l => l.heading || l.ask);
    });
    void Promise.allSettled([site, content]).then(() => {
      this.chatLoading = false;
      // The panel may have opened before the data arrived; swap the placeholder for the situations.
      if (this.greeted && this.chatMessages.length === 1 && !this.chatMessages[0].links?.length) {
        this.chatMessages.length = 0;
        this.greet();
      }
    });
  }

  closeChatLink(link: { router?: string; fragment?: string }): void {
    this.chatOpen = false;
    this.cancelVoice();
    if (!link.fragment) return;
    const path = this.router.url.split('#')[0];
    if (path === link.router) {
      setTimeout(() => document.getElementById(link.fragment as string)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
    }
  }

  toggleChat(): void {
    this.chatOpen = !this.chatOpen;
    if (!this.chatOpen) { this.cancelVoice(); return; }
    if (!this.chatMessages.length) this.greet();
  }

  /** The assistant exists to work out the situation; the service pages carry the services themselves. */
  private greet(): void {
    const overview = guidanceOverview(this.helpContent);
    this.chatMessages.push(overview
      ? {
        from: 'bot',
        text: this.t('اكتب حالتك بكلامك العادي، أو اختار أقرب حالة من اللي تحت. هقولك الخدمة المناسبة والخطوات بالترتيب.'),
        links: this.localizeLinks(overview.links)
      }
      : { from: 'bot', text: this.t('أهلاً بك في مساعد الخدمات. جارٍ تحميل بيانات الموقع…') });
    this.greeted = true;
  }

  toggleVoice(): void {
    if (this.recognition) {
      this.voiceStopping = true;
      this.voiceStatus = 'جارٍ إنهاء الاستماع…';
      try { this.recognition.stop(); }
      catch { this.cancelVoice(); }
      return;
    }
    if (!this.SpeechRecognition || !this.chatOpen) return;
    try {
      const recognition = new this.SpeechRecognition();
      this.recognition = recognition;
      this.voiceError = false;
      this.voiceListening = true;
      this.voiceStatus = 'جارٍ تشغيل الميكروفون…';
      recognition.lang = 'ar-EG';
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.onstart = () => this.zone.run(() => {
        if (this.recognition === recognition && !this.voiceStopping) this.voiceStatus = 'أستمع الآن. تكلّم بالعربية المصرية.';
      });
      let transcript = '';
      recognition.onresult = event => this.zone.run(() => {
        if (this.recognition !== recognition) return;
        const chunks: string[] = [];
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          if (result.isFinal && result[0]?.transcript.trim()) chunks.push(result[0].transcript.trim());
        }
        if (!chunks.length) return;
        const next = chunks.join(' ');
        if (transcript === next) return;
        transcript = next;
        this.chatInput = [this.chatInput.trim(), next].filter(Boolean).join(' ').slice(0, 500);
        this.voiceStatus = 'راجع النص وعدّله قبل الإرسال.';
        document.querySelector<HTMLInputElement>('.chat-input input')?.focus();
      });
      recognition.onerror = event => this.zone.run(() => {
        if (this.recognition !== recognition) return;
        const wasStopping = this.voiceStopping;
        this.finishVoice();
        if (!transcript) {
          this.voiceError = !wasStopping || event.error !== 'aborted';
          this.voiceStatus = this.voiceError ? speechErrorMessage(event.error) : 'تم إيقاف الاستماع.';
        }
      });
      recognition.onend = () => this.zone.run(() => {
        if (this.recognition !== recognition) return;
        const wasStopping = this.voiceStopping;
        this.finishVoice();
        this.voiceError = !transcript && !wasStopping;
        if (!transcript) this.voiceStatus = wasStopping ? 'تم إيقاف الاستماع.' : noSpeechMessage;
        else this.voiceStatus = 'راجع النص وعدّله قبل الإرسال.';
      });
      recognition.start();
    } catch (error) {
      this.finishVoice();
      this.voiceError = true;
      this.voiceStatus = speechErrorMessage(error instanceof DOMException && ['NotAllowedError', 'SecurityError'].includes(error.name) ? 'not-allowed' : 'unavailable');
    }
  }

  private finishVoice(): void {
    this.recognition = undefined;
    this.voiceListening = false;
    this.voiceStopping = false;
  }

  private cancelVoice(): void {
    const recognition = this.recognition;
    this.finishVoice();
    this.voiceStatus = '';
    this.voiceError = false;
    try { recognition?.abort(); } catch { /* already stopped */ }
  }

  toggleChips(): void {
    this.chipsOpen = !this.chipsOpen;
  }

  pickChip(id: string): void {
    this.chipsOpen = false;
    this.askGuidance(id);
  }

  askGuidance(id: string): void {
    if (this.chatLoading) return;
    const selected = answerGuidance(id, this.helpContent);
    if (!selected) return;
    this.addChatAnswer(selected.question, selected.answer);
  }

  sendChat(event?: Event): void {
    event?.preventDefault();
    const question = this.chatInput.trim();
    if (!question || this.chatLoading) return;
    this.chatInput = '';
    const answer: ChatAnswer = this.chatDataAvailable ? answerHelp(question, this.helpContent, this.helpSite, this.chatContext) : {
      text: this.t('تعذّر تحميل بيانات الموقع الآن. يمكنك فتح صفحة الخدمات أو التواصل مع الجهاز.'),
      links: [{ label: 'الخدمات', router: '/services' }, { label: 'تواصل مع الجهاز', router: '/contact' }]
    };
    this.addChatAnswer(question, answer);
  }

  /** Chat link labels are Arabic by default; on /en they are translated where a translation exists. */
  private localizeLinks(links?: ChatLink[]): ChatLink[] | undefined {
    if (!links || !isEnglish()) return links;
    return links.map(l => ({ ...l, label: this.linkLabel(l.label) }));
  }

  private linkLabel(label: string): string {
    const direct = this.t(label);
    if (direct !== label) return direct;
    if (label.startsWith('اتصال: ')) return 'Call: ' + label.slice('اتصال: '.length);
    if (label.startsWith('بريد: ')) return 'Email: ' + label.slice('بريد: '.length);
    return label;
  }

  private addChatAnswer(question: string, answer: ChatAnswer): void {
    this.cancelVoice();
    this.chatMessages.push({ from: 'user', text: question });
    this.chatContext = answer.nextService;
    this.chatMessages.push({ from: 'bot', text: answer.text, links: this.localizeLinks(answer.links), steps: answer.steps, outro: answer.outro, legal: answer.legal });
    setTimeout(() => {
      const body = document.querySelector('.chat-body');
      const last = body?.querySelector('.chat-msg.me:nth-last-child(2)');
      if (body && last) body.scrollTop += last.getBoundingClientRect().top - body.getBoundingClientRect().top - 8;
    }, 0);
  }
}
