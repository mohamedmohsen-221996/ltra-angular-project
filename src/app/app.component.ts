import { Component } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { answerHelp, type ChatLink, type HelpContent, type HelpSite } from './help-search';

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
            <small>إجابات من البيانات المنشورة على الموقع فقط</small>
          </div>
          <button type="button" aria-label="إغلاق المساعد" (click)="toggleChat()">✕</button>
        </header>
        <div class="chat-body" role="log" aria-live="polite">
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
            @for (s of chatSuggestions; track s.q) { <button type="button" [disabled]="chatLoading" (click)="askChat(s.q)" [title]="s.q">{{s.label}}</button> }
          </div>
        }
        <form class="chat-input" (submit)="sendChat($event)">
          <input type="text" maxlength="500" name="chatInput" [(ngModel)]="chatInput" placeholder="اكتب سؤالك..." aria-label="اكتب سؤالك">
          <button type="submit" [disabled]="chatLoading" aria-label="إرسال السؤال">إرسال</button>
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
  chatLoading = true;
  private helpContent: HelpContent = {};
  private helpSite: HelpSite = {};
  private chatContext?: string;
  private chatDataAvailable = false;
  chatSuggestions = [
    { q: 'مستندات بطاقة تشغيل نقل الركاب', label: 'المستندات' },
    { q: 'بكام بطاقة تشغيل شاحنة؟', label: 'الرسوم' },
    { q: 'فين مقر الجهاز ومنافذ الخدمة؟', label: 'الفروع والمنافذ' },
    { q: 'إزاي أقدّم شكوى؟', label: 'تقديم شكوى' }
  ];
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
    const read = (path: string) => fetch(path).then(r => {
      if (!r.ok) throw new Error('Site data unavailable');
      return r.json();
    });
    const site = read('/data/site-data.json').then(d => {
      const c = d['/api/ContactUs']?.data ?? {};
      this.contactAddress = c.address ?? '';
      this.contactEmail = c.email ?? '';
      this.contactPhone = c.phone ?? '';
      const faq = d['/api/FAQ/GetAllFAQ']?.data;
      this.helpSite = { contact: c, faq: Array.isArray(faq) ? faq : [] };
      this.chatDataAvailable = true;
    });
    const content = read('/data/content.json').then(c => {
      this.helpContent = c;
      this.chatDataAvailable = true;
    });
    void Promise.allSettled([site, content]).then(() => { this.chatLoading = false; });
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
        text: 'أهلاً بك. أنا مساعد آلي وإجابات من البيانات المنشورة على الموقع فقط: وصف الخدمة والمستندات المطلوبة والرسوم. اكتب سؤالك عن خدمة أو اختر أحد الأسئلة المتاحة.'
      });
    }
  }

  askChat(question: string): void {
    this.chatInput = question;
    this.sendChat();
  }

  sendChat(event?: Event): void {
    event?.preventDefault();
    const question = this.chatInput.trim();
    if (!question || this.chatLoading) return;
    this.chatMessages.push({ from: 'user', text: question });
    this.chatInput = '';
    const answer = this.chatDataAvailable ? answerHelp(question, this.helpContent, this.helpSite, this.chatContext) : {
      text: 'تعذّر تحميل بيانات الموقع الآن. يمكنك فتح صفحة الخدمات أو التواصل مع الجهاز.',
      links: [{ label: 'الخدمات', router: '/services' }, { label: 'تواصل مع الجهاز', router: '/contact' }]
    };
    this.chatContext = 'nextService' in answer ? answer.nextService : undefined;
    this.chatMessages.push({ from: 'bot', text: answer.text, links: answer.links });
    setTimeout(() => {
      const body = document.querySelector('.chat-body');
      const last = body?.querySelector('.chat-msg.me:nth-last-child(2)');
      if (body && last) body.scrollTop += last.getBoundingClientRect().top - body.getBoundingClientRect().top - 8;
    }, 0);
  }
}
